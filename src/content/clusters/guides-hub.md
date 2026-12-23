---
slugKey: "guides-hub"
sectionTitle: "代理接入全景工程手册：从零基础认知到生产级稳定配置"
sectionSubtitle: "系统串联设备架构、官方客户端、订阅格式、系统代理/TUN、付款周期与排障全链路决策框架。"
updatedAt: "2026-12-22"
faqs:
  - question: "第一次接触机场代理，最稳妥的完整接入顺序是什么？"
    answer: "严格按照「盘点设备与预算 → 选定并安装官方客户端 → 验证订阅格式与内核兼容 → 配置规则分流与 DNS → 首月低首付试运行」五阶段执行。先装客户端并完成接入兼容性检查，再购买小额月付套餐，可避免买完发现设备不支持或无法拉取订阅的沉没成本。"
  - question: "为什么不建议新手第一单直接购买年付套餐？"
    answer: "年付虽然月均折算价更低（例如本站收录的光速云 99 元/年、每月 69GB 套餐折算仅 8.25 元/月），但首次实付现金流高达 99 元，且在未完成本地宽带直连连通性、晚高峰丢包与客户端格式适配验证前就锁定 12 个月，试错成本远高于 25 元/168GB 的月付起步方案。"
  - question: "本站收录的 28 款客户端应该怎么选，需要全部了解吗？"
    answer: "不需要。按操作系统与使用习惯锁定 1 至 2 款主力即可：Windows/macOS/Linux 桌面端优先考虑基于 Mihomo 内核的 Clash Verge Rev 或跨平台 FlClash，以及多核心的 v2rayN；Android 常用 Clash Meta for Android、v2rayNG 或 FlClash；iOS 需配合合规外区 Apple ID 使用 Shadowrocket、Stash 或开源 sing-box for iOS；OpenWrt 软路由按架构选 OpenClash、Nikki、PassWall2 或 HomeProxy。"
  - question: "同一个机场的香港节点很快，为什么美国和日本节点慢很多？"
    answer: "跨区域带宽与物理路由差异极大。根据本站 2026-10-19 非晚高峰历史文字样本（16 个品牌 × 5 地区共 80 条记录），以香港为 100% 基准时，新加坡中位下载比例为 81.45%（15/16 品牌双地区超 300 Mbps），日本为 27.09%，台湾为 21.80%，美国仅 3.51%。历史数据不代表实时测速，但足以说明选购前必须按真实目标地区核对线路表现。"
  - question: "安装完客户端并导入订阅后，为什么浏览器能开网页但终端、游戏或桌面 AI 应用不走代理？"
    answer: "这通常是仅开启了「系统代理（System Proxy）」所致。系统代理只对遵循 HTTP/SOCKS 系统环境变量的浏览器和部分软件生效，命令行工具、Docker、UWP 应用与多数桌面客户端会绕过系统代理。需在终端显式导出代理环境变量，或在具备管理员权限的前提下启用虚拟网卡 TUN 模式并配置本地回环排除。"
  - question: "多台设备同时使用一个机场订阅，会不会被封号或额外扣费？"
    answer: "是否受限取决于具体品牌的并发 IP 数、设备上限与防共享条款，而不是客户端本身。本站 34 家品牌档案与 231 个套餐中，各家对同时在线设备数、端口倍率与审计规则存在明显差异。在跨电脑、手机与路由器部署前，应先核对套餐说明，并将各端自动更新间隔错开至 12–24 小时。"
  - question: "系统代理或 TUN 模式配置出错导致整个电脑断网，最快如何恢复？"
    answer: "遵循「先关 TUN、再关系统代理、最后退出客户端并复查网络代理设置」三步回滚：Windows 打开设置清除手动代理并确认网络适配器无残留虚拟网卡；macOS 通过 networksetup 关闭 Wi-Fi 的 webproxy/securewebproxy/socksfirewallproxy；如 DNS 仍异常，重置为 DHCP 自动获取或 223.5.5.5 后刷新系统 DNS 缓存即可恢复直连。"
  - question: "长期使用机场代理时，日常维护最容易忽略哪三个隐患？"
    answer: "第一是订阅链接长期未轮换且曾在聊天记录或陌生转换网页暴露；第二是客户端内核数月未更新导致新协议（如 VLESS Reality、Hysteria 2）或新规则集语法报错；第三是忽略流量重置日与节点倍率（如 2x、3x 专线节点），在 AI 大文件下载或视频同步时意外耗尽当月配额。"
  - question: "如果遇到节点全部超时或订阅拉取失败，应该先联系客服还是先本地自查？"
    answer: "先执行 3 分钟本地自查再提交工单。依次排查系统时间偏差（误差超过 90 秒会导致 VMess/TLS 鉴权失败）、本地宽带是否阻断订阅域名、防火墙或杀毒软件是否拦截内核进程，以及本地是否存在多个代理软件抢占 7890/7897 端口。带着精准报错码与排查记录联系服务商，定位效率最高。"
---

本手册面向希望系统建立代理接入工程能力的读者，覆盖从需求盘点、设备与客户端选型、订阅校验、规则分流到长期运维的完整生命周期。全文依托本站已结构化收录的 34 家机场品牌档案、231 个公开套餐口径、覆盖六大操作系统的 28 款官方客户端档案，以及 2026-10-19 非晚高峰 16 品牌 × 5 地区共 80 条历史文字样本编写。所有配置片段与命令模板均已彻底脱敏，采用保留占位域名 `example.invalid`，不含任何真实节点凭据或实时测速承诺。

