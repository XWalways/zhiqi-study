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
summary: "MLA 把需长期保存的键值表示压为共享潜变量，另存携带位置的 RoPE 键，并可将部分投影吸收到查询侧。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb","publishedAt":"2025-04-19","audience":"campus"}]
figures: [{"asset":"mla-kv-cache-shape.png","caption":"MLA 的内容潜变量与共享位置键","originType":"generated","originUrl":"https://arxiv.org/abs/2405.04434","licenseNote":"原创 SVG 示意图，依据 DeepSeek-V2 论文所述模块关系绘制。","width":2560,"height":1440}]
related: [{"chapter":"04","topic":"grouped-query-attention","label":"MHA、MQA 与 GQA"},{"chapter":"08","topic":"paged-kv-serving","label":"服务侧 KV 块"}]
```
<!-- BODY_START -->
问“MLA 的缓存少了什么”，可以先写每个 token、每层实际留下的两个量。设隐藏状态为 $h_t$，内容一路用下投影得到 $c_t^{KV}=W^{DKV}h_t$。第 $i$ 个头的内容键和值分别可写成 $W_i^{UK}c_t^{KV}$、$W_i^{UV}c_t^{KV}$。位置一路另存共享的 RoPE 键 $k_t^R$。逐头展开的普通 K、V 无需作为长期缓存。

![MLA 的内容潜变量与共享位置键](./figures/mla-kv-cache-shape.png)

### 上投影怎么移到查询侧

把内容打分写成

$$
(q_i^C)^\top(W_i^{UK}c_t^{KV})
=\big((W_i^{UK})^\top q_i^C\big)^\top c_t^{KV}.
$$

这样可以先变换查询，再对缓存的潜变量打分。输出侧也可以先求注意力加权的潜变量和，再应用值上投影。位置打分使用独立的旋转查询和位置键。把位置相关的旋转直接夹在内容键的上投影和点积之间，通常无法沿用同一个与缓存位置无关的吸收方式。

算一笔可复算的账。取 32 层、单序列、每层 32768 个缓存 token、每元素 2 字节。若 GQA 有 8 个 KV 头、每头 128 维，按 $2n_{KV}d_h$ 算出约 4 GiB。若对照用 512 维内容潜变量和 64 维位置键，约 1.125 GiB。这是给定参数下的有效缓存体积。验证服务性能时还要测页尾浪费、缓存精度和实际 kernel 的延迟。 [DeepSeek-V2 论文](https://arxiv.org/abs/2405.04434)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "04"
sectionId: lora
csdnTrack: model-arch
title: "LoRA 小样本的过拟合诊断"
supplementHeading: "面试追问 · LoRA 在几百条数据上 loss 降了，为什么验证没变好？"
summary: "用去重切分和固定评测拆开泄漏、超参过拟合以及通用能力回退。"
frequency: 2
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb","publishedAt":"2025-04-19","audience":"campus"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/a7bc823430d646cd876d46035eb0caa0","publishedAt":"2025-10-19","audience":"campus"}]
figures: []
related: [{"chapter":"07","topic":"llm-training-stages","label":"预训练、SFT 与 PEFT"},{"chapter":"07","topic":"data-leakage","label":"数据泄漏"}]
```
<!-- BODY_START -->
先把近重复的问答按来源、用户或文档簇分开，再按任务、长度和稀有意图切验证集。若训练 loss 越低，验证生成却越像背答案，检查训练集中是否有查询模板、长文或同一答案的变体跨到了验证集。先固定 tokenizer、提示模板、解码策略和评测脚本，再比较底座、当前模型和中间 checkpoint。

如果刚加上适配器，第一步前底座输出已经变了，先查初始化。用常见的 $\Delta W = \alpha BA/r$ 记法，随机初始化 $A$、令 $B=0$，初始增量为零。记录注入的是注意力的哪些线性层，是否也注入 MLP，训练前用同一输入对拍一次。

### 如何把秩和缩放因素分开

