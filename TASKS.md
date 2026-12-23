# TASKS.md｜任务状态与阻塞事项清单

## 已完成（Completed）
- [x] Phase 00：工作区基线检查、10 份授权 TXT 校验入库、`DATA-AUDIT.md`、`DATA-STATUS.json`、`software-task-map.csv`
- [x] Phase 01：`SITE-DNA.md`、`DECISIONS.md`、`SITE-REGISTRY.json`、`KEYWORD-OWNERSHIP.csv`、原创 SVG Logo 与设计稿
- [x] Phase 02：Astro 5 工程初始化、设计令牌 CSS、响应式导航与页脚、首页八大模块、共享 TS 计算引擎与 `research:recompute`
- [x] Phase 03：光速云旗舰深评、全部 34 家品牌档案、231 条套餐价格库、推荐集群、6 大平台专题与 28 款客户端独立档案
- [x] Phase 04：同品牌地区性能对照研究、6 篇原创 Markdown 接入指南、网络技术与故障/风险指南、四大可交互扩展知识库
- [x] Phase 05：6 大本地交互工具、推广链接默认关闭治理组件、`/about/*`、Pagefind `/search/`、`/sitemap/`、真实 `/404.html`
- [x] Phase 06：隔离预览构建（115 页）、Pagefind 中文索引、站内 4-gram TF-IDF 查重、搜索意图审计、全站技术 SEO 审计、Apache 配置、维护周检与 GSC/Bing 导入校验器
- [x] Phase 07：Vitest 单元测试（15 项）、Playwright Chrome 多视口 E2E 验收（含 18 组 Pagefind 检索与 14 张实拍截图）、视觉微调复测与私有工程 ZIP 打包

## 待人工审核（NEEDS_HUMAN_REVIEW）
- [ ] 全站 115 个预览页面正文与价格/冲突标注的人工审核（见 `CONTENT-STATUS.csv`）
- [ ] 34 家品牌注册/推广入口链接的有效性、归属与优惠码（含光速云 `AMM`、快狸异常链接、Firefly/云界线多候选入口）人工核验
- [ ] 28 款客户端最新版本与 4 类扩展知识库官方条款上线前人工复核

## 阻塞或未执行（BLOCKED / NOT_RUN）
- [ ] **正式发布打包（`artifacts/release/`）**：`BLOCKED`（正式发布未授权、公开索引关闭、经人工批准公开页面数为 0）
- [ ] **正式部署至 Apache 服务器与配置 DNS/HTTPS**：`BLOCKED`（未获上线部署授权；本机未在远程/真实生产 Apache 虚拟主机执行线上压测）
- [ ] **跨站全文查重**：`NOT_RUN`（未提供其他站点正文语料）
- [ ] **Google Search Console / Bing Webmaster Tools 线上数据接入**：`NOT_RUN`（站点尚未上线且未接入站长平台）
- [ ] **Git 提交与远程推送**：`NOT_RUN`（指令明确禁止未经授权提交或推送 Git）
