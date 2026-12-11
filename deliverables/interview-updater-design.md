# 算法面经自动化检索、去重更新与双端分发方案（Codex 执行规范）

> 本文档是面向 Codex / 编码 Agent 的**可直接执行技术方案**。目标是在 `zhiqi-study`（斯文攸归站）项目中落地一套可长期复用的自定义 Skill（`interview-updater`）及确定性工具链，支持按指定时间范围从求职社区检索计算机算法岗面经（应届 + 社招），去重提炼知识点，经人工审阅确认后自动更新并推送本站，同时在 CSDN「算法面试」专栏下自动创建并保存对应专题的新文章草稿。

---

## 1. 项目上下文与核心目标

### 1.1 目标仓库与发布目标
- **本地仓库根目录**：`/Users/xiaowei/AICodingProjects/social/AIStudy/zhiqi-study`
- **远端仓库**：`https://github.com/XWalways/zhiqi-study.git`（分支 `main`，push 后由 `.github/workflows/deploy.yml` 自动执行 `npm run build && npm test` 并部署至 GitHub Pages）
- **本站面经模块路径**：`courses/computer/interview/`
- **CSDN 专栏地址**：`https://blog.csdn.net/qq_40624830/category_12985421.html`（专栏名：`算法面试`）

### 1.2 业务范围
- **时间范围**：每次触发由用户指定 `[start_date, end_date]`（例如 `2025-03-01` ~ `2026-12-11` 或“最近 1 个月”），严格按原帖真实发布/编辑时间过滤。
- **目标人群**：计算机算法岗 **应届校招（含实习）+ 社招** 全覆盖。
- **目标方向**：
  - 计算机视觉（CV：检测/分割/多视角/3D/传统视觉/基础 CNN）
  - 机器学习与深度学习基础（MLP / 优化 / 统计学习 / 评估 / 特征与数据）
  - 多模态与生成模型（VLM / MLLM / Diffusion / Flow Matching / DiT / 视频生成 / 统一多模态）
  - 大模型训练、开发与部署（Pretrain / SFT / RLHF / DPO / GRPO / Agent / RAG / 分布式并行 / vLLM / SGLang / TensorRT / 量化 / 算子与系统性能）
  - 算法岗高频工程与基础（数据结构手撕高频思想 / PyTorch / Python / C++ / Linux / 数学概率）

### 1.3 自动化边界（已确认）
1. **人工审阅闸口（必须保留）**：完成检索、提炼、去重、配图准备后，先输出《增量更新提案（`proposal.md`）》等待用户确认。未经确认，**禁止**修改正式章节 JSON、**禁止** `git push`、**禁止**写入 CSDN。
2. **本站发布**：用户审阅确认后，**全自动**执行：`编译入库 → 静态预检 → 更新缓存版本 → npm run build → npm test → 白名单 git add → git commit → git push`。
3. **CSDN 发布**：用户审阅确认后，通过浏览器自动化打开 CSDN Markdown 编辑器，**自动填入标题、正文、上传配图至 CSDN 图床、选择「算法面试」专栏/标签/摘要，并点击「保存草稿」**（不直接点公开发布），完成后汇报草稿标题与预览信息供用户复核发布。
4. **配图策略**：
   - **优先检索复用**：优先从 arXiv 论文、官方 GitHub 仓库或高质量技术社区获取清晰原图，去除隐私/水印/EXIF 后规范化命名复用；
   - **按需高清生成**：找不到合适清晰图时，生成 **至少 2K 高清图（宽度 ≥ 2560px，推荐 2560×1440 或 3840×2160 PNG）**；
   - **双端同步**：新增配图同时入库本站 `courses/computer/interview/figures/` 与上传至 CSDN 草稿。
5. **Skill 存放与全局同步**：
   - **规范主源（Git 托管）**：`<repo>/.agents/skills/interview-updater/`
   - **全局同步（任意会话可调用）**：通过同步脚本创建软链接至以下 3 个全局目录（与本机现有 `agent-cast` 软链模式一致）：
     - `~/.agents/skills/interview-updater`
     - `~/.gemini/config/skills/interview-updater`
     - `~/.codex/skills/interview-updater`

---

## 2. 仓库现状与不可破坏的工程红线

Codex 在实现任何脚本或修改任何文件时，**必须严格遵守以下既有约束**：

1. **根 `package.json` 保持零依赖**：
   - `.github/workflows/deploy.yml` 直接运行 `npm run build` 和 `npm test`，**不执行 `npm install`**。
   - 因此 `scripts/build.mjs` 和 `tests/*.test.cjs` 只能使用 Node.js 22 内置模块。
   - 离线编译依赖（如 `katex` 用于 LaTeX→MathML 转换）必须隔离在 `.agents/skills/interview-updater/tools/package.json` 内，**绝不可污染根目录 `package.json`**。
   - 注：本机 Node 路径为 `/opt/homebrew/bin/node` 或 `~/.nvm/versions/node/v22.22.1/bin/node`，脚本内应兼容 PATH 与常见 Node 路径查找。
2. **既有 12 章结构（共 219 个 sections）**：
   - 路径：`courses/computer/interview/chapters/01-lessons.json` ~ `12-lessons.json`。
   - `course.json` 中 `readingOnly: true`，`chapters.length === 12`（测试硬校验 `assert.equal(course.chapters.length, 12)`，不可随意增删章数，新知识点归入对应章节）。
3. **章节 JSON 结构与 `mindmap` 强一致**：
   - 每个章节文件包含 `{ title, subtitle, sections, mindmap }`。
   - `tests/interview.test.cjs` 强校验：`lessons.mindmap.map(b => b.target)` 必须与 `lessons.sections.map(s => s.id)` **顺序与集合完全一致**。
   - 每个 `section.id` 必须在全 12 章内全局唯一，使用小写 kebab-case（`^[a-z0-9-]+$`）。
   - 每个 `section` 必须有非空 `title`、`summary`、`bodyHtml`，且去除 HTML 标签后的纯文本长度 `>= 100`。
