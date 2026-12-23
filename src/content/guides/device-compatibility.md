---
title: "六大平台多设备代理兼容性工程手册：CPU 架构、跨端选型与并发治理｜机场代理"
h1: "多设备与跨平台代理兼容性工程手册：六大系统架构、统一栈设计与并发风险治理"
description: "系统梳理 Windows、macOS、Android、iOS/iPadOS、Linux 与 OpenWrt 六大平台的 CPU 架构校验、官方客户端组合栈、多设备并发与路由 NAT 审计、订阅防限流同步与回滚清单。"
answerFirst: "多设备稳定接入的核心方法论是「内核生态统一 + 架构包精准核验 + 单点验证后再横向同步」。在 Windows、macOS、Android、iOS、Linux 与 OpenWrt 六大平台间，建议优先锁定单一主流架构（例如全 Mihomo 栈或全 sing-box 栈，或桌面 Mihomo 搭配 iOS Shadowrocket 混合栈），严格核对每台设备的 CPU 指令集与固件防火墙代际（如 OpenWrt fw4 nftables vs fw3），并提前审计机场套餐的并发 IP 限制与防共享风控策略。"
category: "接入指南"
updatedAt: "2026-12-22"
evidenceStatus: "user_supplied"
sourceLabel: "机场代理客户端知识库 V2.0"
faqs:
  - question: "苹果 Apple Silicon（M1–M4）芯片 Mac 和 Intel Mac 的客户端安装包可以混用吗？"
    answer: "不建议混用。Apple Silicon 机型应优先下载 arm64 / aarch64 原生安装包，才能充分发挥能效并避免 Rosetta 2 转译带来的虚拟网卡权限或内核异常；Intel Mac 必须下载 x64 / amd64 安装包；只有开发者明确提供 Universal（通用二进制）版本时才可在两种架构间共用。"
  - question: "安卓手机去 GitHub Releases 下载 APK 时，arm64-v8a、armeabi-v7a 和 universal 该选哪一个？"
    answer: "近年绝大多数 64 位安卓手机和平板均应优先选择 arm64-v8a，安装包体积更小且运行效率最优；仅极少数老旧 32 位安卓设备或特定精简电视盒子才需要 armeabi-v7a；只有完全无法确认设备 ABI 时才退而求其次选用体积较大的 universal 通用包。"
  - question: "为什么 iOS 设备在不同地区 Apple ID 的 App Store 里搜不到 Shadowrocket、Stash 或 sing-box？"
    answer: "因为苹果 App Store 按账号所属国家或地区执行上架分区政策，多数主流网络代理工具未在中国大陆区商店上架，且 Shadowrocket、Stash、Surge 5、Quantumult X 属于商业付费软件，需要对应外区 Apple ID 正规购买或下载。切忌使用来路不明的共享账号登录 iCloud，以免触发锁机或隐私泄露。"
  - question: "Linux 桌面版客户端在 Ubuntu、Fedora 和无头服务器上分别该怎么选包格式？"
    answer: "Debian/Ubuntu 系优先使用官方发布的 .deb 包，Fedora/RHEL 系优先 .rpm 包，跨发行版快速验证可用 AppImage（需确认系统已装 libfuse2），且须核对目标系统的 C 库是 glibc 还是 Alpine 等轻量化系统使用的 musl；无桌面服务器环境则直接部署原生 Mihomo、sing-box 二进制或使用带 WebUI 的 v2rayA。"
  - question: "家里的老路由器刷了 OpenWrt，能直接跑 OpenClash 或 HomeProxy 吗？"
    answer: "必须先核对三项硬指标：第一，防火墙架构是 OpenWrt 22.03+ 的 fw4（nftables）还是旧版 fw3（iptables），例如 Nikki 与 HomeProxy 强依赖新代 fw4；第二，可用闪存（Flash）剩余空间与运行内存（RAM），低配 16MB 闪存/64MB 内存路由器极易装不下内核或加载规则即内存溢出（OOM）；第三，CPU 架构与加解密算力，百兆以下低端 MIPS 路由不建议承担全屋高吞吐加解密。"
  - question: "机场套餐写着「不限设备数」，是不是就可以发给亲戚朋友或全宿舍一起共用？"
    answer: "绝对不行。即便套餐标注不限设备数，绝大多数机场服务条款仍包含严格的反账号共享与在线 IP 审计策略。短时间内从多个不同城市、不同运营商宽带出口 IP 并发连接，或在极短间隔内频繁切换数十个节点与设备，极易触发自动风控导致封号或清退，且不予退款。"
  - question: "把代理装在家里 OpenWrt 软路由上，机场后台会把它算作 1 台设备还是多台设备？"
    answer: "在常规 NAT 路由模式下，局域网内多台手机、电脑和电视的流量经由软路由内核统一封装后，对机场节点而言表现为同一个家庭宽带出口 IP 和同一组代理客户端连接，通常显著减少多出口 IP 漂移风险；但连接并发数、总带宽峰值与异常流量特征仍会被服务端统计，仍须遵守单户合理使用边界。"
  - question: "手里有 5 台个人设备同时开启了「自动更新订阅」，会不会触发机场接口限流？"
    answer: "如果把更新间隔设得过于激进（如每 10 分钟或每小时拉取），多台设备叠加请求确实可能触发机场面板的频率限制（HTTP 429），甚至导致订阅拉取失败。健康做法是将所有终端的自动更新间隔统一设为 24 小时或 48 小时，或仅在节点异常时手动刷新。"
  - question: "全 Mihomo 栈和全 sing-box 栈哪一种更适合横跨 Windows、macOS、Android、iOS 和 OpenWrt 的用户？"
    answer: "若追求开箱即用、中文社区文档丰富且绝大多数机场原生提供对应订阅，全 Mihomo 栈（桌面 Clash Verge Rev/FlClash + 安卓 FlClash/Clash Meta + iOS Stash/Clash Mi + 软路由 OpenClash/Nikki）综合落地成本最低；若更看重单一现代内核的极简跨平台一致性并熟悉 JSON 规则集维护，全 sing-box 栈（桌面/移动 sing-box 或 Hiddify/Karing + 软路由 HomeProxy）同样具备优势。"
  - question: "在多台设备上同步配置时，升级某台新设备导致断网或规则错乱，如何避免波及其他设备？"
    answer: "遵循「金丝雀单机验证原则」：任何新机场订阅、新版本内核升级或新覆写脚本，必须先在 1 台主力或备用设备上完整验证至少 10 分钟连通性与分流准确度，确认无回退风险后再逐台推广到其余终端，切忌一次性在全部 5 台设备上同步覆盖旧配置。"
