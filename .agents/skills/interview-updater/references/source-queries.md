# 算法岗面经检索模板

把 `{年月}` 替换为时间窗覆盖的年份或月份，再选具体的 `{方向词}` 与 `{人群词}`。每次查询用一个子方向或一组同义词，分别覆盖应届（含实习）与社招。检索日期与摘要用来定位候选，原帖可核实时间决定是否入选。

| 平台 | 模板 |
| --- | --- |
| 牛客 | `site:nowcoder.com/discuss {年月} {方向词} {人群词} 算法 面经` |
| 知乎 | `site:zhihu.com {年月} {方向词} {人群词} 面试 面经 算法工程师` |
| 掘金 | `site:juejin.cn {年月} {方向词} {人群词} 算法面试 复盘` |
| GitHub | `site:github.com {方向词} interview 面经 算法`，定位活跃且有社区使用的仓库，再查最近半年的相关 commit、issues 或讨论与原始时间 |

应届词组包括 `校招`、`实习`、`秋招`、`春招`、`应届`。社招词组包括 `社招`、`跳槽`、`资深`、`工作经验`、`一面 二面`。按上下文确认人群，轮次单独出现时不能当作人群证据。

## 大语言模型优先检索

默认先跑下面各组查询，每组单独换关键词，避免一次堆入整个训练部署链路。分别搭配校招、实习和社招关键词。核查各组命中后，再继续搜其他默认方向。对 RAG、Agent 和多模态应用的命中，按其实际面试考点归类。

| 方向 | 词组 |
| --- | --- |
| 大语言模型架构 | LLM、Decoder-only Transformer、稠密模型、MoE、专家路由、负载均衡、RoPE、RMSNorm、SwiGLU、长上下文 |
| 注意力架构 | Self-Attention、MHA、MQA、GQA、MLA、滑动窗口注意力、稀疏注意力、RoPE 外推、KV Cache、FlashAttention |
| 预训练（Pretrain） | Tokenizer、BPE、因果语言模型、语料清洗与去重、数据混比、序列打包、Scaling Law、续训 |
| 后训练（Post-training） | 指令对齐、SFT、偏好数据、奖励模型、RLHF、PPO、DPO、GRPO、可验证奖励、推理能力评估 |
| 微调 | 全量微调、SFT、LoRA、QLoRA、PEFT、Adapter、rank 与注入层、冻结策略、显存预算、权重合并 |
| 训练优化 | 分布式并行、数据并行、张量并行、流水线并行、专家并行、FSDP、ZeRO、混合精度、梯度累积、激活重计算、AdamW、学习率调度、算子 |
| 推理优化与部署 | vLLM、SGLang、TensorRT、TensorRT-LLM、Prefill/Decode 分离、连续批处理、PagedAttention、前缀缓存、投机解码、量化、吞吐、首 token 延迟、显存预算、服务压测 |
| 大模型开发与应用 | RAG、Agent、工具调用、检索与重排、上下文管理、评测与线上排错 |

例如，分别用 `MLA GQA KV Cache 校招`、`预训练 数据混比 实习`、`GRPO 奖励设计 社招`、`vLLM PD 分离 首 token 延迟 社招` 查询。对检索到的相关技术题再追查具体模型、版本和工程问题。

## 其他默认检索方向

完整批次同时覆盖以下方向。表中词组是起点，结果出现相关模型、任务或实现时，补搜其中文与英文名称。保留能核实的算法面试问题和追问。

| 方向 | 词组 |
| --- | --- |
| 图像生成（图片生成） | 文生图、图生图、图像编辑、Stable Diffusion、扩散模型、DiT、Flow Matching、ControlNet、CFG |
| 视频生成 | 文生视频、图生视频、视频编辑、Text-to-Video、Image-to-Video、Video Diffusion、时序一致性、时空注意力 |
| 目标检测 | 目标检测、小目标检测、YOLO、DETR、匹配与分配、NMS、mAP |
| 图像与视频分割 | 语义分割、实例分割、全景分割、视频目标分割、SAM、Mask2Former、mIoU |
| 计算机视觉（CV） | 传统视觉、检测、分割、多视角、3D、图像特征、CNN |
| 基础模型与网络 | Foundation Model、视觉基础模型、CNN、ResNet、ViT、Transformer、预训练 |
| 多模态 | 视觉语言模型、VLM、MLLM、统一多模态、视觉问答、图文检索、跨模态对齐、视觉编码器 |
| 对比学习 | Contrastive Learning、自监督表征、InfoNCE、CLIP、SimCLR、MoCo、正负样本构造 |
| LoRA 与参数高效微调 | LoRA、QLoRA、PEFT、Adapter、低秩适配、rank 选择、注入层、权重合并 |
| 强化学习 | Reinforcement Learning、MDP、DQN、Actor–Critic、PPO、奖励设计、RLHF、GRPO |
| 神经网络架构搜索 | 神经网络搜索、Neural Architecture Search、NAS、DARTS、搜索空间、权重共享、超网、硬件延迟 |
| NeRF 与 3D 视觉 | NeRF、神经辐射场、新视角合成、体渲染、位置编码、3D 重建、多视角几何、3D Gaussian Splatting |
| 机器学习与深度学习基础 | 机器学习、MLP、损失函数、优化器、统计学习、特征工程、分类评估 |
| 工程与基础 | 手撕算法、PyTorch、Python、C++、Linux、数学概率 |

例如，分别用 `图生视频 时序一致性 社招`、`LoRA 权重合并 实习`、`NeRF 体渲染 校招` 替换模板里的方向和人群，再根据命中内容追查具体问题。同一原帖覆盖多个方向时保留全部相关考点，来源仍按 URL 去重。

合并网页搜索、浏览器采集和用户投喂三路结果。把跟踪参数和片段去掉，以原帖 URL 去重，保留原帖发布与可见编辑日期做核对。时间窗按日闭区间，发布时间无法核实或在范围之外时丢弃。遇到登录或验证码，保留同一浏览器标签页，请用户完成验证后继续。对只有抱怨、薪资或身份八卦的帖子记为无有效考点。`raw-sources.json` 顶层使用 `{"sources": [...]}`。每条写入 `platform`、`url`、`title`、`publishedAt`、`audience` 和脱敏后的 `points`，可记录核实到的 `editedAt`。保留各平台候选、有效、去重与跳过数用于提案统计。
