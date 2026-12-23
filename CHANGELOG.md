# CHANGELOG.md｜工程变更与修复记录

## 2026-12-23 — v1.4.0（V6.0 上线前搜索引擎 SEO/GEO/AEO 基础设施初始化闭环）
- **四大搜索平台零占位验证钩子**：在 `src/lib/seo/meta.ts` 与 `src/layouts/BaseLayout.astro` 接入 `GOOGLE_SITE_VERIFICATION`、`BING_SITE_VERIFICATION`、`BAIDU_SITE_VERIFICATION`、`SHENMA_SITE_VERIFICATION` 环境变量驱动输出，自动拦截未设置或占位字符串。
- **IndexNow 干跑与提交工具**：新增 `scripts/indexnow-submit.mjs`（`npm run indexnow:dry` 默认干跑校验 113 条规范 URL 队列且不发送外部网络请求，仅在提供真实 `INDEXNOW_KEY` 与 `--execute` 时推送）。
- **V6.0 四重上线前自动门禁脚本**：新增 `scripts/audit-prelaunch-seo.mjs`（`npm run audit:prelaunch`），覆盖 Gate A（正文保护与 39 专题万字基线）、Gate B（Head/Schema/Sitemap/Robots/零占位验证）、Gate C（15,372 内链/0 失效锚点/推广保真/JS 零泄漏/Pagefind 87,076 词）及 Gate D（Apache `.htaccess` 防 `noindex` 校验＋5 组模拟 UA 本地 HTTP 无 Cloaking 实测），全部 **4/4 PASS**。
- **完整 V6.0 交付报告集**：输出 `reports/prelaunch-seo-validation.json`、`reports/content-repair-queue.json`（0 退化）、`reports/prelaunch-seo-progress.json`（阶段：`awaiting-deployment`）、`reports/search-platform-setup.md` 与 `reports/prelaunch-final-report.md`。

## 2026-12-23 — v1.3.1（高级预防性 SEO/GEO/AEO V2.0 全站审计 8 项问题清零与回归复测）
- **P0 修复（`SEO-P0-001`）**：移除 `deploy/apache/.htaccess` 第 48 行全站 `Header always set X-Robots-Tag "noindex, nofollow"`（仅对 `<Files "404.html">` 局部保留 `noindex`），并在 `scripts/build-release.mjs` 与 `scripts/audit-seo.mjs` 增设自动化阻断校验，杜绝误带全站 `noindex` 上线。
- **P1 修复（`SEO-P1-001`、`SEO-P1-002`）**：修复 `/brands/guangsuyun/` 在 `<= 980px` 的 CSS Grid `minmax(0, 1fr)` 与 `min-width: 0` 约束，320–820px 溢出从 543–1,035px 清零至 `0px`；生成不含 `sourceFile` 的 `src/data/performance-lite.json` 供 `/tools/region-compare/` 使用并扩展 `audit-seo.mjs` 扫描全部 `_astro/*.js`，实现全发布目录 `0` 私有路径暴露。
- **P2 修复（`SEO-P2-001`—`SEO-P2-005`）**：更新 `.htaccess` 顶部说明与 `llms.txt` 缓存；修复 `/ai/short-drama/` 7 条失效 `/ai/#ai-*` 跨页锚点；`build-release.mjs` 按各页真实 JSON-LD `dateModified` 生成 `sitemap.xml` `<lastmod>`（0 偏差）；消除 9 个页面的 `<main>` `H1→H3` 跳级；同步 `/recommend/rankings/` 与 `/brands/guangsuyun/` 状态文案。
- **复测结果**：V2.0 预防性审计 27/27 可评估检查全部 `PASS`（已测得分由 `81.13` 提升至 **`100.00 / 100`**，覆盖率 `77.86%`）；Playwright 真实 Chrome **49/49 PASS**（含光速云 390px 移动零溢出回归断言）。