比较 $r=8$ 与 $r=16$ 时先记录实际注入的模块，并做一个保持 $\alpha/r$ 近似一致的对照，否则训练增量尺度也跟着变了。一次只调整学习率、训练步数或秩中的一个，同时记录域内指标、通用保留集和长答案切片的结果。训练与验证都差时再查监督标签是否对准答案 token，及样本是否覆盖目标错误。底座已经会做而微调后掉点，可以用更早的 checkpoint、较小更新幅度或混入通用样本检验是否发生了遗忘。 [LoRA 论文](https://arxiv.org/abs/2106.09685)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "04"
sectionId: clip-blip
csdnTrack: model-arch
title: "对比学习和知识蒸馏里的温度"
supplementHeading: "面试追问 · 对比学习和知识蒸馏的温度为什么不能直接互抄？"
summary: "相似度检索用温度调节负样本竞争，知识蒸馏用温度调节教师分布的软化，二者的选择依赖训练目标。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/94fed72f7ffe448889a72b8ad14abfa5","publishedAt":"2025-07-17","audience":"experienced"}]
figures: []
related: [{"chapter":"07","topic":"self-supervised-learning","label":"InfoNCE 与假负例"},{"chapter":"04","topic":"temperature-beam-search","label":"解码温度"}]
```
<!-- BODY_START -->
同一个符号先看它除的是什么。CLIP 一类双塔检索先把图文归一化，得到相似度 $s_{ij}$，在同批候选之间用 $s_{ij}/\tau$ 算对比损失。$\tau$ 越小，接近正例的候选越容易主导梯度。这有助于拉开真实难负例，也会放大「本来相关却被当负例」的误标，例如同款商品的另一角度图片。

知识蒸馏把教师和学生的类别 logits 同时除以 $T$。较高的 $T$ 会让教师分布更软，让学生看到次优类别的相对关系。两者的常见取值来自不同分数范围和任务目标。调检索温度时按图文召回和假负例切片看结果，调蒸馏温度时按教师置信度和学生容量做验证。若蒸馏损失还与硬标签交叉熵混合，需记录软损失系数和是否采用经典设定中的 $T^2$ 缩放，避免把相对梯度权重变化当成温度本身的收益。 [CLIP 论文](https://arxiv.org/abs/2103.00020) · [知识蒸馏论文](https://arxiv.org/abs/1503.02531)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "05"
sectionId: detector-error-analysis
csdnTrack: model-arch
title: "目标检测选型的统一压测和小目标分桶"
supplementHeading: "面试追问 · 两个检测器 mAP 接近，部署选型先看哪里？"
summary: "在相同数据、输入尺寸与端到端计时口径下比较方案，通过目标尺寸和失败类型分桶定位精度差。"
frequency: 0
audiences: ["campus","experienced"]
sources: []
figures: []
related: [{"chapter":"05","topic":"one-two-stage","label":"一阶段与两阶段检测"},{"chapter":"07","topic":"small-objects","label":"小目标检测"}]
```
<!-- BODY_START -->
把数据切分、输入分辨率、类别集合、匹配阈值和部署设备固定，再比较端到端延迟和精度。推理图里的算子时间只能回答模型前向多快；实际链路还包括缩放、搬运、后处理和必要的同步。要求在线交互时记录 batch=1 的 P50、P95，吞吐测试另记服务并发与动态批处理策略。

