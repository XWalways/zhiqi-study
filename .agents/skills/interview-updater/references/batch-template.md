---
batchId: "2026-12-11_2026-12-01_to_2026-12-11-llm"
dateRange:
  start: "2026-12-01"
  end: "2026-12-11"
directions: ["Multimodal"]
audiences: ["campus", "experienced"]
createdAt: "2026-12-11T15:00:00+08:00"
csdnIntro: >-
  这篇把两个容易混的量放在一起算，一是单条序列的 KV 缓存要多少显存，二是做对照实验时该固定哪些条件。
---

=== ITEM ===
```yaml
action: new
chapter: "04"
sectionId: kv-cache-budget-example
csdnTrack: model-arch
title: "如何估算解码阶段的 KV 缓存"
mindmapLabel: "KV 缓存预算"
summary: "KV 缓存预算取决于层数、键值头数、头维度、已保留的令牌数和元素字节数。"
frequency: 0
audiences: ["campus", "experienced"]
sources: []
figures: []
related:
  - chapter: "08"
    topic: paged-kv-serving
    label: PagedAttention 与 KV 缓存服务
```
<!-- BODY_START -->
### 估算步骤

令 $L$ 为层数，$T$ 为当前序列保留的令牌数，$H_{\mathrm{KV}}$ 为键值头数，$d$ 为头维度，$b$ 为每个元素的字节数。不计块填充及运行时元数据时，单条序列的缓存大小为

$$
M = 2 L T H_{\mathrm{KV}} d b .
$$

常数 2 来自键和值两份缓存。使用分组查询注意力时，应代入键值头数。批处理时先按各序列的保留长度分别估算，再求和。使用分页分配时，还要核对最后一页的空槽、前缀共享及量化分组的元数据开销。
<!-- BODY_END -->

=== ITEM ===
```yaml
action: enrich
chapter: "04"
sectionId: grouped-query-attention
csdnTrack: model-arch
title: "分组查询注意力"
summary: "用相同负载回放测量键值头共享带来的显存和吞吐变化。"
supplementHeading: "面试追问 · 如何设计对照实验？"
frequency: 0
audiences: ["experienced"]
sources: []
figures: []
related: []
```
<!-- BODY_START -->
固定设备、数值精度、序列长度分布和最大并发，只改变需要比较的键值头配置。分别记录预填充和逐令牌解码阶段的吞吐与延迟，并区分已分配显存和缓存有效负载。报告批量规模、是否启用前缀共享及分页大小，方便他人解释实测结果与理论估算的差距。
<!-- BODY_END -->
