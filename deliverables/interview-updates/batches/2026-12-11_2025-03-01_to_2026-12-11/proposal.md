# 算法面经发布提案 · 2025-03-01 至 2026-12-11

**已确认。新增 3 个知识点、补充 9 个原有条目。** 优先补大语言模型的架构、预训练与后训练、微调、推理优化和部署，同时补对比学习、检测选型、分割配合图像生成和视频生成管线。两篇 CSDN 文稿按专栏草稿准备。

## 来源与日期

检索区间为北京时间 **2025-03-01 至 2026-12-11**。首轮仅筛了 22 个链接，列出 16 篇帖子，样本明显偏窄。本轮在原站定向检索之外，新增三个目录回溯，按原帖链接去重。

| 核对范围 | 结果 |
| --- | --- |
| 面栈算法岗目录 | 目录报告 **839** 条，属于算法岗全目录口径。读到前 4 页、80 个不同卡片，目录填写的日期为 2026-09-26 至 2026-12-07，其中 20 张已取得原帖地址。后续分页未能访问。 [算法岗目录](https://mianstack.com/roles/algorithms/interviews/) |
| 大模型面经索引 | 全库 196 条，其中 118 条的索引日期落入窗口，从中保留 118 个具体候选帖地址。 [公开台账](https://raw.githubusercontent.com/Pyramiding/llm-interview-warehouse/main/data/interviews.json) |
| Agent 面经索引 | 全库 125 条，其中 113 条的索引日期落入窗口。剔除标明为聚合、参考资料或无法定位到具体帖子的条目后，保留 21 个直接候选地址。 [公开台账](https://raw.githubusercontent.com/Zchary1106/agent-interview-hub/main/data/interviews.json) |
| 去重后的候选原帖地址 | **178** 个，其中 157 个来自上述索引，其余由直接搜索及首轮记录补入。仍有链接等待核对首发日与正文，同一面试也可能有多帖。 |
| 已列入审阅的原帖 | **39** 篇（牛客 37、LeetCode Discuss 2），其中 **29** 篇核到发布日期（2025 年 15 篇、2026 年 14 篇），9 篇只核到编辑日，1 篇仅作题目线索。已核发布日期样本范围为 2025-03-04 至 2026-12-07。 |
| 写入批次结构化来源 | **11** 篇，明确校招或实习 8 篇（73%），社招或资深 3 篇（27%）。其余原帖用于选题、核对已有覆盖或记录待查线索。 |

目录条目和候选地址是检索工作量，发布日期和人群按原帖核对。少数原帖使用原站公开快照核对，日期依据已标在来源表和台账。编辑日、面试发生日和目录收录日各自保留。汇总贴按一篇计算，多个帖疑似同场时另作标记。候选地址及未逐帖核验的目录卡片可追溯。 [候选与核验台账](raw-sources.json)

### 正式采纳的原帖

| ID | 发布日期 | 人群 | 与提案相关的考点 | 来源 |
| --- | --- | --- | --- | --- |
| S01 | 2025-04-19 | 实习 | MLA 与 GRPO、LoRA 项目数据、参数与效果、向量检索、重排与跨季度表格缺证据 | [腾讯大模型（自然语言处理）实习面经](https://www.nowcoder.com/feed/main/detail/c8ddab6cf8ea467c9e4003c9256616cb) |
| S02 | 2025-07-17 | 社招／资深 | AUC、BERT 参数量、Q/K/V 和稀疏注意力、REINFORCE 基线、策略梯度、对比学习与蒸馏使用不同温度 | [抖音大模型社招三轮](https://www.nowcoder.com/feed/main/detail/94fed72f7ffe448889a72b8ad14abfa5) |
| S03 | 2025-12-30 | 校招 | RAG 项目如何做效果评估 | [快手 26 届校招大模型算法一面](https://www.nowcoder.com/feed/main/detail/b1da5731c34e4a3d99becef4f0a0c169) |
| S04 | 2026-01-29 | 实习 | 训练数据清洗和配比、主流语言模型结构与评测 | [字节大模型算法实习二面](https://www.nowcoder.com/feed/main/detail/53bab576e82e4e59b58af509d6a20ca6) |
| S05 | 2026-04-12 | 社招／资深 | 金融场景跨文档、跨表格检索、检索与生成分别评测 | [EPAM Systems 高级 AI 工程师](https://leetcode.com/discuss/post/7876633/) |
| S06 | 2026-05-13 | 实习 | 机器学习损失和业务评估、条件扩散的通俗解释 | [贝壳算法日常实习](https://www.nowcoder.com/feed/main/detail/462beebc28a14ec29f1635c9e483def8) |
| S07 | 2026-05-24 | 校招 | GRPO 同题样本全对或全错、过程监督与奖励设计、保持通用能力的评测 | [美团北斗大模型秋招算法岗](https://www.nowcoder.com/feed/main/detail/5a350d0aa51a4919be606348f9eed3ee) |
| S08 | 2025-07-27 | 社招／资深 | RAG 文档切块及幻觉排查、RAG 与微调的适用边界 | [大模型应用开发面经（五年经验）](https://www.nowcoder.com/feed/main/detail/129eaa1c20444651ac3b932e200d3da4) |
| S09 | 2025-10-19 | 实习 | LoRA 注入位置与初始化、自注意力与 ResNet | [Shopee 多模态大模型实习](https://www.nowcoder.com/feed/main/detail/a7bc823430d646cd876d46035eb0caa0) |
| S10 | 2025-11-01 | 校招 | GRPO 与 DeepSeek 奖励、训练数据构造流程、手写多头注意力 | [字节 26 届秋招大模型算法](https://www.nowcoder.com/feed/main/detail/029a292419294b4a8227acde5a00124b) |
| S11 | 2026-03-13 | 实习 | FP8 KV Cache 怎么配置、怎么定位对 prefill 吞吐的影响 | [字节 Data AI Infra 实习](https://www.nowcoder.com/feed/main/detail/bc33c3177416455e908affbb8d06d74c) |

S03 的日期与考点来自牛客公开索引快照。S06 正文所述面试发生于 2025-10-13 至 10-15，表中采用原帖发布日。S07 页面简写为 05-24，以同一原帖在公开索引中的完整日期核对。 [S07 日期旁证](https://mianstack.com/interview/mj-nc-2026-0434/)

### 辅助原帖

| ID | 页面日期与类型 | 核查口径 | 看到的技术问题 | 原帖 |
| --- | --- | --- | --- | --- |
| O01 | 2025-04-06（发布） | 原站快照显示完整日期，轮次可见，本轮校招或社招未单列 | 目标检测路线与候选框、检测方法如何比较 | [速腾聚创感知算法二面](https://www.nowcoder.com/discuss/738422713676468224) |
| O02 | 2025-06-04（发布） | 原帖显示完整日期，作者未声明此次是否社招 | CUDA 性能、模型服务与 vLLM 经历深挖 | [NVIDIA 推理岗位技术面](https://leetcode.com/discuss/post/6809037/nvidia-interview-experiencerejection-by-v0hgv/) |
| O03 | 2025-06-08（发布） | 原帖显示完整日期，本次招募阶段未单列 | DeepSeek MLA、R1、GRPO 与分布式 | [智谱大模型一面](https://www.nowcoder.com/feed/main/detail/e546ae199c7c417d88c9b468e42a6d50) |
| O04 | 2025-08-06（发布） | 原站公开快照同时显示日期和文字，直开有时只返回网页外壳，受众未标注 | CLIP、对比学习、LoRA、BLIP 以及视觉连接层 | [淘天多模态大模型面经](https://www.nowcoder.com/feed/main/detail/9a46afc53a6843ce8b7bd28eed3ca3f6) |
| O05 | 2025-09-27（编辑） | 原帖标记已编辑，首发日期未单独确认 | 微调过拟合、生成数据去重、十万量级词表的 Softmax | [快手 26 届校招大模型应用算法两轮](https://www.nowcoder.com/feed/main/detail/bc89e6d705794c81838dd48c4a46acd9) |
| O06 | 2026-02-12（编辑） | 原帖标记已编辑，早于该日的评论可见，首发日期未单独确认 | 图像质量评价、扩散生成与分割掩码如何接到同一流程 | [美图 CV 算法实习一面](https://www.nowcoder.com/feed/main/detail/e7089725feef4e1793878f041beb515c) |
| O07 | 2026-10-26（发布） | 原帖显示 10-26 17:23，正文写出 2026-10-26。同作者近同时另一贴为同场复盘 | vLLM 与 SGLang、前缀缓存、异构硬件、压测和性能归因 | [科大讯飞推理工程 AI Infra 一面](https://www.nowcoder.com/discuss/944282956095320064) |
| O08 | 2026-11-29（发布） | 原帖显示 11-29 11:46，面栈索引给出完整日期，原帖未注明人群 | 稀疏奖励、SFT 到 RL 的切换、LoRA 反传、vLLM 和 KV 缓存 | [腾讯大模型算法一二面](https://www.nowcoder.com/feed/main/detail/c46b16d3177a446fa0b04e19dfc2eb6c) |
| O09 | 2026-12-07（发布） | 原帖显示 12-07 10:02，面栈索引给出完整日期，原帖未注明人群 | CPT 能否跳过、数据贡献的验证、能力遗忘排查 | [蔚来大模型一面](https://www.nowcoder.com/feed/main/detail/e6c95924aefe4d85bcb32c4d6fefa8fd) |

O07 与另一个同作者、同日、同岗位且问题重叠的帖按一场计。O08、O09 的页面日期与公开索引交叉核对。 [O07 同场链接](https://www.nowcoder.com/discuss/944283905056665600) · [O08 日期旁证](https://mianstack.com/interview/mj-nc-2026-2611/) · [O09 日期旁证](https://mianstack.com/interview/mj-nc-2026-2805/)

### 扩搜补入的其他原帖

| ID | 原帖日期 | 核对到的问题和用途 | 原帖 |
| --- | --- | --- | --- |
| O10 | 2025-03-04（发布） | 注意力与 AI 平台研发 | [阿里云 AI 平台研发一面](https://www.nowcoder.com/feed/main/detail/7fa8ae2f1c2e42909e664dce6cbc8190) |
| O11 | 2025-03-05（编辑） | 多轮大模型与算法追问 | [字节、腾讯、小红书多轮面经](https://www.nowcoder.com/discuss/725486180468383744) |
| O12 | 2025-04-22（发布） | RoPE 外推、手写注意力、RAG 与全参微调项目 | [腾讯音乐大模型暑期实习](https://www.nowcoder.com/discuss/744319938189438976) |
| O13 | 2025-09-22（发布） | 如何选和对接视频生成模型、生成效果怎么评估 | [字节抖音直播一面](https://www.nowcoder.com/feed/main/detail/d91489fbaeda4bc69c7d3f19aa8d6df4) |
| O14 | 2025-11-11（发布） | 广告算法岗位复盘 | [字节广告算法中台秋招](https://www.nowcoder.com/feed/main/detail/aa2752aa21f94b8f8527b24ff820483d) |
| O15 | 2025-11-13（发布） | 用户画像、Agent 工具与工作流 | [字节懂车帝大模型日常实习](https://www.nowcoder.com/feed/main/detail/c9a565e394314f1bba946858778989db) |
| O16 | 2026-02-12（编辑） | 图像质量与美学评价、扩散生成的流程、生成、检测、修改的组合 | [美图秀秀 CV 实习二面](https://www.nowcoder.com/feed/main/detail/49b10e590b4944b2b2c7efa326f63dc4) |
| O17 | 2026-04-22（编辑） | 数字人的主体微调与参考图注入 | [阿里云多模态大模型暑期实习](https://www.nowcoder.com/feed/main/detail/c2e2058a1cb24c7ca5e21f32826179d8) |
| O18 | 2026-10-25（发布） | SID、冷启动、精排收敛 | [快手广告算法秋招](https://www.nowcoder.com/feed/main/detail/703eba8297cf4bef9edb6f2b9fd4f9cb) |
| O19 | 2026-11-02（编辑） | 数据筛选 | [字节大模型算法三面](https://www.nowcoder.com/discuss/946798743163088896) |
| O20 | 2026-11-02（发布） | 生成工具所在的 Agent 工作流工程 | [快手可灵专项 Agent Harness](https://www.nowcoder.com/discuss/946891033357381632) |
| O21 | 2026-11-07（编辑） | 推荐算法岗位复盘 | [美团到店推荐算法三面](https://www.nowcoder.com/discuss/948585871480025088) |
| O22 | 2026-11-12（发布） | 评测集、模型裁判与数据合成 | [阶跃星辰 AI 评测算法一面](https://www.nowcoder.com/feed/main/detail/68924c2475314c068f0bb31dc2b2a732) |
| O23 | 2026-11-14（发布） | 数据版本与回退 | [光轮 Data 二面](https://www.nowcoder.com/feed/main/detail/92e9aa18ff44479dab9570bb7361124b) |
| O24 | 2026-11-26（发布） | 输出正确性与 Agent 对照评测、GRPO 与 PPO | [面壁智能大模型评测算法实习二面](https://www.nowcoder.com/feed/main/detail/1cee5bf1915d42f091054916b4022650) |
| O25 | 2026-11-30（编辑） | 中期训练、SFT、强化学习 | [百度大模型算法二面](https://www.nowcoder.com/discuss/952267085965533184) |
| O26 | 2026-12-03（发布） | 视频生成链路优化、风格一致性与断点续跑 | [欢乐互娱 AI 应用后端两轮](https://www.nowcoder.com/feed/main/detail/00fa216bdbce4b32ae4f6a89dffe67c9) |
| O27 | 2026-12-08（编辑） | 多模态工作流与视频链路优化 | [万兴科技多模态实习](https://www.nowcoder.com/feed/main/detail/8740a3d8bf8644b7991b87dd7035e23f) |
| O28 | 04-23（编辑，年份待确认） | 原始问题涉及 3DGS，NeRF 出现在补写的比较答案中 | [2025 年实习与秋招图形引擎岗总结](https://www.nowcoder.com/discuss/876598384415563776) |

O16 和 O06 属同一作者的不同轮次。O24 的日期由面栈旁证。O25 的目录日期为 11-17，原帖显示 11-30 已编辑，保留两者的区别。O28 只取作者声明来自面试的原问题，NeRF 比较来自后补题解。 [O24 日期旁证](https://mianstack.com/interview/mj-nc-2026-2504/)

## 拟更新内容

| 序号 | 操作与章节 | 主题及落点 | 计划写入的内容 | 证据 |
| --- | --- | --- | --- | --- |
| 01 | 新增 · 04 | MLA 的低秩 KV 缓存与解耦 RoPE · `mla-latent-kv` | MLA 把需长期保存的键值表示压为共享潜变量，另存携带位置的 RoPE 键，并可将部分投影吸收到查询侧。 | S01、O03 |
| 02 | 补充 · 04 | LoRA 小样本的过拟合诊断 · `lora` | 用去重切分和固定评测拆开泄漏、超参过拟合以及通用能力回退。 | S01、S09、O05、O08 |
| 03 | 补充 · 04 | 对比学习和知识蒸馏里的温度 · `clip-blip` | 相似度检索用温度调节负样本竞争，知识蒸馏用温度调节教师分布的软化，二者的选择依赖训练目标。 | S02、O04 |
| 04 | 补充 · 05 | 目标检测选型的统一压测和小目标分桶 · `detector-error-analysis` | 在相同数据、输入尺寸与端到端计时口径下比较方案，通过目标尺寸和失败类型分桶定位精度差。 | O01 |
| 05 | 补充 · 06 | 分割掩码与扩散修复的对照实验 · `latent-inpainting` | 分割定位区域，扩散负责生成内容。通过人工掩码、预测掩码和不同补全器的组合分别归因。 | S06、O06 |
| 06 | 新增 · 07 | 继续预训练（CPT）与 SFT 的数据对照 · `llm-continued-pretraining` | 用同一底座比较直接 SFT 与领域语料续训后 SFT，分别量化域内收益、数据混比和通用能力回退。 | S04、O09，S10 提供相邻数据流水线题 |
| 07 | 新增 · 07 | GRPO 同组奖励相同与 DAPO 动态采样 · `grpo-uniform-reward-groups` | 同题采样组奖励全同会使中心化优势为零。要分清奖励未区分、任务太难或太易，并以有效组比例与算力预算衡量补采。 | S01、S07、S10、O03、O08，O24 为 GRPO 与 PPO 的相邻问题 |
| 08 | 补充 · 08 | 前缀缓存与 Prefill/Decode 分离的压测 · `paged-kv-serving` | 前缀复用减少重复 prefill，阶段分离隔离调度干扰，但引入路由、KV 传输和各阶段负载平衡的成本。 | O02、O07、O08 |
| 09 | 补充 · 08 | 超大词表分片算交叉熵 · `stable-softmax` | 跨词表分片先做全局最大值和指数和规约，只取目标 logit 与归一化常数，避免把完整词表拼回单卡。 | O05 |
| 10 | 补充 · 08 | 跨文档表格缺证据的 RAG 评估 · `retrieval-augmented-generation` | 同时衡量局部证据命中与整组证据齐备率。缺一季度、单位不一致或时间粒度不符时应返回清楚的缺项，并以完整证据测试区分切块和生成错误。 | S01、S03、S05、S08 |
| 11 | 补充 · 06 | 视频生成管线提速和一致性验收 · `long-video-consistency` | 固定脚本和预算，对照测视频生成各阶段耗时、跨片段一致性与失败重试成本。 | O13、O26、O27，O17 提供参考条件的相邻问题 |
| 12 | 补充 · 08 | FP8 KV Cache 的容量与推理压测 · `quantization` | 区分缓存容量、单请求延迟与并发吞吐，用定并发和定预算两组实验拆解 FP8 KV Cache 的收益。 | S11 |

- 检测选型和推理压测条目有原帖问题支持，但招聘类型未注明。章内的对照实验是拟写的技术回答，不当作原作者给出的标准答案。
- 图像生成条目把“条件扩散”和“如何使用分割掩码”串起来。S06 支持前者，O06 支持后者，图片修复、边界与保真测试是提案给出的回答。
- MLA 拟使用 [原创 2560×1440 缓存示意图](figures/mla-kv-cache-shape.png)。示意图只呈现内容潜变量和位置键两路存储关系，缓存数字按明确假设计算，不写成产品实测。另新增三张原创配图，分别讲清视频生成的调度依赖、GRPO 的组内奖励和 FP8 缓存的压测设计。 [DeepSeek-V2](https://arxiv.org/abs/2405.04434)

### 继续留在本站原条目的常见问题

12 章、236 个条目和 195 个已有追问均已纳入比对。以下问题沿用现有解答，拟增量只放进上表所列的新角度。

| 现有覆盖 | 本次证据 |
| --- | --- |
| 多头注意力、Q/K/V、MHA 与 GQA 的基本形式 | S02、O04、O05、O08 |
| Transformer 结构与解码温度 | S04、O05 |
| RMSNorm 与 LayerNorm | O05 |
| LoRA 低秩分解、注入层与合并 | S01、S09、O05、O08 |
| CLIP 双塔和 InfoNCE 基本形式 | O04 |
| 常规 SFT 与 PEFT 区分 | O05、O08 |
| PPO 与离线偏好优化的基础流程 | S01、S07、S10、O03、O08，O24 为 GRPO 与 PPO 的相邻问题 |
| PagedAttention 块表、连续批处理、推理指标定义 | O02、O07、O08 |
| RAG 基本流程、召回和重排 | S01、S03、S05 |
| 常用 AUC、分类指标以及高频手撕题 | S02、S06、O05 |

视频生成已找到原帖里的真实追问，拟补上表第 11 项。NeRF 查到 3DGS 图形引擎面经，NeRF 出现在整理者补写的答案里，本站 3DGS 与 NeRF 对照也已有覆盖。NAS 本轮仍缺可核对的独立原帖。后训练方向还核到面壁智能的 GRPO/PPO 对比题和百度中期训练题，先作为已有主题的证据。 [3DGS 图形引擎面经](https://www.nowcoder.com/discuss/876598384415563776) · [NAS 练习线索](https://riddlego.github.io/sgr-interview-300/study.html)

## CSDN 文稿预览

两篇文稿各有 6 个考点和 2 张图，公式用 LaTeX。原帖 URL 可在上方来源表和批次台账回查。技术核对另见 [DAPO 论文](https://arxiv.org/abs/2503.14476) · [继续预训练论文](https://arxiv.org/abs/2004.10964) · [vLLM Prefill 分离文档](https://docs.vllm.ai/en/latest/features/disagg_prefill/) · [vLLM FP8 缓存文档](https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/)。

| 本地预览 | 正文估算 | 内容 |
| --- | --- | --- |
| [算法面试——深度学习模型结构（二）](csdn-drafts/算法面试——深度学习模型结构（二）.md) | 约 2,622 字 · 6 个考点 · 2 张图 | MLA、LoRA、对比学习温度、检测选型、掩码与扩散、视频生成 |
| [算法面试——训练推理及优化（二）](csdn-drafts/算法面试——训练推理及优化（二）.md) | 约 2,974 字 · 6 个考点 · 2 张图 | CPT、GRPO 和 DAPO、部署压测、分片 Softmax、表格 RAG、FP8 KV 缓存 |

本批两个专题达阈值，「语言／框架／数学」本批暂未形成新条目。可查看 [单一事实源](batch.md) 与 [筛选及去重记录](raw-sources.json)。

## 发布范围

本站在隔离副本中基于 GitHub `main` 的基线构建与测试。提交范围为面经章节、图片、批次台账和两个缓存版本行。CSDN 的两篇文稿保存为「算法面试」专栏草稿，公开发布由作者复核后操作。

<!-- interview-updater:csdn-style:start -->
## CSDN 写作体检

### 算法面试——深度学习模型结构（二）

- 本篇未触发写作提示。

### 算法面试——训练推理及优化（二）

- 本篇未触发写作提示。
<!-- interview-updater:csdn-style:end -->