---

## 一、五阶段全链路接入路线图：从零到生产级稳定运行

绝大多数代理接入失败并非源于“线路绝对不可用”，而是操作顺序颠倒：许多用户在尚未核实设备架构、App Store 账号条件与订阅格式之前，就直接下单购买长周期套餐，结果陷入客户端装不上、导入报语法错、规则冲突导致国内网站变慢或全局断网的连锁困境。将接入过程拆解为可验证、可回滚的五个独立阶段，能把试错成本压缩到最低。

```text
[阶段 1: 购前需求与风险审计]
  盘点 6 类设备架构 / 估算月流量 / 明确目标地区(HK/SG/JP/TW/US) / 核实首付与退款边界
        │
        ▼  验收门禁: 完成 /tools/traffic/ 与 /tools/plan-match/ 测算
[阶段 2: 官方客户端安装与权限基线]
  核对系统版本与 CPU 架构(x64/arm64) / 仅从官方仓库或正规商店获取 / 放行防火墙与内核权限
        │
        ▼  验收门禁: 客户端无报错启动，内核版本可读取，本地直连网络不受影响
[阶段 3: 订阅格式匹配与首月试运行]
  核对服务商下发格式(Clash YAML / sing-box JSON / URI) / 购买低首付短周期月付 / 安全导入
        │
        ▼  验收门禁: 节点列表完整加载，流量到期头解析正确，延迟探测返回正常数值
[阶段 4: 规则分流、DNS 防泄漏与模式定型]
  区分系统代理与 TUN 适用边界 / 启用 GeoSite+GeoIP 国内直连 / 配置 Fake-IP 或 Redir-Host DNS
        │
        ▼  验收门禁: 国内常用站点直连低延迟，目标境外站点连通，终端与关键应用按预期走流
[阶段 5: 长期运维、安全轮换与续费审计]
  设置 12-24h 错峰更新 / 监控倍率消耗与流量重置日 / 定期更新内核 / 留存备用低频一次性流量包
        │
        ▼  验收门禁: 具备 60 秒内切回直连或切换备用线路的应急能力
```

### 阶段 1：购前需求与风险审计（耗时约 10 分钟）

- **前置条件**：列出未来 6 个月内所有需要接入代理的终端（台式机、笔记本、手机、平板、Linux 服务器或 OpenWrt 软路由），并确认日常核心任务类型（文字检索、AI 对话与 API 调试、4K 流媒体、跨境电商后台或大文件同步）。
- **核心动作**：
  1. 使用 [流量需求估算工具](/tools/traffic/) 按日均网页浏览、高清视频时长、AI 生成与代码拉取量核算月度基础流量，再乘以 1.3 至 1.5 的安全冗余系数（用于抵消高倍率专线节点与系统更新消耗）。
  2. 结合 [地区性能差异研究](/research/region-comparison/) 校验目标地区预期。该研究基于 2026-10-19 非晚高峰 16 品牌 × 5 地区的 80 条历史文字样本显示：以香港中位下载 506.5 Mbps（中位延迟 24.5 ms）为 100% 基准，新加坡中位下载达香港的 81.45%（410 Mbps，延迟 +19 ms），日本降至 27.09%（137.5 Mbps，延迟 +30.5 ms），台湾为 21.80%（112 Mbps，延迟 +15 ms），美国仅 3.51%（18 Mbps，延迟 +121.5 ms）。若业务重度依赖美国或日本节点，切勿用香港节点的历史峰值推导实际体验。
  3. 使用 [套餐匹配计算器](/tools/plan-match/) 对比首次实付金额与月均折算成本。以本站收录的 [光速云](/brands/guangsuyun/) 为例：标准月付 25 元/月（168GB/月），年付小流量档 99 元/年（69GB/月，月均折算 8.25 元但首付 99 元），一次性不限时包 147 元（247GB）。首次试水应优先月付档位，切忌被“折算月均个位数”诱导一次性付出高额首付。
- **验证方法**：手头形成一份不超过 5 行的《需求基线单》：设备清单、最低月流量、核心地区、首月预算上限。
- **撤销/止损步骤**：此阶段尚未发生任何消费与系统修改；如发现目标设备受公司 IT 组策略管控禁止安装第三方网络驱动，应立刻终止采购，改用合规企业网络方案。

### 阶段 2：官方客户端安装与权限基线（耗时约 10 分钟）

- **前置条件**：已完成阶段 1 需求基线，并核对每台设备的 CPU 架构（Windows x64 vs ARM64、macOS Apple Silicon arm64 vs Intel x64、Android arm64-v8a vs armeabi-v7a、OpenWrt 路由器 SoC 架构）。
- **核心动作**：
  1. 访问 [28 款官方代理客户端大全](/clients/) 或按平台进入 [Windows](/clients/windows/)、[macOS](/clients/macos/)、[Android](/clients/android/)、[iOS](/clients/ios/)、[Linux](/clients/linux/)、[OpenWrt](/clients/openwrt/) 专题，仅通过官方 GitHub Releases、F-Droid 或正规 App Store 页面获取安装包，严禁在第三方“高速下载站”或来历不明的网盘下载二次打包软件。
  2. iOS 用户须提前确认是否持有合规外区 Apple ID，并评估商业付费软件成本（如 [Shadowrocket](/clients/shadowrocket/)、[Stash](/clients/stash/)、[Quantumult X](/clients/quantumult-x/)、[Surge 5](/clients/surge-ios/) 均需官方商店付费购买，而 [sing-box for iOS](/clients/sing-box-ios/)、[Hiddify](/clients/hiddify/) 等提供免费开源路径）。
  3. 安装完成后，先不要开启系统代理或 TUN，直接打开客户端检查底层内核（Mihomo / Xray-core / sing-box）是否正常加载、默认监听端口（如 7890、7897 或 10808）是否被本地已有软件占用。
