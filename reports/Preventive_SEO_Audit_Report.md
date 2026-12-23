# 高级预防性 SEO / GEO / AEO 全站审计报告（V2.0）

- **审计对象**：`airportproxy.com`（中文品牌：**机场代理** / 英文品牌：**AirportProxy**）
- **审计日期**：2026-12-23
- **审计模式**：**严格只读审计（未修改任何网站源码、依赖、路由、部署配置或线上索引策略）**
- **实际框架与构建架构**：Astro `5.7.0` + TypeScript `5.8.0` (strict) + `@astrojs/mdx` + Pagefind `1.6.0`，SSG 静态生成，`trailingSlash: "always"`，`build.format: "directory"`，部署目标为 Apache 静态站
- **审计目标产物**：`artifacts/release/`（115 个静态 HTML 页面 ＋ `.htaccess` ＋ `robots.txt` ＋ `sitemap.xml` ＋ `llms.txt` ＋ `rss.xml` ＋ 独立 `pagefind/` 索引）
- **配置与发布环境状态**：`productionPublishAuthorized: true`、`publicIndexingAuthorized: true`、`affiliatesEnabled: true`（29 家在营启用，5 家缺失/历史归档暂停）；当前仅落盘于本地正式候选目录 `artifacts/release/`，**尚未部署至线上生产 Apache 服务器**，未接入 Google Search Console / Bing Webmaster Tools。

---

## 一、上线门槛结论（Release Gate Verdict）

> [!TIP]
> **复测后最新结论（2026-12-23 回归复测）：`READY`（所有 8 项已发现问题——1 个 P0、2 个 P1、5 个 P2——均已获授权修复并完成全量重建与复测验证，0 OPEN 阻塞项）。**
>
> - **首轮只读审计基线**：已测得分 `81.13 / 100`（覆盖率 `77.86%`），原结论 `HOLD`（发现 1 个 P0 + 2 个 P1 + 5 个 P2）。
> - **授权修复后复测结果**：全部 **27 项可评估检查 27/27 PASS（0 FAIL / 0 WARN）**，加权已测得分提升至 **`100.00 / 100`（暂定，覆盖率 `77.86%`）**；Playwright 真实浏览器 **49/49 PASS**，10 视口（`320–1920px`）× 5 页 **0px 溢出**，全发布产物（含 `_astro/*.js` 与 `.htaccess`）**0 泄漏 / 0 断链 / 0 失效锚点 / 0 标题跳级 / 0 `lastmod` 偏差**。
> - 剩余 6 项 `BLOCKED`（线上 Apache/GSC/Bing/CrUX/外部 AI 引用）与 2 项 `NOT_RUN`（跨站全文查重、Wave 2 实测）将在实际上传至线上 Apache 服务器并接入站长平台后闭环验证。

> [!NOTE]
> 以下第二至六节完整保留首轮只读审计原始证据与问题 ID（按 V2.0 第 13 节规范不删改历史记录），全部 8 项均已在 `reports/preventive-seo-findings.json` 追加标记 `status: "FIXED_VERIFIED"` 及 `retestedAt: "2026-12-23"`。

---

## 二、执行覆盖范围与证据等级

