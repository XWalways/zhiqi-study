# 斯文攸归（zhiqi-study）

斯文攸归是一个零 npm 依赖的多学科个人学习站。站点从同一仓库生成静态页面，通过 GitHub Actions 部署到 GitHub Pages，并支持离线学习。

## 学科目录结构

| 课程 | 路由 | 当前内容 |
| --- | --- | --- |
| 经济基础 | `/economy/` | 17 章，21 幅图解 |
| 金融基础 | `/finance/` | 8 章，10 幅图解 |
| 保险基础 | `/insurance/` | 6 章，10 幅图解 |
| 网络与信息安全 | `/computer/security/` | 26 章，90 个知识点，34 幅图解，668 道题 |
| 数据库系统 | `/computer/database/` | 9 章，45 个知识点，630 道可判分练习 |
| 计算机网络 | `/computer/network/` | 6 章，71 个知识点，181 幅图解，33 项配置实操，2098 道题 |
| 计算机组成原理 | `/computer/organization/` | 8 章，47 节，208 幅教学图，9 个交互图解，407 道题 |
| 操作系统 | `/computer/os/` | 5 章，33 节，159 幅教学图，4 个交互图解，537 道题 |
| 数据结构与算法 | `/computer/data-structures/` | 9 章，51 个知识点，348 幅教学图，7 个交互图解，708 道题 |

网络与信息安全按章号分为五组。防火墙、VPN、入侵检测、物理隔离、恶意代码和各行业安全主题各自成章。

| 章号 | 分组 |
| --- | --- |
| 01–05 | 安全基础与模型 |
| 06–11 | 身份与网络防护 |
| 12–18 | 安全运营与响应 |
| 19–22 | 系统、设备与网站 |
| 23–26 | 云与行业安全 |

## 核心特性

- **图文精讲**。章首提供可缩放的思维导图，正文按需使用交互图解、SVG、表格和可复制的代码块。
- **练习与复盘**。有配套题的知识点提供「即学即练」，同一题库也用于「本章测试」。支持选择题判分、案例草稿、错题复习和收藏。
- **代码演示**。数据结构与算法的 86 道案例题和 8 个正文代码示例都附逐行注释的 Python 与 C++17 程序和运行结果。
- **经典算法题**。可在课程目录按知识点查找 30 道经典题。动态规划、贪心与回溯单独成章，题解包含推导、复杂度和必要的状态图表。
- **浏览器学习记录**。支持全站导入与导出备份。网络与信息安全使用独立的 `computer/security-26` 记录命名空间。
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

新增课程时，在 `courses/` 下创建课程目录和 `course.json`，在 `courses/site.json` 中注册路由。对标记为 `ready` 的章节，在 `chapters/` 中提供 `<id>-lessons.json` 与 `<id>-questions.json`。章节构建逻辑见 [scripts/build.mjs](scripts/build.mjs)。

推送到 `main` 后，GitHub Actions 会构建站点、运行测试，并在测试通过后将 `dist/` 部署到 GitHub Pages。 [部署工作流](.github/workflows/deploy.yml)

## 参考资料

- [GitHub · ddy-ddy/cs-408](https://github.com/ddy-ddy/cs-408)
- [CS Graduates](https://csgraduates.com/)
- [软考吧 · 信息安全](https://www.ruankaoba.com/category/security)
- [软考吧 · 数据库](https://www.ruankaoba.com/category/database)
