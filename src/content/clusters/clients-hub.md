---
slugKey: "clients-hub"
sectionTitle: "28 款代理客户端架构选型、供应链校验与跨生态迁移工程百科"
sectionSubtitle: "系统拆解四大主流内核架构、28 款跨平台客户端分类谱系、开源与商业授权治理、SHA-256 完整性校验 SOP、旧客户端无损迁移路径及角色化工具链配置方案。"
updatedAt: "2026-12-22"
faqs:
  - question: "Mihomo、Xray-core、sing-box 与苹果端商业内置引擎有什么本质区别？"
    answer: "三类开源核心与闭源商业引擎定位不同。Mihomo（原 Clash.Meta）以 Clash YAML 规则体系为核心，策略组、覆写与规则集生态最成熟；Xray-core 侧重 VLESS、XTLS 与单节点精细化路由，原生使用 JSON 与节点 URI；sing-box 采用统一数据平面设计，原生支持多种现代传输协议与跨平台苹果/安卓官方图形端，但 JSON 语法校验更严格；Shadowrocket、Stash、Surge、Quantumult X 等苹果商业引擎则针对 iOS/macOS NetworkExtension 内存上限与系统集成做了深度优化，且自带各自专属规则或脚本语法。"
  - question: "为什么客户端支持 VLESS 或 Hysteria 2，却依然无法直接导入某个机场的订阅？"
    answer: "客户端协议能力与机场订阅下发格式分属不同层级。即使内核支持对应协议，如果服务商仅下发专属封闭格式、未适配新版字段语法，或下发的是 Clash YAML 而用户将其导入仅接收 sing-box JSON 的客户端，解析依然会报错。导入前必须同时核对客户端内核版本、订阅格式（Clash YAML、sing-box JSON、节点 URI 或 Surge Conf）以及服务商套餐本身的开放策略。"
  - question: "开源免费客户端、App Store 付费软件和机场品牌专属客户端应该如何取舍？"
    answer: "优先选择代码公开、渠道可验的第三方通用开源客户端，可实现软件与机场服务解耦，更换服务商时无需重新学习工具，且社区可审计代码行为。在 iOS 平台若需要深度规则、重写或网络调试功能，可按需从官方 App Store 购买商业闭源软件；而机场品牌专属客户端虽然上手门槛低，但通常闭源且绑定单一服务商，缺乏独立安全审计，仅建议作为临时应急而非主力工具。"
  - question: "如何验证下载的代理客户端安装包没有被第三方二次打包或植入后门？"
    answer: "严禁通过搜索引擎广告位、第三方下载站或陌生网盘获取客户端。必须先核对官方文档或仓库所有者路径，再从官方 GitHub Releases 或正规应用商店下载，随后在本地使用 PowerShell 的 Get-FileHash、macOS 的 shasum -a 256 或 Linux 的 sha256sum 计算安装包 SHA-256 哈希值，与发布页公示的校验和逐字比对，任一字符不符均应立即删除。"
  - question: "遇到旧客户端归档、更名或仓库迁移（如 NekoBox 归档、FlClash 换库、Mihomo Party 更名）怎么办？"
    answer: "应以官方声明为准及时迁移，切勿继续停留在已停止安全更新的旧版或从非官方应用商店下载同名山寨应用。例如本站资料记录，NekoBox for Android 原仓库已于 2026-11-21 归档且同名 Google Play 版本存在被第三方控制的警告，安卓用户应迁移至 v2rayNG、FlClash、Hiddify 或官方 sing-box for Android；FlClash 原仓库 chen08209/FlClash 已跳转至 concord-net/FlClash；Mihomo Party 已更名为 Clash Party，需认准最新官方仓库获取更新。"
  - question: "同时使用 Windows、macOS、Android、iOS 和 OpenWrt 时，怎样减少多端配置维护成本？"
    answer: "最稳妥的策略是统一内核与订阅格式家族，而不是强求五端安装完全同名的软件。若以 Clash YAML 为主线，桌面用 Clash Verge Rev 或 FlClash、安卓用 FlClash 或 Clash Meta for Android、iOS 用 Stash 或 Clash Mi、软路由用 OpenClash 或 Nikki；若以 sing-box 为主线，则可用 Hiddify、Karing 或官方 sing-box 跨平台矩阵，大幅降低规则与策略组重复维护成本。"
  - question: "桌面端日常应该优先开启系统代理（System Proxy）还是虚拟网卡（TUN）模式？"
    answer: "如果仅需浏览器及支持系统代理设置的桌面软件访问境外资源，优先使用系统代理配合规则模式，开销最低、对局域网与企业内网干扰最小。当命令行工具、Git、Docker、IDE 插件或部分忽略系统代理的桌面 AI 应用需要透明走代理时，再通过服务模式启用 TUN 虚拟网卡，并确保配置局域网段与企业内网直连排重。"
  - question: "iOS 设备不购买付费商业客户端，有哪些合规的免费开源选择？"
    answer: "在核对对应地区 App Store 可用性的前提下，iOS 用户可关注官方开源发布的 sing-box for iOS（SFI），以及提供跨平台生态的 Hiddify、Karing 与 Clash Mi（具体商店条款与地区上架状态须以官方仓库与商店页面为准）。它们均属于网络配置与连接管理工具，不包含任何节点或机场服务。"
  - question: "从停更的原版 Clash 客户端或旧版 v2rayN 迁移到新客户端，怎样避免自定义规则丢失？"
    answer: "迁移前先将原配置目录整体备份，并把订阅链接、自建规则（Domain/IP/Process）与节点信息拆离。不要把旧版客户端生成的完整运行时文件直接覆盖进新软件，而应在新客户端中重新拉取官方订阅，再以覆写（Override/Mixin）或独立规则集方式增量导入自定义分流条目，最后在连接监控面板逐条验证命中情况。"
  - question: "家庭或工作室在 OpenWrt 软路由上，OpenClash、Nikki、PassWall2 与 HomeProxy 怎么区分？"
    answer: "OpenClash 与 Nikki 均面向 Mihomo 内核与 Clash YAML 生态，其中 OpenClash 社区教程最丰富，Nikki 专注现代透明代理但明确要求 OpenWrt 不低于 24.10、Linux 内核不低于 5.13 且使用 firewall4；PassWall2 面向 Xray-core 与 sing-box 多核心及细粒度访问控制；HomeProxy 定位 ImmortalWrt 环境下的 sing-box 路由代理，并明确限定 ARM64 与 AMD64 架构，不可直接套用于所有通用 OpenWrt 固件。"
---