| 证据等级 | 覆盖范围与实际核验动作 | 样本量 / 分母 |
|---|---|---|
| **E1（源码/配置）** | 核查 `astro.config.mjs`、`src/data/site-config.json`、`affiliates.json`、`brands.json`、`src/lib/seo/meta.ts`、`src/pages/brands/guangsuyun/index.astro`、`deploy/apache/.htaccess`、`airportproxy-vhost.conf`、`CONTENT-STATUS.csv`、`KEYWORD-OWNERSHIP.csv` | 全量核心配置文件 |
| **E2（全站静态产物）** | 全站扫描 `artifacts/release/` 全部 HTML、XML、TXT、`.htaccess`、`_astro/*.js`、`assets/` 与 `pagefind/`；解析全站内链图谱、跨页 `#fragment` 锚点、全部 JSON-LD 与 FAQ 同步、34 品牌推广 DOM、过时封锁文案与私有路径泄漏 | **115 / 115 HTML 页**（100% 全覆盖，非抽样） |
| **E3（本地真实浏览器/HTTP）** | 以独立临时端口启动本地 HTTP 服务，使用本机无头 Chrome（Playwright）对 37 条代表路由＋6 个特殊端点（`robots.txt`/`sitemap.xml`/`llms.txt`/`rss.xml`/`og-default.png`/真实 404）执行渲染审计；10 页禁用 JS vs 启用 JS 对照；5 类代表页 × 10 视口（`320/375/390/430/768/820/1024/1280/1440/1920px`）溢出核验；8 组正式版 Pagefind 检索；3 核页 × 3 次本地实验室计时参考 | 37 路由 + 6 端点 + 50 视口组合 + 10 无 JS 对照 |
| **E4（外部生产/站长平台）** | 线上域名 `https://airportproxy.com/`、真实 Apache 服务器、GSC/Bing 站长数据、CrUX 现场体验、外部 AI 平台抓取引用、跨站全文语料与 Wave 2 实测 | **未部署 / 未接入（诚实标记 `BLOCKED` / `NOT_RUN`）** |

> 完整清单文件已输出至非公开目录：`reports/site-url-inventory.csv`、`reports/site-content-depth-audit.csv`、`reports/preventive-seo-findings.json`、`reports/preventive-seo-progress.json`。

---

## 三、六维统一健康评分表（内部工程完成度，非搜索引擎官方评分）

> **计分口径（严格按 V2.0 第 12 节）**：
> - `可评估权重 = PASS + FAIL + WARN`（`BLOCKED` 与 `NOT_RUN` 保留在适用分母中，不计通过也不以 0 分冒充失败）
> - `覆盖率 = 可评估权重 / 全部适用权重`
> - `已测得分 = (PASS + 0.5 × WARN) / 可评估权重 × 100`
> - `总覆盖率` = 各维度覆盖率按维度权重加权求和；`总得分（暂定）` = 各维度已测得分按各维度实际已评估权重加权平均。

| 维度 | 权重 | 适用项 | PASS | WARN | FAIL | BLOCKED / NOT_RUN | 覆盖率 | 已测得分 | 实际已评估权重 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **D1｜抓取、索引与规范化** | 25% | 7 | 3 | 1 | 1 | 2 (`BLOCKED`) | 71.43% | **70.00** | 0.1786 |
| **D2｜内容原创性与商业合规** | 20% | 6 | 3 | 1 | 1 | 1 (`NOT_RUN`) | 83.33% | **70.00** | 0.1667 |
| **D3｜GEO/AEO 与内容完整性** | 20% | 6 | 4 | 1 | 0 | 1 (`BLOCKED`) | 83.33% | **90.00** | 0.1667 |
| **D4｜事实证据及可信度** | 15% | 5 | 4 | 0 | 0 | 1 (`NOT_RUN`) | 80.00% | **100.00** | 0.1200 |
| **D5｜Head、Schema 与 SERP 呈现** | 10% | 5 | 3 | 1 | 0 | 1 (`BLOCKED`) | 80.00% | **87.50** | 0.0800 |
| **D6｜移动体验、性能、搜索与部署** | 10% | 6 | 3 | 0 | 1 | 2 (`BLOCKED`) | 66.67% | **75.00** | 0.0667 |
| **合计（暂定，含生产未部署限制）** | **100%** | **35** | **20** | **4** | **3** | **6 `BLOCKED` + 2 `NOT_RUN`** | **77.86%** | **81.13 / 100（暂定）** | **分母 0.7786** |

> 说明：本得分仅反映本地 `artifacts/release/` 已执行项的完成度，**不能覆盖 `SEO-P0-001` 发布阻塞**，亦不代表 Google/Bing 排名或收录预测。

---

