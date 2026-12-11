---
batchId: "2026-12-11_2025-03-01_to_2026-12-11"
dateRange:
  start: "2025-03-01"
  end: "2026-12-11"
directions: ["LLM Foundations","LLM Attention","Pretraining","Post-Training","Fine-Tuning and LoRA","Training and Inference Optimization","Serving","RAG","Reinforcement Learning","Computer Vision","Multimodal","Contrastive Learning","Detection","Segmentation","Image Generation","Video Generation","NeRF and 3D","NAS","Applied ML Engineering"]
audiences: ["campus","experienced"]
createdAt: "2026-12-11T17:26:15+08:00"
---

=== ITEM ===
```yaml
action: new
chapter: "04"
sectionId: mla-latent-kv
csdnTrack: model-arch
title: "MLA 的低秩 KV 缓存与解耦 RoPE"
mindmapLabel: "MLA 低秩 KV 缓存"
summary: "MLA 把需长期保存的键值表示压为共享潜变量，另存携带位置的解耦 RoPE 键，并将键值上投影分别吸收到查询侧与输出侧。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb","publishedAt":"2025-04-19","audience":"campus"}]
figures: [{"asset":"mla-absorption-and-rope.png","caption":"MLA 低秩 KV 压缩、解耦 RoPE 与矩阵吸收","originType":"generated","originUrl":"https://arxiv.org/abs/2405.04434","licenseNote":"原创 2K 示意图，依据 DeepSeek-V2 论文模块关系与显存对比口径绘制。","width":2560,"height":1440}]
related: [{"chapter":"04","topic":"grouped-query-attention","label":"MHA、MQA 与 GQA"},{"chapter":"04","topic":"position-encoding","label":"RoPE 与位置编码"},{"chapter":"08","topic":"paged-kv-serving","label":"服务侧 KV 块"}]
```
<!-- BODY_START -->
在多头注意力里，查询头数 $n_q$ 决定并行子空间数量，KV 头数 $n_{\mathrm{KV}}$ 决定显存中长期缓存的键值规模。对比 MHA、GQA、MQA 与 MLA（Multi-Head Latent Attention）：

| 结构 | KV 头数 $n_{\mathrm{KV}}$ | 每层每 token 缓存元素数 | 核心取舍 |
| --- | --- | --- | --- |
| MHA | $n_{\mathrm{KV}} = n_q$ | $2 n_q d_h$ | 表达最自由，但长上下文 KV 显存开销最大 |
| GQA | $1 < n_{\mathrm{KV}} < n_q$ | $2 n_{\mathrm{KV}} d_h$ | 分组共享 KV 头，精度与显存折中 |
| MQA | $n_{\mathrm{KV}} = 1$ | $2 d_h$ | 最省显存，长文或多任务表达偶有损失 |
| MLA | 低秩潜变量 + 共享位置键 | $d_c + d_R$ | 兼顾多头表达力与极低 KV Cache 体积 |

问“MLA 到底少存了什么”，可以直接写出每层每个 token 实际写入缓存的两个向量。设隐藏状态为 $h_t$，内容压缩分支用下投影得到联合低秩潜变量 $c_t^{KV}=W^{DKV}h_t \in \mathbb{R}^{d_c}$。逻辑上第 $i$ 个头的内容键和值可由上投影恢复为 $k_{t,i}^C = W_i^{UK}c_t^{KV}$、$v_{t,i}^C = W_i^{UV}c_t^{KV}$，但推理阶段**不缓存展开后的多头 K、V，只缓存 $c_t^{KV}$**。位置分支另用一路全头共享的窄位置键 $k_t^R = \operatorname{RoPE}(W^{KR}h_t) \in \mathbb{R}^{d_R}$ 写入缓存；查询侧也拆成内容查询 $q_{t,i}^C$ 与旋转位置查询 $q_{t,i}^R$，打分时把内容点积与位置点积相加（等价于拼接 $[q_{t,i}^C;\,q_{t,i}^R]$ 与 $[k_{t,i}^C;\,k_t^R]$ 做点积）。

![MLA 低秩 KV 压缩、解耦 RoPE 与矩阵吸收](./figures/mla-absorption-and-rope.png)

### 矩阵吸收（Weight Absorption）与解耦 RoPE 的必然性

借助矩阵乘法结合律，内容打分可以把键上投影 $W_i^{UK}$ 提前吸收到查询侧：

$$
(q_i^C)^\top(W_i^{UK}c_t^{KV})
=\big((W_i^{UK})^\top q_i^C\big)^\top c_t^{KV} .
$$

Decode 阶段只需拿变换后的查询直接与缓存中的 $c_t^{KV}$ 点积，无需显式展开历史多头 $K$。同理，输出侧先对缓存潜变量按注意力权重 $a_{i,t}$ 求加权和，再把值上投影 $W_i^{UV}$ 与输出投影矩阵 $W_i^O$ 合并：

$$
o_i = W_i^O \sum_t a_{i,t}\big(W_i^{UV}c_t^{KV}\big)
= \big(W_i^O W_i^{UV}\big)\sum_t a_{i,t}c_t^{KV} .
$$

RoPE 通过对相邻两维施加位置旋转矩阵 $q_m = R_{\Theta,m}q$、$k_n = R_{\Theta,n}k$，利用正交性让点积只依赖相对距离：

