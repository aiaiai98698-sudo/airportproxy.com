# PROJECT.md｜机场代理（airportproxy.com）工程总览

- **正式域名**：`airportproxy.com`
- **HTTPS 根网址**：`https://airportproxy.com/`
- **中文品牌名称**：机场代理
- **英文品牌识别**：AirportProxy
- **品牌主张**：先弄清接入条件，再选择适合的机场。
- **第一商业主推**：光速云（`guangsuyun`）
- **站长联系与纠错（TG）**：`@XXFF555333`（`https://t.me/XXFF555333`，仅作本站联系与纠错，非任何服务商客服）
- **技术组合**：Astro 5 + TypeScript (strict) + Markdown/MDX + Pagefind
- **部署目标**：Apache 静态站（`.htaccess` + VirtualHost 配置准备就绪，当前不执行正式上线）
- **正式发布授权**：未授权（`productionPublishAuthorized: false`）
- **公开索引权限**：关闭（`publicIndexingAuthorized: false`，本地预览强制 `noindex`）
- **其他站点正文**：未提供（跨站全文查重状态：`NOT_RUN`）

## 工程现状与基线

- 初始目录检查（2026-12-22）：目标工程目录为空、无历史 Git 仓库、无既有用户修改，按全新工程从 Phase 00 连续落地。
- 十份授权原始 TXT 已归档于 `private/sources/`（已加入 `.gitignore`，严禁输出至公开目录或发布产物），全部导入至 `src/data/` 并生成 `DATA-AUDIT.md`、`DATA-STATUS.json` 与 `software-task-map.csv`。

## 三大内容体系与四大扩展聚合专题

1. **体系一｜教程及代理知识**：客户端、订阅格式、系统代理、操作系统/架构、内核、协议、网络线路与阶段化故障排查。
2. **体系二｜品牌与专业研究**：34 家机场品牌数据库、231 条原始套餐价格、16 家品牌 80 条五地区历史性能对照研究（可脚本复算）、客户端兼容性关系与冲突证据追踪。
3. **体系三｜消费决策与商业转化**：代理接入与兼容性检查器、地区性能对照、品牌横向对比、实付预算匹配、流量倍率计算、套餐榜单、风险核查及默认关闭的合规推广体系。
4. **扩展知识库（四类可交互聚合专题）**：
   - `/ai/`：AI 工具大全（45 份档案）
   - `/ai/short-drama/`：AI 短剧与漫剧制作专题（40 份档案 + 九步工作流 + 成本计算器 + 版权合规检查）
   - `/resources/`：免费资源库（48 份档案，严格区分 9 类免费口径）
   - `/software/`：软件工具与实用教程（50 项任务 / 48 个主关联 ID / 10 大领域）