4. **HTML、数学公式与代码规范**（校验见 `tests/interview.test.cjs` 与 `src/app.js` 的 `enhanceInterviewBody`）：
   - **数学公式**：
     - 块级公式：`<div class="interview-equation" tabindex="0" role="group" aria-label="公式"><math xmlns="http://www.w3.org/1998/Math/MathML" display="block">...<annotation encoding="application/x-tex">...</annotation></math></div>`
     - 行内公式：`<span class="interview-inline-math"><math xmlns="http://www.w3.org/1998/Math/MathML">...<annotation encoding="application/x-tex">...</annotation></math></span>`
     - 使用 KaTeX `renderToString(tex, { output: 'mathml', displayMode })` 生成，确保与既有章节完全一致。
   - **代码块**：禁止裸 `<pre>`，所有代码块必须为 `<pre><code class="language-<lang>">...</code></pre>`（如 `language-python`、`language-cpp`、`language-bash`、`language-text`）。
   - **追问与延伸约定（触发前端自动美化）**：
     - 合并到已有条目的追问必须使用：`<h5 id="<section-id>-supplement-<n>" class="lesson-detail">面试追问 · <问题></h5>`（`id` 在当前 `section` 内必须唯一，且包含“追问”二字会被 `app.js` 自动加 `.is-followup-heading`）。
     - 单个短提示段落可用 `<p>面试追问：...</p>` 或 `<p>版本例外：...</p>`（前端自动渲染为 `.interview-callout`）。
     - 相关知识点行必须为：`<p>相关知识点 · <a href="./XX.html#topic-id">标题</a> · <a href="./YY.html#topic-id2">标题2</a></p>`（前端自动渲染为 `.interview-related` 胶囊；且 `href="./XX.html#topic-id"` 必须指向真实存在的章节与 section ID）。
   - **禁止内容正则**：任何 `bodyHtml` 均不得匹配 `/blog\.csdn\.net|CC BY-SA|wwxxalways|<script\b|<iframe\b/i`。
5. **配图规范**：
   - 文件存放：`courses/computer/interview/figures/<name>`，文件名必须匹配 `^[a-z0-9-]+\.(png|jpeg|jpg|webp|gif)$`。
   - 引用格式（必须精确匹配测试正则）：
     ```html
     <figure class="lesson-figure interview-figure"><a href="./figures/<name>" target="_blank" rel="noopener" aria-label="打开原图：<caption文本>"><img src="./figures/<name>" alt="<caption文本>" loading="lazy" decoding="async" width="<W>" height="<H>"></a><figcaption><caption文本></figcaption></figure>
     ```
   - `figures/` 目录下**不能有任何未被引用的孤立图片**（`tests/interview.test.cjs` 强校验 `dist/.../figures` 文件集合与页面引用集合完全相等）。
   - 既有 23 张生成图的 4K 校验清单保留不变；新生成图须满足宽度 **≥ 2560px（2K+）**。
6. **`source-coverage.json` 历史基线不可破坏**：
   - `tests/interview.test.cjs` 对以下历史数量有精确断言，**禁止修改**：
     - `coverage.local.topics.length === 163`
     - `coverage.blog.flatMap(a => a.topics).length === 130`
     - `coverage.figures.local.length === 61`
     - `coverage.figures.blog.length === 61`
     - `coverage.attachmentReview.files.length === 15`
   - 新增面经批次统一写入**新顶层字段 `communityBatches: []`**，且 `source-coverage.json` 永远不复制到 `dist/`。
7. **缓存版本号更新**：
   - `scripts/build.mjs` 中 `chapterVersions['computer/interview']`（当前 `'?v=interview-6'`）与 `src/sw.js` 中 `CACHE_NAME`（当前 `'zhiqi-study-v15'`）应在正式发布面经更新时递增（如 `interview-7`、`zhiqi-study-v16`），防止旧 PWA 缓存挡住新内容。
8. **Git 安全提交原则**：
   - 自动 `git commit && git push` 时**严禁使用 `git add -A` 或 `git add .`**，必须仅暂存本次面经更新明确改动的文件白名单（章节 JSON、新增 figures、`source-coverage.json`、`scripts/build.mjs`、`src/sw.js`、`tests/interview.test.cjs`、Skill 配置与批次产物），避免把用户工作区其他未完成改动误推到 `main`。

---

## 3. 目录架构与文件清单

Codex 需在仓库内创建如下结构：

```text
zhiqi-study/
├── .agents/
│   └── skills/
│       └── interview-updater/                  # [规范主源，纳入 Git 管理]
│           ├── SKILL.md                        # Skill 入口定义与 5 阶段 SOP
│           ├── references/
│           │   ├── csdn-column-map.json        # CSDN 专栏现有文章、章节映射与序号台账
│           │   ├── site-style-guide.md         # 本站面经编写、去重、公式、配图与去隐私规范
│           │   └── source-queries.md           # 多平台检索模板（牛客/知乎/GitHub/掘金）与方向词表
│           ├── scripts/
│           │   ├── export-index.mjs            # 导出全站 12 章知识点与追问紧凑索引
│           │   ├── compile-batch.mjs           # 单一事实源 batch.md → 本站 patch + CSDN MD 草稿
│           │   ├── validate-batch.mjs          # 入库前静态合规检查（公式/代码/图片/禁止词/锚点）
│           │   ├── publish-site.mjs            # 审阅通过后落盘 + bump 版本 + build + test + git push
│           │   └── sync-skill.sh               # 软链同步到 ~/.agents / ~/.gemini/config / ~/.codex
│           └── tools/
│               └── package.json                # 隔离的离线依赖（katex、marked 等；node_modules 被忽略）
│
├── deliverables/
│   └── interview-updates/                      # [批次产物与状态台账，不进入 dist/]
│       ├── seen-sources.json                   # 已扫描面经 URL 去重台账
│       ├── pending-csdn-pool.json              # 未达独立成篇阈值的 CSDN 暂存条目池
│       └── batches/
│           └── <YYYY-MM-DD>_<start>_to_<end>/  # 每次更新独立目录
│               ├── raw-sources.json            # 检索命中的面经元信息与原始要点摘录
│               ├── proposal.md                 # 阶段 3 产出：供用户审阅的《增量更新提案》
│               ├── batch.md                    # 单一事实源：结构化增量 Markdown
│               ├── figures/                    # 本批次新增/复用的规范化图片
│               ├── csdn-drafts/                # 编译生成的 CSDN 专用 Markdown（LaTeX 保留）
│               │   └── 算法面试——<专题>（二）.md
│               └── publish-manifest.json       # 本次落盘文件清单与 CSDN 草稿状态记录
│
├── courses/computer/interview/
│   ├── source-coverage.json                    # 新增顶层字段 communityBatches: []
│   ├── chapters/01-lessons.json .. 12-lessons.json
│   └── figures/
│
└── tests/
    ├── interview.test.cjs                      # 增量补充 communityBatches 校验（不破历史断言）
    └── interview-updater.test.cjs              # 新增：针对工具链各脚本的自动化单元测试
```