$$
q_m^\top k_n = q^\top R_{\Theta,m}^\top R_{\Theta,n}\, k = q^\top R_{\Theta,n-m}\, k .
$$

面试追问：为什么必须把 RoPE 单独解耦，而不是直接施加在 $W_i^{UK}c_t^{KV}$ 上？正是因为 $R_{\Theta, t}$ 显式依赖历史位置 $t$；若把它夹在 $(q_i^C)^\top$ 与 $W_i^{UK}$ 之间，就破坏了 $W_i^{UK}$ 脱离位置 $t$ 向查询侧做离线线性吸收的代数条件。

### 可复算的 KV Cache 容量账

MLA 的理论缓存体积为

$$
M_{\mathrm{MLA}} = L \cdot S \cdot (d_c + d_R) \cdot b .
$$

取 $L=32$ 层、单序列 $S=32768$ 个缓存 token、BF16（$b=2$ 字节）：MHA（32 个 KV 头 × 128 维）约 $16.0\text{ GiB}$；GQA（8 个 KV 头 × 128 维，按 $2 L S n_{\mathrm{KV}} d_h b$）约 $4.0\text{ GiB}$；MLA 取 $d_c=512$、$d_R=64$ 仅约 $1.125\text{ GiB}$。这是给定参数下的有效缓存下界，落地验证还需结合分页块尾碎片、FP8/BF16 精度和吸收算子的实际延迟一起压测。 [DeepSeek-V2 论文](https://arxiv.org/abs/2405.04434)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "04"
sectionId: lora
csdnTrack: model-arch
title: "LoRA 小样本的过拟合诊断"
supplementHeading: "面试追问 · LoRA 在几百条数据上 loss 降了，为什么验证没变好？"
summary: "结合前向缩放与初始化检查，用去重切分和固定评测拆开数据泄漏、超参过拟合以及通用能力回退。"
frequency: 2
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb","publishedAt":"2025-04-19","audience":"campus"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/a7bc823430d646cd876d46035eb0caa0","publishedAt":"2025-10-19","audience":"campus"}]
figures: []
related: [{"chapter":"07","topic":"llm-training-stages","label":"预训练、SFT 与 PEFT"},{"chapter":"07","topic":"data-leakage","label":"数据泄漏"}]
```
<!-- BODY_START -->
先明确 LoRA 的前向与初始化口径：冻结原权重 $W_0\in\mathbb{R}^{d_{\mathrm{out}}\times d_{\mathrm{in}}}$，旁路串接低秩矩阵 $A\in\mathbb{R}^{r\times d_{\mathrm{in}}}$ 与 $B\in\mathbb{R}^{d_{\mathrm{out}}\times r}$，输出为

$$
h = W_0 x + \frac{\alpha}{r}\, B A x .
$$

以 $d_{\mathrm{in}}=d_{\mathrm{out}}=4096$、$r=8$ 为例，单层原权重约 $1678$ 万参数，LoRA 仅新增 $r(d_{\mathrm{in}}+d_{\mathrm{out}})\approx 6.55$ 万参数（约 $0.39\%$），推理前可合并为 $W_{\mathrm{merged}}=W_0+\frac{\alpha}{r}BA$，零额外推理延迟。训练起点要求 $A$ 高斯/Kaiming 随机初始化、$B$ 初始化为全 $0$：这样第 0 步 $\Delta W=0$ 不破坏原底座，同时避免 $A=B=0$ 时反向梯度 $\frac{\partial \mathcal{L}}{\partial A}\propto B^\top$ 与 $\frac{\partial \mathcal{L}}{\partial B}\propto A^\top$ 全零导致参数无法更新。如果刚挂上适配器、训练前对拍同一输入底座输出就已经变了，优先排查 $B$ 的初始化和注入层配置。

排查几百条数据上“训练 loss 下降但验证没变好”，先排数据泄漏与切分口径：把近重复问答按来源、用户或文档簇聚类后再切验证集，再按任务、长度和稀有意图做切片。若训练 loss 越低、验证生成却像死背模板，检查是否有查询模板或同一答案改写版跨进了验证集；固定 tokenizer、聊天模板、解码策略和评测脚本，把底座、中间 checkpoint 和最终权重放一起对拍。

第二步把秩 $r$ 与有效缩放 $\alpha/r$ 分开。比较 $r=8$ 与 $r=16$ 时先记录实际注入了注意力的哪些线性层以及是否包含 MLP，并做一个保持 $\alpha/r$ 近似一致的对照，否则更新步长尺度会一起变化；一次只调学习率、步数或秩中的一个变量。训练和验证都差时检查监督掩码是否对准答案 token、样本是否覆盖目标错误；底座本来会做而微调后掉点，则用更早 checkpoint、较小更新幅度或混入少量通用回放样本验证是否发生遗忘。 [LoRA 论文](https://arxiv.org/abs/2106.09685)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "04"
sectionId: clip-blip
csdnTrack: model-arch
title: "对比学习和知识蒸馏里的温度"
supplementHeading: "面试追问 · 对比学习和知识蒸馏的温度为什么不能直接互抄？"
summary: "对比学习用小温度拉伸有界余弦相似度以聚焦难负例，知识蒸馏用大温度软化无界 logits 并配合 T² 补偿梯度量级。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/94fed72f7ffe448889a72b8ad14abfa5","publishedAt":"2025-07-17","audience":"experienced"}]
figures: []
related: [{"chapter":"07","topic":"self-supervised-learning","label":"InfoNCE 与假负例"},{"chapter":"04","topic":"temperature-beam-search","label":"解码温度"}]
```
<!-- BODY_START -->
两边都叫温度且都写在 softmax 分母上，但输入的数值范围和分布塑形目标正好相反，不能直接互抄经验值。