- **验证方法**：使用 [客户端兼容性自检工具](/tools/client-check/) 确认系统、架构与目标核心一致，且客户端日志无 `bind: address already in use` 或权限拒绝报错。
- **撤销/止损步骤**：若安装后杀毒软件误报拦截或系统弹出未签名警告，请先核对官方 Release 页面的 SHA-256 校验值；若校验不符立即彻底删除安装包并全盘扫描；若决定更换客户端，卸载前确保已注销其后台服务（如 Clash Verge Service）。

### 阶段 3：订阅格式匹配与首月试运行（耗时约 10 分钟）

- **前置条件**：客户端已就绪；已通过 [代理接入与兼容性检查器](/tools/access-check/) 核对候选品牌与客户端的订阅格式兼容关系（详见 [订阅格式对照指南](/guides/subscription-formats/)）。
- **核心动作**：
  1. 在服务商后台复制专属订阅链接，先在本地确认其是否直接输出目标客户端所需格式（例如 [Clash Verge Rev](/clients/clash-verge-rev/) 与 [FlClash](/clients/flclash/) 原生消费 Clash YAML，[v2rayN](/clients/v2rayn/) 支持 Xray JSON / sing-box JSON / 节点 URI，[Hiddify](/clients/hiddify/) 与 [Karing](/clients/karing/) 基于 sing-box）。
  2. 将订阅链接粘贴至客户端配置文件栏完成首次拉取，严禁把真实订阅链接粘贴到陌生在线转换网站或公开社群中（安全规范见 [机场订阅安全手册](/guides/subscription/)）。
  3. 拉取成功后，先在“规则模式（Rule）”下测试节点延迟（注意区分 TCPing 与 URL-Test 真实 HTTP 握手延迟），挑选 2 个香港或新加坡低延迟节点及 1 个目标业务地区节点做基础连通性校验。
- **验证方法**：节点列表非空、剩余流量与到期时间显示正确、浏览器访问目标测试页返回 HTTP 200 且页面资源加载完整。
- **撤销/止损步骤**：若订阅拉取失败或节点全红，先不要反复高频点击更新（避免触发风控 429），转入 [订阅失败 5 阶段排查](/diagnosis/subscription-failed/) 逐项定位；若确认为服务商节点大面积不可用且处于退款窗口期，保留报错截图申请退款。

### 阶段 4：规则分流、DNS 防泄漏与模式定型（耗时约 15 分钟）

- **前置条件**：阶段 3 已验证单个节点可正常转发网页流量；理解 [系统代理与 TUN 模式工作原理](/guides/system-proxy/)。
- **核心动作**：
  1. **锁定工作模式**：日常仅浏览器与支持系统代理的桌面软件需要出站时，优先使用“系统代理（System Proxy）＋规则模式（Rule）”，资源占用最低且对局域网打印、内网 OA 干扰最小；当需要让命令行、Git、Docker、IDE 插件或桌面 AI 客户端透明走代理时，再按需启用 TUN 虚拟网卡模式。
  2. **配置国内直连与局域网绕过**：确保规则集包含 `GEOIP,LAN,DIRECT`、`GEOIP,CN,DIRECT` 以及企业内网私有网段（`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`）直连规则，避免国内视频会议、网银与局域网 NAS 流量绕道境外节点白白耗费流量并增加延迟。
  3. **收敛 DNS 解析链路**：在 Mihomo 或 sing-box 配置中启用 `nameserver`（国内 DoH/UDP 解析国内域名）与 `fallback`（境外加密 DNS 解析海外域名）分离策略，避免 DNS 污染或跨境 CDN 解析错位（例如把国内静态资源解析到海外边缘节点）。
  4. **关闭高风险默认行为**：非必要不长期开启“全局模式（Global）”；若本地同时运行企业 VPN（如 WireGuard / Cisco AnyConnect / EasyConnect），切勿同时开启客户端 TUN 模式，防止双层路由表死循环。
- **验证方法**：打开客户端“连接（Connections）”实时监控面板，分别访问国内常用站点（确认命中 `DIRECT` 规则）与境外目标站点（确认命中 `PROXY` 或对应地区策略组）；在终端执行下文第五节的脱敏诊断命令确认出口 IP 与 DNS 行为符合预期。
- **撤销/止损步骤**：任何自定义覆写（Override/Mixin）修改前，先导出当前可用配置备份。一旦调整规则后出现网页白屏或特定软件失联，立即停用覆写脚本并切回原始订阅配置。

### 阶段 5：长期运维、安全轮换与续费审计（每月 5 分钟）