---

## 4. 核心数据结构与 Schema 规范

### 4.1 `references/csdn-column-map.json`（已对齐用户现有 3 篇文章）

```json
{
  "column": {
    "name": "算法面试",
    "id": "12985421",
    "url": "https://blog.csdn.net/qq_40624830/category_12985421.html",
    "editorUrl": "https://editor.csdn.net/md/",
    "authorId": "qq_40624830"
  },
  "naming": {
    "prefix": "算法面试——",
    "serialFormat": "（{cnNum}）",
    "cnNumbers": ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"]
  },
  "thresholds": {
    "minTopicsPerArticle": 5,
    "minCharsPerArticle": 3000,
    "allowForceCreate": true
  },
  "tracks": [
    {
      "id": "model-arch",
      "topicName": "深度学习模型结构",
      "description": "CNN/传统视觉/机器学习模型、Transformer、LLM 架构、多模态 VLM/MLLM、目标检测与分割、生成与扩散模型架构",
      "chapters": ["02", "03", "04", "05", "06"],
      "nextSerial": 2,
      "articles": [
        {
          "serial": 1,
          "title": "算法面试——深度学习模型结构",
          "url": "https://blog.csdn.net/qq_40624830/article/details/148593507",
          "publishedAt": "2025-06-11",
          "status": "published"
        }
      ]
    },
    {
      "id": "train-infer-opt",
      "topicName": "训练推理及优化",
      "description": "预训练/SFT/RLHF/GRPO、训练稳定性与评估、分布式并行、推理加速（vLLM/KV Cache/PD分离/投机采样）、模型量化与部署优化、扩散采样加速",
      "chapters": ["07", "08"],
      "secondaryChapters": ["06"],
      "nextSerial": 2,
      "articles": [
        {
          "serial": 1,
          "title": "算法面试——训练推理及优化",
          "url": "https://blog.csdn.net/qq_40624830/article/details/148593966",
          "publishedAt": "2025-06-11",
          "status": "published"
        }
      ]
    },
    {
      "id": "lang-framework-math",
      "topicName": "语言/框架/数学",
      "description": "高频数据结构与算法思想、PyTorch 框架机制、Python、C++ 与 Linux 系统、Git 与 Docker、数学与概率",
      "chapters": ["01", "09", "10", "11", "12"],
      "secondaryChapters": ["08"],
      "nextSerial": 2,
      "articles": [
        {
          "serial": 1,
          "title": "算法面试——语言/框架/数学",
          "url": "https://blog.csdn.net/qq_40624830/article/details/148659969",
          "publishedAt": "2025-06-14",
          "status": "published"
        }
      ]
    }
  ]
}
```

**专题编号与拆分规则**：
- 当某个 `track` 在本次批次（加上 `pending-csdn-pool.json` 中该专题的暂存条目）达到阈值（`>= 5` 个新增/实质扩充考点 或 `>= 3000` 字）时，生成新文章：`算法面试——<topicName>（<cnNumbers[nextSerial]>）`，例如：
  - `算法面试——深度学习模型结构（二）`
  - `算法面试——训练推理及优化（二）`
  - `算法面试——语言/框架/数学（二）`
- 若单次批次中某一细分方向体量特别大（例如大模型后训练或 Agent 单独超过 12 题），允许在 `proposal.md` 中建议拆分或新增 `track`，用户同意后写入 `csdn-column-map.json`。
- 草稿保存成功后，在 `articles` 中追加一条 `{ serial, title, draftPath, status: "draft", createdAt }`；`nextSerial` 在草稿创建后即预留递增（或在用户确认废弃草稿时回退），避免重复占号。

---

### 4.2 单一事实源 `batch.md` 格式规范

为了保证 `compile-batch.mjs` 能**零歧义、确定性地**同时编译本站 HTML/MathML 和 CSDN Markdown，`batch.md` 采用「全局 YAML Frontmatter + `=== ITEM ===` 分隔的结构化条目块」格式：

```markdown
---
batchId: "2026-12-11_2025-03-01_to_2026-12-11"
dateRange:
  start: "2025-03-01"
  end: "2026-12-11"
directions: ["CV", "MLP", "Multimodal", "LLM-Train-Deploy"]
audiences: ["campus", "experienced"]
createdAt: "2026-12-11T15:00:00+08:00"
---

=== ITEM ===
```yaml
action: new                          # new | enrich
chapter: "04"                        # 01..12
sectionId: "deepseek-mla"            # new 时为新唯一 ID；enrich 时为既有 section.id
csdnTrack: "model-arch"              # model-arch | train-infer-opt | lang-framework-math
title: "MLA（Multi-Head Latent Attention）与 KV Cache 压缩"
mindmapLabel: "MLA 与 KV Cache 压缩"  # 仅 action=new 时必填
summary: "MLA 通过低秩键值联合压缩减少 KV Cache 显存占用，并通过矩阵吸收和解耦 RoPE 保持推理速度与位置表达。"
supplementHeading: ""                # 仅 action=enrich 时必填，例如："面试追问 · GRPO 与 PPO 在显存与奖励建模上的差异？"
frequency: 6                         # 本批次检索到提及该考点的独立面经数
audiences: ["campus", "experienced"]
sources:
  - platform: "nowcoder"
    url: "https://www.nowcoder.com/discuss/..."
    publishedAt: "2026-03-18"
    audience: "campus"