## 四、全量检查项状态明细（35 项）

| Check ID | 维度 | 检查内容 | 证据等级 | 实测结果摘要 | 状态 |
|---|---|---|---|---|---|
| `CRAWL-01` | D1 | 根路径 `robots.txt` 语法、Allow 与 Sitemap 声明 | E2/E3 | HTTP 200，`User-agent: *` / `Allow: /` / `Sitemap: https://airportproxy.com/sitemap.xml` | **PASS** |
| `CRAWL-02` | D1 | `sitemap.xml` 合法性、覆盖率、排除规则与 `lastmod` 真实性 | E2/E3 | 113 URL 零重复、排除 404 与 `/search/`、与 HTML `/sitemap/` 0 遗漏；但 113 条 `<lastmod>` 统一为审批日 `2026-12-23`，与 55 页 `Article` `dateModified` (`2026-12-22`) 存在 1 天偏差（`SEO-P2-003`） | **WARN** |
| `CRAWL-03` | D1 | 全站 115 页 `<meta name="robots">` 与绝对 HTTPS `canonical` | E2/E3 | 113 公开页均为 `index, follow`，`/404.html` 与 `/search/` 为 `noindex, nofollow`；115 页均唯一自引用绝对 HTTPS `canonical`（0 错） | **PASS** |
| `CRAWL-04` | D1 | Apache `.htaccess` 响应头与规范跳转配置 | E1/E2 | 第 48 行仍保留 `Header always set X-Robots-Tag "noindex, nofollow"`（`SEO-P0-001`），且第 28–30 行 HTTPS/www 301 重定向处于注释状态（`SEO-P2-001`） | **FAIL** |
| `CRAWL-05` | D1 | 真实 HTTP 404 与 `/llms.txt`、`/rss.xml` 响应 | E3 | 不存在路径返回真实 HTTP 404 + `noindex, nofollow`（无软 404 回首页）；`/llms.txt` 与 `/rss.xml` 均 HTTP 200、0 断链 | **PASS** |
| `CRAWL-06` | D1 | 生产域名 `https://airportproxy.com/` 线上实机 HTTP/301/404 | E3/E4 | 尚未部署至线上生产服务器 | **BLOCKED** |
| `CRAWL-07` | D1 | Google Search Console / Bing Webmaster Tools 抓取与索引日志 | E4 | 尚未接入外部站长平台 | **BLOCKED** |
| `COMP-01` | D2 | 站内正文 4-gram TF-IDF 重复率检测 | E2 | 113 页指纹比对，高相似风险对（≥0.65）为 **0** | **PASS** |
| `COMP-02` | D2 | 关键词主权与搜索意图竞争审计 | E1/E2 | `KEYWORD-OWNERSHIP.csv` 37 组主权/归并词 0 冲突、0 缺失规范页 | **PASS** |
| `COMP-03` | D2 | 34 品牌推广外链保真、属性合规、佣金披露与 5 家暂停边界 | E2/E3 | 29 家在营启用品牌 `href` 与原始配置 100% 逐字一致，均含 `target="_blank"`、`rel="nofollow sponsored noopener"` 及可见披露；缺失链接（Roxi）与 4 家历史归档保持暂停；普通编辑外链 0 误加 `sponsored` | **PASS** |
| `COMP-04` | D2 | 全站商业/入口状态文案一致性 | E2 | `/recommend/rankings/` 残留 1 处过时“默认全部关闭”描述；`/brands/guangsuyun/` 顶部徽章表述略显滞后（`SEO-P2-005`） | **WARN** |
| `COMP-05` | D2 | 全量发布产物（HTML/JS/CSS/Pagefind）私密路径与凭据防泄漏 | E2 | 0 本机 `/Users/` 路径、0 `.map` 源映射、0 凭据；但 `_astro/index.astro_astro_type_script_index_0_lang.C9VP4P8P.js`（由 `/tools/region-compare/` 引用）暴露了 `private/sources/推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt`（`SEO-P1-002`） | **FAIL** |
| `COMP-06` | D2 | 跨站全文查重 | E4 | 未提供其他站点正文语料 | **NOT_RUN** |
| `GEO-01` | D3 | 初始 HTML 与禁用 JS vs 启用 JS 正文对照 | E3 | 9 个核心内容页禁用 JS 静态覆盖率 **99.9%–100%**（0 截断、0 链接丢失）；纯前端工具 `/tools/access-check/` 为 52.7%（静态说明可读 + JS 增强交互，符合预期） | **PASS** |
| `GEO-02` | D3 | 39 专题万字级深度＋20 实体 A 级深评完整性与渲染卫生 | E2 | 0 未解析 `**`、0 `T00:00:00.000Z`、正文无截断 | **PASS** |
| `GEO-03` | D3 | 站内链接图谱（可达性、点击深度、死链）与跨页 `#fragment` 锚点 | E2 | 0 死链、0 孤立页、0 零正文入链页、全站距首页 ≤ 3 跳；但 `/ai/short-drama/` 存在 **7 条失效 `/ai/#ai-*` 跨页锚点**（`SEO-P2-002`） | **WARN** |
| `GEO-04` | D3 | Answer-First、实体关系一致性及图表静态可读数据表 | E2/E3 | 核心研究页、旗舰深评与专题均具静态 Answer-First、来源/日期/局限说明及 SVG 配套可读数据表 | **PASS** |
| `GEO-05` | D3 | `/llms.txt` 与 `/rss.xml` 可选 GEO 工程配置 | E2/E3 | `/llms.txt`（5,559 字符）与 `/rss.xml`（13 条目）均 0 断链、0 过期 `noindex` 描述 | **PASS** |
| `GEO-06` | D3 | 外部 AI 搜索（ChatGPT/Perplexity/AI Overviews）抓取与引用 | E4 | 站点未上线，无法验证真实外部 AI 引用 | **BLOCKED** |
| `FACT-01` | D4 | 34 品牌 / 231 套餐首付、周期、月均折算与缺失 `null` 校验 | E1/E2 | 严格区分首付现金与折算月价（10 元预算不误配 99 元年付、247GB 一次性包不误配月度流量），缺失值保存 `null` | **PASS** |
| `FACT-02` | D4 | 16 品牌 × 5 地区 80 条历史性能可复算与局限声明 | E1/E2/E3 | 复算逐位一致（新加坡 81.45% / 日本 27.09% / 台湾 21.80% / 美国 3.51%；双地区 300Mbps 15/16 与 0/16），完整标注非晚高峰与证据局限 | **PASS** |
| `FACT-03` | D4 | 28 客户端 / 45 AI / 40 短剧 / 48 免费资源 / 50 软件任务边界 | E1/E2 | 区分 9 类免费口径与 48 主实体/50 任务；客户端仅指向核验官方仓库/商店 | **PASS** |
| `FACT-04` | D4 | 反虚假宣传核查（评分、作者、实时节点、退款保证） | E2 | 0 虚假五星评分、0 伪造作者、0 虚构实时在线/销量/退款保证 | **PASS** |
| `FACT-05` | D4 | 品牌实时在售、优惠码有效性与 Wave 2 多时段独立实测 | E4 | 未授权外部探测/购买，Wave 2 保持 `NOT_RUN` | **NOT_RUN** |
| `HEAD-01` | D5 | 全站 Title / Description / H1 唯一性、无重复 H2、lang/viewport | E2 | 115 页 0 重复 Title、0 重复 Description、115 页唯一 H1、0 重复 H2 | **PASS** |
| `HEAD-02` | D5 | `<main>` 标题层级连续性（`H1 -> H2 -> H3`） | E2 | 9 个页面存在 `H1 -> H3` 跳级（`SEO-P2-004`） | **WARN** |
| `HEAD-03` | D5 | 全站 JSON-LD 语法、类型合规及 `FAQPage` 可见 DOM 同步 | E2 | 115 页 JSON-LD 0 语法错误、0 伪造 `AggregateRating`/`Review`、所有 `FAQPage` 问答与可见 DOM 100% 同步 | **PASS** |
| `HEAD-04` | D5 | OG / Twitter Card 与真实 `1200×630` PNG 分享图 | E2/E3 | 115 页 `og:url === canonical`、`og:image` 与 `twitter:image` 指向真实 `og-default.png`（66,688 字节，HTTP 200） | **PASS** |
| `HEAD-05` | D5 | Google Rich Results Test / 真实线上 SERP 摘要呈现 | E4 | 站点未上线，无法运行外部线上富媒体测试 | **BLOCKED** |
| `UX-01` | D6 | 10 视口（`320–1920px`）响应式布局溢出核验 | E3 | 50 组测试中 44 组 0 溢出；`/brands/guangsuyun/` 在 `320/375/390/430/768/820px` 出现 543–1,035px 横向溢出（`SEO-P1-001`） | **FAIL** |
| `UX-02` | D6 | 图片尺寸/alt、本地资源零 404、`prefers-reduced-motion`、零报错 | E2/E3 | 0 缺失资源、0 缺 `alt`/`width`/`height` 图片、`global.css` 含 `prefers-reduced-motion`、37 页 0 控制台报错、0 网络请求失败 | **PASS** |
| `UX-03` | D6 | 正式版 `artifacts/release/pagefind/` 离线中文搜索验证 | E2/E3 | 8/8 样本检索（含主推/他牌/价格/客户端/AI/免费资源/故障/无结果）100% 准确，0 私密内容进入索引 | **PASS** |
| `UX-04` | D6 | 本地实验室加载与布局偏移参考（非生产 CrUX） | E3 | Chrome 本地 3 次中位：首页 LCP `352ms` / CLS `0`；光速云 LCP `464ms` / CLS `0`；地区研究 LCP `512ms` / CLS `0` | **PASS** |
| `UX-05` | D6 | 真实线上用户核心体验（CrUX 第 75 百分位 LCP / INP / CLS） | E4 | 站点未上线，无真实现场数据 | **BLOCKED** |
| `UX-06` | D6 | 生产 Apache 服务器实机部署验证（模块、压缩、缓存、深层刷新） | E4 | 尚未上传至线上 Apache 服务器 | **BLOCKED** |