### 对比学习（CLIP / InfoNCE）的小温度 $\tau$

CLIP 双塔先对图文特征做 $L_2$ 归一化，得到被限制在 $[-1,1]$ 内的余弦相似度 $s_{ij}=u_i^\top v_j$，对称 InfoNCE 损失为

$$
\mathcal{L}_{\mathrm{InfoNCE}}
= -\frac{1}{N}\sum_{i=1}^{N}\log\frac{\exp(s_{ii}/\tau)}{\sum_{j=1}^{N}\exp(s_{ij}/\tau)} .
$$

因为 $s_{ij}\in[-1,1]$，不除很小的 $\tau$（CLIP 常见 $0.01\sim 0.07$）时 $\exp(s_{ij})$ 最大只有 $e^1\approx 2.72$，softmax 过于平缓拉不开正负样本。$\tau$ 越小，梯度越集中在相似度高的**难负例（Hard Negatives）**上；但如果压得过低，批内原本语义相关却被标成负例的**假负例**（如同款商品另一角度）会被过度推远，反伤召回。

### 知识蒸馏（KD）的大温度 $T$ 与 $T^2$ 梯度补偿

知识蒸馏作用在分类头输出的无界 logits $z$（量级常在 $[-15,+15]$）上。直接做 softmax 会让教师分布塌缩成接近 one-hot，丢失次优类别的“暗知识”。因此需要**较大的温度 $T$**（常见 $2\sim 10$）软化分布 $p_T=\operatorname{softmax}(z_t/T)$、$q_T=\operatorname{softmax}(z_s/T)$：

$$
\mathcal{L}_{\mathrm{KD}}
= (1-\lambda)\,\mathcal{L}_{\mathrm{CE}}(y, z_s)
+ \lambda\, T^2\,\mathbb{D}_{\mathrm{KL}}\!\big(p_T \,\|\, q_T\big) .
$$