figures:
  - asset: "deepseek-mla-architecture.png"
    caption: "MHA、GQA、MQA 与 MLA 的 KV 缓存结构及低秩压缩对比"
    originType: "paper"              # paper | github | community | generated
    originUrl: "https://arxiv.org/abs/2405.04434"
    licenseNote: "arXiv paper figure, cleaned & de-identified"
    width: 2800
    height: 1420
related:
  - chapter: "04"
    topic: "grouped-query-attention"
    label: "Grouped-Query Attention（GQA）"
  - chapter: "08"
    topic: "paged-kv-serving"
    label: "PagedAttention 与 KV Cache 服务"
```

<!-- BODY_START -->
![MHA、GQA、MQA 与 MLA 的 KV 缓存结构及低秩压缩对比](./figures/deepseek-mla-architecture.png)

**核心动机**：标准 MHA 与 GQA 在长上下文推理时 KV Cache 占用巨大。MLA 将键和值联合投影到低维潜在向量 $c_t^{KV} \in \mathbb{R}^{d_c}$，推理阶段只需缓存压缩后的潜在向量：

$$
c_t^{KV} = W^{DKV} h_t, \quad k_t^C = W^{UK} c_t^{KV}, \quad v_t^C = W^{UV} c_t^{KV}
$$

##### 矩阵吸收（Weight Absorption）如何避免推理时显式解压？
...

```python
# 简化的 MLA 潜在压缩伪代码
...
```

面试追问：为什么 MLA 要把 RoPE 单独解耦（Decoupled RoPE），而不是直接对压缩后的 $k_t^C$ 施加旋转位置编码？

解耦后，位置相关分量 $k_t^R$ 与内容分量 $k_t^C$ 拆开拼接；若直接对 $k_t^C$ 施加依赖相对位置的旋转矩阵 $R_{t}$，则 $W^{UK}$ 无法与 $W^{Q}$ 提前做线性矩阵吸收。
<!-- BODY_END -->
```

**编译双端规则（`compile-batch.mjs` 实现要点）**：
1. **编译到本站（`courses/computer/interview/chapters/XX-lessons.json`）**：
   - 将正文中的块级 `$$...$$` 经 KaTeX (`output: 'mathml', displayMode: true`) 转为 `<div class="interview-equation" tabindex="0" role="group" aria-label="公式"><math ...>...</math></div>`。
   - 将行内 `$...$`（避开代码块内 `$` 与转义 `\$`）经 KaTeX (`output: 'mathml', displayMode: false`) 转为 `<span class="interview-inline-math"><math ...>...</math></span>`。
   - 将图片语法 `![alt](./figures/<name>)` 替换为严格符合测试正则的 `<figure class="lesson-figure interview-figure"><a href="./figures/<name>" target="_blank" rel="noopener" aria-label="打开原图：<alt>"><img src="./figures/<name>" alt="<alt>" loading="lazy" decoding="async" width="<W>" height="<H>"></a><figcaption><alt></figcaption></figure>`（宽高自动从图片文件头读取验证）。
   - 所有围栏代码块必须显式带语言标识；无语言标识时默认回退为 `language-text` 或报错提示。
   - 若 `related` 非空，在正文末尾自动拼接：`<p>相关知识点 · <a href="./XX.html#topic">label</a> ...</p>`。
   - `action: new`：追加到目标章 `sections` 末尾，并同步向 `mindmap` 追加 `{ label: mindmapLabel || title, target: sectionId }`。
   - `action: enrich`：定位目标章 `sectionId`，自动计算下一个可用序号 `N`（扫描现有 `id="<sectionId>-supplement-<k>"` 取 `max + 1`），追加 `<h5 id="<sectionId>-supplement-<N>" class="lesson-detail"><supplementHeading></h5>\n<compiledBodyHtml>`。
2. **编译到 CSDN（`deliverables/interview-updates/batches/<batchId>/csdn-drafts/<articleTitle>.md`）**：
   - 保留原始 Markdown 与标准 LaTeX（`$...$` / `$$...$$`），确保 CSDN KaTeX 正常渲染。
   - 自动生成文章头部元信息注释（标题、专栏、建议标签、摘要）+ 目录导读（含时间范围与本次新增知识点概览，不泄露个人站点私有路径或源帖隐私）。
   - 对于 `action: new` 项，输出为 `## <title>` + 摘要引用块 `> **速记**：<summary>` + 正文；对于 `action: enrich` 项，输出为 `## <原题标题>（补充：<追问简题>）` + 正文。
   - 图片路径先保留相对路径 `./figures/<name>` 并附带一张 `image-upload-map.json` 清单，供浏览器阶段自动上传 CSDN 图床并替换为真实 `https://i-blog.csdnimg.cn/...` URL。
   - 移除本站站内相对链接（如 `./04.html#...` 转为纯文本「相关知识点：XXX」），确保 CSDN 中无死链。

---

### 4.3 `source-coverage.json` 增量扩展 Schema

保持原有 `local`、`blog`、`figures`、`attachmentReview` 完全不变，在顶层新增 `communityBatches` 数组：