relatedLinks:
  - label: "六大平台客户端官方档案"
    href: "/clients/"
    desc: "浏览全部 28 款跨平台官方客户端与获取渠道"
  - label: "多设备机场选型指南"
    href: "/recommend/multiple-devices/"
    desc: "核查多终端并发策略与防共享条款"
  - label: "代理接入与兼容性检查器"
    href: "/tools/access-check/"
    desc: "按设备系统、CPU 架构与订阅格式自动核对兼容性"
  - label: "订阅与配置格式工程手册"
    href: "/guides/subscription-formats/"
    desc: "掌握统一跨端配置背后的 YAML/JSON/URI 格式边界"
---

## 一、六大操作系统 CPU 架构与二进制校验矩阵

在 [机场代理客户端知识库](/clients/) 收录的 28 款覆盖 Windows、macOS、Android、iOS/iPadOS、Linux 与 OpenWrt 的官方客户端中，大量「安装包打不开」「启动秒退」「服务无法加载」故障并非机场订阅本身的问题，而是第一步就下载了与设备硬件指令集、系统版本或依赖库不匹配的二进制文件。

### 六大平台架构、渠道与硬性门槛全景对照表

| 操作系统 | 架构细分与识别指令 | 官方包格式与依赖特征 | 正规获取渠道 | 最高发兼容性与运行陷阱 |
|---|---|---|---|---|
| Windows | `x64`（绝大多数 Intel/AMD PC）vs `ARM64`（骁龙本）；执行 `echo %PROCESSOR_ARCHITECTURE%` 核对 | `.exe` 安装器、便携 `.zip`；部分现代界面依赖 WebView2 Runtime | GitHub Releases 官方仓库 | 误装 ARM64/x86 包、杀毒软件拦截内核或 Wintun 驱动、缺少管理员服务模式导致 TUN 回弹 |
| macOS | Apple Silicon（`arm64`，M1–M4）vs Intel（`x64`）；终端执行 `uname -m`（返回 `arm64` 或 `x86_64`） | `.dmg` / `.pkg`；macOS 13–15 对未公证应用存在 Gatekeeper 隔离属性 | GitHub Releases、App Store、开发者官网 | 用 Intel 包在 M 芯片上转译导致权限与功耗异常、系统网络扩展未在隐私设置放行 |
| Android | `arm64-v8a`（主流 64 位）vs `armeabi-v7a`（老旧 32 位）vs `universal`；可用 `adb shell getprop ro.product.cpu.abi` | `.apk`；受 Android 12–15 后台电池优化与单 VPN 槽位限制 | GitHub Releases、Google Play、F-Droid | 厂商 ROM 省电策略强杀后台、同时开启其他 VPN（如广告拦截）顶掉代理槽位 |
| iOS / iPadOS | ARM64 统一生态，重点核对 App Store 最低 iOS 系统要求（如 iOS 15/16+） | App Store 商店分发，内核受限于系统 Network Extension 内存配额（常见 15MB–50MB 上限） | Apple 官方 App Store（需对应上架区域账号） | 跨区商店可见性差异、超大型规则集触发系统内存上限导致代理闪退重启 |
| Linux | `x86_64`（amd64）vs `aarch64`（arm64）；终端执行 `uname -m` 与 `ldd --version` 区分 glibc 与 musl | `.deb`、`.rpm`、`.AppImage`、原生静态二进制；无头环境配合 systemd | GitHub Releases、发行版官方源、AUR | AppImage 缺 `libfuse2` 无法启动、Wayland 下托盘图标缺失、Alpine musl 环境运行 glibc 二进制报 `No such file` |
| OpenWrt / 软路由 | `x86_64`、`aarch64_cortex-a53/a72`、`mipsel_24kc` 等；SSH 执行 `uname -m` 与 `opkg print-architecture` | `.ipk`（OpenWrt 23.05）或 `.apk`（OpenWrt 24.10+ 包管理器演进）；区分 `fw4`（nftables）与 `fw3`（iptables） | 官方 LuCI 源与插件官方 Releases | 闪存/RAM 空间不足引发 OOM、闭源厂商原厂魔改固件缺内核模块（如 `kmod-nft-tproxy`）、低端 CPU 跑满 100% 拖垮局域网 |

