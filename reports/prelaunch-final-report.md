# 上线前搜索引擎 SEO / GEO / AEO 基础设施最终交付报告（V6.0）

- **报告日期**：2026-12-23
- **配套规范**：《上线前搜索引擎 SEO/GEO/AEO 基础设施初始化 V6.0》＋《高级预防性 SEO/GEO/AEO 全站审计 V2.0》
- **当前生命周期阶段**：`awaiting-deployment`（本地预览与隔离生产候选包均 **PASS**；生产 Apache 实机核验与站长平台接入 **待上线后人工完成**）

---

## 【网站】基础架构与唯一主域依据
- **正式主域名**：`https://airportproxy.com/`（中文品牌：**机场代理** / 英文品牌：**AirportProxy**；依据：`src/data/site-config.json`、`astro.config.mjs`、用户总控指令）
- **实际框架与版本**：Astro `5.7.0` + TypeScript `5.8.0` (strict) + `@astrojs/mdx` `4.3.0` + Pagefind `1.6.0` (Extended)
- **渲染模式与包管理器**：SSG 纯静态生成（`output: "static"`），包管理器 `npm`（锁文件 `package-lock.json`，`.node-version` 锁定 `22`，`engines >= 20`）
- **构建命令与隔离输出目录**：
  - 正式发布构建：`npm run build` / `npm run build:release` → `artifacts/release/`（115 个静态 HTML 页面 ＋ `.htaccess` ＋ `robots.txt` ＋ `sitemap.xml` ＋ `llms.txt` ＋ `rss.xml` ＋ 独立 `pagefind/` 索引）
  - 本地预览构建：`npm run build:preview && npm run search:preview` → `artifacts/preview/`（支持 `INDEXABLE=false` 一键切换 `noindex` 测试态）
- **目标部署平台**：Apache 静态站（配置资产：`deploy/apache/.htaccess`、`deploy/apache/airportproxy-vhost.conf`、`deploy/apache/DEPLOY-APACHE.md`）
- **当前环境**：本地工程及生产候选包已完备，**尚未上传至生产服务器，未执行 Git Push、DNS 修改或外部搜索引擎提交**。

---

## 【URL】规范化、路由与历史资产保护
- **规范协议与路径**：全站统一 `https://airportproxy.com/` 裸域 + 目录型 `trailingSlash: "always"`（`404.html` 除外），0 重复斜杠、0 大小写冲突、0 预览域名引用。
- **重定向策略**：`deploy/apache/airportproxy-vhost.conf` 与 `.htaccess` 明确配置目录尾斜杠 301 及 HTTP/www → `https://airportproxy.com/` 301，严禁全路由回退首页导致软 404。
- **404 行为**：`ErrorDocument 404 /404.html`，本地 HTTP 实测不存在路径返回真实 HTTP `404` + `X-Robots-Tag: noindex, nofollow` + 页面 `<meta name="robots" content="noindex, nofollow">`。
- **历史与路由资产**：全站 115 条静态路由稳定落盘（详见 `reports/site-url-inventory.csv`），所有核心专题、34 品牌档案、28 客户端档案、6 大工具与 4 大扩展知识库均无破坏性迁移。

---

## 【SEO Head】元数据、OG、验证钩子与 Schema
- **基础元数据**：115 页 0 缺失、0 重复 Title、0 重复 Description、115 页唯一 H1、0 重复 H2、0 `<main>` 标题层级跳级（V2.0 `SEO-P2-004` 已修复复测通过）。
- **Canonical & Robots**：115 页均由静态 HTML 直接输出唯一绝对 HTTPS 自引用 `canonical`；113 个公开页输出 `index, follow`，`/404.html` 与 `/search/` 输出 `noindex, nofollow`。
- **Open Graph & Twitter Card**：全站 `og:url === canonical`，`og:image` 与 `twitter:image` 指向真实 `1200×630` PNG 分享卡片 `https://airportproxy.com/assets/og-default.png`（66,688 字节，HTTP 200）。
- **零占位符验证钩子**：`src/lib/seo/meta.ts` + `src/layouts/BaseLayout.astro` 已接入 `GOOGLE_SITE_VERIFICATION`、`BING_SITE_VERIFICATION`、`BAIDU_SITE_VERIFICATION`、`SHENMA_SITE_VERIFICATION`，未配置或占位字符串绝不写入生产 HTML（实测 0 占位符泄漏）。
- **JSON-LD Schema**：全站 `WebSite`、`Organization`、`BreadcrumbList`、`Article`、`Dataset`、`SoftwareApplication`、`ItemList`、`FAQPage` 全部语法合法、0 伪造评分/作者/在售状态、全部 `FAQPage` 问答与可见 DOM 100% 逐字同步。