```json
"communityBatches": [
  {
    "batchId": "2026-12-11_2025-03-01_to_2026-12-11",
    "dateRange": { "start": "2025-03-01", "end": "2026-12-11" },
    "appliedAt": "2026-12-11T16:20:00+08:00",
    "sourcesScanned": 42,
    "entries": [
      {
        "action": "new",
        "chapter": "04",
        "topic": "deepseek-mla",
        "csdnTrack": "model-arch",
        "csdnArticleTitle": "算法面试——深度学习模型结构（二）",
        "frequency": 6,
        "audiences": ["campus", "experienced"],
        "sources": [
          { "platform": "nowcoder", "url": "https://www.nowcoder.com/discuss/...", "publishedAt": "2026-03-18" }
        ]
      }
    ],
    "figures": [
      {
        "topic": "deepseek-mla",
        "asset": "deepseek-mla-architecture.png",
        "originType": "paper",
        "originUrl": "https://arxiv.org/abs/2405.04434",
        "width": 2800,
        "height": 1420
      }
    ]
  }
]
```

### 4.4 `deliverables/interview-updates/seen-sources.json` Schema

```json
{
  "updatedAt": "2026-12-11T16:20:00+08:00",
  "sources": {
    "https://www.nowcoder.com/discuss/123456": {
      "platform": "nowcoder",
      "title": "某大厂多模态算法一面二面凉经/OC面经",
      "publishedAt": "2026-04-12",
      "audience": "campus",
      "firstSeenBatch": "2026-12-11_2025-03-01_to_2026-12-11",
      "status": "processed"
    }
  }
}
```

---

## 5. 五阶段 Skill SOP 详细规范（写入 `SKILL.md`）

`SKILL.md` 顶部 Frontmatter 与核心指令要点如下：

- **name**: `interview-updater`
- **description**: 按时间范围检索计算机算法岗面经（CV/MLP/多模态/大模型训练开发部署，应届+社招），去重提炼知识点，经用户审阅后自动更新并推送 `zhiqi-study` 斯文攸归站面经模块，并同步在 CSDN「算法面试」专栏生成和保存草稿。
- **默认工作仓库**：`/Users/xiaowei/AICodingProjects/social/AIStudy/zhiqi-study`（当从其他任意工作区通过全局 Skill 触发时，自动定位到该仓库路径操作，无需用户重复说明）。

### 阶段 1：参数解析与多源时间窗检索
1. 解析用户输入：
   - `start_date` / `end_date`（缺省时提示确认，默认起点取上一次 `communityBatches` 的 `end_date`，若无历史批次则取 `2025-03-01`）。
   - 方向过滤（默认全选：CV / MLP / 多模态 / 大模型训练开发部署）。
   - 人群（默认全选：应届 + 社招）。
   - 额外投喂（用户直接附带的 URL 或本地 MD 文件）。
2. 读取 `deliverables/interview-updates/seen-sources.json` 加载已扫描 URL 集合。
3. **三通道并行检索**（关键词模板见 `references/source-queries.md`）：
   - **通道 A（Web 定向搜索）**：分方向 + 年份/月份 + 岗位标签，检索 `site:nowcoder.com/discuss`、`site:zhihu.com`、`site:juejin.cn`、`site:github.com`（高星开源 LLM/CV 面经仓近半年 commit/issues）。
   - **通道 B（内置浏览器采集）**：对牛客搜索页/精选帖、需要展开或登录查看详情的页面，使用浏览器访问并提取真实发布时间与完整正文；若遇到登录墙或人机验证码，**立即暂停并请用户手动完成一次验证/登录，严禁绕过验证码或反爬限制**。
   - **通道 C（用户投喂）**：解析用户提供的链接/文件。
4. **严格时间过滤与脱敏清洗**：
   - 丢弃无法核实时间或发布时间不在 `[start_date, end_date]` 内的帖子；
   - 丢弃纯吐槽/薪资/无技术问题的帖子；
   - 去除发帖人昵称、个人学校/项目机密、具体部门八卦，仅保留技术问题、追问链、考察方向与应届/社招属性；
   - 将命中列表写入 `batches/<batchId>/raw-sources.json`。

### 阶段 2：全站索引对比、知识点提炼与去重
1. 执行 `node .agents/skills/interview-updater/scripts/export-index.mjs` 生成全站 12 章最新知识点与追问索引。
2. 对 `raw-sources.json` 中的所有问题按技术主题聚类，统计跨帖出现频次（`frequency`），并逐一对照全站索引判定：
   - **`SKIP`**：全站已有完整覆盖且无新追问/版本演进 → 仅记录统计，不写入 `batch.md`。
   - **`ENRICH`**：全站已有对应 `sectionId`，但面经出现了高频新追问、2025–2026 新演进或工程排错细节 → 标为 `action: enrich`，指定目标 `sectionId` 与 `supplementHeading`。
   - **`NEW`**：全站空白的高价值考点 → 标为 `action: new`，归类至最合适的章（`01`~`12`）与 `csdnTrack`。
3. **高质量知识撰写标准**（写入 `references/site-style-guide.md`）：
   - 严禁“只列问题不写答案”或“一句话敷衍”；
   - 每个 `NEW` 知识点包含：一句话速记（`summary`）→ 核心动机/原理 → 关键数学推导或流程 → 典型代码/伪代码（若适用）→ 面试追问与工程取舍 → 相关站内知识点内链；
   - 严谨核对技术事实与版本演进（例如 DeepSeek/Qwen/Llama/vLLM/PyTorch 新特性），不编造公式或指标。

### 阶段 3：配图检索、去隐私清洗与 2K+ 按需生成
针对架构复杂、流程抽象的新考点（如 MLA、GRPO、PD 分离、Flow Matching、VLM 动态分辨率等）：
1. **优先检索复用**：
   - 优先顺序：`arXiv 论文原图` > `官方 GitHub README/docs 图` > `高质量开源社区技术架构图`。
   - 下载原图后必须做 **4 项检查与清洗**：
     1. 清晰度检查（避免模糊小图）；
     2. 隐私与水印检查（不得包含博客昵称水印、个人截图信息、未脱敏敏感内容）；
     3. 清除 EXIF/元数据；
     4. 转为 `png/jpg/webp`，命名为 `[a-z0-9-]+\.(png|jpg|jpeg|webp)` 存入 `batches/<batchId>/figures/`，并在 `batch.md` 记录 `originType`、`originUrl`、`width`、`height`。