本百科面向需要系统理解代理软件技术谱系、制定跨平台客户端选型规范并落地安全部署流程的读者。全文严格以本站结构化收录的 28 款代理客户端档案（覆盖 Windows、macOS、Android、iOS/iPadOS、Linux 与 OpenWrt 六大平台）为事实基准，坚持「客户端软件、底层内核、传输协议、订阅格式、机场服务」五层实体分离原则：客户端本身仅是本地网络配置与路由调度工具，不附带节点或线路权益，本手册也不做任何主观跑分排名或实时测速承诺。所有命令与配置片段均已完成脱敏处理，仅使用保留占位域名 `example.invalid` 与本地回环地址 `127.0.0.1`。

---

## 一、四大代理内核生态全景深度对照：Mihomo、Xray-core、sing-box 与闭源商业引擎

决定一款代理客户端真实能力上限的，并不是图形界面的视觉风格，而是其底层驱动的网络代理内核。绝大多数用户在选购客户端时陷入盲区，往往是因为把「外壳界面」误认为「转发核心」，例如把 Clash Verge Rev、FlClash、Clash Party 与 OpenClash 当成彼此完全割裂的工具，实际上它们共用同一套 Mihomo（原 Clash.Meta）核心语义；同理，Hiddify、Karing、sing-box 官方全平台客户端与 HomeProxy 共享 sing-box 数据平面。先看懂客户端在操作系统中的四层工作栈，再对照四大核心的架构取舍，就能从源头避免选型失误。

```text
+-----------------------------------------------------------------------+
| 第 1 层：系统流量接入层 (Inbound)                                       |
|   HTTP / SOCKS5 混合监听端口 (如 127.0.0.1:7897 / 10808)               |
|   虚拟网卡 TUN (Windows Wintun / macOS utun / Linux tun / iOS NE)     |
|   透明代理 TProxy / Redirect (Linux / OpenWrt firewall4 / nftables)    |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
| 第 2 层：DNS 解析与规则路由引擎 (DNS & Router)                          |
|   Fake-IP / Redir-Host 映射 | 分流规则集 (GeoSite / GeoIP / Rule-Set)   |
|   进程名匹配 | 策略组调度 (Select / URL-Test / Fallback / Load-Balance)|
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
| 第 3 层：代理协议封装层 (Outbound Protocols)                            |
|   Shadowsocks | VMess | VLESS | Trojan | Hysteria 2 | TUIC | WireGuard|
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
| 第 4 层：传输与安全握手层 (Transport & TLS)                             |
|   TCP / UDP / WebSocket / gRPC / HTTPUpgrade / QUIC / TLS / Reality   |
+-----------------------------------------------------------------------+
```

围绕上述四层架构，当前主流代理软件生态清晰分化为四大内核阵营。下表从配置语言、规则机制、协议支持边界、平台延伸力与工程维护特征五个维度，给出客观结构化对照：