- **前置条件**：已稳定运行满 1 个计费周期，积累了真实月度流量消耗曲线。
- **核心动作**：
  1. **错峰自动更新**：多台设备共享同一账号时，将订阅自动更新周期设为 12–24 小时，避免每次锁屏解锁或开机都向订阅服务器高频拉取。
  2. **双线路冗余策略**：对于将代理作为生产力刚需的 AI 办公与研发人群，建议采用「主力月付/季付套餐 ＋ 备用一次性不限时流量包」组合（例如主力满足日常月度配额，另备一个类似光速云 147 元/247GB 这类无月度过期的不限时流量包作为断网应急），避免单一服务商维护或波动时工作中断。
  3. **季度内核与安全巡检**：每季度检查一次客户端官方 Release 更新（修复安全漏洞并跟进协议演进）；若曾在借用设备登录或怀疑订阅链接外泄，第一时间在服务商面板执行 Reset Token 并在全部自有设备重新导入。
  4. **周期账单复核**：参考 [付款周期与账单成本指南](/guides/payment-cycle/)，只有在连续稳定使用 2–3 个月、确认晚高峰表现与工单响应可靠后，才考虑切换至季付或半年付，并依然避免超长期（2–3 年）预付锁定。
- **验证方法**：每月初核对一次实际消耗流量与套餐配额的匹配度（理想利用率在 60%–85% 之间，过低说明套餐买大，过高则存在月底断流风险）。
- **撤销/止损步骤**：当主力服务商出现持续多日失联、节点倍率单方面大幅上调或工单长期无人回复时，立即停止续费、在面板关闭自动续费（如有），并启用备用一次性套餐平滑过渡。

---

## 二、五大核心用户画像蓝图与站点工具路由

不同使用场景对延迟、吞吐、并发设备数与协议穿透能力的要求截然不同。套用别人的“推荐榜单”往往导致过度消费或体验翻车。下表按五类典型用户画像，给出经过工程拆解的设备选型、套餐口径、核心配置要点及本站直达决策工具。

| 用户画像 | 典型业务负载与月流量区间 | 推荐客户端组合（按平台） | 套餐与付款周期策略 | 关键配置与地区关注点 | 本站直达决策工具 |
|---|---|---|---|---|---|
| 零基础轻度检索者 | 网页资料检索、学术查重、偶发查文档；月耗 20–60GB | 桌面 [Clash Verge Rev](/clients/clash-verge-rev/) 或 [FlClash](/clients/flclash/)；安卓 [FlClash](/clients/flclash/)；iOS [Shadowrocket](/clients/shadowrocket/) | 首月选低首付月付（如 25 元档位试水）；稳定后按需评估小额不限时包或小流量年付 | 保持“系统代理＋规则模式”，无需开启 TUN；优先香港/新加坡节点，避免高倍率专线误选 | [新手入门路径](/recommend/beginner/)、[接入检查器](/tools/access-check/)、[套餐匹配](/tools/plan-match/) |
| AI 办公与短剧/内容创作者 | ChatGPT/Claude 对话、AI 绘图视频素材下载、多账号协作；月耗 120–300GB | macOS/Windows [Clash Verge Rev](/clients/clash-verge-rev/)；移动端 [Stash](/clients/stash/) 或 [Clash Meta for Android](/clients/clash-meta-for-android/) | 选用 150–300GB 月付主力档（参考光速云 168GB/25 元或 268GB/34 元口径），叠加备用不限时包 | 为 AI 服务单独建立地区策略组（绑定日本/新加坡/美国稳定出口，禁用自动频繁切 IP 防风控）；核实历史地区吞吐衰减 | [AI 工具导航](/ai/)、[AI 短剧成本专题](/ai/short-drama/)、[地区性能研究](/research/region-comparison/) |
| 全家/工作室多设备用户 | 4–8 台手机、电脑、平板与客厅电视盒同时在线；月耗 300–600GB | 软路由 [OpenClash](/clients/openclash/) 或 [Nikki](/clients/nikki/) / [HomeProxy](/clients/homeproxy/) 统一分流，外出手机装 [Karing](/clients/karing/) 或 [Shadowrocket](/clients/shadowrocket/) | 先核对品牌同时在线设备与 IP 限制条款，再选 500GB+ 大流量月付/季付 | 路由器旁路网关模式减少单机维护；严禁在弱性能路由器开启全量重型规则集导致内存溢出（OOM） | [多设备推荐专题](/recommend/multiple-devices/)、[OpenWrt 客户端](/clients/openwrt/)、[流量计算器](/tools/traffic/) |
| 程序员与运维工程师 | Git/Docker 镜像拉取、SSH 跳板、云控制台、API 自动化脚本；月耗 150–500GB | 桌面 [v2rayN](/clients/v2rayn/) 或 [Clash Verge Rev](/clients/clash-verge-rev/)；Linux 端 [sing-box for Desktop](/clients/sing-box-desktop/) 或 [v2rayA](/clients/v2raya/) | 主力月付＋备用不限时包双栈冗余；重点关注 VLESS Reality / Hysteria 2 / Trojan 协议支持 | 终端显式配置 `HTTP_PROXY`/`NO_PROXY` 或精细化 TUN 路由排除内网网段与 Docker 桥接子网（`172.17.0.0/16`） | [协议与线路百科](/network/)、[软件任务库](/software/)、[故障排查中心](/diagnosis/) |
| 大流量影音与跨区数据同步 | 4K 流媒体、云盘跨境备份、高频大文件传输；月耗 500–1000GB+ | 桌面 [Clash Party](/clients/clash-party/) 或 [Clash Nyanpasu](/clients/clash-nyanpasu/)；macOS 进阶 [Surge Mac](/clients/surge-mac/) | 严控单 GB 边际成本与倍率条款；优先核查 500GB–900GB 大流量档位及港新双区大带宽表现 | 重点关注 2026-10-19 历史样本中港新双地区达标特征（15/16 品牌港新超 300 Mbps），避免将 4K 流量导向低带宽高倍率节点 | [大流量套餐专题](/recommend/large-traffic/)、[地区交互对比](/tools/region-compare/)、[品牌横向对比](/tools/compare/) |

