# 斯文攸归（zhiqi-study）

斯文攸归是涵盖经济、金融、保险和计算机科学的个人学习站。目前有 **10 门课程、107 章、811 个知识点和 6,023 道题目**。站点以零 npm 依赖构建静态页面，支持离线学习。

## 课程与章节

| 课程 | 路由 | 章节 | 知识点 | 题量 | 主要内容 |
| --- | --- | ---: | ---: | ---: | --- |
| 经济基础 | `/economy/` | 17 | 129 | 448 | 供需与弹性、消费者与生产者、市场结构、博弈论、市场失灵、国民收入、IS-LM 与 AD-AS、宏观政策、经济增长与周期 |
| 金融基础 | `/finance/` | 8 | 67 | 358 | 货币制度、信用与利率、金融市场与机构、货币政策、国际金融、风险与监管、金融抑制与深化 |
| 保险基础 | `/insurance/` | 6 | 42 | 119 | 风险与保险、保险原则与合同、保险经营与监管、财产保险、人身保险 |
| 网络与信息安全 | `/computer/security/` | 26 | 90 | 668 | 安全体系与模型、密码学、身份认证、访问控制、风险评估、应急响应及安全保护工程 |
| 数据库系统 | `/computer/database/` | 9 | 45 | 630 | 关系数据库、SQL、NoSQL、数据库设计、事务管理、云计算与大数据、设计案例 |
| 计算机网络 | `/computer/network/` | 6 | 71 | 2,098 | 网络概述、物理层、数据链路层、网络层、传输层、应用层，另有 33 项配置实操 |
| 计算机组成原理 | `/computer/organization/` | 8 | 47 | 407 | 计算机系统、数据表示、运算器、存储器、指令系统、中央处理器、总线、输入输出 |
| 操作系统 | `/computer/os/` | 5 | 33 | 537 | 系统概述、进程与线程、内存管理、文件管理、输入输出管理 |
| 数据结构与算法 | `/computer/data-structures/` | 10 | 51 | 758 | 算法基础、线性表、栈、队列与数组、字符串、树与图、查找与排序、动态规划、贪心、回溯及 80 道带图解的经典题 |
| 面经 | `/computer/interview/` | 12 | 236 | — | 算法岗面试简答、推导、代码和技术设计追问，覆盖机器学习、视觉、多模态、训练部署、编程和系统基础 |

题库包含选择题、讨论题和案例题，其中 5,610 道选择题可判分。经济、金融和保险分别提供 25、9 和 7 幅章节图解。计算机网络有 181 幅图解，计算机组成原理、操作系统和数据结构与算法分别有 208、159 和 349 幅教学图。

## 核心特性

- **图文精讲**。教学章节提供可缩放的思维导图，可点击节点直达讲解。正文按需使用交互图解、表格和可复制的代码块。
- **练习与复盘**。有配套题的知识点提供「即学即练」，同一题库也用于「本章测试」。支持选择题判分、案例草稿、错题复习和收藏。
- **学习记录**。阅读进度、作答草稿和收藏保存在当前浏览器，支持导入和导出全站备份。
- **离线访问**。PWA 使用 Service Worker 缓存访问过的章节与相关资源。
- **静态构建**。页面输出到 `dist/`，共享 CSS、JS 和图解脚本输出到 `dist/assets/`。经济、金融、保险的原章节入口由 `legacyId` 生成重定向。

## 本地开发与新增课程

构建和测试使用 Node.js 22 及以上，预览使用 Python 3。

```sh
npm run build
npm test
npm run preview
```

预览地址为 `http://localhost:4173/`。构建后再运行测试，测试会读取 `dist/` 中的生成页面。

新增课程时，在 `courses/` 下创建课程目录和 `course.json`，在 `courses/site.json` 中注册路由。对标记为 `ready` 的章节，在 `chapters/` 中提供 `<id>-lessons.json`。带题库的课程另提供 `<id>-questions.json`，采用阅读模式的课程设置 `readingOnly: true`。章节构建逻辑见 [scripts/build.mjs](scripts/build.mjs)。

推送到 `main` 后，GitHub Actions 会构建站点、运行测试，并在测试通过后将 `dist/` 部署到 GitHub Pages。 [部署工作流](.github/workflows/deploy.yml)

## 参考资料

- [GitHub · ddy-ddy/cs-408](https://github.com/ddy-ddy/cs-408)
- [CS Graduates](https://csgraduates.com/)
- [软考吧 · 信息安全](https://www.ruankaoba.com/category/security)
- [软考吧 · 数据库](https://www.ruankaoba.com/category/database)
- [GitHub · Destinnnnn/computer-network-notes](https://github.com/Destinnnnn/computer-network-notes)
- [GitHub · Destinnnnn/Note](https://github.com/Destinnnnn/Note/tree/main)