| 对比维度 | Mihomo（原 Clash.Meta） | Xray-core（含 V2Ray 谱系） | sing-box（SagerNet 生态） | 闭源商业引擎（Shadowrocket / Stash / Surge / QX） |
|---|---|---|---|---|
| 典型代表客户端 | [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Clash Party](/clients/clash-party/)、[OpenClash](/clients/openclash/)、[Nikki](/clients/nikki/) | [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)、[v2rayA](/clients/v2raya/)、[PassWall2](/clients/passwall2/) | [Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[sing-box for iOS](/clients/sing-box-ios/)、[HomeProxy](/clients/homeproxy/) | [Shadowrocket](/clients/shadowrocket/)、[Stash](/clients/stash/)、[Quantumult X](/clients/quantumult-x/)、[Surge 5](/clients/surge-ios/)、[Surge Mac](/clients/surge-mac/) |
| 原生配置格式 | Clash YAML（缩进敏感，支持锚点与覆写） | Xray JSON、通用节点 URI（Base64 订阅） | sing-box JSON（结构化严格，版本演进快） | 各自专属格式（Shadowrocket Conf、Stash YAML、Surge Conf、QX Conf） |
| 规则与策略组体系 | 极强；支持外部 Rule-Provider、进程匹配、多级策略组与脚本覆写 | 以路由对象数组与出站标签为主，单节点调度灵活，可视化策略组依赖 GUI 壳 | 统一规则与 Rule-Set（SRS 二进制规则集），内存占用低，规则表达清晰 | 极强；深度支持 MITM 抓包、HTTP 重写、JavaScript 脚本与网络诊断面板 |
| 主流协议覆盖 | Shadowsocks、VMess、VLESS、Trojan、Hysteria 2、TUIC 等 | VLESS（含 XTLS/Reality 源头生态）、VMess、Trojan、Shadowsocks 等 | VLESS、VMess、Trojan、Shadowsocks、Hysteria 2、TUIC、WireGuard 等 | 按各家商业版本迭代，主流覆盖 SS/VMess/Trojan，部分型号跟进 VLESS/Hysteria 2/TUIC |
| 跨平台一致度 | 覆盖桌面、安卓与 OpenWrt；iOS 端依赖 Stash 或 Clash Mi 等适配 | 桌面与安卓极强；OpenWrt 成熟；iOS 端主要靠第三方闭源集成 | 全六大平台原生贯通，官方直接维护 Android/iOS/macOS/Desktop 图形端 | 主要聚焦 Apple 生态（iOS/iPadOS/macOS/tvOS），无 Windows/Linux 版本 |
| 工程与运维边界 | 规则生态最普及，但旧版 Clash 语法已停更，须区分 Mihomo 扩展字段 | 单核稳定，但在多协议（如 Hysteria 2）场景常需配合 GUI 多核心切换 | 版本升级可能带来配置字段废弃与 Schema 变更，跨版本须同步更新模板 | 闭源不可审计源码，受限于 App Store 地区政策与付费授权模型 |

### 1. Mihomo 生态：规则分流与机场订阅兼容性最广泛的通用底座

原版 Clash 内核停止维护后，Mihomo（原 Clash.Meta）迅速承接了整个 Clash YAML 生态的迭代重任，并补齐了 VLESS、Hysteria 2、TUIC 以及增强型 Fake-IP DNS 等现代特性。对于绝大多数使用商业机场服务的桌面、安卓与软路由用户而言，服务商后台默认生成的「Clash 订阅」本质上就是面向 Mihomo 扩展字段的 YAML 文档。此外，部分桌面客户端如 [Clash Nyanpasu](/clients/clash-nyanpasu/) 还探索了同时挂载 Mihomo 与 Rust 编写的 Clash-rs 内核，为多核心实验提供了扩展路径。不过需要清醒认识到，Mihomo 的规则集若不做收敛，在内存仅有 128MB–256MB 的低配路由器上容易触发内存告警，因此软路由场景需配合二进制 MRS 规则集或按需裁剪。

### 2. Xray-core 生态：节点协议原教旨与多核心桌面工具的基石

Xray-core 源自 V2Ray 生态并主导了 VLESS 与 XTLS Reality 等关键协议标准的演进。它的核心优势在于对底层流传输参数（如 TLS 指纹伪装、流控、分片、多路复用）拥有极高的可控度，且配置文件采用标准 JSON 结构，非常适合自建节点运维与细粒度出站路由编排。在图形客户端层面，[v2rayN](/clients/v2rayn/) 与 [PassWall2](/clients/passwall2/) 早已超越单一核心边界，演化为可同时调度 Xray-core、sing-box 甚至 Mihomo 的多核心调度器；而 [v2rayNG](/clients/v2rayng/) 与 [v2rayA](/clients/v2raya/) 则分别守住了 Android 轻量节点管理与 Linux/网关 Web 透明代理两大阵地。使用 Xray 系客户端时，最大的注意事项是区分「纯节点列表 URI 订阅」与「带完整策略组的规则配置」：前者本身不包含机场编排好的复杂策略组，分流效果高度依赖本地路由规则库（`geosite.dat` 与 `geoip.dat`）的及时更新。

### 3. sing-box 生态：统一数据平面与六端原生的现代架构

sing-box 的设计目标是打造一个统一、轻量化、覆盖全平台的通用代理平台，把过去分散在不同二进制工具中的协议（VLESS、Hysteria 2、TUIC、WireGuard、ShadowTLS 等）收敛到同一套 Go 代码库与统一路由引擎内。这一架构带来的直接工程收益，是官方团队得以用同一底层核心衍生出覆盖 Android（SFA）、iOS（SFI）、macOS（SFM）以及 Windows/Linux（Desktop）的官方图形客户端，同时催生了 [Hiddify](/clients/hiddify/)、[Karing](/clients/karing/) 与 [HomeProxy](/clients/homeproxy/) 等生态应用。sing-box 的主要运维门槛在于其配置 Schema 演进节奏极快，不同大版本之间经常废弃旧的 DNS 或入站字段，因此直接手写或复用网络上过时的 sing-box JSON 模板极易触发启动校验失败，务必让配置文件版本与客户端内置内核版本保持同步。

### 4. 苹果闭源商业引擎：面向 NetworkExtension 沙箱的深度工程打磨

在 iOS 与 iPadOS 平台上，苹果系统对 `NEPacketTunnelProvider` 网络扩展施加了严格的物理内存上限（通常仅数十 MB），直接把重型桌面内核原封不动塞进移动端极易在加载大型规则集或高并发连接时触发系统强杀（OOM 断连）。正因如此，以 [Shadowrocket](/clients/shadowrocket/)、[Stash](/clients/stash/)、[Quantumult X](/clients/quantumult-x/)、[Surge 5](/clients/surge-ios/) 及桌面端 [Surge Mac](/clients/surge-mac/) 为代表的商业闭源引擎，凭借原生 Swift/Objective-C 与 C/C++ 底层内存控制，长期占据 Apple 生态的高可用位置。其中，Stash 主打原生兼容 Clash YAML 与覆写，降低跨平台切换成本；Shadowrocket 以轻量一次性买断与广泛节点 URI 兼容见长；Quantumult X 与 Surge 则提供了远超普通代理软件的 HTTP 抓包、请求头重写、本地脚本调试与网络诊断能力。选型前必须牢记：这类软件均属于闭源商业授权，且需核对对应地区 App Store 上架政策或独立官网授权条款。

---

## 二、28 款官方收录客户端完整分类谱系（按内核家族与跨平台覆盖）

为了避免在零散的软件名称与别名中迷失，下面将本站 `clients.json` 完整收录的 28 款代理客户端，严格按「四大内核家族」分组梳理，并逐一标注其支持平台、核心架构、原生配置格式、授权模式与关键维护边界。每款软件名称均链接至本站对应独立档案页，供查阅官方仓库或商店核验入口。

### 家族 A：Mihomo（Clash.Meta）规则生态家族（共 8 款）

该家族共享 Clash YAML 语法体系，是当前桌面端、安卓端与 OpenWrt 软路由中规则分流资料最丰富、机场订阅原生适配度最高的阵营。

| 客户端档案 | 支持平台 | 核心引擎 | 配置与订阅格式 | 许可与费用口径 | 定位要点与历史核验备注 |
|---|---|---|---|---|---|
| [Clash Verge Rev](/clients/clash-verge-rev/) | Windows、macOS、Linux | Mihomo (Clash.Meta) | Clash YAML | GPL-3.0，开源免费 | 桌面主力图形客户端，专注系统代理、服务模式 TUN 与配置覆写 |
| [FlClash](/clients/flclash/) | Windows、macOS、Android、Linux | Mihomo (Clash.Meta) | Clash YAML | 开源许可，开源免费 | 跨桌面与安卓四端统一交互；原仓库 `chen08209/FlClash` 已跳转至 `concord-net/FlClash` |
| [Clash Nyanpasu](/clients/clash-nyanpasu/) | Windows、macOS、Linux | Mihomo (Clash.Meta)、Clash-rs | Clash YAML | GPL-3.0，开源免费 | 桌面配置增强与多内核切换（支持实验性 Clash-rs 路径） |
| [Clash Mi](/clients/clash-mi/) | Windows、macOS、Android、iOS、Linux | Mihomo (Clash.Meta) | Clash YAML | 开源/商店，开源免费 | 覆盖五大主流系统的跨平台 Mihomo 客户端，iOS 端需核对商店地区可用性 |
| [Clash Party](/clients/clash-party/) | Windows、macOS、Linux | Mihomo (Clash.Meta) | Clash YAML | GPL-3.0，开源免费 | 原名「Mihomo Party」，已更名为 Clash Party；侧重可视化配置管理与覆写 |
| [Clash Meta for Android](/clients/clash-meta-for-android/) | Android | Mihomo (Clash.Meta) | Clash YAML | GPL-3.0，开源免费 | 简称 CMFA，Android 规则隧道经典开源客户端；官方包名 `com.github.metacubex.clash.meta` |
| [OpenClash](/clients/openclash/) | OpenWrt | Mihomo (Clash.Meta) | Clash YAML | GPL-3.0，开源免费 | OpenWrt LuCI 规则与透明代理插件，部署前须核查固件依赖组件 |
| [Nikki](/clients/nikki/) | OpenWrt | Mihomo (Clash.Meta) | Clash YAML | 开源许可，开源免费 | 现代 Mihomo 路由插件（`luci-app-nikki`）；官方明确要求 OpenWrt 不低于 24.10、Linux 内核不低于 5.13 及 firewall4 |

### 家族 B：sing-box 统一数据平面家族（共 8 款，含 1 款已归档历史档案）

该家族涵盖 SagerNet 官方全平台矩阵、第三方跨平台全栈工具以及软路由与历史归档项目，天然适合希望打通全平台协议支持的用户。

| 客户端档案 | 支持平台 | 核心引擎 | 配置与订阅格式 | 许可与费用口径 | 定位要点与历史核验备注 |
|---|---|---|---|---|---|
| [Hiddify](/clients/hiddify/) | Windows、macOS、Android、iOS、Linux | sing-box（资料亦提 Xray 能力） | sing-box JSON、Clash YAML、节点 URI | GPL-3.0，开源免费 | 覆盖五大系统的跨平台多协议导入工具，支持多格式自动解析 |
| [Karing](/clients/karing/) | Windows、macOS、Android、iOS、Linux | sing-box | sing-box JSON、Clash YAML、节点 URI | 开源/商店，免费/条款待核 | 覆盖五大系统，强调多订阅聚合、Clash/sing-box 路由规则兼容 |
| [sing-box for Android](/clients/sing-box-android/) | Android | sing-box | sing-box JSON | GPL-3.0，开源免费 | 官方图形端（SFA），原生消费 sing-box JSON，遵循官方文档体系 |
| [sing-box for iOS](/clients/sing-box-ios/) | iOS/iPadOS | sing-box | sing-box JSON | GPL-3.0，开源免费 | 官方 Apple 端（SFI），分发状态与商店名称须以官方 Apple 文档复核 |
| [sing-box for macOS](/clients/sing-box-macos/) | macOS | sing-box | sing-box JSON | GPL-3.0，开源免费 | 官方 macOS 端（SFM），提供独立安装包与 Apple 原生配置管理 |
| [sing-box for Desktop](/clients/sing-box-desktop/) | Windows、Linux | sing-box | sing-box JSON | GPL-3.0，开源免费 | 官方桌面图形入口（SFW/SFL 命名按发行版核实），需与纯命令行核心程序区分 |
| [HomeProxy](/clients/homeproxy/) | OpenWrt / ImmortalWrt | sing-box | sing-box JSON | GPL-3.0，开源免费 | 定位 ImmortalWrt 路由透明代理，明确限定 ARM64/AMD64，非全型号 OpenWrt 通用 |
| [NekoBox for Android](/clients/nekobox-android/) | Android | sing-box | sing-box JSON、节点 URI | GPL-3.0，开源免费 | **已归档警示**：原项目于 2026-11-21 归档，且有同名 Google Play 版本被第三方控制的安全警告，建议新老用户迁移 |

### 家族 C：Xray-core / V2Ray 及多内核调度家族（共 4 款）

该家族在单节点管理、自建 VLESS/Reality 节点对接、Linux 无头主机透明代理以及 OpenWrt 访问控制场景拥有不可替代的工程地位。

| 客户端档案 | 支持平台 | 核心引擎 | 配置与订阅格式 | 许可与费用口径 | 定位要点与历史核验备注 |
|---|---|---|---|---|---|
| [v2rayN](/clients/v2rayn/) | Windows、macOS、Linux | Xray-core、sing-box、Mihomo | Xray JSON、sing-box JSON、节点 URI | GPL-3.0，开源免费 | 三大桌面平台多核心主力工具，节点批量管理与核心切换能力极强 |
| [v2rayNG](/clients/v2rayng/) | Android | Xray-core（及 v2fly） | Xray JSON、节点 URI | GPL-3.0，开源免费 | Android 轻量节点管理工具；注意不要与桌面端的 v2rayN 混为一谈 |
| [v2rayA](/clients/v2raya/) | Windows、macOS、Linux、OpenWrt | V2Ray / Xray-core | 节点 URI、Xray JSON | AGPL-3.0，开源免费 | 基于 Web 界面管理的守护进程客户端，擅长 Linux 主机与网关透明代理 |
| [PassWall2](/clients/passwall2/) | OpenWrt | Xray-core、sing-box | 节点 URI、Xray JSON、sing-box JSON | 开源许可，开源免费 | OpenWrt LuCI 多核心插件（`luci-app-passwall2`），强于精细分流与局域网设备访问控制 |

### 家族 D：闭源商业与 Apple 专属内置引擎家族（共 8 款）

该家族集中于 iOS/iPadOS 与 macOS 生态，除 Surge Mac 通过官方独立网站分发商业授权外，其余 7 款均以海外区 App Store 作为正规分发渠道。

| 客户端档案 | 支持平台 | 核心引擎 | 配置与订阅格式 | 许可与费用口径 | 定位要点与历史核验备注 |
|---|---|---|---|---|---|
| [Shadowrocket](/clients/shadowrocket/) | iOS/iPadOS | Shadowrocket 内置引擎 | Shadowrocket Conf、节点 URI | 闭源商业，App Store 一次性付费 | 俗称「小火箭」，入门门槛低、URI 协议覆盖广，不含机场节点 |
| [Stash](/clients/stash/) | iOS/iPadOS | Stash 内置引擎（兼容 Clash 规则） | Clash YAML | 闭源商业，App Store 付费 | 主打与桌面 Clash YAML 配置高度一致的策略组与覆写体验 |
| [Quantumult X](/clients/quantumult-x/) | iOS/iPadOS | Quantumult X 内置引擎 | Quantumult X Conf | 闭源商业，App Store 付费 | 俗称「圈X」，强于规则分流、HTTP 请求重写、本地脚本与 DNS 控制 |
| [Surge 5](/clients/surge-ios/) | iOS/iPadOS | Surge 内置引擎 | Surge Conf | 闭源商业，App Store 内购/授权 | 专业级移动端网络诊断、模块系统与深度代理工具，功能按授权等级划分 |
| [Surge Mac](/clients/surge-mac/) | macOS | Surge Mac 内置引擎 | Surge Conf | 闭源商业授权 | 专业桌面网络调试工具；官方明确说明 Mac 版并非通过 Mac App Store 分发 |
| [Streisand](/clients/streisand/) | iOS/iPadOS | Xray-core / sing-box（以商店版为准） | 节点 URI、Xray JSON | 闭源，App Store 免费/内购待核 | 面向多协议节点的 Apple 客户端，具体协议与版本条件须按商店页核实 |
| [Potatso](/clients/potatso/) | iOS/iPadOS | Potatso 内置引擎 | 节点 URI（商店称兼容 Mihomo/Clash） | 闭源，免费/月年订阅或买断 | 历史老牌应用，付费模式与协议兼容随商店版本变化，购前须逐项核对 |
| [OneClick](/clients/oneclick/) | iOS/iPadOS | OneClick 内置引擎 | 节点 URI | 闭源，App Store 免费 | 轻量节点连接工具，支持 SS/VMess 等基础协议，注意核验开发者身份防山寨 |

> **关键档案变更警示**：开源社区并非一成不变。选型或查阅旧教程时，务必避开三个常见历史陷阱：第一，**NekoBox for Android** 原仓库已归档，切勿从非官方商店继续安装；第二，**FlClash** 已迁至 `concord-net/FlClash`，**Mihomo Party** 已更名为 **Clash Party**，需认准最新归属；第三，**Nikki** 与 **HomeProxy** 对路由器固件和 CPU 架构存在硬性前置要求，不可无脑刷入旧固件或 MIPS 路由器。

---

## 三、开源社区、商业商店与机场专属客户端治理模型：审计性、安全边界与全生命周期成本

选客户端不仅是一次功能挑选，更是一次长期的软件供应链与安全信任决策。市面上获取代理客户端的来源主要分为三类：开源社区通用客户端、官方应用商店商业软件，以及机场服务商自研或贴牌的专属客户端。下表从安全治理与全生命周期成本（TCO）角度拆解三者差异：

| 评估维度 | 开源社区通用客户端（如 Clash Verge Rev / v2rayN / FlClash / sing-box） | 正规商店闭源商业软件（如 Shadowrocket / Stash / Surge / QX） | 机场品牌专属/贴牌客户端（服务商官网单独下发） |
|---|---|---|---|
| 代码可审计性 | 源码公开（GPL-3.0 / AGPL-3.0 等），社区可审查发版流水线与提交记录 | 闭源不可审计，依赖开发者历史声誉与 Apple App Store 审核沙箱机制 | 闭源且通常缺乏公开构建流程，部分实为开源项目换皮修改 |
| 凭据与隐私边界 | 仅与用户填写的订阅地址通信；无绑定账号体系，数据留在本地 | 仅通过 iCloud/本地管理配置，商业模式为软件付费而非倒卖流量 | 需直接登录服务商账号密码，客户端可能内置遥测、强制更新或线路锁定 |
| 服务商可移植性 | 极高；更换机场只需替换订阅链接，规则与使用习惯零迁移成本 | 高；一次购买可长期配合不同符合格式标准的机场或自建节点使用 | 极低；服务商停止服务或涨价后，客户端即刻报废 |
| 授权与 TCO 成本 | 软件本体零费用；成本仅在于投入少量时间核对官方渠道与格式 | 需一次性买断或商业授权费用（受外区礼品卡/支付方式与跨端授权约束） | 表面免费，但隐性成本是服务商绑定与安全黑盒风险 |
| 更新与停更风险 | 存在维护者精力变化或归档风险（如 NekoBox 归档），但易平替迁移 | 商业收入支撑长期维护，但受限于平台商店政策下架或版本付费升级 | 随机场运营周期起伏，一旦后端域名变更易大面积失效 |

### 1. 读懂开源许可证与供应链健康度

本站收录的开源桌面与安卓客户端多数采用 `GPL-3.0`（如 Clash Verge Rev、v2rayN、Clash Meta for Android、sing-box 官方端）或 `AGPL-3.0`（如 v2rayA）。对普通用户而言，识别一个开源客户端是否健康，不应只看历史星标数量，而应重点检查四项信号：第一，最近一次 Release 发布时间与内核同步频率；第二，发行资产是否由 GitHub Actions 自动化编译产出并附带校验和文件（`sha256sums.txt` 或发布页摘要）；第三，是否出现仓库归档（Archived）横幅或官方迁移通告；第四，项目议题区是否存在长期未响应的崩溃或安全漏洞报告。

### 2. Apple 商业软件采购与账号隔离红线

使用 iOS 或 macOS 商业客户端时，最容易引发账号灾难的错误行为，是使用网购或陌生人提供的「共享 Apple ID」登录系统顶部的 iCloud 主设置。一旦共享账号被恶意远程锁定，整台手机可能陷入激活锁困境。合规且安全的唯一做法是：注册并持有本人完全掌控的对应地区 Apple ID，仅在 **App Store 商店内部** 切换登录下载所需正版应用，或通过官方渠道兑换礼品卡完成正版购买；而对于 **Surge Mac** 这类非 Mac App Store 分发的软件，则须直接从官网获取安装包并妥善保管个人授权邮箱与序列号。

### 3. 为什么应尽量用通用客户端替代机场专属端

很多新手偏爱机场官网提供的「一键登录专属客户端」，觉得省去了复制订阅链接的步骤。然而在安全工程视角下，通用客户端与机场服务「解耦」具有不可替代的价值：一方面，你可以随时在同一个客户端内同时挂载主力机场与备用不限时流量包，主线路波动时两秒切换；另一方面，通用客户端不会把你的桌面权限暴露给单一不可审计的商业闭源安装包。即使某家机场只提供专属端作为新手引流工具，也建议在购前通过 [代理接入与兼容性检查器](/tools/access-check/) 确认其套餐是否同时开放标准 Clash YAML、sing-box JSON 或通用节点 URI 订阅。

---

## 四、官方下载渠道核验与 SHA-256 完整性校验标准作业程序（SOP）

代理客户端运行在操作系统网络流量的咽喉位置——一旦开启系统代理或 TUN 模式，本机几乎全部明文 DNS 请求、访问目标元数据乃至应用层连接都会流经该进程。如果从搜索引擎竞价广告、山寨中文镜像站、网盘分享群下载了被篡改的二次打包安装包，攻击者轻则静默窃取你的机场订阅 Token 与流量配额，重则植入剪贴板劫持木马、键盘记录器或持久化远控服务。因此，**只认官方仓库与正规商店，且安装前必做 SHA-256 哈希核验**，是不可妥协的安全底线。

### 标准作业程序：官方安装包获取与 SHA-256 校验 SOP

- **前置条件**：
  1. 确认目标操作系统的准确版本与 CPU 架构（Windows x64 或 ARM64、macOS Apple Silicon `arm64` 或 Intel `x64`、Linux `x86_64` 或 `aarch64`、Android `arm64-v8a`）。
  2. 准备好本站对应客户端档案页中登记的官方仓库 URL 或正规应用商店链接，拒绝点击任何名称拼写近似的仿冒域名（例如把 `clash-verge-rev` 伪装成所谓「官网中文高速下载版」的钓鱼站点）。
- **操作步骤**：
  1. **核对发布源路径**：进入官方 GitHub 仓库后，检查浏览器地址栏的组织名与仓库名是否完全一致（例如 `github.com/clash-verge-rev/clash-verge-rev`、`github.com/2dust/v2rayN`、`github.com/concord-net/FlClash`），切勿直接下载某个陌生个人 Fork 仓库的预编译包。
  2. **下载安装包与校验文件**：在右侧 Releases 页面选择正式版（Latest，非必要不选带 `Pre-release` 标签的测试版），下载与本机架构严格匹配的安装包，同时记录页面公示的 `SHA256` 字符串或下载同批次的校验和文本文件。
  3. **本地计算哈希并逐位比对**：不要直接双击运行安装包！先使用下方对应系统的终端命令计算下载文件的本地 SHA-256 摘要，并与官方发布页公示值进行大小写无关的全文比对。
  4. **Android 侧载补充核验**：在 Android 上安装开源 APK（如 Clash Meta for Android 或 v2rayNG）时，若为覆盖升级，系统会自动校验签名一致性；若系统提示「签名冲突」，切勿强行卸载旧版安装来源不明的新包，应立即复核发布页与包名（如 `com.github.metacubex.clash.meta`）。
- **验证方法**：
  - 本地终端输出的 64 位十六进制 SHA-256 字符串与官方 Releases 页面公示值 **100% 完全一致**（脚本返回 `MATCH` 或 `OK`）。
  - macOS 应用经 `codesign` 或公证信息查验无异常篡改告警；Windows 安装包文件属性与官方发布说明一致。
- **回滚与止损步骤**：
  - 只要哈希值出现哪怕 1 位字符不一致，立即判定文件损坏或遭遇中间人篡改，严禁双击执行，直接永久删除该文件并清理浏览器下载缓存。
  - 若不慎运行过来源可疑的第三方打包客户端：立刻断网、卸载该程序、在服务商后台执行 **重置订阅链接**（Reset Token）、修改曾在该设备登录的重要账号密码，并使用系统原生安全工具执行全盘查杀。

### 跨平台 SHA-256 完整性校验脱敏命令模板

以下脚本均已脱敏，使用时仅需将文件路径与 `OFFICIAL_SHA256_HERE` 替换为实际安装包路径与官方 Releases 公示哈希值即可直接执行。

#### 1. Windows PowerShell 校验模板

```powershell
# Windows 10/11 PowerShell SHA-256 自动化核验脚本（脱敏模板）
$InstallerPath = ".\Clash.Verge_x64-setup.exe"
$ExpectedHash  = "OFFICIAL_SHA256_HERE"

$ActualHash = (Get-FileHash -Path $InstallerPath -Algorithm SHA256).Hash
Write-Host "本地计算 SHA-256: $ActualHash"
Write-Host "官方公示 SHA-256: $($ExpectedHash.ToUpper())"

if ($ActualHash -eq $ExpectedHash.ToUpper()) {
    Write-Host "[PASS] 校验通过：安装包与官方发布摘要一致。" -ForegroundColor Green
} else {
    Write-Host "[FAIL] 校验失败：严禁运行此文件，请立即删除！" -ForegroundColor Red
}
```

#### 2. macOS 终端校验与签名查看模板

```bash
# macOS 终端计算 SHA-256 并核对官方摘要（脱敏模板）
FILE="./Clash.Verge_aarch64.dmg"
EXPECTED="official_sha256_here"

ACTUAL=$(shasum -a 256 "$FILE" | awk '{print $1}')
echo "本地计算 SHA-256: $ACTUAL"
echo "官方公示 SHA-256: $(echo "$EXPECTED" | tr '[:upper:]' '[:lower:]')"

if [ "$ACTUAL" = "$(echo "$EXPECTED" | tr '[:upper:]' '[:lower:]')" ]; then
  echo "[PASS] 校验通过，可挂载镜像继续安装"
else
  echo "[FAIL] 校验失败，请立即删除文件"
fi

# 安装到 /Applications 后，可核验应用包标识与代码签名信息
codesign -dv --verbose=2 "/Applications/Clash Verge.app" 2>&1 | head -n 12
```

#### 3. Linux 终端批量校验模板

```bash
# Linux 使用官方 sha256sums.txt 核对安装包（脱敏模板）
# 方式 A：单文件直接核对
echo "official_sha256_here  clash-verge_amd64.deb" | sha256sum -c -

# 方式 B：结合官方发布的校验和清单仅校验当前目录已下载文件
sha256sum -c --ignore-missing sha256sums.txt
```

---

## 五、跨客户端配置迁移矩阵与无损切换 SOP（告别停更旧版）

代理软件生态迭代频繁，不少用户仍停留在早已停止维护的原版 Clash for Windows、已归档的 NekoBox for Android，或希望从仅支持节点列表的旧工具平滑迁移到统一规则体系。硬性复制旧软件的内部配置目录几乎必然导致字段报错、规则失效或代理回环。掌握正确的迁移矩阵与「解耦式迁移」SOP，可以在不丢失自定义分流策略的前提下 15 分钟内完成无损切换。

### 跨生态配置迁移路径对照矩阵

| 源客户端（旧环境） | 目标客户端（新环境） | 配置直接兼容度 | 核心迁移难点与转换策略 | 关键注意事项 |
|---|---|---|---|---|
| 停更原版 Clash / Clash for Windows | [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Clash Party](/clients/clash-party/) | 高（同属 Clash YAML 语法，Mihomo 向下兼容多数规则） | 重新拉取原机场订阅，不要直接拷贝旧软件缓存目录；将旧版自定义 `rules` 与 `dns` 改写为新客户端的覆写（Override/Mixin）脚本 | 卸载旧版前务必先关闭系统代理与旧版服务模式（Service Mode），防止卸载残留虚拟网卡或端口冲突 |
| [v2rayN](/clients/v2rayn/)（节点 URI / Xray JSON） | [Clash Verge Rev](/clients/clash-verge-rev/) / [FlClash](/clients/flclash/) | 低（协议格式不同，URI 不能直接充当完整 Clash YAML） | 在机场后台直接切换复制「Clash 订阅链接」导入新端；仅当服务商无 Clash 订阅时，在本地离线完成节点转换，切勿使用陌生在线转换网站 | 迁移后需重新确认本地监听端口（v2rayN 常用 10808，Mihomo 系常用 7897/7890），同步调整浏览器扩展与终端环境变量 |
| [NekoBox for Android](/clients/nekobox-android/)（已归档） | [v2rayNG](/clients/v2rayng/)、[Hiddify](/clients/hiddify/)、[FlClash](/clients/flclash/)、[sing-box for Android](/clients/sing-box-android/) | 中至高（视原订阅是 URI 还是 sing-box JSON 而定） | 若原用通用 URI 订阅，可直接无痛迁至 v2rayNG 或 Hiddify；若机场提供 Clash YAML，迁至 FlClash 体验更连贯 | 迁移完成并验证网络畅通后，彻底卸载已归档的 NekoBox，并检查系统 VPN 设置中无残留「始终开启的 VPN」锁定 |
| Clash YAML 生态（桌面/安卓） | sing-box 生态（[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[sing-box 官方端](/clients/sing-box-desktop/)） | 中（Hiddify/Karing 内置兼容解析，官方 sing-box 仅认原生 JSON） | Hiddify 与 Karing 可直接尝试导入标准订阅；使用官方 sing-box 图形端或 HomeProxy 时，须优先选用服务商原生 sing-box 订阅模板并核对版本号 | sing-box 的规则匹配逻辑与 DNS 路由严格区分出站标签，切勿直接将旧版 1.8.x 配置套用于新版内核 |
| 桌面 Clash YAML 生态 | iOS 生态（[Stash](/clients/stash/)、[Shadowrocket](/clients/shadowrocket/)、[Clash Mi](/clients/clash-mi/)） | 高（Stash/Clash Mi）或中（Shadowrocket 需 URI/Conf） | 若希望零改造复用策略组与覆写，优先 Stash 或 Clash Mi；若用 Shadowrocket，直接使用机场提供的通用节点订阅并加载独立分流模块 | iOS 沙箱内存有限，严禁把桌面端动辄数万行的巨型明文域名规则原封不动塞进移动端 |

### 跨客户端无损迁移四步 SOP

- **前置条件**：
  1. 新客户端已通过第四节 SHA-256 校验并完成安装，但**尚未**开启系统代理与 TUN 模式。
  2. 记录旧客户端正在使用的核心三要素：机场原始订阅链接（保存在本地加密密码管理器中）、自定义直连/代理域名列表、以及本地应用所绑定的代理端口号。
- **操作步骤**：
  1. **旧端停机与状态归零**：在旧客户端中依次关闭 TUN 虚拟网卡、关闭系统代理、停止开机自启；若安装了后台提权服务（如旧版 Service Mode），先执行服务卸载，再彻底退出旧客户端主进程。
  2. **新端净身导入订阅**：启动新客户端，先确认默认监听端口无冲突（详见 [客户端启动与端口排查](/diagnosis/client-startup/)），再粘贴原始订阅链接完成首次拉取，确认节点列表与套餐流量头正常渲染。
  3. **增量迁移自定义规则**（覆写隔离）：切勿直接编辑拉取下来的远程订阅源文件（下次自动更新会被覆盖）。应使用新客户端的「全局覆写（Merge/Script）」功能或独立路由规则页，将自己沉淀的常用规则（例如公司内网直连、AI 服务固定地区策略组）以增量方式挂载。
  4. **双端数据流核验**：开启新客户端规则模式与系统代理，打开实时连接监控面板，依次访问国内常规网站、局域网地址与目标境外服务，确认命中规则与旧环境一致。
- **验证方法**：
  - 浏览器与终端工具指向新客户端端口后返回正常 HTTP 状态码；国内站点命中 `DIRECT`、境外目标命中预期策略组；系统托盘与任务管理器中仅存在新客户端单个代理内核进程。
- **回滚与止损步骤**：
  - 若新客户端导入订阅后持续报语法错误或出现大面积超时，立即关闭新客户端的系统代理与 TUN，退出新客户端，再重新启动尚未卸载的旧客户端恢复日常工作；待定位具体字段差异（参考 [订阅格式对照指南](/guides/subscription-formats/)）后再择机切换。

### 脱敏跨生态最小规则覆写参考模板

以下两份配置片段均为完全脱敏的工程骨架，演示如何在 Mihomo 覆写与 sing-box 路由中保留「本地局域网与国内直连、特定业务域名定向分流」的核心结构。请勿直接替换完整订阅文件，而应按客户端文档以局部合并或模板方式适配。

#### 1. Mihomo（Clash YAML）局部覆写骨架（脱敏）

```yaml
# 仅作 Mihomo 规则覆写结构示意，域名均为保留占位符 example.invalid
mixed-port: 7897
allow-lan: false
mode: rule
log-level: warning

dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "localhost.ptlogin2.qq.com"
    - "+.example.invalid"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

# 使用 prepend-rules（依具体 GUI 覆写语法）把高优先级规则置顶
prepend-rules:
  - DOMAIN-SUFFIX,corp.example.invalid,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - DOMAIN-SUFFIX,ai-workspace.example.invalid,AI-Dedicated-Group
```

#### 2. sing-box 路由与入站最小骨架（脱敏）

```json
{
  "log": {
    "level": "warn",
    "timestamp": true
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7897
    }
  ],
  "outbounds": [
    {
      "type": "direct",
      "tag": "direct"
    },
    {
      "type": "selector",
      "tag": "proxy-select",
      "outbounds": ["node-placeholder-hk", "direct"]
    },
    {
      "type": "trojan",
      "tag": "node-placeholder-hk",
      "server": "edge-hk.example.invalid",
      "server_port": 443,
      "password": "REDACTED_PLACEHOLDER_TOKEN"
    }
  ],
  "route": {
    "final": "proxy-select",
    "rules": [
      {
        "ip_is_private": true,
        "outbound": "direct"
      },
      {
        "domain_suffix": ["corp.example.invalid"],
        "outbound": "direct"
      }
    ]
  }
}
```

---

## 六、四类典型用户角色客户端技术栈推荐与落地核对清单

没有任何一款客户端适合所有人和全部设备。将 28 款软件收敛到四类典型用户画像，结合平台覆盖度、格式统一性与维护复杂度，可以快速锁定最稳妥的工具栈组合。

### 角色化跨平台客户端技术栈推荐表

| 用户角色 | 桌面端主力（Windows / macOS / Linux） | 移动端主力（Android / iOS） | 网关/路由扩展 | 核心治理原则 |
|---|---|---|---|---|
| 零基础入门与轻度检索者 | [Clash Verge Rev](/clients/clash-verge-rev/) 或 [FlClash](/clients/flclash/) | Android 选 [FlClash](/clients/flclash/)；iOS 选 [Shadowrocket](/clients/shadowrocket/) 或 [Hiddify](/clients/hiddify/) | 无需部署软路由 | 统一遵循「系统代理＋规则模式」，不折腾复杂覆写与 TUN，首月先完成连通闭环 |
| 跨平台 AI 办公与内容协作团队 | [Clash Verge Rev](/clients/clash-verge-rev/) 或 [Clash Party](/clients/clash-party/)（macOS 进阶可选 [Surge Mac](/clients/surge-mac/)） | Android 选 [Clash Meta for Android](/clients/clash-meta-for-android/) 或 [FlClash](/clients/flclash/)；iOS 选 [Stash](/clients/stash/) 或 [Clash Mi](/clients/clash-mi/) | 视工作室人数按需评估 | 全端锁定 Clash YAML 规则体系，为 AI 工具建立固定地区策略组，禁止自动高频跳 IP 触发风控 |
| 全栈研发与多协议工程师 | [v2rayN](/clients/v2rayn/)＋[Clash Verge Rev](/clients/clash-verge-rev/)（Linux 主机可选 [v2rayA](/clients/v2raya/) 或 [sing-box for Desktop](/clients/sing-box-desktop/)） | Android 选 [v2rayNG](/clients/v2rayng/) 或 [sing-box for Android](/clients/sing-box-android/)；iOS 选 [sing-box for iOS](/clients/sing-box-ios/) 或 [Quantumult X](/clients/quantumult-x/) | 服务器按需配置单向代理环境变量 | 严格隔离工作 VPN 与个人代理路由，WSL2/Docker/Git 显式控制代理边界，留存配置文件版本库 |
| 家庭多设备与客厅影音管理者 | 电脑端仅作外出备份（[Karing](/clients/karing/) 或 [FlClash](/clients/flclash/)） | 外出手机选 [Karing](/clients/karing/)、[Hiddify](/clients/hiddify/) 或 [Shadowrocket](/clients/shadowrocket/) | OpenWrt 选 [OpenClash](/clients/openclash/) / [Nikki](/clients/nikki/) / [PassWall2](/clients/passwall2/)；ImmortalWrt（ARM64/AMD64）选 [HomeProxy](/clients/homeproxy/) | 路由器承担家庭局域网统一分流，核查设备硬件架构与内存余量，杜绝弱性能路由 OOM 死机 |

### 上线前四类角色专属核对清单（Checklist）

#### 1. 零基础入门用户落地核对清单
- [ ] 已核对本机操作系统版本与 CPU 架构，仅从对应官方仓库或正规商店下载安装包。
- [ ] 已完成本地 SHA-256 哈希核对，未点击任何第三方下载站或所谓「破解加速版」。
- [ ] 已通过 [客户端兼容性自检](/tools/client-check/) 确认机场下发的订阅格式与所装客户端匹配。
- [ ] 启动后保持「规则模式（Rule）」与系统代理，确认访问国内常用网页直连无明显卡顿。
- [ ] 已将机场订阅链接单独保存在安全备忘录中，未转发至公共聊天群或陌生在线工具。

#### 2. 跨平台 AI 办公与内容协作用户落地核对清单
- [ ] 电脑与手机端已统一订阅格式家族，订阅自动更新周期错峰设置为 12–24 小时。
- [ ] 已在策略组中为 AI 对话、文档同步或境外协作后台指定固定地区节点（而非频繁自动切区的负载均衡）。
- [ ] 针对桌面端 AI 应用或忽略系统代理的客户端，已按需启用服务模式 TUN 或单独配置应用内代理端口。
- [ ] 已核对机场套餐的同时在线设备上限与节点倍率，防止高倍率节点在大文件同步时迅速耗尽配额。
- [ ] 已准备至少 1 个低频备用的不限时流量包或次要订阅，确保主线路维护时办公不中断。

#### 3. 全栈研发与多协议工程师落地核对清单
- [ ] 本地监听端口已做统一规划（如 Mihomo 固定 `7897`，v2rayN 固定 `10808`），无多软件争抢端口现象。
- [ ] 已为 Git、npm、pip、curl、Docker 或 WSL2 编写可一键开启与一键撤销的终端代理函数。
- [ ] 自定义分流规则全部以独立覆写（Override/Mixin）或本地 Rule-Set 维护，并与远程订阅文件解耦。
- [ ] 与公司企业 VPN（Cisco AnyConnect、WireGuard、GlobalProtect 等）互斥运行，严禁双层 TUN 叠加。
- [ ] 已验证 60 秒内彻底清理系统代理、注销虚拟网卡并恢复纯直连网络的应急脚本。

#### 4. 家庭多设备与 OpenWrt 软路由管理者落地核对清单
- [ ] 刷入或安装软路由插件前，已核实固件版本、Linux 内核版本、防火墙架构（`firewall4` vs `iptables`）与 SoC 架构（`x86_64`/`aarch64`/`mips`）。
- [ ] 若部署 [Nikki](/clients/nikki/)，已确认满足 OpenWrt 不低于 24.10、内核不低于 5.13 与 firewall4 条件；若部署 [HomeProxy](/clients/homeproxy/)，已确认环境为 ImmortalWrt 且架构为 ARM64/AMD64。
- [ ] 已将路由器配置备份导出至本地离线保存，并在局域网保留直连管理通道，防止规则配置错误锁死后台。
- [ ] 已针对智能家居、网银、国内流媒体电视盒与 NAS 配置局域网直连白名单，避免无效流量绕行与断连。
- [ ] 已定期检查路由器可用内存与 Flash 剩余空间，防止大型 Geo 数据库更新时写满存储空间。

完成客户端选型后，建议结合目标系统进入对应平台工程专题继续落地部署：Windows 用户请查阅 [Windows 客户端专题](/clients/windows/)，macOS 用户请查阅 [macOS 客户端专题](/clients/macos/)，Android 与 iOS 用户可分别前往 [Android 专题](/clients/android/) 与 [iOS 专题](/clients/ios/)，Linux 及软路由运维请参考 [Linux 专题](/clients/linux/) 与 [OpenWrt 专题](/clients/openwrt/)。如在订阅拉取、客户端启动或连接阶段遇到异常，可直接跳转 [代理故障诊断中心](/diagnosis/) 按症状定位。