### OpenWrt 软路由硬件资源与防火墙代际红线

在六大平台中，OpenWrt 是硬件差异跨度最大、部署失败率最高的平台。安装 [OpenClash](/clients/openclash/)、[Nikki](/clients/nikki/)、[PassWall2](/clients/passwall2/) 或 [HomeProxy](/clients/homeproxy/) 前，务必先通过 SSH 执行一次只读基线检查：

```sh
# OpenWrt 硬件与固件基线只读审计脚本（零修改，可直接复制执行）
echo "=== 1. 固件与内核版本 ==="
cat /etc/openwrt_release
uname -a

echo "=== 2. 架构清单 ==="
opkg print-architecture 2>/dev/null || apk --print-arch 2>/dev/null

echo "=== 3. 防火墙代际（存在 fw4 即 nftables） ==="
which fw4 && echo "Firewall: fw4 (nftables)" || echo "Firewall: legacy fw3 (iptables)"

echo "=== 4. 可用闪存与内存空间 ==="
df -h /overlay /tmp
free -m
```

工程评估门槛参考：
- 闪存（`/overlay` 可用空间）：仅运行内核与精简规则建议至少保留 30MB 以上可用空间；若同时部署大型 WebUI 与多内核备份，建议 64MB 以上或使用 x86_64/ARM 软路由。
- 运行内存（RAM）：128MB 以下内存设备开启 Mihomo 或 sing-box 配合大型规则集极易触发 OOM Kill；256MB 属于可用起步线，512MB 及以上在运行 `.mrs` / `.srs` 二进制规则集时才具备充足余量。
- 防火墙匹配：[Nikki](/clients/nikki/) 与 [HomeProxy](/clients/homeproxy/) 原生面向 OpenWrt 22.03/23.05/24.10 的 `fw4`（nftables）设计；若你的老固件仍停留在 `fw3`（iptables），不要硬装新代插件，应先评估固件升级或改用支持对应架构的旧版方案。

### 六大操作系统平台深水区兼容实操细节

除上述硬件指令集表外，每一套操作系统都有其独有的权限边界与运行期雷区，在跨平台部署前必须逐项核验：

1. Windows（x64 / ARM64 与便携隔离）：
   - 骁龙 ARM64 笔记本（如 Surface ARM 机型）优先下载官方标注 `arm64` 的原生包；若被迫在仿真层运行 x64 版本，虚拟网卡驱动（Wintun）极可能因内核态驱动不允许异构转译而无法加载，此时只能退回系统代理模式。
   - 多账号或受限办公机优先选择官方便携版（Portable `.zip`），将配置目录限定在软件同级文件夹内，卸载与迁移时只需完整删除目录即可做到零残留；若安装版界面白屏，通常是因为老旧精简版 Windows 缺少微软官方 WebView2 Runtime。
2. macOS（Apple Silicon 原生校验与多网卡切换）：
   - 下载 `.dmg` 安装包后，可在终端对应用内核心二进制执行 `file` 或 `lipo -info` 确认其原生包含 `arm64` 架构，避免在 M1–M4 芯片上长期依赖 Rosetta 2 转译内核造成持续发热。
   - 经常在「办公室有线扩展坞」「家里 Wi-Fi」「手机 USB 热点」之间频繁切换的 MacBook 用户，需留意 macOS 系统代理按独立网络服务保存，且部分代理客户端在网卡拔插瞬间需要 2–3 秒重新同步默认出口接口；使用 [Surge Mac](/clients/surge-mac/)、[sing-box for macOS](/clients/sing-box-macos/) 或 [Clash Verge Rev](/clients/clash-verge-rev/) 时，尽量从官方渠道下载已规范签名的版本，切勿随意关闭系统全局 SIP 保护。
3. Android（国产 ROM 后台保活、单 VPN 槽位与分应用代理）：
   - Android 系统层面仅允许同一时刻存在 1 个活跃的 `VpnService` 通道。如果手机同时开启了本地广告拦截工具、企业零信任 VPN 或游戏加速器，启动 [FlClash](/clients/flclash/)、[v2rayNG](/clients/v2rayng/) 或 [NekoBox for Android](/clients/nekobox-android/) 会立即顶掉前一个 VPN，反之亦然。
   - 在 MIUI/HyperOS、ColorOS、OriginOS、EMUI/HarmonyOS 等国产定制系统中，必须手动为代理客户端设置「电池策略：无限制（不优化）」并在后台任务卡片锁定，否则锁屏数分钟后系统就会冻结内核进程导致断流。
   - 善用「分应用代理（绕过模式 / 黑名单）」：将本地网银 App、云闪付、税务政务、车机互联与纯国内高频金融软件加入绕过代理列表，既减少无意义延迟又彻底杜绝金融风控误判。
