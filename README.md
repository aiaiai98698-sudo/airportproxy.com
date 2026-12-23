<div align="center">

<img src="./public/assets/logo-full.svg" alt="机场代理 AirportProxy Logo" width="240" height="56" />

# 机场代理 · AirportProxy (`airportproxy.com`)

**先弄清接入条件，再选择适合的机场。**

代理接入知识、六大平台客户端兼容性、34 家品牌档案、可复算地区性能研究与机场消费决策静态门户。

[![Astro 5](https://img.shields.io/badge/Astro-5.7-2258D2?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-Strict-14243E?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Node 22](https://img.shields.io/badge/Node-%3E%3D20%20(22%20Locked)-187A78?style=flat-square&logo=nodedotjs&logoColor=white)](./.node-version)
[![Pagefind zh-CN](https://img.shields.io/badge/Pagefind-87%2C076%20zh--CN%20Words-187A78?style=flat-square)](https://pagefind.app)
[![Indexable](https://img.shields.io/badge/Indexable-true%20(Production)-15803D?style=flat-square)](./public/robots.txt)
[![E2E Verified](https://img.shields.io/badge/Playwright%20E2E-49%2F49%20PASS-15803D?style=flat-square)](./ACCEPTANCE.md)

[线上主域 `airportproxy.com`](https://airportproxy.com/) · [技术架构与决策](./DECISIONS.md) · [验收总报告](./ACCEPTANCE.md) · [上线前 SEO 报告](./reports/prelaunch-final-report.md) · [Apache 部署指南](./deploy/apache/DEPLOY-APACHE.md)

</div>

---

## 核心定位与三大独立内容体系

`airportproxy.com`（**机场代理** / **AirportProxy**）围绕一个核心消费前问题构建：**您的设备架构、操作系统、客户端内核、订阅格式、流量周期与实际付款预算，是否与准备选择的服务匹配？**

| 内容体系 | 核心覆盖范围 | 独立实用价值 |
|---|---|---|
| **体系一：接入教程与代理知识** | Windows / macOS / Android / iOS / Linux / OpenWrt 客户端、订阅格式（Clash YAML / sing-box JSON / URI）、系统代理与 TUN、协议与专线架构、阶段化排障 | 全部 39 个一级与二级专题均提供万字级可复制脱敏配置、排障命令与安全回滚 SOP |
| **体系二：品牌数据库与原创研究** | 34 家机场品牌档案、231 条原始套餐价格行、16 品牌 × 5 地区 = 80 条 2026-10-19 历史性能研究与可复算脚本 | 原始数值逐行核对，缺失值保存 `null`，冲突不静默覆盖，所有研究图表支持脚本复算 |
| **体系三：消费决策工具与扩展库** | 6 款纯本地交互决策工具 + 4 类可交互扩展知识库（AI 工具、AI 短剧与漫剧、免费资源、软件实用教程） | 商业排序与客观算法严格分离，关闭全部商业推广后所有工具与研究结果完全一致 |

---

## 全站核实规模与数据资产

| 资产维度 | 核实规模 | 质量与口径说明 |
|---|---:|---|
| 静态生成 HTML 页面 | **115 页** | `113` 页 `index, follow` 纳入 `sitemap.xml`；`/404.html` 与 `/search/` 保持 `noindex, nofollow` |
| 万字级一二级专题手册 | **39 / 39 页** | 纯汉字 `8,222–25,049` 字（有效非空字符均 `21,064`），同步 `FAQPage` JSON-LD 与可见 DOM |
| 高意向实体 A 级深度手册 | **20 实体** | 14 家商业展示品牌（#02 暮光加速–#15 Roxi）＋ 6 款旗舰客户端工程手册（含光速云 S+ 旗舰深评） |
| 机场品牌与套餐数据库 | **34 品牌 / 231 套餐** | 严格分栏首次实付现金、周期、折算月价与流量重置口径；10 元现金预算绝不误配 99 元年付 |
| 客户端软件档案 | **28 客户端 / 6 平台** | 仅提供核验官方仓库或正规商店入口；严格区分内核、协议与订阅格式兼容性 |
| 同品牌五地区历史性能研究 | **16 品牌 / 80 条记录** | 2026-10-19 非晚高峰文字样本复算：新加坡 `81.45%`、日本 `27.09%`、台湾 `21.80%`、美国 `3.51%`；300Mbps 双地区达标香港＋新加坡 `15/16`、香港＋日/台/美 `0/16` |
| 本地交互工具 | **6 款工具** | 6 层代理接入检查器（含 `.txt` 核查清单导出）、地区对照（支持交换地区）、品牌横比、真实首付预算匹配、流量倍率计算器、客户端快查 |
| 四大可交互扩展知识库 | **183 项结构化档案** | AI 工具（45）、AI 短剧与漫剧（40 ＋ 成本估算器）、免费资源（48，九类免费口径）、软件实用教程（50 任务 / 48 主实体） |
| 离线中文全文搜索 | **87,076 词** | Pagefind Extended `zh-cn`，支持导航栏 `⌘K / Ctrl+K` 瞬时弹窗检索与独立 `/search/` 页 |

---

## 技术栈与目录结构

```text
airportproxy.com/
├── .node-version                  # 锁定 Node 22（Cloudflare Pages 零配置识别）
├── astro.config.mjs               # Astro 5 SSG、trailingSlash: always、directory 输出
├── package.json                   # engines >=20 与全链路构建、测试、SEO/V6.0 审计脚本
├── public/
│   ├── _headers                   # Cloudflare Pages 安全头与精细化缓存规则（无全站 noindex）
│   ├── robots.txt                 # 生产抓取规则（Allow: / + Sitemap 声明）
│   └── assets/                    # 原创钴蓝网络路径 Logo SVG、Favicon 与 1200×630 PNG OG 卡片
├── src/
│   ├── components/                # 导航（含 Cmd+K 弹窗）、页脚、AffiliateLink、数据派生 SVG 图表、深评组件
│   ├── content/                   # Astro Content Collections（guides / clusters 39 篇 / entities 20 篇）
│   ├── data/                      # 清洗后结构化 JSON 及前端轻量包（brands-lite / clients-lite / plans-lite / performance-lite）
│   ├── layouts/                   # BaseLayout（零占位站长验证、进度条、TOC高亮、一键复制）与 ArticleLayout
│   ├── lib/                       # 纯 TypeScript 兼容引擎、研究复算、查价/流量/短剧估算器、SEO/JSON-LD 工具
│   ├── pages/                     # 115 条静态路由 + /llms.txt + /rss.xml
│   └── styles/                    # 深海军蓝 #14243E / 钴蓝 #2258D2 / 简白 #F3F6FA 设计令牌
├── deploy/apache/                 # Apache 2.4 生产 .htaccess、VirtualHost 模板与部署指南
├── scripts/                       # 数据校验、研究复算、正式/预览构建、V6.0 四重门禁、IndexNow 干跑、Playwright E2E
├── tests/                         # Vitest 单元测试（15/15 PASS）
└── reports/                       # V2.0 预防性全站审计与 V6.0 上线前四重验收报告集
```

---

## 本地开发与全链路验证命令

环境要求：**Node.js >= 20**（推荐 Node 22）。

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发预览（127.0.0.1:4321）
npm run dev

# 3. 严格类型检查、单元测试与数据口径校验
npm run check
npm test
npm run data:validate

# 4. 生产正式构建（输出 artifacts/release/，含 .htaccess、_headers、robots.txt、sitemap.xml 与 Pagefind 索引）
npm run build

# 5. 上线前 V6.0 四重门禁检验、技术 SEO 审计与 IndexNow 干跑校验
npm run audit:prelaunch
npm run audit:seo
npm run indexnow:dry

# 6. 真实 Chrome 多视口 E2E 验收（含 10 视口溢出检测与 Pagefind 18 组中文检索）
npm run test:e2e

# 7. 如需临时生成禁止收录的测试构建
INDEXABLE=false npm run build:preview
```

---

## 双平台一键部署说明

本项目正式构建产物输出至 `artifacts/release/`，同时原生兼容 **Cloudflare Pages** 与 **Apache 2.4 静态托管**，默认开启公网索引（`index, follow` + `robots.txt` `Allow: /` + 真实 `sitemap.xml`）。

### 方案 A｜Cloudflare Pages（零配置直连 GitHub）

1. 在 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择本仓库 `airportproxy.com`。
2. 填写构建配置：
   - **Production branch**：`main`
   - **Build command**：`npm run build`
   - **Build output directory**：`artifacts/release`
   - **Node version**：已由仓库根目录 [`.node-version`](./.node-version) 自动锁定为 `22`（无需手动添加 `NODE_VERSION`）
3. 绑定自定义域名 `airportproxy.com`（并配置 `www.airportproxy.com` 301 重定向至 `https://airportproxy.com`）。
4. 安全响应头、`/404.html` 与 `/search/*` 的 `X-Robots-Tag: noindex, nofollow` 及静态资源缓存规则将由 [`public/_headers`](./public/_headers) 自动生效。

### 方案 B｜Apache 2.4 静态服务器

1. 执行 `npm run build` 生成 `artifacts/release/`（已自动拷入无全站 `noindex` 的生产版 `.htaccess`）。
2. 将 `artifacts/release/` 内全部文件上传至站点 `DocumentRoot`（切勿上传 `src/` 或私有源目录）。
3. 参考 [`deploy/apache/airportproxy-vhost.conf`](./deploy/apache/airportproxy-vhost.conf) 与 [`deploy/apache/DEPLOY-APACHE.md`](./deploy/apache/DEPLOY-APACHE.md) 配置 HTTPS 证书与 `www` → 裸域单跳 301。

### 搜索引擎所有权验证与 IndexNow（可选环境变量）

在构建环境注入以下任一真实令牌即可自动输出对应 `<meta>`（未配置时零占位符输出）：

- `GOOGLE_SITE_VERIFICATION`（或 `SITE_VERIFY_GOOGLE`）
- `BING_SITE_VERIFICATION`（或 `SITE_VERIFY_BING`）
- `BAIDU_SITE_VERIFICATION`（或 `SITE_VERIFY_BAIDU`）
- `SHENMA_SITE_VERIFICATION`（或 `SITE_VERIFY_SHENMA`）

详细上线后 `curl` 抽检命令与四大站长平台提交流程见 [`reports/search-platform-setup.md`](./reports/search-platform-setup.md)。

---

## 商业披露与联系纠错

- **商业透明**：站内 29 家在营有效品牌推广入口均严格保留原始 URL、Hash 与参数顺序，统一标注 `target="_blank" rel="nofollow sponsored noopener"` 及可见佣金披露；缺失入口及 4 家历史归档品牌保持暂停。所有工具算法与地区性能复算严格独立于商业排序。
- **站长联系与内容纠错**（仅限本站沟通，非任何机场服务商客服）：Telegram [`@XXFF555333`](https://t.me/XXFF555333)
