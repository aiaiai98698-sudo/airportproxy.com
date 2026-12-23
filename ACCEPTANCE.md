# ACCEPTANCE.md｜机场代理（airportproxy.com）工程验收报告

- **验收日期**：2026-12-23
- **工程域名**：`airportproxy.com`（机场代理 / AirportProxy）
- **交付范围**：正式 Apache 静态发布包（`artifacts/release/`，115 页，含 `.htaccess`、`robots.txt`、`sitemap.xml` 与独立 Pagefind 索引）＋本地预览静态站（`artifacts/preview/`）＋完整源代码＋私有工程交付包（`artifacts/private-delivery/airportproxy-engineering-delivery.zip`）
- **正式发布资格**：`ELIGIBLE`（站长已正式授权发布、开放公开索引并启用 29 家在营品牌推广链接；`CONTENT-STATUS.csv` 115 页全部审批通过）

## 一、全链路验收矩阵

| 验收项 | 实际执行命令 | 预期标准 | 实际结果与证据路径 | 状态 |
|---|---|---|---|---|
| 1. 十份资料导入与精准计数 | `npm run data:import` | 34 品牌 / 231 价格行 / 816 词 / 204 QA / 28 客户端 / 80 性能 / 45 AI / 40 短剧 / 48 免费 / 50 任务(48主ID) | 全部 100% 精确一致；输出 `DATA-STATUS.json`、`DATA-AUDIT.md`、`software-task-map.csv`、`private/evidence/region-performance-80.csv` | **PASS** |
| 2. 同品牌地区研究复算 | `npm run research:recompute` | 新加坡 81.45% / 日本 27.09% / 台湾 21.80% / 美国 3.51%；延迟差 +15/+19/+30.5/+121.5ms；300Mbps 15/16 与 0/16 | 逐位精确复现；输出 `src/data/study-region.json` 与 `private/reports/study-recompute-report.json` | **PASS** |
| 3. 数据口径与推广 URL 校验 | `npm run data:validate` | 无重复 ID、光速云原始链接逐字保留、推广默认关闭、无 `/Users/` 泄漏 | 全部断言通过 | **PASS** |
| 4. Astro & TypeScript 严格检查 | `npm run check` | 0 错误 0 警告 | 74 个文件 0 errors, 0 warnings, 0 hints | **PASS** |
| 5. 核心算法与边界单元测试 | `npm test` | 覆盖兼容性 6 层正常/不兼容/未知/边界/错误、地区交换/零基准/缺数据、10元预算不匹配99元年付、流量不重复乘倍率、短剧成本 | Vitest `tests/unit.test.ts` 15/15 PASS | **PASS** |
| 6. 本地隔离预览静态构建 | `npm run build:preview` | 输出 `artifacts/preview/`，`INDEXABLE=false`，写入 `robots.txt` (`Disallow: /`)、`/llms.txt`、`/rss.xml` 与 `CONTENT-STATUS.csv` | 成功生成 115 个静态 HTML 页面＋`/llms.txt`＋`/rss.xml`＋`/assets/og-default.png`；客户端轻量包 `brands-lite` gzip 3.93 kB、`clients-lite` gzip 2.85 kB | **PASS** |
| 7. Pagefind 独立预览索引 | `npm run search:preview` | 生成 `artifacts/preview/pagefind/`，无私有标记泄漏 | Pagefind v1.6.0 索引 115 页、87,069 词，0 私有泄漏 | **PASS** |
| 8. 站内正文查重 | `npm run content:audit` | 中文 4-gram TF-IDF 余弦相似度检测，输出指纹与报告 | 113 页指纹写入 `CONTENT-FINGERPRINTS.json`；高相似对（≥0.65）为 0；报告位于 `private/audit/dedup-report.json` | **PASS** |
| 9. 跨站全文查重 | — | 需其他站点正文语料 | 其他站点正文未提供 | **NOT_RUN** |
| 10. 关键词主权与意图审计 | `npm run intent:audit` | 0 冲突、0 缺失规范页 | 37 组主权/归并词 0 冲突 0 缺失 | **PASS** |
| 11. 全站技术 SEO 质量审计 | `npm run audit:seo` | 0 错误（Title/Desc/H1/无重H2/无未解析**/无ISO时间/Canonical/JSON-LD/内链/光速云原始URL/零私密泄漏） | 39 页万字专题＋20 实体 A 级深评复测：115 页、15,377 内链、0 错误、0 警告；报告 `private/audit/seo-audit-report.json` | **PASS** |
| 12. 39 页专题万字级＋20 实体 A 级核查 | `node scripts/report-wordcount.mjs` | 39 个一二级专题万字级达标＋14 商业品牌/6 旗舰客户端 A 级深评上线 | **39/39 专题万字级达标**（均 21,064 字符）＋**20/20 高意向实体 A 级深评**全部渲染通过 | **PASS** |
| 13. 真实浏览器多视口 E2E 验收 | `npm run test:e2e` | 360/390/768/1280/1440px 零溢出、光速云 390px 零溢出、完整路径、工具、四大知识库、18 组 Pagefind、`Cmd+K` 弹窗、`/llms.txt`、`/rss.xml`、PNG OG 图、光速云实链 DOM 逐字校验、`/robots.txt`、无预览横幅、404、0 错 | **49/49 PASS**，0 控制台错误，0 失败网络请求，14 张实拍截图保存于 `private/audit/screenshots/`；报告 `private/audit/e2e-report.json` | **PASS** |
| 14. 高级预防性 SEO/GEO/AEO V2.0 全站复测 | `reports/Preventive_SEO_Audit_Report.md` | 10 视口（320–1920px）、无 JS 对照、全站内链/锚点、JS chunk 防泄漏、`.htaccess` 生产头、JSON-LD/FAQ 同步与 `lastmod` 一致性 | 8 项初审问题（1 P0 + 2 P1 + 5 P2）全部 `FIXED_VERIFIED`；27/27 可评估项 **100.00 / 100**（覆盖率 77.86%，6 `BLOCKED` 线上项 + 2 `NOT_RUN`）；上线门槛 **`READY`** | **PASS** |
| 14. 维护周检与 Wave 2 实测模板校验 | `npm run maintenance:check` / `npm run research:wave2` | 输出维护巡检报告，未接入站长平台标 `NOT_CONNECTED`，未执行实测标 `NOT_RUN` | 已执行；GSC/Bing 为 `NOT_CONNECTED`；Wave 2 为 `NOT_RUN`（模板位于 `private/evidence/wave2-template.json`） | **PASS** |
| 15. 私有交付 ZIP 打包 | `npm run package:private` | 排除 `node_modules/`、`private/sources/`、`.env*`，保留源码、预览与截图 | 已生成 `artifacts/private-delivery/airportproxy-engineering-delivery.zip` 并校验无违规文件 | **PASS** |
| 16. 正式发布构建与资格审查 | `npm run audit:release` / `npm run build:release` | 站长授权并审批 115 页后输出可部署 Apache 静态目录 `artifacts/release/` | **`ELIGIBLE` / 构建完成**（115 页、113 条 sitemap URL、`.htaccess`、`robots.txt` 与独立 Pagefind）；报告 `private/audit/release-eligibility.json` | **PASS** |
| 17. 生产 Apache 服务器实机部署校验 | — | 需在目标 Apache 生产服务器上传 `artifacts/release/` 后实机验证 | 本地发布目录 `artifacts/release/` 与 `deploy/apache/` 已完全就绪，待上传至线上 Apache 主机 | **BLOCKED** |
| 18. 内容审批与商业启用状态 | `CONTENT-STATUS.csv` | 站长审批 115 页并开启 29 家在营推广入口（缺失/历史归档 5 家保持暂停） | 115 页已标注 `approved (site_owner, 2026-12-23)`；29 家在营品牌推广链接已启用，5 家暂停 | **PASS** |

## 二、真实浏览器截图清单（`private/audit/screenshots/`）
- 首页五视口：`home-1440px.png`、`home-1280px.png`、`home-768px.png`、`home-390px.png`、`home-360px.png`
- 核心页面与工具：`tool-access-check-1440px.png`、`brand-guangsuyun-1440px.png`、`research-region-1440px.png`
- 四大扩展知识库：`hub-ai-1440px.png`、`hub-ai-drama-1440px.png`、`hub-resources-1440px.png`、`hub-software-1440px.png`
- 搜索与 404：`search-pagefind-1440px.png`、`page-404-1440px.png`