### 画像进阶决策树：30 秒锁定客户端架构

```text
你的主力使用环境是否包含 OpenWrt 软路由或家庭网关？
  ├─ 是 → 路由器内存 ≥ 256MB 且偏好 Clash YAML？
  │        ├─ 是 → OpenClash 或 Nikki（Mihomo 内核）
  │        └─ 否 → 追求轻量 sing-box 生态选 HomeProxy，多核灵活选 PassWall2
  └─ 否 → 主要在个人电脑与手机端使用
           ├─ 全家桶统一操作逻辑（跨 Win/Mac/Linux/Android/iOS）？
           │    ├─ 偏好 sing-box 统一内核 → Hiddify 或 Karing
           │    └─ 偏好 Mihomo / Clash 生态 → Clash Mi 或 桌面 Clash Verge Rev + 移动 FlClash/Stash
           └─ 分平台追求最强原生体验？
                ├─ Windows / macOS / Linux → Clash Verge Rev（规则流）或 v2rayN（多核极客流）
                ├─ Android → Clash Meta for Android（YAML）或 v2rayNG（URI 轻量）或 NekoBox
                └─ iOS → Shadowrocket（高性价比全能）或 Stash（Clash 规则无缝迁移）或 sing-box for iOS（开源免费）
```

---

## 三、高频接入翻车成本矩阵：避开最贵的 8 个工程与消费陷阱

新手在接入代理时损失的不仅是套餐费用，更包括反复重装软件的时间成本、工作断网的机会成本，以及误用不安全工具引发的隐私风险。下表量化拆解了社区反馈最高频的 8 类翻车场景，列出根因、隐性代价与硬核规避方案。

| 翻车场景 | 直接触发原因 | 常见金钱/时间/安全损失 | 事前硬性规避动作 | 事后快速补救入口 |
|---|---|---|---|---|
| 1. 首单盲买多年付“白菜价”套餐 | 只看折算月价（如折合 5–8 元/月），未测试本地宽带连通性与晚高峰负载 | 首付 100–300 元沉没，遇线路波动或跑路无处维权 | 首月强制采用 25 元左右月付试水；参阅 [风险识别指南](/risk/) 与 [付款周期手册](/guides/payment-cycle/) | 保留账单与节点超时日志申请工单协商，切勿继续加购续费 |
| 2. 买完发现 iOS 装不了客户端 | 以为买完机场自动赠送 iOS 软件，未准备外区 Apple ID 或购软预算 | 套餐生效后闲置数周，或误买来路不明的共享账号导致设备锁机 | 先读 [设备与系统兼容性指南](/guides/device-compatibility/)，确认 iOS 商店获取路径后再下单 | 优先使用合规自注册外区账号在 App Store 购买正版软件，或先在电脑端启用 |
| 3. 把真实订阅粘贴到陌生在线转换站 | 客户端报格式错，急于找百度搜出的在线转换链接转换 Clash/sing-box 配置 | 个人订阅 Token 被第三方服务器明文留存，流量被盗刷、账号触发多人共享风控 | 绝不向未知网页提交真实订阅链接；优先核对服务商原生支持格式或使用本地受控转换 | 立刻登录机场后台执行 Reset Token，删除旧订阅并重新导入 |
| 4. 误下仿冒客户端安装包 | 通过搜索引擎广告位下载“Clash 中文官网”或第三方打包 EXE/DMG | 捆绑木马、劫持剪贴板或窃取浏览器 Cookie，安全风险极高 | 仅通过 [28 款官方客户端大全](/clients/) 核对官方仓库与商店入口，校验安装包哈希 | 立即断网查杀、更换关键账号密码并重置机场订阅 Token |
| 5. 系统代理与 TUN 同时与企业 VPN 冲突 | 居家办公同时开启公司 VPN 与代理客户端 TUN 虚拟网卡 | 路由表互相劫持，公司内网与公网同时瘫痪，会议掉线 | 办公时段关闭代理客户端 TUN，必要时仅用浏览器独立插件（如分流代理配置）隔离 | 关闭 TUN 与系统代理后重启网卡，详见 [连接超时排障](/diagnosis/connection-timeout/) |
| 6. 忽略节点倍率烧干月度配额 | 将 3x/5x 专线节点或全局模式用于下载大文件、网盘同步与系统更新 | 一晚耗尽 168GB 月流量，被迫额外购买流量重置包 | 明确分辨节点名称中的倍率标识（如 `x2`、`x3`），国内大文件下载确认走 `DIRECT` | 检查客户端实时连接日志确认大流量进程，补充直连规则 |
| 7. AI 服务频繁触发风控封号或验证 | 开启自动测速（URL-Test）高频切换出口国家，或使用高风险共享 IP 节点 | 对话中断、触发人机验证循环甚至账号受限 | 为 AI 域名单独建立手动选择（Select）固定节点组，锁定延迟与纯净度更稳的地区节点 | 清理浏览器目标站点 Cookie，切换固定地区节点后重新登录 |
| 8. 异常退出客户端遗留系统代理 | 电脑强制关机或直接杀掉客户端进程，未让客户端自动清理系统代理注册表 | 次日开机后“微信能发消息但所有浏览器打不开网页” | 养成通过客户端托盘菜单“退出”的习惯；熟悉下文一分钟清理命令 | 执行下文第六节的 Windows/macOS 系统代理强制清除命令 |

