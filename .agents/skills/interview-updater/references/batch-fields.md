# 批次字段

从 [可编译的批次模板](batch-template.md) 复制为本批次的 `batch.md`，换掉示例日期、ID、考点及引用。全局 YAML 保留 `batchId`、`dateRange.start`、`dateRange.end`、`directions`、`audiences` 和带时区的 `createdAt`。`batchId` 中的日期窗口与 `dateRange` 一致。

全局 YAML 可加 `csdnIntro`，填写一到两段针对本批成篇内容的 Markdown 前言。多段用 `|-` 保留空行，可使用行内格式和链接。省略或留空时从第一个考点直接开始。前言用于本批成篇的 CSDN 草稿，暂存的考点进入以后批次时沿用以后批次的前言。

每个 `=== ITEM ===` 后依次放 `yaml` 围栏和 `BODY_START` / `BODY_END` 标记。`chapter` 为带引号的两位章节编号。`action: new` 填写 `mindmapLabel`，`action: enrich` 填写 `supplementHeading` 并使用已有考点 ID。`csdnTrack` 取 [专题台账](csdn-column-map.json) 中分配给该章的专题。`frequency` 是独立帖子计数，`audiences` 只能取 `campus` 和 `experienced`。

- `sources` 中每项填写 `platform`、原帖 `url`、已核实的 `publishedAt` 以及 `audience`。无来源的示例用空数组；实际批次填入已核实的帖子。
- `figures` 中每项填写 `asset`、`caption`、`originType`（`paper`、`github`、`community` 或 `generated`）、`originUrl`、`licenseNote`、`width`、`height`。生成图片可将 `originUrl` 留空。正文用 `![caption](./figures/asset)` 引用。
- `related` 中每项填写 `chapter`、现有或同批新增考点的 `topic` 和 `label`。