面试追问：为什么软损失前面通常要乘 $T^2$？对学生 logit $z_s$ 求导时，softmax 内除以 $T$ 的链式法则贡献一个 $1/T$，高温近似下软化概率差 $q_T-p_T$ 也按 $1/T$ 缩小，两项相乘使软损失梯度按 $1/T^2$ 衰减。乘回 $T^2$ 才能在调 $T$ 时保持软硬两项梯度量级稳定，避免把软损失权重变化误判为温度本身的收益。调检索温度时盯图文召回与假负例切片，调蒸馏温度时结合教师置信度与学生容量做验证。 [CLIP 论文](https://arxiv.org/abs/2103.00020) · [知识蒸馏论文](https://arxiv.org/abs/1503.02531)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "05"
sectionId: detector-error-analysis
csdnTrack: model-arch
title: "目标检测选型的统一压测和小目标分桶"
supplementHeading: "面试追问 · 两个检测器 mAP 接近，部署选型先看哪里？"
summary: "统一 IoU/AP 评测与端到端链路延迟口径，通过目标尺寸、遮挡和密集度分桶把漏检拆到候选与后处理两段。"
frequency: 0
audiences: ["campus","experienced"]
sources: []
figures: []
related: [{"chapter":"05","topic":"one-two-stage","label":"一阶段与两阶段检测"},{"chapter":"07","topic":"small-objects","label":"小目标检测"},{"chapter":"07","topic":"detection-metrics","label":"检测评价指标"}]
```
<!-- BODY_START -->
先对齐评测口径：预测框 $B_p$ 与真值框 $B_{gt}$ 的交并比为

$$
\mathrm{IoU}(B_p, B_{gt}) = \frac{|B_p \cap B_{gt}|}{|B_p \cup B_{gt}|} .
$$

在固定 IoU 匹配阈值（如 VOC $0.5$ 或 COCO $0.50:0.05:0.95$）下，由精确率 $P=\frac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FP}}$ 与召回率 $R=\frac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FN}}$ 曲线下面积得单类 AP，再对类别取平均得 mAP。两个检测器 mAP 接近时，按两步做工程选型：

### 1. 统一端到端延迟口径

固定数据切分、输入分辨率、类别集合、匹配阈值和部署设备再比延迟。推理引擎报告的纯模型前向（Forward）耗时只是其中一段，完整端到端链路还包括**图像解码与 Resize/Normalize 前处理 → 模型前向 → 框解码与 NMS 后处理 → GPU-CPU 同步**。在线交互看 `batch=1` 的 P50、P95 延迟；高并发服务另记吞吐与动态批处理策略。

### 2. 按目标尺寸与失败类型分桶归因

把 mAP 拆到**小目标 / 中大目标、遮挡、密集重叠**分桶看短板。小目标召回低而高置信误检不多，先查输入下采样是否把可辨特征压没，以及标注和正样本分配（Label Assignment）是否覆盖到该尺寸；密集目标重复框多，固定权重单独调 NMS / Soft-NMS 阈值并检查是否误压相邻实例。最后结合业务可容忍的漏检与误报率选工作点——把漏检拆成“**候选阶段压根没覆盖**”和“**有候选但被后处理/阈值删掉**”，就能直接决定下一轮改模型还是只调后处理。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "06"
sectionId: latent-inpainting
csdnTrack: model-arch
title: "分割掩码与扩散修复的对照实验"
supplementHeading: "面试追问 · 分割掩码和扩散修复怎么分工，怎样定位是哪个环节拖累结果？"
summary: "潜空间拼接掩码与像素硬合成各有边界，通过人工掩码、预测掩码和不同补全器的 2×2 组合分别归因。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/462beebc28a14ec29f1635c9e483def8","publishedAt":"2026-05-13","audience":"campus"}]
figures: []
related: [{"chapter":"05","topic":"sam-sam2","label":"提示分割"},{"chapter":"07","topic":"image-quality","label":"图像质量评估"}]
```
<!-- BODY_START -->
分工上，**分割先回答“哪里允许改”，补全再回答“里面画什么”**。潜空间扩散修复通常将加噪潜变量 $z_t$、下采样掩码 $M$ 以及掏空待修区后的原图潜变量 $z_{\mathrm{masked}}$ 沿通道拼接输入 UNet/DiT；若业务要求非编辑区像素严格保真（如商品图换背景），最终可在像素空间按二值掩码做合成（$M=1$ 为待修区，$X$ 为原图，$\hat X$ 为生成输出）：

$$
X_{\mathrm{out}}=M\odot\hat X+(1-M)\odot X .
$$

二值硬合成能锁死非编辑区不漂移，但接缝处容易出现色差、阴影断裂或贴图感，工程上常配合掩码轻微外扩与边缘羽化（soft mask blending）过渡。若背景只换成纯色或确定贴图，高质量分割加确定性合成通常更快更稳；需要凭上下文或文本推断新光影、纹理时，再引入扩散补全。

### 用 2×2 对照实验拆开两个环节的误差

在同一批测试图上先固定补全器、更换掩码（人工标注 GT 掩码对比模型预测掩码）：如果换上 GT 掩码后发丝、细边或遮挡处伪影明显缓解，瓶颈就在分割边缘质量。再固定掩码、更换补全器（确定性合成对比扩散补全），分别验收编辑区语义合理性、接缝窄带伪影，以及非编辑区像素保真（PSNR/SSIM），同时记录延迟和失败率，不用一个笼统的平均美学分掩盖前景损伤。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: new
chapter: "07"
sectionId: llm-continued-pretraining
csdnTrack: train-infer-opt
title: "继续预训练（CPT）与 SFT 的数据对照"
mindmapLabel: "CPT 与 SFT 数据对照"
summary: "明确 CPT 与 SFT 的训练目标差异，用同一底座对比直接 SFT 与领域续训后 SFT，按 token 口径量化域内收益与通用回退。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/53bab576e82e4e59b58af509d6a20ca6","publishedAt":"2026-01-29","audience":"campus"}]
figures: [{"asset":"llm-training-objectives-map.png","caption":"继续预训练、监督微调与奖励后训练的数据和目标","originType":"generated","originUrl":"https://arxiv.org/abs/2004.10964","licenseNote":"原创 2K 示意图，概括 CPT、SFT 与奖励后训练的输入数据、优化目标与验收口径。","width":2560,"height":1440}]
related: [{"chapter":"07","topic":"llm-training-stages","label":"预训练、SFT 与 PEFT"},{"chapter":"07","topic":"data-leakage","label":"数据泄漏"}]
```
<!-- BODY_START -->
先从目标函数区分两个阶段改的是模型的哪一层能力。**继续预训练（CPT，Continued Pretraining）**拿无标注领域原始语料做标准自回归语言建模，核心作用是补行业知识、私有术语与长文档分布：

$$
\mathcal{L}_{\mathrm{CPT}} = -\frac{1}{T}\sum_{t=1}^{T}\log p_\theta(x_t \mid x_{<t}) .
$$

**监督微调（SFT，Supervised Fine-Tuning）**拿“指令 $x$ + 示范答案 $y$”成对数据训练，用掩码 $m_t\in\{0,1\}$ 只对目标回答 token 计算交叉熵损失，主要学任务流程、指令遵循与输出格式 [InstructGPT](https://arxiv.org/abs/2203.02155)：

$$
\mathcal{L}_{\mathrm{SFT}}
=-\frac{\sum_t m_t\log p_\theta(y_t\mid x,y_{<t})}{\sum_t m_t} .
$$

![继续预训练、监督微调与奖励后训练的数据和目标](./figures/llm-training-objectives-map.png)

排查顺序从低成本起步：模型懂内容但不能遵守业务指令或输出格式时，直接做 SFT 往往更快见效；模型连行业术语或领域文本分布都无法稳定建模时，才需要用领域语料做 CPT。实验对照应在同一底座上比较“直接 SFT”与“CPT 后做相同 SFT”；若两组总训练 token 数差得多，再补一组“等 token 通用语料续训 + SFT”，把领域知识收益和单纯多训算力拆开。

### 数据配比与去重如何验收

分开记录来源、领域、语言和长度，配比一律按**实际训练 token 数**而非文档条数计算。清洗时先做规范化与精确去重，再按需用 MinHash / n-gram 短语相似度抓取模板稿与近重复；**保留验证集和评测集必须单独查重**，防止同一新闻稿或财报的改写版跨到训练集。每种采样配比保存数据版本，在相同 tokenizer 与训练预算下同步跟踪域内与通用保留集——既看语言建模损失，也看下游答题、输出格式与长尾域。一旦域内损失下降但通用任务走弱，优先调域内占比、续训步数、学习率衰减和评测切片，而不是靠继续堆 SFT 数据掩盖。 [领域适应预训练论文](https://arxiv.org/abs/2004.10964)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: new
chapter: "07"
sectionId: grpo-uniform-reward-groups
csdnTrack: train-infer-opt
title: "GRPO 同组奖励相同与 DAPO 动态采样"
mindmapLabel: "GRPO 同组奖励与 DAPO"
summary: "GRPO 省去 Critic 改用组内奖励均值基线；同组奖励全同会使优势项为零，需拆解判题/难度/截断并用有效组与算力总账衡量动态补采。"
frequency: 3
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb","publishedAt":"2025-04-19","audience":"campus"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/5a350d0aa51a4919be606348f9eed3ee","publishedAt":"2026-05-24","audience":"campus"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/029a292419294b4a8227acde5a00124b","publishedAt":"2025-11-01","audience":"campus"}]
figures: [{"asset":"grpo-group-reward-signal.png","caption":"GRPO 中全同奖励组与混合奖励组的对照","originType":"generated","originUrl":"https://arxiv.org/abs/2402.03300","licenseNote":"原创 2K 示意图，使用构造的二元奖励展示组内均值基线。","width":2560,"height":1440}]
related: [{"chapter":"07","topic":"preference-alignment","label":"RLHF、PPO 与 DPO"},{"chapter":"07","topic":"entropy-kl-divergence","label":"熵与 KL 散度"}]
```
<!-- BODY_START -->
先厘清 **GRPO（Group Relative Policy Optimization）** 相对经典 PPO 的核心改动：PPO 需要额外维护一个与策略模型同规模的 **Critic（Value）网络** 估计 $V(s)$ 来算优势，显存开销极重；GRPO 直接去掉 Critic，对同一道题 $q$ 用旧策略采样一组 $G$ 个回答 $\{o_1,\ldots,o_G\}$，以组内平均奖励为基线、组内标准化后作为优势估计 [DeepSeekMath](https://arxiv.org/abs/2402.03300)：

$$
A_i=\frac{r_i-\operatorname{mean}(r_1,\ldots,r_G)}{\operatorname{std}(r_1,\ldots,r_G)+\varepsilon} .
$$

令重要性采样比率 $w_{i,t}(\theta)=\frac{\pi_\theta(o_{i,t}\mid q,o_{i,<t})}{\pi_{\theta_{\mathrm{old}}}(o_{i,t}\mid q,o_{i,<t})}$，GRPO 的策略优化目标结合 PPO 裁剪项与相对参考策略 $\pi_{\mathrm{ref}}$ 的 KL 正则：

$$
\mathcal{J}_{\mathrm{GRPO}}(\theta)
=\mathbb{E}_{q,\{o_i\}}\!\left[\frac{1}{G}\sum_{i=1}^{G}\frac{1}{|o_i|}\sum_{t=1}^{|o_i|}
\min\!\Big(w_{i,t}(\theta)A_i,\;\operatorname{clip}\big(w_{i,t}(\theta),\,1-\epsilon,\,1+\epsilon\big)A_i\Big)
-\beta\,\mathbb{D}_{\mathrm{KL}}\!\big(\pi_\theta \,\|\, \pi_{\mathrm{ref}}\big)\right] .
$$

由此可以直接解释“**同组奖励全相同时会发生什么**”：只要组内 $r_1=\cdots=r_G$（二元正确性奖励下全对或全错，或连续奖励分辨度过低扎堆），分子 $r_i-\operatorname{mean}(r)$ 严格为 $0$，**策略奖励优势项不会提供任何区分梯度**。但表述必须严谨：若目标保留了 $\beta\,\mathbb{D}_{\mathrm{KL}}(\pi_\theta\|\pi_{\mathrm{ref}})$，KL 正则项仍会产生把策略拉回参考模型的梯度，不能笼统说“整个更新必然零梯度”。

![GRPO 中全同奖励组与混合奖励组的对照](./figures/grpo-group-reward-signal.png)

图中混合组奖励为 $(0,0,1,1)$，总体标准差 $\sigma=0.5$，忽略 $\varepsilon$ 时归一化优势为 $(-1,-1,+1,+1)$。减均值和除以标准差是两步（如 Dr. GRPO 会去掉除以标准差以缓解难度偏置），排查日志时建议分开记录。

### 遇到大量全同组：该补采还是先修奖励

先把全同组按题目难度、最大长度截断和判题脚本误判三类拆开统计。全错集中在难题时，改变采样温度前先人工抽检一小批判分输入和答案抽取规则，排除“模型答对但格式抽取失败”的假全错，确认真太难后再调难度分布或引入更细粒度可验证反馈；全对集中在简单题时，单纯增大组大小 $G$ 往往仍产出相似正确回答，徒增 rollout 算力浪费。

工程上，DAPO 通过 Dynamic Sampling（动态采样）在组 batch 时筛掉二元准确率为 $0$ 或 $1$ 的全同组并继续补采，同时配合 Clip-Higher（放宽上界裁剪 $\epsilon_{\mathrm{high}}$ 防止策略熵过早坍塌）。汇报效果时必须同时记录总 rollout token 消耗、有效组比例、截断率和验证集 pass@1，避免只看补采后单个 batch 更均匀就误判整体更省算力。 [DAPO 论文](https://arxiv.org/abs/2503.14476)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "08"
sectionId: paged-kv-serving
csdnTrack: train-infer-opt
title: "前缀缓存与 Prefill/Decode 分离的压测"
supplementHeading: "面试追问 · 缓存命中率很高，为什么 P99 仍会抖？"
summary: "先区分 Prefill 计算受限与 Decode 访存受限，核对前缀命中口径与混跑抢占，再用同场压测权衡 Chunked Prefill 与 PD 分离。"
frequency: 0
audiences: ["campus","experienced"]
sources: []
figures: [{"asset":"pd-disaggregation-prefix-cache.png","caption":"Prefix Caching 与 Prefill/Decode 分离部署架构","originType":"generated","originUrl":"https://docs.vllm.ai/en/latest/features/disagg_prefill/","licenseNote":"原创 2K 架构图，依据 vLLM 前缀缓存与 Prefill/Decode 分离设计绘制。","width":2560,"height":1440}]
related: [{"chapter":"08","topic":"latency-throughput","label":"首 token、尾延迟与吞吐"},{"chapter":"08","topic":"inference-engines","label":"推理引擎"},{"chapter":"08","topic":"transformer-inference","label":"KV Cache 与推理阶段"}]
```
<!-- BODY_START -->
先把自回归推理的两段物理瓶颈与指标口径立住：**Prefill** 并行处理整段 Prompt（大矩阵乘 GEMM），典型是 **Compute-bound（计算受限）**，决定首字延迟 **TTFT**；**Decode** 逐 token 读权重和历史 KV Cache（向量-矩阵乘 GEMV），典型是 **Memory-bandwidth-bound（访存带宽受限）**，决定单 token 输出间隔 **TPOT（ITL）**，整条请求总延迟近似为

$$
\text{总延迟} \approx \mathrm{TTFT} + (N_{\mathrm{out}}-1)\cdot \mathrm{TPOT} .
$$

再把服务侧四个机制拆开归因：**PagedAttention** 管显存分页减少碎片，**Continuous Batching** 管迭代级动态组批，**Prefix Caching** 管共享前缀的 KV 块复用，**Chunked Prefill** 把长 Prompt 切块混跑以缓解阻塞。

由此回答“**前缀命中率很高，为什么 P99 尾延迟仍会抖？**”。首先要核对命中率口径——请求命中过至少一块、命中 token 占整个 Prompt 比例、实际省掉的 Prefill 计算量，是三个完全不同的数字（比如系统提示命中 1K 但用户新粘 8K 文档时，Prefill 依旧很重）。其次在合跑实例下，偶发长后缀 Prefill 会抢占同批正在 Decode 的算力并拉长 TPOT；高并发打满触发 KV 块驱逐重算（preemption）、尾块回收或长尾输出占槽排队，同样会制造 P99 毛刺。

![Prefix Caching 与 Prefill/Decode 分离部署架构](./figures/pd-disaggregation-prefix-cache.png)

### Prefill 和 Decode 拆开前先量什么

**PD 分离（Disaggregated Serving）**把两段拆到不同 GPU 池、靠 NVLink/RDMA 传首轮 KV 块，能隔离互扰并分别扩缩容，但也会引入跨机 KV 传输延迟、前缀感知路由复杂度和 P/D 实例配比失衡的空转成本。上线前固定模型、硬件和长度分布，对照短请求、长请求与混跑 ×（无共享前缀 / 可共享前缀），采全客户端 P50/P99 TTFT、TPOT、有效吞吐、排队时间与 KV 传输字节；确认尾延迟到底卡在哪一段后，再按成本从低到高决定是调 Chunked Prefill / 批预算，还是上跨机 PD 分离。 [vLLM 前缀缓存](https://docs.vllm.ai/en/stable/design/prefix_caching/) · [vLLM Prefill 分离](https://docs.vllm.ai/en/latest/features/disagg_prefill/)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "08"
sectionId: stable-softmax
csdnTrack: train-infer-opt
title: "超大词表分片算交叉熵"
supplementHeading: "面试追问 · 十万词表切在多卡，怎么保持全词表交叉熵精确？"
summary: "利用安全 LogSumExp 将跨卡词表交叉熵压缩为 3 次标量 All-Reduce，反向梯度在各卡原地算出且与单卡数学等价。"
frequency: 0
audiences: ["campus","experienced"]
sources: []
figures: [{"asset":"vocab-parallel-ce-flow.png","caption":"词表张量并行跨卡精确交叉熵通信流程与两卡手算","originType":"generated","originUrl":"","licenseNote":"原创 2K 通信流程图与两卡手算对照示例。","width":2560,"height":1440}]
related: [{"chapter":"08","topic":"distributed-parallelism","label":"张量并行与通信"}]
```
<!-- BODY_START -->
词表 $V$ 达十万量级、沿最后一维按张量并行切到 $P$ 张卡时，如果把 $[B,S,V]$ 全量 logits `All-Gather` 回单卡，显存和通信都会立刻爆炸。借助数值稳定的 LogSumExp 变形，可以把标准交叉熵改写为（令 $m = \max_{1\le j\le V} z_j$）：

$$
\ell = -\log\frac{e^{z_y}}{\sum_{j=1}^{V} e^{z_j}}
= m + \log\!\left(\sum_{j=1}^{V} e^{z_j - m}\right) - z_y
= m + \log s - z_y .
$$

按词表分片 $V = V_0 \cup \cdots \cup V_{P-1}$ 拆开，单 token 只需 **3 次 $O(B\cdot S)$ 标量级集体通信**：
1. 各卡求本地最大值 $m_k = \max_{j\in V_k} z_j$，做一次 `All-Reduce(MAX)` 得全局 $m$；
2. 各卡求本地平移指数和 $s_k = \sum_{j\in V_k} e^{z_j-m}$，做一次 `All-Reduce(SUM)` 得全局分母 $s = \sum_k s_k$；
3. 仅持有真实标签 $y$ 的卡读取目标 logit $z_y$、其余卡输出 $0$，做一次 `All-Reduce(SUM)` 得 $z_y$，汇总算出 $\ell = m+\log s-z_y$。

反向传播**无需额外通信**：每张卡用已同步的 $m, s$ 直接算出分片内概率 $p_j = \frac{e^{z_j-m}}{s}$，原地得到精确本地梯度：

$$
\frac{\partial \ell}{\partial z_j} = p_j - \mathbb{1}[j = y] .
$$

![词表张量并行跨卡精确交叉熵通信流程与两卡手算](./figures/vocab-parallel-ce-flow.png)

例如两卡分放 $[0,2]$ 和 $[1,3]$、真实标签 $y=1$（$z_y=2$）：全局 $m=3$，$s_0=e^{-3}+e^{-1}\approx 0.4177$，$s_1=e^{-2}+e^{0}\approx 1.1353$，$s\approx 1.5530$，得 $\ell=3+\ln(1.5530)-2\approx 1.4402$，与拼回单卡完全一致。工程上还须把对齐并行度的 padding 词位屏蔽为 $-\infty$、正确处理本地词 ID 映射与 `ignore_index`，并用不同分片数对齐单卡数值基准；若端到端瓶颈在输出投影或访存，单改交叉熵规约本身未必带来整体提速。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "08"
sectionId: retrieval-augmented-generation
csdnTrack: train-infer-opt
title: "跨文档表格缺证据的 RAG 评估"
supplementHeading: "面试追问 · 四个季度只检索到三个，怎么评估以及避免模型补出第四个？"
summary: "形式化拆分槽位召回、整组证据齐备率与生成忠实度，缺项或口径冲突时明确拒答，并用金标准表格隔离检索与生成误差。"
frequency: 4
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb","publishedAt":"2025-04-19","audience":"campus"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/b1da5731c34e4a3d99becef4f0a0c169","publishedAt":"2025-12-30","audience":"campus"},{"platform":"leetcode","url":"https://leetcode.com/discuss/post/7876633/","publishedAt":"2026-04-12","audience":"experienced"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/129eaa1c20444651ac3b932e200d3da4","publishedAt":"2025-07-27","audience":"experienced"}]
figures: []
related: [{"chapter":"07","topic":"detection-metrics","label":"评估指标的口径与边界"}]
```
<!-- BODY_START -->
把这类跨文档/跨表格提问拆成 $N$ 个结构化证据槽（每个槽绑定季度、指标名、币种、单位与口径版本），离线标注允许不同文档提供同一槽的有效证据并约定更正优先级。设前 $K$ 个召回片段覆盖了 $c$ 个槽，评估时必须同时报**局部槽位召回**、**整组证据齐备率**和**生成忠实度**：

$$
\mathrm{SlotRecall}@K = \frac{c}{N}, \qquad
\mathrm{FullEvidence}@K = \mathbb{1}[c = N] .
$$

四个季度只召回三个时，$\mathrm{SlotRecall}@K = 3/4$，但 $\mathrm{FullEvidence}@K = 0$。如果模型流畅地“脑补”出第四季度数字，**忠实度（Faithfulness，回答声明能被检回证据支撑的比例）**必须重罚；在线缺失证据时应仅基于已取回的三季和对应来源作答，并明确标注缺项及需补查的区间。

### 三步隔离定位：切块、检索还是生成的问题

第一步做金标准表格直喂测试，绕过检索直接喂完整原始表格，核查表头、单位（亿元 vs 万元）和行对齐是否在解析或生成阶段丢失；证据补齐后恢复正常，就把问题锁定在检索与切块侧。第二步做切块边界与时间拆查询对照：单文档已召回却常丢表头时，把表格按“表头 + 单位元数据 + 行块”绑定切块，并固定生成模型对比原查询与按时间槽拆分子查询的召回提升。第三步用缺列、旧报表撞更正版、币种单位混用的边界回归集专门测追问与拒答准确率；只有同一份完整证据反复被读错时，再对比 Prompt 约束与 SFT 的收益。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "06"
sectionId: long-video-consistency
csdnTrack: model-arch
title: "视频生成管线提速和一致性验收"
supplementHeading: "面试追问 · 分镜并行后耗时降了，人物和画风变了，怎么验收？"
summary: "拆段计时并区分预期连续与脚本切镜，用身份/运动一致性指标与有效成片吞吐 Q_pass 一起验收分镜并行收益。"
frequency: 0
audiences: ["campus","experienced"]
sources: []
figures: [{"asset":"video-generation-stage-checks.png","caption":"视频生成的逐镜接力、独立并行与验收指标","originType":"generated","originUrl":"","licenseNote":"原创 2K 工程流程图，以双镜头生成任务说明调度依赖与验收指标。","width":2560,"height":1440}]
related: [{"chapter":"07","topic":"image-quality","label":"图像质量评估"}]
```
<!-- BODY_START -->
先按分镜规划、扩散生成、VAE 解码和拼接拆开计时，记录排队、重试和端到端 P95。若前一镜末帧是后一镜的首帧条件，两镜存在强串行依赖；工程上可先并行各镜后处理，或改为**冻结角色参考图与场景设定后独立并行生成**，但切到并行后必须专门验收跨镜衔接。

![视频生成的逐镜接力、独立并行与验收指标](./figures/video-generation-stage-checks.png)

验收时固定同一批脚本、生成时长、分辨率、采样步数和候选数，只改调度或参考条件，把画面一致性和有效成片吞吐绑在一起看。对预期连续镜头与脚本切镜分开评测：连续镜头重点量化主体身份一致性（抽帧计算主体区域的 CLIP-I / DINO 或人脸 ArcFace 相似度）、遮挡重现后的服装与光照漂移，以及接缝处运动方向平滑度；脚本规定的转场切镜单列一组，避免把正常切镜误判成闪烁。吞吐则按通过验收的有效成片数来算：

$$
Q_{\text{pass}}=\frac{N_{\text{accepted}}}{t_{\text{end}}-t_{\text{start}}} .
$$

分母是从整批任务入队到验收结束的实际墙钟时间（包含返工重试耗时），分子是通过验收的唯一成片数。如果并行后首轮变快、返工却翻倍，$Q_{\text{pass}}$ 会直接暴露真实收益。同时为每个镜头记录参考素材版本、模型版本和已验收中间产物，单镜失败时按镜头级断点恢复并检查下游依赖，把单段返工成本和整体调度开销拆开。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "08"
sectionId: quantization
csdnTrack: train-infer-opt
title: "FP8 KV Cache 的容量与推理压测"
supplementHeading: "面试追问 · KV 缓存减半后，为什么 prefill 的吞吐未必会上升？"
summary: "从 KV 容量公式与对称量化开销出发，结合 Prefill 计算受限与 Decode 访存受限的差异，用定并发和定显存预算两组压测拆解收益。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/bc33c3177416455e908affbb8d06d74c","publishedAt":"2026-03-13","audience":"campus"}]
figures: [{"asset":"fp8-kv-benchmark-controls.png","caption":"FP8 KV 缓存的定并发与定显存预算压测","originType":"generated","originUrl":"https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/","licenseNote":"原创 2K 压测设计示意，图中容量按文中参数假设推算。","width":2560,"height":1440}]
related: [{"chapter":"08","topic":"paged-kv-serving","label":"KV 块与推理调度"},{"chapter":"04","topic":"grouped-query-attention","label":"GQA 的 KV 头数"}]
```
<!-- BODY_START -->
对各层 KV 形状一致的标准模型，设层数 $L$、KV 头数 $n_{\mathrm{KV}}$、每头维度 $d_h$、每元素字节数 $b$，单 token 的 KV 缓存容量为：

$$
M_{\mathrm{KV/token}}=2L\,n_{\mathrm{KV}}\,d_h\,b .
$$

按 $32$ 层、$8$ 个 KV 头、每头 $128$ 维算，K 和 V 合计每 token 有 $2\times 32\times 8\times 128=65536$ 个元素：BF16 占 $128\text{ KiB}$，换 FP8 降到 $64\text{ KiB}$（线上容量规划还须预留缩放因子、分页余量和临时缓冲）。写入缓存时最常见的对称量化通过缩放因子 $s$ 将浮点张量映射到 FP8 动态范围（如 E4M3）：

$$
\hat{x} = s \cdot \operatorname{clip}\!\left(\operatorname{round}\!\left(\frac{x}{s}\right),\, q_{\min},\, q_{\max}\right) .
$$

**为什么缓存减半后，Prefill 吞吐未必涨、甚至偶有下降？**
核心原因在于两阶段瓶颈不同：Prefill 本身偏 **Compute-bound（计算受限）**，瓶颈在 GEMM 算力而非 KV 读写；写入 FP8 缓存多了算 scale 与量化转换，若硬件或后端没走原生 FP8 注意力 kernel，读取时还要反量化回 BF16。FP8 KV Cache 真正的收益在 **Decode 高并发场景**——单请求显存减半让同等显存预算容纳更多活跃请求，同时把 Decode 阶段的 HBM 读带宽需求减半。

![FP8 KV 缓存的定并发与定显存预算压测](./figures/fp8-kv-benchmark-controls.png)

压测拆成两组对照：第一组**固定请求长度分布、并发和批参数**，比较 BF16 与 FP8 的 TTFT、TPOT 和注意力算子耗时，剥离量化/反量化带来的额外延迟；第二组**固定显存预算、逐级拉高并发**，记录有效吞吐、缓存驱逐与失败率。若第一组几乎持平、第二组吞吐抬升，即可确认收益来自并发扩容。上线前用贴近线上分布的数据校准缩放因子，单独验收长上下文和极端离群输入质量，避免把不同后端 kernel 差异误归因到缓存格式。 [vLLM 量化缓存文档](https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/)
<!-- BODY_END -->