---

## 四、脱敏配置骨架与跨系统核心诊断命令速查表

在生产环境排查代理问题时，切忌“盲目重启电脑”或“不停换节点碰运气”。下面提供一套可直接复制执行的脱敏配置参考骨架与跨平台命令行速查工具箱。所有 URL、端口与域名均使用合规保留占位符 `example.invalid`，不会触碰任何真实节点凭据。

### 4.1 通用安全分流基线骨架（Mihomo / Clash YAML 覆写参考）

当需要在支持规则覆写的桌面端（如 Clash Verge Rev、FlClash）确保局域网与企业内网不被误代理、同时防止 DNS 污染时，可参考以下最小化脱敏结构：

```yaml
# 脱敏最小化安全分流基线骨架（仅供结构学习与覆写参考，不含真实节点）
mixed-port: 7897
allow-lan: false
bind-address: 127.0.0.1
mode: rule
log-level: info
ipv6: false

dns:
  enable: true
  listen: 127.0.0.1:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "ntp.*.com"
    - "time.*.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  fallback:
    - https://1.1.1.1/dns-query
    - https://8.8.8.8/dns-query
  fallback-filter:
    geoip: true
    geoip-code: CN
    ipcidr:
      - 240.0.0.0/4

# 示例占位节点（不可连接，实际使用须由个人订阅动态下发）
proxies:
  - name: "EXAMPLE-SG-01"
    type: trojan
    server: node-sg.example.invalid
    port: 443
    password: "REDACTED_CREDENTIAL"
    sni: node-sg.example.invalid
    udp: true

proxy-groups:
  - name: "PROXY"
    type: select
    proxies:
      - "EXAMPLE-SG-01"
      - DIRECT
  - name: "AI-FIXED"
    type: select
    proxies:
      - "EXAMPLE-SG-01"

rules:
  # 1. 局域网与私有地址强制直连（防内网失联）
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  # 2. 示例业务域定向分流
  - DOMAIN-SUFFIX,ai-service.example.invalid,AI-FIXED
  # 3. 国内直连兜底
  - GEOIP,CN,DIRECT
  - MATCH,PROXY
```

### 4.2 跨操作系统 5 分钟排障命令速查表

按「查端口监听 → 查系统代理残留 → 查时钟偏差 → 对比直连与代理出口」四步执行，可在 3 分钟内区分是本地环境故障还是远程节点故障。

#### macOS / Linux（Bash / Zsh）

```bash
# 1. 检查本地代理监听端口（以 7897 / 7890 / 10808 为例）
lsof -nP -iTCP:7897 -sTCP:LISTEN || ss -lntp | grep -E '7897|7890|10808'

# 2. 检查当前 Shell 是否残留代理环境变量
env | grep -iE 'http_proxy|https_proxy|all_proxy|no_proxy'

# 3. 检查 macOS Wi-Fi 系统代理开关状态（避免残留假断网）
networksetup -getwebproxy "Wi-Fi"
networksetup -getsecurewebproxy "Wi-Fi"
networksetup -getsocksfirewallproxy "Wi-Fi"

# 4. 检查本机 UTC 时间（与标准时间偏差超过 90 秒会导致 VMess/TLS 握手失败）
date -u "+%Y-%m-%d %H:%M:%S UTC"

# 5. 对比直连与本地代理出口的 HTTP 状态码（脱敏占位目标）
curl -I --noproxy '*' --connect-timeout 5 https://direct-check.example.invalid/
curl -I --proxy http://127.0.0.1:7897 --connect-timeout 8 https://proxy-check.example.invalid/
```

#### Windows（PowerShell）

```powershell
# 1. 检查本地代理监听端口与对应进程 PID
Get-NetTCPConnection -LocalPort 7897,7890,10808 -State Listen -ErrorAction SilentlyContinue |
  Select-Object LocalAddress, LocalPort, OwningProcess

# 2. 检查 Windows Internet 设置中的系统代理注册表状态
Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' |
  Select-Object ProxyEnable, ProxyServer, ProxyOverride

# 3. 检查当前系统是否存在代理相关虚拟网卡（TUN 残留排查）
Get-NetAdapter | Where-Object { $_.InterfaceDescription -match 'Wintun|TUN|Mihomo|sing-box|Clash' } |
  Select-Object Name, InterfaceDescription, Status

# 4. 检查系统时间与时区（排除 TLS/鉴权时间偏差）
Get-Date -Format "yyyy-MM-dd HH:mm:ss K"

# 5. 测试本地代理端口 TCP 连通性
Test-NetConnection -ComputerName 127.0.0.1 -Port 7897
```

---

## 五、全链路异常一键回滚与断网急救 SOP

当配置实验失败导致无法访问网页、局域网共享中断或系统更新卡死时，按以下标准化回滚步骤可在 60 秒内将系统恢复至出厂直连状态。

### 5.1 Windows 一键清理系统代理与刷新 DNS（PowerShell 管理员运行）