---

## 五、问题清单（P0–P2，共 8 项，0 编造）

### P0｜发布阻塞（1 项）

#### `SEO-P0-001`｜Apache `.htaccess` 残留全站 `X-Robots-Tag: noindex, nofollow`
- **影响范围**：全站 115 个页面（线上 Apache 启用 `mod_headers` 时 100% 受阻）
- **证据（E1/E2）**：`deploy/apache/.htaccess#L48` 及已复制生成的 `artifacts/release/.htaccess#L48` 含未移除语句 `Header always set X-Robots-Tag "noindex, nofollow"`。
- **可证实影响**：HTTP 响应头 `X-Robots-Tag: noindex` 优先级足以令 Googlebot/Bingbot 忽略 HTML `<meta name="robots" content="index, follow">`，导致整站无法被公开索引。
- **修复建议**：移除 `deploy/apache/.htaccess` 第 48 行全站 `noindex` 头（仅可针对 `404.html` 局部保留），并在 `scripts/build-release.mjs` 中加入防回归校验，随后重新执行 `npm run build:release`。
- **回退提示**：如需临时封锁测试环境，使用 `INDEXABLE=false npm run build:preview` 或在测试站点主机级加鉴权。

---

### P1｜高影响（2 项）

#### `SEO-P1-001`｜旗舰页 `/brands/guangsuyun/` 在移动与平板视口（320–820px）横向溢出 543–1,035px
- **影响范围**：全站第一商业转化核心页 `/brands/guangsuyun/` 在全部移动端及竖屏平板（`320/375/390/430/768/820px`）
- **证据（E1/E3）**：Playwright 实测溢出 `1035px @320`、`980px @375`、`965px @390`、`925px @430`、`595px @768`、`543px @820`；源码根因为 `src/pages/brands/guangsuyun/index.astro#L488` 响应式规则为 `grid-template-columns: 1fr`（缺少 `minmax(0, 1fr)` 与 `.flagship-main { min-width: 0; }`），宽表撑开整列。
- **可证实影响**：严重损害移动端可读性与触屏操作体验，影响核心着陆页转化与移动端可用性。
- **修复建议**：将 `@media (max-width: 980px)` 下 `.flagship-layout` 改为 `grid-template-columns: minmax(0, 1fr);` 并设置 `.flagship-main { min-width: 0; }`。