2. **按需生成 ≥ 2K 高清图**：
   - 若论文/社区找不到清晰适配图，则生成高清示意图：
     - **硬性分辨率要求**：宽度 **≥ 2560px**（推荐 2K `2560×1440` 或 4K `3840×2160` PNG，对齐本站现有 4K 图清晰度）；
     - 生成方式：优先通过 SVG → 高清光栅化（或无头浏览器截图 / Python Pillow / Matplotlib / 内置图像生成能力）产出白底或浅色学术工程风矢量级清晰架构图，确保中文标注清晰不重叠、无乱码。
   - 所有配图均同步用于本站 `courses/computer/interview/figures/` 与 CSDN 草稿上传。

### 阶段 4：编写 `batch.md`、预检与人工审阅闸口
1. 将所有 `NEW` / `ENRICH` 条目写入 `batches/<batchId>/batch.md`。
2. 运行 dry-run 编译与预检：
   - `node .agents/skills/interview-updater/scripts/compile-batch.mjs --batch <batchDir> --dry-run`
   - `node .agents/skills/interview-updater/scripts/validate-batch.mjs --batch <batchDir>`
   - 确保 0 报错（公式解析正常、图片尺寸与引用合法、无禁止词、跨章链接有效、生成图宽 ≥ 2560px）。
3. 生成 `batches/<batchId>/proposal.md` 展示给用户审阅，包含：
   - **采集摘要**：时间范围、各平台命中与有效帖子数、应届/社招占比；
   - **高频已覆盖 Top 10（SKIP）**：展示哪些老考点依旧高频（供复习参考）；
   - **新增知识点表（NEW）**：序号 / 章节 / `sectionId` / 标题 / 频次 / 配图来源（复用 or 2K+ 生成）；
   - **补充追问表（ENRICH）**：目标章节 / 原知识点 / 新增追问标题；
   - **拟建 CSDN 专栏草稿清单**：文章标题（如 `算法面试——训练推理及优化（二）`）、字数预估、包含考点列表、未达阈值暂存池说明。
4. **停止并等待用户确认**（支持用户提出“删掉某几条 / 调整某条归属章节 / 某篇 CSDN 强制成篇”等微调意见后再进入阶段 5）。

### 阶段 5A：审阅通过后自动更新并推送本站
执行 `node .agents/skills/interview-updater/scripts/publish-site.mjs --batch <batchDir>`，内部按顺序执行：
1. **检查 Git 状态**：确认当前在 `main` 分支；检查工作区是否存在与本次白名单冲突的脏文件（若目标 JSON 有未提交改动则中止并提醒，避免覆盖）。
2. **落盘变更**：
   - 写入更新后的 `courses/computer/interview/chapters/XX-lessons.json`；
   - 复制本批次配图到 `courses/computer/interview/figures/`；
   - 向 `courses/computer/interview/source-coverage.json` 的 `communityBatches` 追加本批次审计记录；
   - 更新 `deliverables/interview-updates/seen-sources.json` 与 `pending-csdn-pool.json`；
   - 导出 CSDN 专用 Markdown 到 `batches/<batchId>/csdn-drafts/`。
3. **自动递增缓存版本**：
   - `scripts/build.mjs`：`?v=interview-N` → `?v=interview-(N+1)`；
   - `src/sw.js`：`zhiqi-study-vM` → `zhiqi-study-v(M+1)`。
4. **构建与全量测试**：
   - 执行 `npm run build && npm test`；任一失败则自动回滚本次修改并报告详细错误，绝不推送。
5. **白名单提交与推送**：
   - 仅 `git add` 本次涉及的白名单文件（`courses/computer/interview/...`、`scripts/build.mjs`、`src/sw.js`、`deliverables/interview-updates/...`、`tests/interview.test.cjs`）；
   - `git commit -m "content(interview): update <start>~<end> (+<N> topics, +<M> enrichments)"`；
   - `git push origin main`；
   - 返回 commit SHA 与 GitHub Actions 部署链接提醒。

### 阶段 5B：自动填报 CSDN 专栏并保存草稿
对 `batches/<batchId>/csdn-drafts/` 中生成的每篇待建文章（满足成篇阈值或用户指定强制成篇）：
1. 通过内置浏览器打开 `https://editor.csdn.net/md/`。
2. **登录态检查**：若页面跳转登录页或出现人机验证，暂停提示用户在浏览器面板完成登录/验证，用户回复后在**同一标签页**继续。
3. **上传本地配图到 CSDN 图床**：
   - 若文章包含 `./figures/<name>` 图片，先利用编辑器图片上传入口逐张上传，从返回的图床 URL（如 `https://i-blog.csdnimg.cn/...`）替换 Markdown 中的本地路径，并记录映射到 `batches/<batchId>/csdn-drafts/<title>.image-map.json`。
4. **填充文章内容与元信息**：
   - 填入标题（例如 `算法面试——训练推理及优化（二）`）；
   - 填入替换图床 URL 后的完整 Markdown 正文（保留 `$...$` / `$$...$$` 公式）；
   - 在发布/属性设置面板中：
     - 勾选分类专栏：**`算法面试`**；
     - 文章类型：**原创**；
     - 填写文章标签（如 `算法面试`、`大模型`、`计算机视觉`、`深度学习` 等，≤ 7 个）；
     - 填写文章摘要（自动从本篇新增亮点生成，≤ 256 字）。