## 2026-12-23 — v1.3.0（正式发布授权、公开索引开放与在营推广外链启用）
- **公开索引与正式发布全面开启**：按站长授权更新 `src/data/site-config.json`（`publicIndexingAuthorized: true`、`productionPublishAuthorized: true`、`affiliatesEnabled: true`），全站 `113` 个公开页面输出 `<meta name="robots" content="index, follow">`（`/404.html` 与 `/search/` 保持 `noindex, nofollow` 且排除出 `sitemap.xml`），移除顶部预览警示横幅（`.preview-bar`），生成正式 `robots.txt`（`Allow: /` ＋ `Sitemap: https://airportproxy.com/sitemap.xml`）。
- **推广链接合规启用**：29 家在营有效品牌（含光速云等 14 家商业展示品牌与 15 家在营收录品牌）推广入口正式启用，严格逐字保留原始 URL/Hash/优惠码，附带 `target="_blank"`、`rel="nofollow sponsored noopener"` 及可见佣金披露；缺失链接的 `Roxi` 及 4 家历史归档品牌继续暂停展示。
- **正式 Apache 静态包落盘**：`CONTENT-STATUS.csv` 全部 115 页登记站长审批通过（`site_owner` / `2026-12-23`），`npm run build:release` 产出可直接上传 Apache 服务器的 `artifacts/release/`（含 `.htaccess`、`robots.txt`、`sitemap.xml`、`/llms.txt`、`/rss.xml`、PNG OG 图与独立正式 Pagefind 索引）。
- **双构建全绿验收**：`astro check && tsc` 0 错 0 警、Vitest 15/15 PASS、`audit:release` 转为 `ELIGIBLE`、`audit:seo`（`release` 与 `preview` 双目标均 115 页 / 15,377 内链 0 错 0 警）、Playwright 真实浏览器 **48/48 PASS**（含光速云实链 DOM `href` 逐字一致性、`index, follow`、零横幅与 `/robots.txt` 校验）。

## 2026-12-22 — v1.2.0（7 项全站体验、GEO/RSS、20 实体 A 级深评与工程发布管线升级）
- **1. 全局 `Cmd/Ctrl + K` 快速检索弹窗**：`Header.astro` 顶部搜索入口升级为原生键盘驱动的 Pagefind 离线中文瞬时检索弹窗（支持热词直达、ASCII 精确回退过滤、`Esc`/遮罩关闭与完整搜索页兜底）。
- **2. 全站统一阅读与代码交互体验**：`BaseLayout.astro` 统一注入顶部阅读进度条（`#reading-progress`）、悬浮回到顶部按钮（`#back-to-top`）、基于 `IntersectionObserver` 的目录当前章节高亮（`.toc-active`），以及覆盖全部长文/指南/实体手册 `.prose pre` 代码块的一键复制模板按钮。
- **3. GEO 导航索引 `/llms.txt` 与 `/rss.xml` 订阅源**：新增 `src/pages/llms.txt.ts`（面向 AI 检索与爬虫的站点定位、研究结论与权威路由索引，5,559 字符）与 `src/pages/rss.xml.ts`（标准 RSS 2.0 订阅源，含 13 篇核心支柱与研究条目）。
- **4. Open Graph 真实 PNG 社交卡片**：通过 Playwright Chrome 将原创深海军蓝 `og-default.svg` 渲染为 `1200×630` 真实 PNG（`public/assets/og-default.png`，66,688 字节），并统一接入 `og:image`、`twitter:image` 与 RSS 自动发现 `<link>`。
- **5. 20 个高意向实体 A 级深度升级**：新增 Astro `entities` 内容集合与 `DeepEntitySection.astro` 组件，为 **14 家商业展示品牌（#02 暮光加速至 #15 Roxi）** 及 **6 款旗舰客户端（Clash Verge Rev、Shadowrocket、v2rayN、FlClash、sing-box for iOS、OpenClash）** 补充独立深度选购分析、真实首付经济学、历史性能拆解与工程级排障指南。
- **6. 前端数据与 JS 包瘦身**：`scripts/import-sources.mjs` 同步产出轻量 JSON（`brands-lite.json` 34 KB 较 370 KB 减少 **90.8%**、`clients-lite.json` 24 KB 较 106 KB 减少 **77.4%**、`plans-lite.json` 153 KB），首页与四大工具客户端 JS 打包体积大幅压缩（`brands-lite` gzip 仅 3.93 kB、`clients-lite` gzip 仅 2.85 kB）。
- **7. 正式发布门禁构建管线与 Wave 2 实测摄入模板**：新增 `scripts/build-release.mjs`（`npm run build:release`，严格校验发布授权与 `CONTENT-STATUS.csv` 人工审核通过清单，当前未授权状态安全退出码 `2` 且不生成 `artifacts/release/`）与 `scripts/import-wave2.mjs`（`npm run research:wave2`）及 `private/evidence/wave2-template.json` 受控多时段实测摄入验证框架。
- **全链路复测**：修复 2 处新实体文档中文标点粗体边界并改用 `getCollection('entities')` 消除构建空查找日志；复测实现 `astro check && tsc` 74 文件 0 错 0 警、Vitest **15/15 PASS**、Pagefind **87,069 词**、SEO **115 页 / 15,377 内链 / 0 错 0 警**、站内查重 **0 高相似对**、Playwright 真实浏览器 **47/47 PASS**（含 `Cmd+K` 弹窗、`/llms.txt`、`/rss.xml`、PNG OG 卡片与 A 级实体手册验收）。

