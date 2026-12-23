# 搜索平台接入、验证与提交人工清单（V6.0）

- **目标正式主域名**：`https://airportproxy.com/`（中文品牌：**机场代理** / **AirportProxy**）
- **正式 XML Sitemap 入口**：`https://airportproxy.com/sitemap.xml`（113 条规范公开 URL，已排除 `/404.html` 与 `/search/`）
- **正式 Robots 入口**：`https://airportproxy.com/robots.txt`
- **辅助发现入口**：`https://airportproxy.com/rss.xml`、`https://airportproxy.com/llms.txt`、`https://airportproxy.com/sitemap/`
- **当前接入状态**：**本地技术准备全部就绪（零占位符）；线上部署、所有权验证与平台提交均尚未执行（`awaiting-deployment`）**

---

## 一、零占位符 Meta 验证钩子（已集成至 `BaseLayout.astro`）

本站已内置 4 组环境变量驱动的静态 HTML `<head>` 验证槽位（未设置或疑似占位符时绝不输出任何 `<meta>`）：

| 平台 | 环境变量名 | 自动输出的静态 HTML 标签 |
|---|---|---|
| Google Search Console | `GOOGLE_SITE_VERIFICATION` | `<meta name="google-site-verification" content="..." />` |
| Bing Webmaster Tools | `BING_SITE_VERIFICATION` | `<meta name="msvalidate.01" content="..." />` |
| 百度搜索资源平台 | `BAIDU_SITE_VERIFICATION` | `<meta name="baidu-site-verification" content="..." />` |
| 神马站长平台（确认平台支持时） | `SHENMA_SITE_VERIFICATION` | `<meta name="shenma-site-verification" content="..." />` |

> 若您优先采用 **DNS TXT 记录** 验证（推荐，尤其适用于 Google 域名资源），则无需填写上述环境变量。

带真实令牌重新构建正式包的命令示例（请将 `<真实令牌>` 替换为各站长平台实际颁发的原始字符串）：

```bash
GOOGLE_SITE_VERIFICATION="<真实令牌>" \
BING_SITE_VERIFICATION="<真实令牌>" \
BAIDU_SITE_VERIFICATION="<真实令牌>" \
npm run build:release && npm run audit:prelaunch
```

---

## 二、上线后线上 HTTP 预检（提交搜索平台前必做）

将 `artifacts/release/` 上传至线上 Apache 生产服务器（并配置 `deploy/apache/airportproxy-vhost.conf`）后，先在本机终端运行以下 6 条核查命令：

```bash
# 1. 确认非规范协议与 www 单跳 301 到 https://airportproxy.com/
curl -I http://airportproxy.com/
curl -I https://www.airportproxy.com/

# 2. 确认首页与旗舰页 HTTP 200，且响应头无 X-Robots-Tag: noindex
curl -I https://airportproxy.com/
curl -I https://airportproxy.com/brands/guangsuyun/

# 3. 确认 robots.txt 与 sitemap.xml 返回真实文本/XML 而非首页 HTML
curl -i https://airportproxy.com/robots.txt
curl -I https://airportproxy.com/sitemap.xml

# 4. 确认不存在路径返回真实 HTTP 404 + X-Robots-Tag: noindex, nofollow
curl -I https://airportproxy.com/nonexistent-launch-check-404/
```

---

## 三、四大搜索平台人工接入与提交步骤

### 1. Google Search Console
- **官方入口**：https://search.google.com/search-console
- **操作步骤**：
  1. 添加资源：优先选择「网域（Domain）」资源填 `airportproxy.com`（使用 DNS TXT 验证，覆盖全协议/子域）；或选择「网址前缀」填 `https://airportproxy.com/`（使用 `GOOGLE_SITE_VERIFICATION` HTML Meta 或验证 HTML 文件）。
  2. 验证通过后，进入「站点地图（Sitemaps）」，提交：`https://airportproxy.com/sitemap.xml`。
  3. 使用「网址检查（URL Inspection）」抽检 `/`、`/brands/guangsuyun/`、`/research/region-comparison/`、`/clients/windows/`、`/tools/access-check/`。
- **重要边界**：不要对普通文章使用面向特定内容类型的 Indexing API；IndexNow 不会通知 Google。

### 2. Bing Webmaster Tools ＋ IndexNow（可选）
- **官方入口**：https://www.bing.com/webmasters/
- **操作步骤**：
  1. 添加站点 `https://airportproxy.com/`（可一键从已验证的 GSC 导入，或通过 `BING_SITE_VERIFICATION` / DNS 验证）。
  2. 进入「Sitemaps」，提交：`https://airportproxy.com/sitemap.xml`。
  3. **IndexNow 变更推送（可选）**：
     - 生成 32 位十六进制随机 Key（如 `openssl rand -hex 16`），在站点根目录放置 `public/<KEY>.txt`（内容仅为该 Key），构建并部署上线，确认 `https://airportproxy.com/<KEY>.txt` 返回 HTTP 200。
     - 先干跑校验：`INDEXNOW_KEY="<KEY>" npm run indexnow:dry`
     - 仅在有真实页面新增或实质更新时，针对变更 URL 提交：`INDEXNOW_KEY="<KEY>" node scripts/indexnow-submit.mjs --execute --urls="/,/brands/guangsuyun/"`（不重复轰炸全站）。

### 3. 百度搜索资源平台
- **官方入口**：https://ziyuan.baidu.com/
- **操作步骤**：
  1. 添加站点 `https://airportproxy.com/`，按平台要求选择 HTTPS 协议并通过 `BAIDU_SITE_VERIFICATION` 或文件验证。
  2. 核对当前账号实际开放的「资源提交 → 普通收录 / Sitemap」配额与权限（仅在账号确认支持时提交 `https://airportproxy.com/sitemap.xml`）。

### 4. 神马站长平台 / UC / 夸克
- **说明**：不同阶段神马及 UC/夸克站长入口与验证字段存在调整，请先在官方入口核实当时是否开放站点添加及是否使用 `shenma-site-verification`；未核验平台规则前不预设自动收录。

---

## 四、状态认知边界（严禁混淆）

`所有权验证成功` ≠ `Sitemap 接受` ≠ `URL 发现` ≠ `爬虫抓取` ≠ `正式索引` ≠ `自然排名 / AI 引用`。每一步须以对应平台真实后台报告与日志为唯一依据，本项目不承诺搜索引擎收录、排名或 AI 引用数量。