5. **仅点击「保存草稿」**（严禁点击「发布文章」），等待页面提示“草稿保存成功”后截图/记录草稿 URL。
6. 更新 `.agents/skills/interview-updater/references/csdn-column-map.json`（登记新草稿记录并更新 `nextSerial`）与 `batches/<batchId>/publish-manifest.json`，最后向用户汇报：
   - 本站已推送的 commit 与新增统计；
   - CSDN 已保存的草稿列表（标题、包含主题数、图片上传结果、专栏勾选状态），请用户在 CSDN 创作中心草稿箱复核排版并手动点击发布。

---

## 6. 各脚本详细接口设计（供 Codex 实现）

### 6.1 `.agents/skills/interview-updater/scripts/export-index.mjs`
- **功能**：扫描 `courses/computer/interview/chapters/01..12-lessons.json`，输出全站紧凑知识索引。
- **CLI 参数**：
  - `--repo <path>`（默认自动向上定位或取 `/Users/xiaowei/AICodingProjects/social/AIStudy/zhiqi-study`）
  - `--format json|md`（默认 `json`）
  - `--out <file>`（可选，默认输出 stdout）
- **输出字段**：每章 `{ id, title, sections: [{ id, title, summary, subheadings: string[], figureAssets: string[] }] }`，同时输出汇总计数（总章数、总 section 数、总追问数）。

### 6.2 `.agents/skills/interview-updater/scripts/compile-batch.mjs`
- **功能**：读取 `batches/<batchId>/batch.md`，解析全局 Frontmatter 与所有 `=== ITEM ===` 块，生成：
  1. 本站目标章节增量 patch（JSON 预览或直接写入）；
  2. CSDN 专用 Markdown 文件（按 `csdnTrack` 聚合，自动对照 `csdn-column-map.json` 计算文章标题与是否达阈值；未达阈值且未 `--force-csdn` 时写入 `pending-csdn-pool.json` 预览）；
  3. `source-coverage.json` 的 `communityBatches` 新元素。
- **CLI 参数**：
  - `--batch <batchDir>`（必填）
  - `--repo <path>`
  - `--dry-run`（仅生成预览产物到 `<batchDir>/.compiled/` 和 `<batchDir>/csdn-drafts/`，不改动 `courses/`）
  - `--apply`（真正写入 `courses/computer/interview/`、`seen-sources.json`、`pending-csdn-pool.json`）
  - `--force-csdn <trackIds>`（逗号分隔，强制对未达阈值的 track 生成 CSDN 草稿）
- **依赖处理**：
  - 优先加载 `.agents/skills/interview-updater/tools/node_modules/katex` 与 `marked`（若未安装，报错并给出明确安装命令 `npm --prefix .agents/skills/interview-updater/tools install`）。
  - 图片尺寸解析用纯 Node 读取 PNG/JPEG/WebP/GIF 文件头（零依赖即可精确读取 `width` 与 `height`）。
  - 数学公式保护机制：先用占位符提取代码块（```` ``` ```` 与 `` ` ``），再提取 `$$...$$` 与 `$...$` 渲染为 KaTeX MathML，最后经 Markdown 解析为 HTML 并还原占位符，避免 Markdown 解析器误伤公式中的 `_`、`*`、`\\`。

### 6.3 `.agents/skills/interview-updater/scripts/validate-batch.mjs`
- **功能**：在入库与构建前执行严格静态审计，全部通过才返回退出码 `0`。
- **检查项清单**：
  1. `batch.md` 语法与 YAML 必填字段完整；
  2. `action=new` 的 `sectionId` 符合 `^[a-z0-9-]+$` 且不与现有 12 章或本批次其他条目重名；
  3. `action=enrich` 的 `sectionId` 必须在目标章真实存在，且 `supplementHeading` 包含“追问”或明确主题；
  4. 编译后的 `bodyHtml`：
     - 去除标签后纯文本长度 ≥ 100；
     - 不匹配禁止正则 `/blog\.csdn\.net|CC BY-SA|wwxxalways|<script\b|<iframe\b/i`；
     - 无裸 `<pre>`（必须 `<pre><code class="language-...">`）；
     - 无未转义的残留 LaTeX 块 `$$`；
     - 所有 `<math>` 标签闭合且包含 `<annotation encoding="application/x-tex">`；
     - 所有 `./XX.html#topic` 内链目标（包含既有 + 本批次 `new`）均存在；
     - 所有 `id="..."` 在同一 `section` 内唯一；
  5. 配图检查：
     - 文件名符合 `^[a-z0-9-]+\.(png|jpeg|jpg|webp|gif)$`；
     - 实体文件存在于 `<batchDir>/figures/` 且可解析有效宽高；
     - 若 `originType === "generated"`，强制断言 `width >= 2560`（2K+）；
     - 正文 `<img>` 标签严格匹配 `tests/interview.test.cjs` 的正则；
     - 不存在未引用的孤立图片文件；
  6. CSDN 草稿检查：
     - 不包含本站相对链接 `./XX.html#...`；
     - 标题符合 `算法面试——<topicName>（<中文序号>）` 规范。

### 6.4 `.agents/skills/interview-updater/scripts/publish-site.mjs`
- **功能**：用户审阅确认后一键执行本站落盘、构建、测试与安全推送。
- **CLI 参数**：
  - `--batch <batchDir>`（必填）
  - `--repo <path>`
  - `--no-push`（仅本地落盘 + build + test + commit，不 push，方便调试）
  - `--no-commit`（仅落盘 + build + test）
- **安全机制**：
  - 自动探测可用 Node 22+ 可执行文件执行 `build.mjs` 与 `node --test`；
  - 落盘前先备份将要改写的 JSON / JS 文件，若 `build` 或 `test` 失败自动还原，保证仓库永远不处于损坏状态；
  - 严格按白名单路径执行 `git add -- <files...>`，若检测到无关改动不触碰也不阻断（除非目标白名单文件本身已有未提交修改，此时明确报错提示用户先处理）。