---

## 【Sitemap】XML 站点地图、HTML 地图与 RSS
- **XML 入口**：`artifacts/release/sitemap.xml`（线上地址 `https://airportproxy.com/sitemap.xml`），共纳入 **113 条**规范可索引 URL，严格排除 `/404.html` 与 `/search/`，0 重复 URL。
- **真实 `lastmod`**：`scripts/build-release.mjs` 从各构建页面实际 JSON-LD `dateModified` / `<time>` 提取内容实质修改日（`2026-12-22`），与站内 55 篇 `Article` JSON-LD 0 偏差（V2.0 `SEO-P2-003` 已修复）。
- **HTML 网站地图**：`/sitemap/` 覆盖全部可索引栏目与实体，与 XML Sitemap 0 遗漏。
- **RSS 2.0 & `/llms.txt`**：`/rss.xml`（13 条核心支柱与研究，0 断链，`<head>` 已声明自动发现）与 `/llms.txt`（5,559 字符，0 断链）均已随正式包输出。

---

## 【Robots/抓取】抓取规则与多 UA 本地实测
- **Robots 入口**：`artifacts/release/robots.txt`（线上 `https://airportproxy.com/robots.txt`），输出 `User-agent: *` / `Allow: /` / `Sitemap: https://airportproxy.com/sitemap.xml`。
- **Apache 生产响应头安全**：`deploy/apache/.htaccess` 与 `artifacts/release/.htaccess` 已移除全站 `X-Robots-Tag: noindex`（V2.0 `SEO-P0-001` 已修复并在构建与审计双端加门禁），仅对 `<Files "404.html">` 局部保留 `noindex`。
- **本地多 UA 一致性实测（E3）**：`scripts/audit-prelaunch-seo.mjs` 以标准浏览器、`Googlebot`、`bingbot`、`Baiduspider`、`YisouSpider` 5 组 UA 请求本地正式产物 8 个关键端点，全部返回完全一致的字节数（0 Cloaking）、正确 HTTP 状态（200 / 404）与 Content-Type。
  > 边界说明：本地模拟 UA 仅验证静态产物与代码无异常分流，**不能替代线上真实 Apache 与官方爬虫实测**。

---

## 【内容】分级正文保护与 GEO/AEO 完整性
- **39 个一二级专题万字级保护**：全部 39 个核心专题均维持 `8,222–25,049` 纯汉字（有效非空字符均 `21,064`），`reports/content-repair-queue.json` 队列为 **0**（无正文退化或章节丢失）。
- **20 个高意向实体 A 级深评**：14 家商业展示品牌（#02–#15）与 6 款旗舰客户端均已独立渲染并保留完整目录与脱敏配置模板。
- **无 JS 可读性（E3）**：10 个代表页禁用 JS 对照实测，9 篇核心内容页静态正文覆盖率 **99.9%–100%**，交互工具页 `/tools/access-check/` 静态说明可读 + JS 渐进增强。
- **数据与事实边界**：34 品牌、231 原始套餐、28 客户端、16 品牌 80 条历史测速（81.45% / 27.09% / 21.80% / 3.51%；300Mbps 15/16 与 0/16）、45 AI 工具、40 短剧工具、48 免费资源、50 软件任务（48 主实体）全部通过 `npm run data:validate` 与 `npm test`（15/15 PASS）。

---

## 【内链】站内图谱、锚点与商业外链合规
- **站内图与可达性**：全站 **15,372 条**内部链接 0 死链、0 孤立页、0 零正文入链页、全站 114 页距首页点击深度均 ≤ 3 跳。
- **跨页 `#fragment` 锚点**：V2.0 发现的 `/ai/short-drama/` 7 条失效 `/ai/#ai-*` 锚点已全部修复，当前全站失效锚点 = **0**。
- **推广外链保真**：29 家在营有效品牌（含光速云 `https://sahude.gsyvipaff.com/#/?code=keqgvT5Y`）推广链接 100% 逐字保留并含 `target="_blank"`、`rel="nofollow sponsored noopener"` 及可见佣金披露；缺失链接的 `Roxi` 及 4 家历史归档保持暂停；普通编辑外链 0 误标 `sponsored`。
- **站内查重与意图归属**：113 页正文查重 0 高相似风险对（≥0.65），37 组主权词 0 意图内耗（跨站查重因无外部站点正文标 `NOT_RUN`）。

---