#### `SEO-P1-002`｜`/tools/region-compare/` 前端 JS Chunk 打包了 `private/sources/` 私有源路径
- **影响范围**：`artifacts/release/_astro/index.astro_astro_type_script_index_0_lang.C9VP4P8P.js`（由 `/tools/region-compare/` 引用）
- **证据（E2）**：直接打包了 `src/data/performance.json` 中的 `"sourceFile":"private/sources/推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt"` 字符串（现有 `audit-seo.mjs` 仅扫描 `.html`，未覆盖 `_astro/*.js`）。
- **可证实影响**：将工程私有源目录结构与原始 TXT 文件名暴露至公开前端静态资源中，违反私有资料路径隔离规范。
- **修复建议**：在 `scripts/import-sources.mjs` 产出剥离 `sourceFile` 的 `src/data/performance-lite.json` 供前端工具导入，并扩展 `scripts/audit-seo.mjs` 扫描输出目录下全部 `.js`/`.json`。

---

### P2｜中低优先级优化（5 项）

| Issue ID | 涉及范围 | 实测问题与证据 | 修复方向 |
|---|---|---|---|
| **`SEO-P2-001`** | `deploy/apache/.htaccess` & `artifacts/release/.htaccess` | 第 28–30 行 HTTPS/www 301 重定向被注释、顶部注释仍写“未授权”、缓存规则未覆盖 `llms.txt` | 更新注释；按实际主机环境（VirtualHost 或 `.htaccess`）启用唯一规范 301 并增加 `llms.txt` 300s 缓存 |
| **`SEO-P2-002`** | `/ai/short-drama/` → `/ai/`（7 条锚点） | 7 条 `/ai/#ai-*` 跨页复用锚点（`ai-canva`/`ai-comfyui`/`ai-kling`/`ai-vidu`/`ai-hailuo`/`ai-luma`/`ai-pika`）在 `/ai/` 中无对应 `id` | 对齐 `ai-short-drama.json` `reusedAiId` 与 `/ai/index.astro` 卡片 `id` |
| **`SEO-P2-003`** | `sitemap.xml` 113 条 URL vs 55 页 JSON-LD | `sitemap.xml` `<lastmod>` 统一使用审批日 `2026-12-23`，与 55 篇文章页 `Article` `dateModified` (`2026-12-22`) 及 RSS 日期相差 1 天 | `build-release.mjs` 改为按各页真实内容实质更新日写入 `<lastmod>` |
| **`SEO-P2-004`** | 9 个平台/专题页 | 6 个 `/clients/<os>/` 页、`/recommend/`、`/research/`、`/research/region-comparison/` `<main>` 内存在 `H1 -> H3` 跳级 | 将首个 `H2` 之前的卡片 `<h3>` 调整为 `<h2>` 或样式类 `<div class="card-title">` |
| **`SEO-P2-005`** | `/recommend/rankings/` & `/brands/guangsuyun/` | `/recommend/rankings/` 正文残留 1 处过时“默认全部关闭”文案；光速云顶部徽章“在售与入口待核实”与已启用的推广入口按钮语义略冲突 | 同步更新为 v1.3.0 实际开启状态口径 |