### 6.5 `.agents/skills/interview-updater/scripts/sync-skill.sh`
- **功能**：幂等同步仓库内 Skill 到本机所有全局 Agent 目录。
- **行为**：
  ```bash
  #!/usr/bin/env bash
  set -euo pipefail
  REPO_SKILL="/Users/xiaowei/AICodingProjects/social/AIStudy/zhiqi-study/.agents/skills/interview-updater"
  TARGETS=(
    "$HOME/.agents/skills/interview-updater"
    "$HOME/.gemini/config/skills/interview-updater"
    "$HOME/.codex/skills/interview-updater"
  )
  for target in "${TARGETS[@]}"; do
    mkdir -p "$(dirname "$target")"
    if [ -L "$target" ] || [ ! -e "$target" ]; then
      ln -sfn "$REPO_SKILL" "$target"
      echo "Linked: $target -> $REPO_SKILL"
    else
      echo "ERROR: $target exists and is not a symlink; please inspect manually." >&2
      exit 1
    fi
  done
  ```

---

## 7. 测试与验收标准

Codex 交付前必须补齐并全部通过以下测试：

### 7.1 更新 `tests/interview.test.cjs`（保持 100% 向后兼容）
- 保留全部既有测试和历史计数断言不动；
- 新增 1 个测试块 `communityBatches entries and figures resolve cleanly and remain internal`：
  - 若 `coverage.communityBatches` 存在且非空：
    - 验证每条 `entry` 的 `(chapter, topic)` 存在于编译后的对应章节页面；
    - 验证每条 `figure` 的 `asset` 已被对应 `topic` 引用；
    - 验证 `originType === 'generated'` 的新增图宽度 `>= 2560`；
    - 验证任何 `source.url` 及 `communityBatches` 字样不会泄露到 `dist/` 的 HTML 中。

### 7.2 新增 `tests/interview-updater.test.cjs`
使用 Node 内置 `node:test` + 临时目录（`os.tmpdir()`），无需联网即可验证整套工具链：
1. `export-index.mjs`：正确输出 12 章、219+ sections 及既有追问子标题。
2. `compile-batch.mjs`（fixture 包含 1 条 `new` + 1 条 `enrich` + 块级/行内公式 + Python 代码块 + 1 张合法 2560×1440 PNG + 站内相关链接）：
   - 正确生成符合 `interview.test.cjs` 正则的 `<math>` + `<annotation encoding="application/x-tex">`、`<figure>`、`<pre><code class="language-python">`、`mindmap` 同步；
   - `enrich` 自动递增 `id="<sectionId>-supplement-N"` 且不破坏原内容；
   - 生成的 CSDN Markdown 保留 LaTeX `$...$` / `$$...$$`、无 `./XX.html#...` 死链、标题自动编号为 `（二）`。
3. `validate-batch.mjs`：
   - 正常 fixture 通过（exit 0）；
   - 故意注入禁止词（`blog.csdn.net`）、裸 `<pre>`、重复 `sectionId`、宽度不足 2560 的 `generated` 图、非法图片文件名、断链 `./99.html#bad`，均能精准拦截并返回非零退出码。
4. `sync-skill.sh`：校验 3 个目标路径均为指向仓库 `.agents/skills/interview-updater` 的有效软链接，且包含可读的 `SKILL.md`。

---

## 8. 推荐给 Codex 的分步实施顺序（Milestones）

1. **Milestone 1 · 骨架与元数据**
   - 创建 `.agents/skills/interview-updater/` 目录、`tools/package.json`（安装 `katex`、`marked`、`js-yaml` 到 `tools/node_modules`，确认根 `package.json` 未变动、`.gitignore` 已忽略 `node_modules/`）。
   - 写入 `references/csdn-column-map.json`、`references/site-style-guide.md`、`references/source-queries.md`。
   - 初始化 `deliverables/interview-updates/seen-sources.json` 与 `pending-csdn-pool.json`。
   - 在 `courses/computer/interview/source-coverage.json` 顶层补充 `"communityBatches": []`。
2. **Milestone 2 · 确定性工具链实现**
   - 依次实现 `export-index.mjs`、`compile-batch.mjs`、`validate-batch.mjs`、`publish-site.mjs`、`sync-skill.sh`。
3. **Milestone 3 · Skill 编排文档编写**
   - 编写 `.agents/skills/interview-updater/SKILL.md`，清晰定义触发词、默认仓库路径、5 阶段 SOP、配图检索/去隐私/2K+生成规范、人工审阅闸口、以及 CSDN 浏览器自动填表保存草稿的完整步骤与异常处理。
4. **Milestone 4 · 全局同步与全量测试**
   - 运行 `bash .agents/skills/interview-updater/scripts/sync-skill.sh` 验证三处全局软链接；
   - 编写 `tests/interview-updater.test.cjs` 并增量扩展 `tests/interview.test.cjs`；
   - 使用 Node 22+ 运行 `npm run build && npm test`，确保全仓库所有测试（含既有全部课程测试 + 面经测试 + 新增工具链测试）100% 通过。
5. **Milestone 5 · 端到端演练验证（可选）**
   - 用一个极小时间窗口或 2–3 条模拟/真实面经跑通 `export-index → batch.md → compile(--dry-run) → validate → proposal.md` 闭环，验证输出可读、无误报后交付。

---

## 9. 给 Codex 的直接启动指令模板

你可以直接把下面这段话连同本文档路径发给 Codex 执行：

> 请阅读 `deliverables/interview-updater-design.md`，严格按照文档中的全部红线约束、目录结构、Schema 和 Milestone 1–4 实施 `interview-updater` Skill 及其确定性工具链。注意：
> 1. 根目录 `package.json` 必须保持零依赖，离线依赖仅安装在 `.agents/skills/interview-updater/tools/` 下；
> 2. 不得破坏 `tests/interview.test.cjs` 中任何历史基线断言；
> 3. 完成后执行 `sync-skill.sh` 同步到全局目录，并跑通 `npm run build && npm test`（含新增的 `tests/interview-updater.test.cjs`），不要自动 `git push` 当前仓库原有未提交改动。