## 【构建】实际执行命令、验证与产物证据
| 命令 | 退出码 | 实测结果 | 证据文件 |
|---|---:|---|---|
| `npm run check` | `0` | 74 文件 0 errors / 0 warnings / 0 hints | 控制台日志 |
| `npm test` | `0` | Vitest 15/15 PASS | `tests/unit.test.ts` |
| `npm run data:validate` | `0` | 全部实体计数、研究复算、推广 URL 与零泄漏断言通过 | `DATA-STATUS.json` |
| `npm run build:release` | `0` | 115 批准页（113 入 sitemap）、`.htaccess`、`robots.txt`、Pagefind 87,076 词 | `artifacts/release/` |
| `npm run audit:prelaunch` | `0` | **V6.0 四重门禁 4/4 PASS**（Gate A/B/C/D 均 0 errors） | `reports/prelaunch-seo-validation.json` |
| `npm run indexnow:dry` | `0` | 113 条规范 URL 队列校验通过（`networkSent=false`） | `reports/indexnow-last-run.json` |
| `AUDIT_TARGET=release npm run audit:seo` | `0` | 115 页 / 15,372 内链 / JS 与 `.htaccess` 全检 0 错 0 警 | `private/audit/seo-audit-report.json` |
| `npm run test:e2e` | `0` | 真实 Chrome 49/49 PASS（含 10 视口 0 溢出与光速云 390px 0 溢出） | `private/audit/e2e-report.json` |

---

## 【搜索平台】技术准备与接入实态
| 平台 | 本地技术准备 | 线上验证状态 | Sitemap/URL 提交 | 抓取与收录 |
|---|---|---|---|---|
| **Google Search Console** | `GOOGLE_SITE_VERIFICATION` 零占位钩子＋`sitemap.xml` 就绪 | `NOT_RUN`（待上线） | `NOT_RUN` | `UNKNOWN` |
| **Bing Webmaster Tools** | `BING_SITE_VERIFICATION` 钩子＋`sitemap.xml`＋`indexnow:dry` 就绪 | `NOT_RUN`（待上线） | `NOT_RUN` | `UNKNOWN` |
| **百度搜索资源平台** | `BAIDU_SITE_VERIFICATION` 钩子＋`Baiduspider` 本地一致性通过 | `NOT_RUN`（待上线） | `NOT_RUN` | `UNKNOWN` |
| **神马 / UC / 夸克** | `SHENMA_SITE_VERIFICATION` 钩子＋`YisouSpider` 本地一致性通过 | `NOT_RUN`（待核对当时平台规则） | `NOT_RUN` | `UNKNOWN` |

---

## 【发布门槛】分环境独立判定（绝不合并为“已上线成功”）
1. **本地预览静态站（`artifacts/preview/`）**：**`PASS`**
2. **隔离生产候选构建（`artifacts/release/`）**：**`PASS`**（V2.0 预防性审计 8/8 修复复测通过 100/100 + V6.0 四重门禁 4/4 PASS，0 局部阻塞项）
3. **生产 Apache 实机线上核验**：**`BLOCKED（awaiting-deployment）`**（尚未上传至线上服务器）
4. **搜索平台所有权验证与提交**：**`NOT_RUN（awaiting-deployment-and-verification）`**

---

## 【需要用户人工完成】上线与平台接入步骤
完整命令与平台入口详见 [reports/search-platform-setup.md](./search-platform-setup.md)：
1. **配置生产主机与 HTTPS/www 301**：将 `deploy/apache/airportproxy-vhost.conf` 应用至 Apache 2.4（或若共享主机无 VirtualHost 权限，取消 `deploy/apache/.htaccess` 第 28–30 行注释并重跑 `npm run build:release`），完成 TLS 证书签发。
2. **上传正式产物**：将 `artifacts/release/` 目录内全部静态文件（含 `.htaccess`、`robots.txt`、`sitemap.xml`、`llms.txt`、`rss.xml`、`pagefind/`）部署至 Apache `DocumentRoot`（切勿上传 `src/` 或 `private/sources/`）。
3. **线上 HTTP 实机抽检**：使用 `curl -I` 核验 HTTPS/www 单跳 301、首页与旗舰页 HTTP 200 且无 `X-Robots-Tag: noindex`、`robots.txt`/`sitemap.xml` 返回真实文本与 XML、不存在路由返回真实 HTTP 404。
4. **站长所有权验证与 Sitemap 提交**：在 Google Search Console、Bing Webmaster Tools、百度搜索资源平台（及核实后的神马入口）完成真实验证并提交 `https://airportproxy.com/sitemap.xml`；如需 Bing IndexNow，部署 `<KEY>.txt` 后执行 `INDEXNOW_KEY="<KEY>" node scripts/indexnow-submit.mjs --execute --urls="..."`。