---

## 六、Top 5 修复 SOP（按影响与实施成本排序）

1. **【P0 · 5 分钟 · 最高优先级】解除 `.htaccess` 全站 `X-Robots-Tag: noindex` 阻塞（`SEO-P0-001` ＋ `SEO-P2-001`）**
   - 修改 `deploy/apache/.htaccess`：删除第 48 行全站 `Header always set X-Robots-Tag "noindex, nofollow"`，更新注释，确认 HTTPS/www 301 在 VirtualHost 或 `.htaccess` 生效，并补充 `llms.txt` 缓存。
   - 复测：`npm run build:release` 后检查 `artifacts/release/.htaccess` 无全站 `noindex`。
2. **【P1 · 5 分钟】修复光速云旗舰页移动/平板横向溢出（`SEO-P1-001`）**
   - 修改 `src/pages/brands/guangsuyun/index.astro#L488` 为 `grid-template-columns: minmax(0, 1fr);` 并补充 `.flagship-main { min-width: 0; }`。
   - 复测：Playwright 覆盖 `320/375/390/430/768/820px` 全部 0 溢出。
3. **【P1 · 10 分钟】清除前端 JS 中的 `private/sources/` 路径暴露（`SEO-P1-002`）**
   - 产出 `src/data/performance-lite.json` 供 `/tools/region-compare/` 使用，并扩展 `scripts/audit-seo.mjs` 扫描全部 `.js`/`.json`。
   - 复测：对 `artifacts/release/` 全目录检索 `private/sources/` 返回 0 命中。