4. iOS / iPadOS（Network Extension 内存红线与客户端矩阵分工）：
   - iOS 对后台网络扩展进程实施严格的内存上限管控（常见机型在 15MB–50MB 区间，超出即被系统静默重启，表现为状态栏 VPN 图标反复闪灭断网）。因此 iOS 端绝不要盲目导入动辄数万行未压缩规则与巨型 GeoIP 数据库的配置，优先采用精简规则或 `.srs` / 优化分流表。
   - 在本站收录的 8 款 iOS 专属或全端客户端中，[Shadowrocket](/clients/shadowrocket/) 以轻量省内存与广泛兼容通用订阅见长；[Stash](/clients/stash/) 原生对齐 Clash YAML 规则体系；[Surge 5](/clients/surge-ios/) 与 [Quantumult X](/clients/quantumult-x/) 适合需要深度抓包调试、重写脚本与按需自动化触发（例如连上家里 Wi-Fi 自动休眠、切 5G 自动开启代理）的进阶苹果用户；[sing-box for iOS](/clients/sing-box-ios/)、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[Streisand](/clients/streisand/)、[Potatso](/clients/potatso/) 与 [OneClick](/clients/oneclick/) 则提供不同的开源或轻量接入路径。
5. Linux（桌面环境差异、glibc vs musl 与 systemd 最小权限）：
   - 桌面端 Ubuntu 22.04/24.04 运行 `.AppImage` 前需先确认已安装 `libfuse2` 兼容包；在 GNOME Wayland 环境下若看不到右上角系统托盘图标，通常需要启用 `AppIndicator` 扩展，客户端本身仍在后台正常运行。
   - 无头服务器、树莓派或 NAS（Debian/Ubuntu/Alpine）不建议强装图形桌面，可直接部署原生 Mihomo/sing-box 二进制或使用提供浏览器控制台的 [v2rayA](/clients/v2raya/)。注意在 Alpine Linux 等基于 `musl` C 库的精简系统中，必须下载显式标注 `musl` 或静态编译（`static`）的内核二进制，直接运行 `glibc` 版本会报难以排查的 `No such file or directory`。
   - 在 Linux 服务器上使用 `systemd` 托管代理内核时，建议以普通专用账号配合最小网络能力启动，避免直接以完全 `root` 权限裸奔：

```ini
; 脱敏 Linux systemd 最小权限服务模板（示例路径：/etc/systemd/system/proxy-core.service）
[Unit]
Description=Local Proxy Core Service (Sanitized Template)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=proxyuser
Group=proxyuser
WorkingDirectory=/opt/proxy-core
ExecStart=/opt/proxy-core/mihomo -d /opt/proxy-core
Restart=on-failure
RestartSec=5
# 仅在确需开启 TUN 或监听特权端口时授予最小能力集
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
```

6. OpenWrt（主路由 vs 旁路由拓扑取舍与 CPU 算力分级）：
   - 主路由模式：软路由直接负责光猫拨号、DHCP 分配与全屋透明代理，网络层级最简洁，但一旦代理规则故障、内核内存溢出或刷机失误，整栋房屋的宽带与智能家居会瞬间断网，对家庭其他成员影响极大。
   - 旁路由（单臂网关）模式：保留运营商或稳定硬路由做主网关，OpenWrt 盒子仅以 LAN 口接入局域网并关闭自身 DHCP。需要代理的手机、电视、游戏机只需手动将默认网关与 DNS 指向旁路由 IP，其余日常设备仍走主路由直连。哪怕旁路由宕机维护，家人刷视频、上网课也丝毫不受影响，是家庭生产环境容错率最高的拓扑。
   - CPU 算力与协议适配：x86_64 软路由（如常见低功耗四核处理器）与中高阶 ARM64（如 RK3568、MT7986）可从容应对主流 VLESS/Trojan/Hysteria 2 高并发加解密；若是十年前的百兆单核 MIPS 路由，高强度加密算法会瞬间打满 CPU 导致全网丢包，此类硬件应彻底放弃路由器端代理，回归各终端独立安装客户端。

---

## 二、多设备统一技术栈设计：三种实战拓扑方案对比

拥有 3 至 6 台个人设备（如公司 Windows 台式机 + 个人 MacBook + 安卓/iOS 手机 + iPad + 家里 OpenWrt 软路由）时，最糟糕的做法是每台设备随手下载一款不同内核、不同格式的软件，导致换一次机场或加一条自定义分流规则就要折腾五套完全不同的语法。

基于本站收录的 28 款官方客户端档案，以下是经过架构收敛的三种标准化跨端栈：

### 三大跨平台统一技术栈对比

| 维度 | 方案一：全 Mihomo 统一栈（综合首选） | 方案二：全 sing-box 现代栈 | 方案三：混合务实栈（桌面 Mihomo + iOS Shadowrocket） |
|---|---|---|---|
| 核心订阅载体 | 统一使用 Clash YAML | 优先 sing-box JSON（辅以兼容解析） | 桌面/路由用 Clash YAML；iOS 端用 Base64/Shadowrocket 订阅 |
| Windows / macOS / Linux | [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Clash Nyanpasu](/clients/clash-nyanpasu/)、[Clash Party](/clients/clash-party/) | [sing-box for Desktop](/clients/sing-box-desktop/)、[sing-box for macOS](/clients/sing-box-macos/)、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/) | [Clash Verge Rev](/clients/clash-verge-rev/) 或 [v2rayN](/clients/v2rayn/)（支持多内核切换） |
| Android | [FlClash](/clients/flclash/)、[Clash Meta for Android](/clients/clash-meta-for-android/)、[Clash Mi](/clients/clash-mi/) | [sing-box for Android](/clients/sing-box-android/)、[NekoBox for Android](/clients/nekobox-android/)、[Hiddify](/clients/hiddify/) | [FlClash](/clients/flclash/) 或 [v2rayNG](/clients/v2rayng/) |
| iOS / iPadOS | [Stash](/clients/stash/)（商业付费）或 [Clash Mi](/clients/clash-mi/) | [sing-box for iOS](/clients/sing-box-ios/)、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/) | [Shadowrocket](/clients/shadowrocket/)（或进阶用户用 [Surge 5](/clients/surge-ios/) / [Quantumult X](/clients/quantumult-x/)） |
| OpenWrt 软路由 | [OpenClash](/clients/openclash/) 或 [Nikki](/clients/nikki/) | [HomeProxy](/clients/homeproxy/) | [OpenClash](/clients/openclash/) / [Nikki](/clients/nikki/) / [PassWall2](/clients/passwall2/) |
| 核心优势 | 绝大多数机场原生优先适配 Clash YAML，策略组与覆写体验高度一致 | 单一现代内核性能优异，二进制 `.srs` 规则集内存占用低，官方全端覆盖 | 兼顾桌面端强大分流与 iOS 端 Shadowrocket 极低的内存占用与广泛普及度 |
| 潜在运维代价 | iOS 端最佳体验 Stash 需另购商业授权；需确保各端 Mihomo 内核保持较新版本 | 1.10 与 1.11+ Schema 版本变更敏感，部分机场不提供原生新版 sing-box 模板 | 需同时维护桌面 YAML 覆写与 iOS Shadowrocket 本地 `.conf` 两套分流规则 |