```powershell
# 第一步：先在托盘完全退出代理客户端，确认无后台内核进程
# 第二步：强制关闭 Windows 系统代理并清空代理地址
$regPath = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings'
Set-ItemProperty -Path $regPath -Name ProxyEnable -Value 0
Remove-ItemProperty -Path $regPath -Name ProxyServer -ErrorAction SilentlyContinue

# 第三步：清除当前终端会话残留环境变量
Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY, Env:ALL_PROXY -ErrorAction SilentlyContinue

# 第四步：刷新本地 DNS 缓存并验证直连解析
ipconfig /flushdns
Resolve-DnsName example.com -Type A
```

### 5.2 macOS 一键清理系统代理与刷新 DNS（Terminal）

```bash
# 第一步：确认客户端已关闭 TUN 并完全退出
# 第二步：关闭 Wi-Fi 的 HTTP / HTTPS / SOCKS 系统代理（如使用有线网请替换为对应接口名）
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
networksetup -setautoproxystate "Wi-Fi" off

# 第三步：清除终端会话变量并刷新 macOS DNS 缓存
unset http_proxy https_proxy HTTP_PROXY HTTPS_PROXY all_proxy ALL_PROXY
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder
```

### 5.3 验证回滚成功的 3 个硬指标

1. `ProxyEnable` 返回 `0`（Windows）或三个 `networksetup` 状态均为 `Enabled: No`（macOS）。
2. 网络适配器列表中不再出现处于 `Up` 状态的 `Wintun` / `utun` 代理虚拟网卡（系统保留的基础 `utun` 除外）。
3. 浏览器打开任意国内常用站点响应时间恢复至本地宽带正常基线，且不再弹出证书错误或 `ERR_PROXY_CONNECTION_FAILED`。

---

## 六、四大真实网络环境接入适配策略矩阵

同样的客户端与同一份订阅，在家庭光纤、高校校园网、企业办公网和手机蜂窝网络下的连通表现可能截然不同。许多看似“机场节点全部超时”的报错，实际源于当前所处物理网络的准入机制、防火墙端口策略或双栈 IPv6 路由异常。下表按四类高频物理网络给出针对性工程适配方案：

| 物理网络环境 | 典型底层网络特征与限制 | 最常触发的接入故障 | 推荐客户端工作模式与配置策略 | 断网前必做隔离与放行项 |
|---|---|---|---|---|
| 家庭宽带（光纤/千兆路由） | 常规家用 NAT、双栈 IPv4/IPv6 普及、运营商夜间跨网拥堵 | IPv6 优先解析导致分流漏流，或局域网 NAS/打印机因全局规则失联 | 桌面用系统代理＋规则模式，多设备家庭上 OpenWrt 软路由统一分流；客户端关闭非必要 IPv6 转发 | 将 `192.168.0.0/16`、`10.0.0.0/8`、`.lan` 与路由器管理 IP 置于最高优先级 `DIRECT` |
| 高校校园网（Portal 认证/802.1X） | 必须先完成网页认证门户登录；部分宿舍网对高频 UDP 限速或封锁非标端口 | 开机自启客户端抢先接管 DNS，导致弹出不了校园网登录认证页，全网假死 | 关闭“开机自动开启系统代理/TUN”，先直连完成校园网认证再启动代理；优先选 443 端口 TCP/TLS 类节点 | 把校园网认证门户域名与内网教务系统网段加入 `fake-ip-filter` 与直连白名单 |
| 企业/园区办公网（深度包检测/代理网关） | 出口防火墙常限制高危端口与未知 UDP 流量；办公电脑常同时安装企业 VPN | 代理 TUN 与企业 VPN 抢夺默认路由表导致 OA、内网 Git、财务系统全线瘫痪 | 严禁在办公机开启全局 TUN；优先使用独立浏览器配置或仅对白名单域名走代理，并确保严格遵守单位信息安全规范 | 将企业内网域后缀（如 `corp.example.invalid`）与内网私有网段强制排除在代理之外 |
| 蜂窝移动网络（4G/5G 漫游与弱网） | 基站切换频繁导致 TCP 长连接重置；部分地区 NAT 映射超时极短 | 地铁或电梯切基站后连接假死不自动恢复，或后台高频拉取订阅耗电发热 | 手机端优先选具备稳定断线重连能力的客户端，关闭“每次切换网络自动刷新订阅”，按需开启省电分流规则 | 遇到信号切换卡死时先开关一次客户端节点连接（不必重启手机），确保系统未误锁“始终阻止直连” |

### 6.1 不同网络环境下的排错先后顺序

1. **校园网与酒店 Wi-Fi 首查门户认证**：每次连接陌生公共或校园 Wi-Fi，先关闭客户端代理，打开任意非 HTTPS 触发页或校园认证地址，确认本机已拿到有效公网出口后，再恢复代理开关。
2. **家庭双栈宽带首查 IPv6 泄露**：如果规则里只写了 IPv4 国内段直连或 DNS 优先返回了 AAAA 记录，浏览器可能绕过代理规则直连海外 IPv6 地址并发生超时。在没有明确 IPv6 代理需求前，保持客户端配置 `ipv6: false` 是最稳妥的基线实践。
3. **企业办公网首查合规与路由隔离**：在受公司 IT 管控的设备上，切勿私自安装未经授权的虚拟网卡驱动或绕过企业安全审计网关；若确有合规跨境资料查阅需求，应优先向 IT 部门申请官方跨境白名单通道。