mAP 接近时，按目标尺寸、遮挡和密集程度分桶。小目标召回低而高置信误检不多，先看输入缩放是否把可辨特征压没，以及标注和正样本分配是否覆盖到该尺寸。密集目标上重复框多，固定训练权重单独调后处理，并检查是否压掉相邻实例。最后用业务容忍的漏检与误报阈值选择工作点。例如将漏检分成「候选阶段没覆盖」和「有候选但后处理删掉」，能决定下一轮该动模型还是后处理。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "06"
sectionId: latent-inpainting
csdnTrack: model-arch
title: "分割掩码与扩散修复的对照实验"
supplementHeading: "面试追问 · 分割掩码和扩散修复怎么分工，怎样定位是哪个环节拖累结果？"
summary: "分割定位区域，扩散负责生成内容。通过人工掩码、预测掩码和不同补全器的组合分别归因。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/462beebc28a14ec29f1635c9e483def8","publishedAt":"2026-05-13","audience":"campus"}]
figures: []
related: [{"chapter":"05","topic":"sam-sam2","label":"提示分割"},{"chapter":"07","topic":"image-quality","label":"图像质量评估"}]
```
<!-- BODY_START -->
分割先回答「哪里可改」。补全再回答「里面该是什么」。例如商品图要替换背景，前景边界是约束；接缝附近的阴影和颜色变化属于生成问题。背景若只是替换成纯色，用分割加确定性合成通常已经足够；数字内容和纹理要从上下文或文本推断时，再测扩散补全。

### 怎么分开评价两个环节

在同一批图上，先拿标注掩码和模型预测掩码各跑一次同一个补全器，看看差距是否集中在发丝、细边或遮挡。再固定掩码比较确定性合成和扩散补全，分别看编辑区语义、边界窄带的伪影，以及非编辑区像素变化。记录延迟和失败样本，不用一个平均美学分掩盖前景损伤。若以像素合成严格锁住非编辑区，还应单独复查边缘是否出现色差或阴影断裂。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: new
chapter: "07"
sectionId: llm-continued-pretraining
csdnTrack: train-infer-opt
title: "继续预训练（CPT）与 SFT 的数据对照"
mindmapLabel: "CPT 与 SFT 数据对照"
summary: "用同一底座比较直接 SFT 与领域语料续训后 SFT，分别量化域内收益、数据混比和通用能力回退。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/53bab576e82e4e59b58af509d6a20ca6","publishedAt":"2026-01-29","audience":"campus"}]
figures: []
related: [{"chapter":"07","topic":"llm-training-stages","label":"预训练、SFT 与 PEFT"},{"chapter":"07","topic":"data-leakage","label":"数据泄漏"}]
```
<!-- BODY_START -->
先定位缺口。模型看不懂行业术语或无法稳定建模域内文本时，可以先用领域原始语料做继续预训练（CPT）。模型懂内容但不能遵守业务指令或输出格式时，直接做 SFT 往往是更低成本的起始实验。可以先比较同一底座的直接 SFT，与 CPT 后再做同样的 SFT；若两组总训练算力不同，再加入等 token 的通用语料续训对照。

### 数据配比如何验收