### 跨设备架构选型决策树

```text
[开始] 盘点你手头所有需要接入代理的设备与目标机场订阅类型
  ├── 第一步：核查机场是否开放第三方标准订阅
  │     ├── 仅支持品牌专属闭源客户端（如部分受限套餐）
  │     │     └── 只能使用该品牌覆盖的系统客户端，无法接入 OpenWrt 或自由组合
  │     └── 开放标准订阅（Clash YAML / sing-box JSON / 通用 URI）
  │           ├── 拥有 OpenWrt 软路由且希望家内手机、电视、游戏机零配置免装 App？
  │           │     ├── 路由器为 OpenWrt 23.05+（fw4）且内存 >= 256MB
  │           │     │     └── 网关部署 Nikki / OpenClash / HomeProxy + 外出移动设备配同内核客户端
  │           │     └── 路由器硬件老旧或为厂商闭源固件
  │           │           └── 放弃路由器层部署，改为各终端独立安装轻量客户端
  │           └── 仅个人桌面 + 手机/平板（无软路由）
  │                 ├── iOS 已拥有 Shadowrocket -> 采用「方案三：混合务实栈」
  │                 ├── 追求所有设备一套 YAML 覆写通吃 -> 采用「方案一：全 Mihomo 栈」
  │                 └── 熟悉 JSON 且偏好轻量原生内核 -> 采用「方案二：全 sing-box 栈」
```

### 全站 28 款六大平台官方客户端定位速配总表

为方便多设备用户按「平台 × 内核 × 订阅格式」一次性完成组合收敛，以下汇总了本站 [客户端官方档案](/clients/) 收录的全部 28 款客户端工程定位，帮助你避免在同一台设备上重复安装功能重叠的软件：