---

## 七、分角色可执行核查清单（Checklist）

在正式下单、首次配置或扩容多设备之前，请对应自身角色逐项打勾，确保无遗漏项。

### 7.1 零基础新手（首次接入前核对）

- [ ] 已分清机场服务商、代理协议、底层内核与图形客户端四者关系（见 [代理与 VPN 区别](/guides/proxy-vpn/)）。
- [ ] 已通过 [28 款客户端大全](/clients/) 确认自己每台设备均有合法官方安装渠道（尤其已确认 iOS 商店账号条件）。
- [ ] 已通过 [流量估算器](/tools/traffic/) 确定月均基础流量，并预留 30% 以上冗余。
- [ ] 首单已锁定低首付短周期月付方案，未在未测试前直接购买年付或多年付。
- [ ] 已确认绝不向陌生网页或聊天群发送真实订阅链接。

### 7.2 AI 办公与跨境内容从业者（稳定性优先）

- [ ] 已查阅 [地区性能差异研究](/research/region-comparison/)，清楚香港/新加坡与日本/美国在历史样本中的带宽与延迟落差，不盲信单一地区宣传数据。
- [ ] 已为 AI 工具与跨境后台配置独立的手选固定地区策略组，关闭自动高频切换节点。
- [ ] 已区分节点倍率（如 1x 日常节点 vs 2x/3x 专线节点），避免视频素材批量下载时流量失控。
- [ ] 已部署「主力月付＋备用不限时包」双线路冗余，确保截止日期前不断网。
- [ ] 已开启浏览器独立配置或分流规则，防止国内办公软件（钉钉、飞书、企业微信）绕道境外导致音视频卡顿。

### 7.3 家庭与小团队多设备管理员（并发与维护优先）

- [ ] 已逐项核对品牌档案中的同时在线设备数、并发 IP 策略与防共享审计规则（见 [34 家品牌档案库](/brands/)）。
- [ ] 已评估是否采用 OpenWrt 软路由统一分流（[OpenClash](/clients/openclash/) / [Nikki](/clients/nikki/) / [HomeProxy](/clients/homeproxy/)），并确认路由器内存与 CPU 足以承载所选规则集。
- [ ] 已将家中所有独立客户端的自动订阅更新间隔错开设为 12–24 小时。
- [ ] 已为局域网打印机、NAS、智能家居网关与私有网段配置强制 `DIRECT` 规则，避免内网互访中断。
- [ ] 已建立一份脱敏本地文档记录各设备所用客户端版本与回滚方法，方便家人断网时一键切回直连。

### 7.4 开发者与技术极客（终端与协议掌控优先）

- [ ] 已在客户端确认所选内核（Mihomo / Xray-core / sing-box）支持目标订阅包含的现代协议（VLESS / Trojan / Hysteria 2）。
- [ ] 已在 Shell 配置文件（`.zshrc` / `.bashrc` / PowerShell Profile）中编写按需启停代理函数（`proxy_on` / `proxy_off`），并正确设置 `NO_PROXY=localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16`。
- [ ] 若启用 TUN 模式运行 Docker 或 Kubernetes 本地集群，已将虚拟桥接网段加入路由排除列表（`route-exclude-address`）。
- [ ] 已使用非破坏性覆写（Override / Mixin）管理自定义分流规则，避免每次更新订阅时手动修改被覆盖。
- [ ] 已验证本机 NTP 时间同步正常，并掌握用脱敏 `curl` 命令分段隔离 DNS、TLS 与代理转发故障的方法。

---

## 八、全站知识图谱与深度阅读索引

完成本全景手册的宏观建立后，可按实际推进节点直接跳转至对应深度专题与交互计算工具，构建闭环工作流：

| 推进阶段 | 对应核心知识专题 | 配套交互工具与研究数据 | 解决的核心工程问题 |
|---|---|---|---|
| 概念建立 | [机场代理、VPN 与客户端区别](/guides/proxy-vpn/)、[协议与线路百科](/network/) | [34 家品牌档案](/brands/)、[231 个套餐总库](/plans/) | 厘清四层技术架构、安全边界与计费差异 |
| 软硬件匹配 | [设备与系统兼容性指南](/guides/device-compatibility/)、[28 款官方客户端大全](/clients/) | [客户端自检](/tools/client-check/)、[6 层接入检查器](/tools/access-check/) | 避免系统版本、CPU 架构与商店渠道踩坑 |
| 订阅与格式 | [机场订阅安全手册](/guides/subscription/)、[YAML/JSON/URI 格式对照](/guides/subscription-formats/) | [订阅失败 5 阶段排查](/diagnosis/subscription-failed/) | 解决订阅导入报错、解析异常与 Token 防泄漏 |
| 路由与排障 | [系统代理与 TUN 指南](/guides/system-proxy/)、[客户端启动排障](/diagnosis/client-startup/) | [连接超时排障](/diagnosis/connection-timeout/)、[软件任务库](/software/) | 实现国内外精准分流、终端走代理与快速止损 |
| 成本与地区 | [付款周期与账单指南](/guides/payment-cycle/)、[风险避坑专题](/risk/) | [流量估算](/tools/traffic/)、[套餐匹配](/tools/plan-match/)、[地区性能研究](/research/region-comparison/) | 平衡首付风险、流量倍率与跨地区真实吞吐落差 |