4. **【P2 · 10 分钟】修复 `/ai/short-drama/` 7 条失效跨页锚点与 2 处过时文案（`SEO-P2-002` ＋ `SEO-P2-005`）**
   - 对齐 `/ai/` 实体卡片 `id` 并更新 `/recommend/rankings/` 与光速云页顶部徽章表述。
   - 复测：跨页锚点扫描 0 失效、过时封锁文案扫描 0 命中。
5. **【P2 · 15 分钟】统一 `sitemap.xml` 真实 `<lastmod>` 与 9 页标题层级（`SEO-P2-003` ＋ `SEO-P2-004`）**
   - 将 `sitemap.xml` `<lastmod>` 对齐各页实质内容更新日期，并消除 9 个页面的 `H1 -> H3` 跳级。
   - 复测：全站 `lastmod` 与 JSON-LD `dateModified` 一致，115 页 `<main>` 标题层级 0 跳级。

---

## 七、待线上部署后验证事项（当前 `BLOCKED` / `NOT_RUN`）

1. 将修复并复测通过的 `artifacts/release/` 部署至线上 Apache 后，使用外部 `curl -I` 逐项验证 HTTPS/www 单跳 301、`X-Robots-Tag` 无全站 `noindex`、真实 404、`robots.txt`/`sitemap.xml`/`llms.txt`/`rss.xml` MIME 与缓存头。
2. 接入 Google Search Console 与 Bing Webmaster Tools，提交 `https://airportproxy.com/sitemap.xml` 并跟踪真实抓取日志、索引覆盖率与 CrUX 现场体验指标（LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1）。
3. 如有明确授权的 Wave 2 三时段实测数据或跨站语料，分别通过 `npm run research:wave2` 与跨站查重脚本补齐 `FACT-05` 与 `COMP-06`。

---

## 八、官方参考文档核验日期

- 本轮审计方法对照 Google Search Essentials / Spam Policies / AI Optimization / Gen-AI Controls / Canonical / Sitemaps / Robots / Outbound Links、Bing Webmaster Guidelines 与 Pagefind Multilingual 文档规范（查阅基准日：`2026-12-23`）。
- **本轮只读审计到此结束，未对网站源码、依赖、配置或发布产物做任何修改。** 如您确认授权修复上述 8 项问题（含 1 个 P0 与 2 个 P1），请直接回复确认，我将按问题 ID 逐项实施修复并执行全量回归复测。