| 平台归属 | 收录官方客户端（点击查看完整档案） | 底层核心内核 | 支持主力格式 | 典型适用人群与部署建议 |
|---|---|---|---|---|
| 跨端全桌面/多端（Mihomo 系） | [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Clash Nyanpasu](/clients/clash-nyanpasu/)、[Clash Party](/clients/clash-party/)、[Clash Mi](/clients/clash-mi/) | Mihomo（Nyanpasu 另含 Clash-rs） | Clash YAML | Windows/macOS/Linux 主力桌面首选；FlClash 与 Clash Mi 进一步延伸至移动端，适合追求界面与规则一致的用户 |
| 跨端全平台（sing-box 系） | [Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[sing-box for Desktop](/clients/sing-box-desktop/)、[sing-box for macOS](/clients/sing-box-macos/) | sing-box | sing-box JSON（Hiddify/Karing 兼解析 Clash YAML 与 URI） | 偏好单一现代内核、需要横跨五端统一管理的进阶用户与轻量配置用户 |
| 跨端多内核与 WebUI（Xray 系） | [v2rayN](/clients/v2rayn/)、[v2rayA](/clients/v2raya/) | Xray-core（v2rayN 可切换 sing-box/Mihomo） | 通用节点 URI / Base64（v2rayN 另含 sing-box JSON） | 习惯单节点直观测速的桌面用户（v2rayN），以及 Linux 无头服务器与树莓派浏览器远程管理场景（v2rayA） |
| Android 专属端 | [v2rayNG](/clients/v2rayng/)、[Clash Meta for Android](/clients/clash-meta-for-android/)、[NekoBox for Android](/clients/nekobox-android/)、[sing-box for Android](/clients/sing-box-android/) | Xray-core / Mihomo / sing-box | URI / Clash YAML / sing-box JSON | 优先与主力桌面端保持同一内核阵营，避免额外转换订阅；全部需在国产 ROM 中关闭电池优化 |
| iOS / iPadOS 与 macOS 专属商业/开源端 | [Shadowrocket](/clients/shadowrocket/)、[Stash](/clients/stash/)、[Surge 5](/clients/surge-ios/)、[Surge Mac](/clients/surge-mac/)、[Quantumult X](/clients/quantumult-x/)、[sing-box for iOS](/clients/sing-box-ios/)、[Streisand](/clients/streisand/)、[Potatso](/clients/potatso/)、[OneClick](/clients/oneclick/) | 各商业内置引擎 / sing-box / Xray | Shadowrocket URI / Clash YAML / Surge Conf / QX Conf / JSON | 轻量新手优先 Shadowrocket 或 Streisand；Clash 生态统一优先 Stash；重度抓包脚本与苹果生态联动优先 Surge/QX |
| OpenWrt 软路由专属插件 | [OpenClash](/clients/openclash/)、[Nikki](/clients/nikki/)、[PassWall2](/clients/passwall2/)、[HomeProxy](/clients/homeproxy/) | Mihomo / Xray-core / sing-box | Clash YAML / URI / sing-box JSON | 需先完成前文 `fw4` 与 RAM/Flash 审计；OpenWrt 23.05+ 优先选 Nikki、OpenClash 或 HomeProxy，传统节点流可选 PassWall2 |

### 多设备非对称故障定位表：为什么 A 设备能通而 B 设备不通

在多端部署完成后的日常维护中，最常出现的不是全部设备同时断网，而是「手机 5G 能连上，但电脑 Wi-Fi 打不开」或「同一条订阅在桌面端秒连，在老手机或路由器上却反复超时」。下表按现象归纳了五类典型非对称故障的根因与验证切入点：

| 非对称故障现象 | 常见误判方向 | 真实底层根因 | 精准排查与修复步骤 |
|---|---|---|---|
| 手机用 5G 蜂窝网正常，同房间电脑连家庭 Wi-Fi 超时 | 误以为电脑客户端坏了 | 家庭宽带光猫或本地运营商对特定中转端口/UDP（如 Hysteria 2）实施了 QoS 限速或阻断，而蜂窝网出口策略不同 | 在电脑端切换为基于 TCP 443 的 VLESS/Trojan 节点对比测试；若立刻恢复，说明是当前宽带运营商对 UDP 协议存在干扰 |
| 同一份订阅在桌面 Clash Verge Rev 正常，导入旧手机 App 节点全灭或报错 | 误以为订阅链接失效 | 旧手机安装的是停更的旧内核版本，不支持机场近期新增的 VLESS Reality、Hysteria 2 或 Shadowsocks 2022 加密字段 | 核对移动端内置内核版本号，升级至官方仓库最新版（如切换至新版 FlClash 或新版 v2rayNG）后重新拉取订阅 |
| 电脑在家里宽带一切正常，带到公司或酒店 Wi-Fi 后无法握手 | 误以为机场临时跑路 | 企业防火墙或公共场所审计网关封禁了非标准高位端口（仅放行 80/443），或触发了企业内网认证门户（Captive Portal）拦截 | 先关闭代理完成酒店/公司 Wi-Fi 认证页登录；代理节点优先选择 443 端口的 TLS/Reality 线路，并按需关闭 TUN 防止与企业网关冲突 |
| iOS 端开启代理后前几分钟正常，看图或刷长页面时状态栏 VPN 图标突然消失 | 误以为节点断流 | 规则集或 GeoIP 数据库过于庞大，导致系统 Network Extension 进程突破 iOS 强制内存配额触发 OOM 重启 | 精简分流规则集、关闭不必要的日志持久化或切换为轻量二进制规则集，观察后台断连是否彻底消失 |
| OpenWrt 软路由内网手机测延迟很低，但打开复杂网页频繁卡顿 | 误以为机场带宽不够 | 路由器 CPU 单核加解密算力打满（或低内存频繁回收），或者局域网设备开启了私有加密 DNS（DoT/DoH）绕过了软路由 DNS 劫持 | SSH 登录路由器执行 `top` 观察高负载下载时内核进程 CPU 占用率；并在手机系统设置中关闭「私人 DNS」或改由软路由统一分流解析 |

---

## 三、多设备并发限制、路由 NAT 可见性与防共享风控审计

很多用户挑选多设备机场时，只看宣传页上的「支持 5 台设备」或「不限设备数」，却忽略了机场后端真实的计量逻辑。在 [多设备机场选型指南](/recommend/multiple-devices/) 与站点 34 个品牌档案的核验过程中，以下三层风控机制是必须提前理解的工程事实。

### 1. 服务端到底如何统计「同时在线设备」

代理协议（VLESS、Trojan、Shadowsocks、Hysteria 2）本身通常不包含硬件序列号或 MAC 地址。机场面板后端判断并发与防共享，主要依赖三类可观测指标：

- 同时活跃源 IP 数量（Concurrent Source IPs）：统计在滑动时间窗口（如 1–5 分钟）内，同一账号凭证（UUID / 密码）从多少个不同的公网出口 IP 发起连接。当你的电脑连着家里宽带、手机切着 5G 蜂窝网、平板挂着公司 Wi-Fi 同时访问代理时，这在服务端就计为 3 个不同的源 IP。
- 并发连接数与端口吞吐特征：短时间内建立数百条并发 TCP/UDP 流（例如后台 BT 下载、未限速的多线程爬虫或网盘批量拉取）会触发连接数上限或带宽限速。
- 地理与 ASN 异常跳跃：几分钟内同一账号同时从华北电信宽带、华南联通 5G 与海外云主机 IP 并发在线，会被多数面板的自动化审计脚本直接判定为「多人合租共享」或「订阅 Token 泄露遭盗刷」。

### 2. 路由器 NAT 汇聚后的真实可见性

当家庭宽带下部署了 OpenWrt 软路由（网关透明代理）后，局域网内 6 台手机、笔记本与电视共用同一个家庭宽带公网（或运营商级 NAT）出口，并由路由器上的单个 Mihomo/sing-box 实例与机场节点建立隧道：

- 优势：大幅减少多台室内设备因切换 Wi-Fi/蜂窝网引发的多源 IP 波动，家庭内部多台设备在服务端的「同时活跃源 IP」维度下通常收敛为 1 个出口 IP。
- 边界与红线：路由器汇总绝不意味着可以无视服务条款。如果将软路由开放给整栋公寓、工作室多人高并发下载，持续拉满带宽峰值、产生海量连接数或高流量异常依然会触发审计，且部分商家条款明确禁止商业共享与多人分流。

### 3. 个人多设备合规与防风控红线表

| 行为场景 | 服务端风控特征 | 风险等级 | 安全合规替代做法 |
|---|---|---|---|
| 个人电脑（宽带）+ 手机（5G）双端日常使用 | 2 个同城常规家宽/蜂窝 IP，流量曲线平稳 | 低 | 正常个人合理范围，注意套餐标注的在线 IP 上限 |
| 6 台闲置设备全部设置每 10 分钟自动刷新订阅 | 面板订阅 API 遭遇高频轮询请求，易触发 HTTP 429 限流 | 中 | 将全部设备订阅自动更新周期拉长至 24–48 小时 |
| 将个人订阅链接发给异地朋友合租或贴在群聊 | 多省市跨运营商 IP 并发在线，审计日志异常显著 | 高（封号风险） | 严禁共享个人订阅；如有疑泄露立即后台重置订阅 Token |
| 在代理开启状态下对全盘开启无限制 BT/PT 做种 | 海量境外 UDP/TCP 连接、触发节点机房版权投诉（DMCA） | 极高（直接清退） | 务必在分流规则中让 BT/PT 客户端或对应端口走直连，切勿经机场节点下载版权种子 |

---

## 四、多设备订阅同步卫生与无风险部署流程

同时维护 3 到 6 台设备的订阅地址与自定义覆写规则时，手工逐台复制极易产生「版本漂移」和「API 限流」。建议建立如下轻量且可审计的同步工作流。

### 1. 订阅同步卫生规范（防限流、防泄密）

- 统一拉取间隔：桌面端（[Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)）设为 24 小时或仅手动更新；移动端（[Shadowrocket](/clients/shadowrocket/)、[v2rayNG](/clients/v2rayng/)）关闭「每次打开 App 强制更新订阅」，改为 24–48 小时静默更新或按需下拉刷新。
- 零明文云同步：禁止把含真实机场密码或 Token 的完整配置文件明文上传到公开 GitHub 仓库、公共剪贴板或未知网盘。如需多端同步个人自定义分流规则，应采用「机场订阅 URL 与个人覆写规则分离」架构——公共或私有同步只存脱敏的规则片段（不含节点与密码），订阅本身由各客户端单独安全拉取。
- 跨平台设备架构与安装包校验命令模板：

```bash
# macOS / Linux：下载官方 Release 后核验 SHA-256 校验和，防止下到篡改版安装包
# 将示例文件名与官方发布的哈希值替换为实际值
shasum -a 256 ./Client-Package-arm64.dmg
# Linux 下使用：
sha256sum ./Client-Package-amd64.deb
```

```powershell
# Windows PowerShell：核验下载安装包的 SHA-256 哈希
Get-FileHash -Path ".\Client-Setup-x64.exe" -Algorithm SHA256
```

### 2. 六大平台多设备分阶段部署与回滚 SOP

#### 前置准备（Prerequisites）

1. 通过 [代理接入与兼容性检查器](/tools/access-check/) 逐台录入你的全部设备系统、CPU 架构与目标客户端，确认目标机场是否开放对应订阅格式。
2. 仅准备 1 台作为「金丝雀验证机」的主力电脑（优先 Windows 或 macOS），其余设备保持现状不做改动。
3. 核查机场套餐的并发设备数/在线 IP 限制及是否支持退款或月付试用，优先低门槛周期完成兼容性验证。

#### 执行步骤（Step-by-Step）

1. 步骤 1（单机基线验证）：在金丝雀电脑上从官方渠道下载对应 CPU 架构客户端，核验 SHA-256 哈希后安装。仅开启系统代理导入订阅，验证节点拉取成功、核心站点与国内直连分流均符合预期。
2. 步骤 2（移动端横向扩展）：单机稳定运行无误后，再在主力手机（Android 核对 `arm64-v8a`，iOS 确认外区正版 App Store 安装）导入同生态订阅；在手机端关闭电池省电对代理 App 的后台限制，并将自动更新订阅周期设为 24–48 小时。
3. 步骤 3（Linux / 开发机接入）：在 Linux 桌面或无头服务器上核对 `x86_64`/`aarch64` 与 `glibc`/`musl` 后部署对应包，确认服务以最小权限运行并完成终端环境变量或局部规则配置。
4. 步骤 4（OpenWrt 软路由收口，可选）：先在 OpenWrt 上运行前文只读审计脚本确认 `fw4` 与 `/overlay`、RAM 均达标，且提前导出原厂路由器配置备份（`sysupgrade -b /tmp/backup-YYYY-MM-DD.tar.gz`）下载至本机，再部署网关插件，并保留一台设备或物理直连口用于紧急排障。

#### 失败撤销与回滚（Undo / Rollback）

1. 单端回滚：任何一台新接入设备出现闪退、耗电飙升或断网，立即关闭该端代理开关并卸载/回退至上一稳定版本，不会影响其余已验证终端。
2. 路由器紧急回滚：若 OpenWrt 启用透明代理后全屋断网，优先通过网线直连路由器管理 IP 关闭插件服务（例如 `/etc/init.d/openclash stop` 或 `/etc/init.d/nikki stop`）并重启防火墙（`/etc/init.d/firewall restart`）；若配置彻底损坏，通过先前下载的 `backup-YYYY-MM-DD.tar.gz` 在 LuCI 后台一键恢复备份。
3. 账号异常回滚：若多端导入测试期间触发异常限流或怀疑某台公共设备残留了个人配置，立刻在机场官网后台重置订阅 Token，强制下线旧凭证后再在个人可信设备重新导入。

### 3. 换机、淘汰旧设备与跨期迁移 SOP

很多账号遭遇「莫名提示超设备数」或「疑似异地共享」，真正原因往往不是被盗号，而是旧手机、旧公司电脑或借用过的测试设备出让、重装或长期闲置连着充电器与 Wi-Fi，后台客户端仍在按小时自动轮询订阅和保持心跳连接。每次更换主力硬件或离职交接办公电脑前，应执行以下 4 步核销迁移闭环：

1. 导出脱敏资产：仅从旧设备导出个人自定义分流覆写文件（不含机场真实订阅 URL 与节点密码）和客户端版本清单。
2. 旧端彻底解绑：在旧设备上先关闭 TUN 与系统代理开关，在客户端内删除全部订阅配置项并退出登录，随后彻底卸载代理客户端并清理本地残留配置目录（防止旧机转手他人后被直接提取明文节点配置）。
3. 离职/公用机强制轮换凭证：只要你的订阅曾经导入过任何即将移交公司 IT 或归还他人的设备，无论是否已卸载软件，交接当天都必须在机场后台执行一次「重置订阅链接（Reset Token）」，从服务端彻底切断旧设备的访问权限。
4. 新机按金丝雀流程冷启动：在新设备上核对全新硬件架构（例如从 Intel Mac 换到 Apple Silicon Mac 时切勿用迁移助理直接照搬旧架构二进制包），重新下载官方原生架构安装包并导入新订阅链接，验证无误后同步更新其余保留设备。

---

## 五、分角色六平台部署前核查清单

### 角色 A：个人跨平台多端用户（PC + Mac + 手机 + 平板）

- 已核实每台设备精确的 CPU 架构（Windows `x64`/`ARM64`、macOS `arm64`/`x64`、Android `arm64-v8a`），绝不盲下未知架构安装包。
- 已收敛到统一内核生态（优先全 Mihomo 栈或混合务实栈），避免在 4 台设备上同时维护 4 种互不兼容的配置语法。
- iOS 端坚持通过正规 App Store 渠道安装，绝不登录不明来源的第三方共享 Apple ID 到系统 iCloud。
- 所有终端的订阅自动更新周期已统一调整为 24 小时以上，避免并发轮询触发面板限流。

### 角色 B：家庭 OpenWrt 软路由与多成员共享维护者

- 已通过 SSH 实测确认路由器固件为 `fw4`（nftables）还是 `fw3`（iptables），并核实剩余闪存与内存足以承载目标内核与规则集。
- 已将当前可正常上网的 OpenWrt 配置导出并保存到本地电脑，具备随时物理直连回滚的能力。
- 已为局域网内不需要走代理的设备（如国内智能电视、监控摄像头、NAS 下载机）配置 MAC/IP 绕过规则，避免误耗机场流量或触发版权风控。

### 角色 C：跨系统开发者与高频出差用户

- 在携带笔记本往返公司内网、酒店 Wi-Fi 与手机热点间切换时，保持代理客户端 `allow-lan` 关闭，并提前验证机场并发 IP 策略是否允许短期双端/三端并发。
- 为 Linux 开发机与 WSL2 环境单独核对 `glibc`/`musl` 及代理环境变量，确保代码仓库拉取与本地容器网络互不干扰。
- 建立「个人脱敏规则库 + 独立拉取订阅」的分离同步习惯，更换新电脑或重装系统时 5 分钟即可复原完整跨端工作流。
- 每次升级主力桌面或软路由客户端内核前，提前在测试配置或备用终端验证新版本对现有 Clash YAML / sing-box JSON 模板的解析兼容性，确认没有废弃字段报错或虚拟网卡权限异常后，再分批推进至其余随身设备。
- 严格遵守账号安全与淘汰核销纪律：借用或归还公司电脑、出售旧手机平板、或长期闲置旧软路由前，务必先删除本地订阅并卸载客户端；凡涉及公共或交接设备的凭证历史，交接当日立即于机场后台重置订阅链接，防止旧端后台自动轮询引发异地 IP 并发告警或未授权流量消耗。
- 在选购支持多设备的套餐前，先利用 [多设备机场选型指南](/recommend/multiple-devices/) 与 [代理接入与兼容性检查器](/tools/access-check/) 交叉核实三项底线：是否开放所需第三方订阅格式、是否明确标注在线设备或并发 IP 限制、以及是否提供低门槛短期周期供多端实战验证，绝不凭模糊宣传一次性投入多年高额费用。
