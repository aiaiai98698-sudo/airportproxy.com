# DECISIONS.md｜技术选型、架构决策与回退方案

| 编号 | 决策主题 | 选定方案 | 实际版本/路径 | 替代方案与放弃原因 | 回退方式 |
|---|---|---|---|---|---|
| D-01 | 静态站框架 | Astro + `@astrojs/mdx` + TypeScript strict | Astro 5.7+, TS 5.8+, Node 24.11.1 | Next.js / VitePress（Astro 原生零冗余 JS、极佳静态 HTML 首答、支持局部 TypeScript 交互岛且无多框架冲突） | 可平滑导出 Markdown/JSON 数据层迁移至任意静态生成器 |
| D-02 | 前端交互实现 | Astro 语义 HTML + 原生 TypeScript 模块 | `src/lib/*` + 客户端 `<script>` | 引入 React/Vue 并行框架（指令要求避免多前端框架并行、优先语义 HTML + 原生 TS） | 复杂工具已解耦为纯 TS 计算引擎，必要时可挂接单一轻量组件层 |
| D-03 | 全文搜索 | Pagefind（静态离线中文分词索引） | `pagefind` 1.3+ | Algolia / 外部 API（不依赖第三方付费服务、支持离线 Apache 静态部署与预览/正式索引完全隔离） | 保留 HTML 网站地图与前端结构化筛选作为降级检索路径 |
| D-04 | 预览与正式构建隔离 | 环境变量 `BUILD_TARGET` + `INDEXABLE` 隔离输出 | 预览：`artifacts/preview/`；正式：`artifacts/release/`（当前 BLOCKED） | 单一 `dist/` 目录（容易导致未审核稿件或预览索引混入正式产物） | 通过 `astro.config.mjs` 的 `outDir` 一键回退或重建 |
| D-05 | 规范 URL 策略 | 全站统一 `https://airportproxy.com/.../` 小写 + 尾斜杠 + 目录构建 | `trailingSlash: 'always'`, `format: 'directory'` | 无尾斜杠单 HTML 文件（Apache 静态目录 `DirectoryIndex index.html` 搭配尾斜杠最稳健，避免重复索引） | Apache `.htaccess` 提供规范路径与真实 `ErrorDocument 404 /404.html` |
| D-06 | 统一数据底座与可复算研究 | 原始 TXT 存 `private/sources/`；导入脚本清洗至 `src/data/*.json`；研究逻辑共享于 `src/lib/research/study.ts` | `scripts/import-sources.mjs` + `scripts/recompute-study.mjs` | 在页面硬编码研究数字或直接读取原始 TXT（难以保证图表/正文/FAQ/工具口径一致） | 重新运行 `npm run data:import && npm run research:recompute` 即可完全复现 |
| D-07 | 自动化测试与真实浏览器验收 | Vitest 单元测试 + Playwright Core 调用本机 Chrome (`channel: 'chrome'`) | Vitest 3.1+, Playwright Core 1.52+ | 跳过浏览器验收或纯 curl 检查（无法覆盖 360–1440px 响应式、交互工具和控制台报错） | 可随时指定 `PLAYWRIGHT_CHROMIUM_PATH` 切换浏览器内核 |
| D-08 | 商业推广开关治理 | 统一配置文件 `src/data/affiliates.json` + `site-config.json`（默认 `affiliatesEnabled: false`） | 34 家原始链接逐字符保留，默认全部关闭 | 写死在模板内（无法统一验证 `getAttribute('href')` 及关闭回归） | 单开关控制商业展示与链接启用，关闭后工具与客观比较零变化 |