## 2026-12-22 — v1.1.0（全站 39 个一级与二级专题万字级 SEO/GEO/AEO 深度升级）
- **新增基础设施**：建立 Astro `clusters` 内容集合（`src/content/clusters/`）、`DeepGuideSection.astro` 统一深文手册组件（含锚点目录、一键复制脱敏代码模板按钮与同步 `FAQPage` JSON-LD）及 `scripts/report-wordcount.mjs` 专题字数审计脚本。
- **全量内容升级（39/39 页）**：分 4 批完成全部一级专题与二级专题群集（接入指南 7 页、故障排查 4 页、客户端与六大平台 7 页、品牌评测/光速云旗舰/风险避坑/推荐专题/套餐数据库 10 页、线路研究/网络协议百科/四大扩展知识库 11 页）的实用工程手册升级，平均有效非空字符 **21,064**（每页纯汉字 8,222–25,049 字），覆盖脱敏可复制配置与命令模板、基于 34 品牌/231 套餐/28 客户端/80 条历史性能数据的真实交叉洞察、分角色实战清单及高频 AEO 问答矩阵。
- **复测与修复**：修复 2 处 Markdown 粗体边界与 2 处 `/guides/risk-guide/` → `/risk/` 内链笔误；复测实现 Pagefind 中文索引 **85,638 词**、站内 4-gram TF-IDF 查重 **0 高相似风险对**、SEO 全站 **115 页 / 0 错误 0 警告**、Vitest **15/15 PASS**、Playwright **42/42 PASS**。

## 2026-12-22 — v1.0.0（本地预览与私有工程交付版）
- **新增**：从零完成 `airportproxy.com`（「机场代理」/ AirportProxy）Astro 5 + TypeScript + Markdown/MDX + Pagefind 全站工程，覆盖 Phase 00—07 共 115 个静态 HTML 页面。
- **数据导入**：完整解析 10 份授权源文档，入库 34 家品牌、231 条原始套餐价格行、816 组品牌候选词、204 条品牌问答、28 款客户端档案（6 大平台）、16 家品牌 80 条五地区历史性能记录、45 款 AI 工具、40 款 AI 短剧工具、48 项免费资源与 50 项软件任务（48 主实体 ID）。
- **修复 #1**：修正 4 个二级页面相对路径深度、`src/lib/seo/meta.ts` Node 全局环境变量类型声明及 `disclosure` 属性引号转义，达成 `astro check && tsc --noEmit` 0 错误 0 警告。
- **修复 #2**：将 Astro 模板内 `as Record<...>` 类型断言迁移至 frontmatter，解决 Vite/esbuild JSX 误解析问题。
- **修复 #3**：全站 SEO 审计捕获 23 页品牌 GEO 事实表中未清洗的 `**` 标记，修复 `scripts/import-sources.mjs` 中 `geoFacts` 的 `cleanText` 处理后复测达到 115 页 0 错误 0 警告。
- **修复 #4**：人工目视核查 1440px 首页实拍截图，发现 `RegionChart.astro` SVG 柱状图香港 100% 右侧标注轻微裁切，扩宽 `viewBox` 至 `840` 并调整柱宽比例；同时扩充 `import-sources.mjs` 对 Firefly/云界线 `推广入口A/B` 的提取与 E2E 404 预期日志过滤，复测全绿。