分开记录来源、领域、语言和长度，配比以实际训练 token 而不是文档条数计算。先做规范化与精确去重，再按需要用短语片段相似度发现模板和近重复。对保留集及评测集单独查重，避免同新闻稿改写版落在不同划分。每种采样配比保存版本，在相同 tokenizer 和训练预算下比较域内与通用保留集；既看语言建模损失，也看下游答题、输出格式和长尾域。域内损失下降而通用任务走弱时，检查域占比、续训步数和评测切片，而不是仅增加 SFT 数据量。 [领域适应预训练论文](https://arxiv.org/abs/2004.10964)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: new
chapter: "07"
sectionId: grpo-uniform-reward-groups
csdnTrack: train-infer-opt
title: "GRPO 同组奖励相同与 DAPO 动态采样"
mindmapLabel: "GRPO 同组奖励与 DAPO"
summary: "同题采样组奖励全同会使中心化优势为零。要分清奖励未区分、任务太难或太易，并以有效组比例与算力预算衡量补采。"
frequency: 3
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb","publishedAt":"2025-04-19","audience":"campus"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/5a350d0aa51a4919be606348f9eed3ee","publishedAt":"2026-05-24","audience":"campus"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/029a292419294b4a8227acde5a00124b","publishedAt":"2025-11-01","audience":"campus"}]
figures: [{"asset":"grpo-group-reward-signal.png","caption":"GRPO 中全同奖励组与混合奖励组的对照","originType":"generated","originUrl":"https://arxiv.org/abs/2402.03300","licenseNote":"原创示意图，使用构造的二元奖励展示组内均值基线。","width":2560,"height":1440}]
related: [{"chapter":"07","topic":"preference-alignment","label":"RLHF、PPO 与 DPO"},{"chapter":"07","topic":"entropy-kl-divergence","label":"熵与 KL 散度"}]
```
<!-- BODY_START -->
面试先聊 GRPO 和奖励设计时，可以拿一道数学题举例。先把最终对错和输出格式分开记录。四个回答都判错时，如果规则也给了相同的格式分，改变采样温度前，先看原始答案和判分输入是不是真的一样。按同一道题采样 $G$ 份回答，用该组的奖励均值作为基线。使用标准差归一化的一种写法是

$$
A_i=\frac{r_i-\operatorname{mean}(r_1,\ldots,r_G)}{\operatorname{std}(r_1,\ldots,r_G)+\varepsilon}.
$$

如果各回答的奖励相同，分子为 0。这组不会为上述奖励优势项提供区分信号。若目标还有相对参考策略的 KL 正则，不能把这种情况说成整个更新必然都没有梯度。二元正确性奖励下，全对和全错都会遇到这个现象；连续奖励也可能因为打分函数分辨率低而扎堆。

![GRPO 中全同奖励组与混合奖励组的对照](./figures/grpo-group-reward-signal.png)

图中混合组的奖励为 $(0,0,1,1)$。用组内总体标准差 $\sigma=0.5$，忽略数值稳定项时，归一化优势为 $(-1,-1,1,1)$。只做减均值和再除以标准差是两步，排查时可以把两者都记下来。

### 该重采还是先修奖励

按难度、输出截断和判题错误拆开统计。全错集中在困难题时，先用人工核对一小批判分结果，再试改变任务难度分布或任务给定的可验证反馈。全对集中在容易题时，单纯加组大小往往还会产出相似答案。DAPO 的动态采样会筛掉二元准确率为 0 或 1 的组，并补充新的有效组。记录已花费的 rollout token、有效组比例、截断率和验证通过率，避免只看补采后每个 batch 更均匀，就断言整体训练更省算。 [DeepSeekMath](https://arxiv.org/abs/2402.03300) · [DAPO 论文](https://arxiv.org/abs/2503.14476)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "08"
sectionId: paged-kv-serving
csdnTrack: train-infer-opt
title: "前缀缓存与 Prefill/Decode 分离的压测"
supplementHeading: "面试追问 · 缓存命中率很高，为什么 P99 仍会抖？"
summary: "前缀复用减少重复 prefill，阶段分离隔离调度干扰，但引入路由、KV 传输和各阶段负载平衡的成本。"
frequency: 0
audiences: ["campus","experienced"]
sources: []
figures: []
related: [{"chapter":"08","topic":"latency-throughput","label":"首 token、尾延迟与吞吐"},{"chapter":"08","topic":"inference-engines","label":"推理引擎"}]
```
<!-- BODY_START -->
命中率先说明口径。请求命中过一次、重复 token 占整个 prompt 的比例、实际跳过了多少 prefill 工作，是三个不同数字。vLLM 的页映射负责缓存位置，连续批处理负责每轮调度哪些请求，前缀缓存负责重复前缀的计算复用。缓存命中很高仍可能遇到解码队列、尾块回收压力或长请求抢占。

### Prefill 和 Decode 拆开前先量什么

固定模型、硬件和输入输出长度分布，对照短请求、长请求与混跑，分别用无共享前缀和可共享前缀的负载。采集客户端 P50/P99 TTFT、输出 token 间隔、单位时间输出 token、排队时间与 KV 传输字节。分离部署可分开调两段资源，也可能增加网络传输、路由或负载不均的成本。先用同场对照确认尾延迟是哪一段拉长，再决定做分块 prefill、改变批预算，还是拆部署实例。 [vLLM 前缀缓存](https://docs.vllm.ai/en/stable/design/prefix_caching/) · [vLLM Prefill 分离](https://docs.vllm.ai/en/latest/features/disagg_prefill/)
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "08"
sectionId: stable-softmax
csdnTrack: train-infer-opt
title: "超大词表分片算交叉熵"
supplementHeading: "面试追问 · 十万词表切在多卡，怎么保持全词表交叉熵精确？"
summary: "跨词表分片先做全局最大值和指数和规约，只取目标 logit 与归一化常数，避免把完整词表拼回单卡。"
frequency: 0
audiences: ["campus","experienced"]
sources: []
figures: []
related: [{"chapter":"08","topic":"distributed-parallelism","label":"张量并行与通信"}]
```
<!-- BODY_START -->
假设词表沿最后一维切到多张卡上，目标是算一个 token 的精确交叉熵。先对各卡的局部最大值做全局 MAX 得到 $m$。各卡算各自负责范围内的 $\sum_j e^{z_j-m}$，再全局做 SUM 得到 $s$。只有持有目标词 ID 的卡读取目标 logit $z_y$，其他卡贡献 0，汇总后即可算出

$$
\ell = m+\log s-z_y .
$$

例如两卡各放 $[0,2]$ 和 $[1,3]$，目标 logit 为 2。用 $m=3$ 将四个指数项归约，损失约为 1.440，与先拼回单卡再算等价。通信传每个 token 的规约值和目标 logit，避免传整段词表 logits。还要处理 padding 词表、标签映射和 ignore index，并用不同分片数对齐单卡基准。若瓶颈来自输出投影或访存，只将规约换成分片实现不一定能改善端到端时间。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "08"
sectionId: retrieval-augmented-generation
csdnTrack: train-infer-opt
title: "跨文档表格缺证据的 RAG 评估"
supplementHeading: "面试追问 · 四个季度只检索到三个，怎么评估以及避免模型补出第四个？"
summary: "同时衡量局部证据命中与整组证据齐备率。缺一季度、单位不一致或时间粒度不符时应返回清楚的缺项。"
frequency: 4
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb","publishedAt":"2025-04-19","audience":"campus"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/b1da5731c34e4a3d99becef4f0a0c169","publishedAt":"2025-12-30","audience":"campus"},{"platform":"leetcode","url":"https://leetcode.com/discuss/post/7876633/","publishedAt":"2026-04-12","audience":"experienced"},{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/129eaa1c20444651ac3b932e200d3da4","publishedAt":"2025-07-27","audience":"experienced"}]
figures: []
related: [{"chapter":"07","topic":"detection-metrics","label":"评估指标的口径与边界"}]
```
<!-- BODY_START -->
把提问拆成四个证据槽，每个槽带季度、指标、币种、单位以及来源版本。离线标注时可以允许不同文档提供同一个槽的有效证据，约定更正规则和冲突优先级。评估时看每个槽是否在前 $K$ 个片段中，也看完整问题是否有齐全证据。四个季度只召回三个时，槽召回是 3/4，完整证据命中是 0；如果回答流畅地编出第四个季度，生成忠实度仍应扣分。

调试分三步。先喂入金标准的原始表格，确认表头、单位和引用是否会在解析及生成环节丢失。再固定生成模型，比较现有检索与按时间拆查询的检索。最后在缺列、旧报表撞新报表、亿元和万元混用的样例上测追问或拒答是否正确。在线没拿到第四季度时，用已找到的三季和对应来源作答，说明缺项及需要补查的区间。

若单文档已召回却总丢表头，先改切块边界，让表头、单位和行一起进入证据。用人工挑出的完整证据再跑一遍。证据补齐后恢复正常，先把问题留在检索侧。若同样的完整证据反复被读错，再比较提示调整与监督微调的收益。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "06"
sectionId: long-video-consistency
csdnTrack: model-arch
title: "视频生成管线提速和一致性验收"
supplementHeading: "面试追问 · 分镜并行后耗时降了，人物和画风变了，怎么验收？"
summary: "固定脚本和预算，对照测视频生成各阶段耗时、跨片段一致性与失败重试成本。"
frequency: 0
audiences: ["campus","experienced"]
sources: []
figures: [{"asset":"video-generation-stage-checks.png","caption":"视频生成的逐镜接力、独立并行与验收指标","originType":"generated","originUrl":"","licenseNote":"原创工程流程图，以假设的双镜头生成任务说明依赖和验收指标。","width":2560,"height":1440}]
related: [{"chapter":"07","topic":"image-quality","label":"图像质量评估"}]
```
<!-- BODY_START -->
先按分镜规划、生成、解码和拼接拆开计时，记录排队、重试和端到端 P95。若前一镜的末帧是后一镜的条件，两镜有明确的依赖。先并行各镜的后处理，或让镜头分别使用固定的角色参考图和场景设定。要从逐镜接力切到独立并行，就得专门验收跨镜连接处。

![视频生成的逐镜接力、独立并行与验收指标](./figures/video-generation-stage-checks.png)

举个验收例子。同一批脚本固定生成时长、分辨率、采样步数和候选数，只改调度或参考条件。对预期连续且人物可见的镜头，抽看遮挡后人物重现、服装漂移和接缝处的运动方向。脚本规定的切镜另分一组，避免把正常转场判成闪烁。吞吐按单位时间通过验收的成片数来算。如果并行后首轮快了、返工翻倍，这个数据会直接反映出来。

$$
Q_{\text{pass}}=\frac{N_{\text{accepted}}}{t_{\text{end}}-t_{\text{start}}}.
$$

分母用同一批任务从入队到验收结束的实际时间，重试耗时计入。分子按通过验收的唯一成片计数。

给每个镜头记录参考素材版本、模型版本和已验收产物。某次生成失败时按镜头级状态恢复，并检查它的下游依赖。这样能把单段返工的开销和整条链路的调度开销分开。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "08"
sectionId: quantization
csdnTrack: train-infer-opt
title: "FP8 KV Cache 的容量与推理压测"
supplementHeading: "面试追问 · KV 缓存减半后，为什么 prefill 的吞吐未必会上升？"
summary: "区分缓存容量、单请求延迟与并发吞吐，用定并发和定预算两组实验拆解 FP8 KV Cache 的收益。"
frequency: 1
audiences: ["campus","experienced"]
sources: [{"platform":"nowcoder","url":"https://www.nowcoder.com/feed/main/detail/bc33c3177416455e908affbb8d06d74c","publishedAt":"2026-03-13","audience":"campus"}]
figures: [{"asset":"fp8-kv-benchmark-controls.png","caption":"FP8 KV 缓存的定并发与定显存预算压测","originType":"generated","originUrl":"https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/","licenseNote":"原创压测设计示意。图中存储容量按文中假设推算。","width":2560,"height":1440}]
related: [{"chapter":"08","topic":"paged-kv-serving","label":"KV 块与推理调度"},{"chapter":"04","topic":"grouped-query-attention","label":"GQA 的 KV 头数"}]
```
<!-- BODY_START -->
对各层 KV 形状相同、缓存完整上下文的模型，设 $L$ 为层数，$n_{\mathrm{KV}}$ 为 KV 头数，$d_h$ 为每头维度，$b$ 为每元素字节数。

$$
M_{\mathrm{KV/token}}=2L\,n_{\mathrm{KV}}\,d_h\,b.
$$

按 32 层、8 个 KV 头、每头 128 维算，K 和 V 一起每 token 有 $2\times32\times8\times128=65536$ 个元素。用 BF16 存约 128 KiB，换 FP8 约 64 KiB。这笔账只含 K、V 元素。做服务容量规划时还得给缩放因子、分页余量和运行时临时缓冲留空间。

![FP8 KV 缓存的定并发与定显存预算压测](./figures/fp8-kv-benchmark-controls.png)

我会做两组压测。先固定请求长度分布、并发和批处理参数，比较两种精度的首 token 延迟、生成阶段 token 间隔和注意力算子耗时，查量化和反量化的成本。再固定显存预算，把并发逐级抬高，记录有效吞吐、缓存回收和失败率。若第一组延迟几乎没变，第二组才看到收益，首先要查节省的缓存是否让批调度容纳了更多活跃请求。是否能走原生 FP8 注意力路径还依赖实际设备和后端。

上线前用接近线上分布的数据校准缩放因子，单独检查长上下文和少见输入上的质量。如果需要比较不同后端，把各自的精度和配置记清楚，避免把 kernel 切换带来的变化归到缓存格式。 [vLLM 量化缓存文档](https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/)
<!-- BODY_END -->
