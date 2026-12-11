---
name: interview-updater
description: 按时间范围检索计算机算法岗面经，重点覆盖大语言模型架构、注意力、预训练、后训练、微调、优化和部署，同时覆盖计算机视觉、图像与视频生成、多模态、机器学习和算法工程等方向，兼顾应届与社招。对照本站知识点去重并汇总提案，经人工审阅后更新和推送 zhiqi-study 面经模块，并在 CSDN「算法面试」专栏保存草稿。用户要求更新面经、增补追问或同步面经专题时使用。
---

# 算法面经更新

默认仓库 `/Users/xiaowei/AICodingProjects/social/AIStudy/zhiqi-study`。从任意会话触发时先切到仓库根目录，使用 Node 22+。以下参考文件相对于本技能目录。需要编译依赖时在仓库根目录运行 `npm --prefix .agents/skills/interview-updater/tools ci`。根目录构建和测试保持零依赖。

以 [批次模板](references/batch-template.md) 为起点，字段见 [批次字段](references/batch-fields.md)。批次放在 `deliverables/interview-updates/batches/<batchId>/`。编号用 `YYYY-MM-DD_<start>_to_<end>`，同日同窗可加 `-2` 或 `-llm` 等后缀。

**发布闸口**。交付 `proposal.md` 后等用户明确确认本批次及发布范围。用户要求调整时更新批次，重新预检并提交提案。只有确认后才能使用 `--apply`、执行本站发布或写入 CSDN。发布命令的调用表示操作者已获得确认。

## 1 · 检索

解析 `start_date`、`end_date`、方向、人群和用户给出的 URL 或本地 Markdown。缺省日期请用户确认，默认起点取最后一批 `communityBatches[].dateRange.end`，无历史起点取 `2025-03-01`。人群默认应届（含实习）与社招。

默认先按大语言模型架构、注意力、预训练、后训练、微调、训练优化与推理部署分别检索，再覆盖 CV、机器学习与深度学习基础、多模态、图像与视频生成、检测与分割、基础模型、对比学习、LoRA、强化学习、神经网络架构搜索、NeRF 和算法工程。用户明确限定某次检索范围时，按本次范围执行。

读取 `seen-sources.json`。按 [检索模板](references/source-queries.md) 并行进行定向网页搜索、浏览器采集和用户投喂解析。核验原帖时间，去重、筛掉无技术内容及脱敏后把有效来源写入 `raw-sources.json`。浏览器遇到登录墙或验证码时在原标签页交给用户完成，等用户交回控制后继续采集。

## 2 · 去重与撰写

运行 `node .agents/skills/interview-updater/scripts/export-index.mjs`。用 12 章知识索引对照每个问题及追问，按 [写作与去重规范](references/site-style-guide.md) 标记 SKIP、ENRICH 或 NEW，统计各人群与独立帖子频次。按 [CSDN 专题台账](references/csdn-column-map.json) 选对应专题。写双端正文前读 [CSDN 行文指南](references/csdn-voice-guide.md)，按考点选问题、算式、代码或排错记录作为切入点。

## 3 · 配图

复杂考点按 [配图和去隐私规范](references/site-style-guide.md) 优先复用清晰、可合法使用的原图。确有需要时生成宽度 ≥ 2560px 的图片。将验收后的图放入批次 `figures/` 并在 `batch.md` 中声明及引用。

## 4 · 预检与提案

把 NEW 和 ENRICH 写入 `batch.md`，它同时驱动本站与 CSDN。需要开场时写 `csdnIntro`，让它说明文章实际新增或补深了什么。运行以下命令，`<batchDir>` 替换为批次目录。

```bash
node .agents/skills/interview-updater/scripts/compile-batch.mjs --batch <batchDir> --dry-run
node .agents/skills/interview-updater/scripts/validate-batch.mjs --batch <batchDir>
```

两条命令均须通过。预览在 `.compiled/` 与 `csdn-drafts/`。专题合计当前批次与暂存池达到 5 个考点或 3000 字即成篇。细分方向超过 12 题可在提案建议拆分，经确认后才修改专题定义。用户同意某专题强制成篇时，在编译、预检和发布复用同一 `--force-csdn <逗号分隔的trackIds>`。

在 `proposal.md` 提供时间范围、各平台命中与有效数、人群占比、已覆盖高频 Top 10、NEW 的章节/ID/标题/频次/配图来源、ENRICH 的目标章节/原题/追问，以及 CSDN 草稿标题/字数/考点和暂存情况。预检会为每篇 CSDN 草稿添加或更新「CSDN 写作体检」，给出提示和草稿行号，保留这一节供审阅。结合实际内容处理提示，改稿后重跑编译与预检。把完整提案交给用户，等明确确认后进入阶段 5。

## 5A · 站点发布

在 `main` 运行 `node .agents/skills/interview-updater/scripts/publish-site.mjs --batch <batchDir>`。脚本预检、更新章节和台账、复制图片、递增章节与 PWA 缓存版本、构建并全量测试，再通过逐文件白名单提交并推送。构建或测试失败时脚本回滚本批次文件。白名单内有用户未提交改动时先让用户处理冲突。用户要求仅本地提交时用 `--no-push`，仅落盘和测试时用 `--no-commit`。记录 SHA 与 GitHub Actions 部署链接。推送失败时读取报告中的本地 SHA，核实远端状态后再决定是否续推。

## 5B · CSDN 保存草稿

1. 读取 `publish-manifest.json` 的 `csdnDrafts`，处理 `pending` 草稿。若需续作，先查草稿箱和本地台账，确认是否已经保存，避免重复新建。用内置浏览器进入专题台账中的 Markdown 编辑器。登录或验证码由用户在同一标签页完成，交回控制后继续。
2. 读取 `csdn-drafts/image-upload-map.json`。每张图通过当前编辑器的图片上传入口上传。文件优先取当前批次 `figures/<asset>`，暂存池带入的图片可按 `sitePath` 取已入库文件。核验编辑器返回的 HTTPS CSDN 图床地址，再替换正文同一图片的相对路径，并更新 `<草稿文件名去掉.md>.image-map.json`。上传中断时复用已记录的有效图床地址。
3. 从 `image-upload-map.json` 的对应草稿条目读取 `title`、`column`、`tags` 和 `summary`。单独填写标题框，将替换图床地址后的正文粘贴到 Markdown 编辑器。旧批次若仍在文件开头保存元信息注释和同名 H1，提取元数据后从粘贴内容中移除这两段。选择指定专栏，文章类型设为「原创」。检查图片、公式和文章目录。
4. 仅点击「保存草稿」。看到明确的保存成功提示后记录草稿 URL 或可辨认的预览证据，并核实专栏。出现失败或状态不明时先查草稿箱，再决定是否重试。等待用户在 CSDN 草稿箱复核及公开发布。
5. 用以下命令登记已经确认保存的草稿。上传记录是 `{"文件名.png":"https://i-blog.csdnimg.cn/…"}`，覆盖该篇的全部图片。没有图片时省略 `--image-map`。页面未提供草稿地址时，将 `--url` 换成 `--evidence "<保存提示或草稿标识>"`。

   ```bash
   node .agents/skills/interview-updater/scripts/record-csdn-draft.mjs \
     --batch <batchDir> --track <trackId> --url <draftUrl> --image-map <上传记录.json>
   ```

   若站点批次已有提交且当前授权允许本地提交，追加 `--commit`。脚本会只提交本次草稿的专题台账、发布清单与上传记录。向用户报告本站提交、各草稿标题、考点数、图片上传及专栏状态，并附预览信息。
