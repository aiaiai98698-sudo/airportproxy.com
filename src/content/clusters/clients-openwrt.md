---
slugKey: "clients-openwrt"
sectionTitle: "OpenWrt 与软路由代理架构选型、旁路由拓扑与安全运维工程手册"
sectionSubtitle: "覆盖硬件算力与闪存/内存预算、fw4(nftables) 与 fw3(iptables) 固件代际核验、OpenClash/PassWall2/Nikki/HomeProxy 深度对比、主路由与单臂旁路由拓扑图、只读 SSH 体检与 sysupgrade 备份、DNS 防泄漏及原厂安全回滚 SOP。"
updatedAt: "2026-12-22"
faqs:
  - question: "16MB 闪存、128MB 内存的旧款硬路由为什么装完 OpenClash 就频繁重启或保存不了配置？"
    answer: "OpenWrt 系统本身加上 LuCI 管理界面会先占去大半闪存，16MB 闪存路由器剩余可用 overlay 空间通常不足 5MB 至 8MB。而 Mihomo 核心、GeoIP/GeoSite 规则库以及运行期缓存合计往往需要数十 MB 存储与超过 100MB 内存。强行安装会导致 overlay 写满变为只读文件系统（无法保存设置），或者在加载规则集时触发 Linux 内核 OOM Killer 强杀进程甚至整机重启。"
  - question: "官方 OpenWrt（23.05/24.10）和 ImmortalWrt 应该怎么选？"
    answer: "两者均为透明开源社区项目。官方 OpenWrt 架构最纯粹、安全补丁同步快、设备支持广，适合追求标准最小化环境并自行安装 OpenClash、Nikki 或 PassWall2 的用户；ImmortalWrt 在官方基础上预集成了更多面向中文网络环境的驱动、内核补丁与原生软件源（包括官方维护的 HomeProxy），对部分国产 ARM64 路由器与国内软件源适配更友好。无论选哪一方，都应仅从官方发布渠道或官方在线构建器获取固件。"
  - question: "如何判断当前 OpenWrt 固件是 fw4（nftables）还是旧版 fw3（iptables）？混装会怎样？"
    answer: "通过 SSH 执行 which fw4 nft 与 opkg list-installed | grep firewall 即可一秒确认：OpenWrt 22.03、23.05 与 24.10 默认采用 firewall4（基于 nftables），而 21.02 及更早版本使用 firewall3（基于 iptables）。若在纯 fw4 固件上安装依赖旧版 iptables 的插件或混装大量兼容包，会导致两套防火墙规则互相覆盖、透明代理无流量或系统防火墙重载失败。"
  - question: "OpenClash、PassWall2、Nikki 与 HomeProxy 四大插件有什么核心区别？"
    answer: "OpenClash 与 Nikki 均基于 Mihomo 核心并原生适配 Clash YAML 订阅，其中 OpenClash 生态成熟、兼容跨度广，而 Nikki 专为 OpenWrt 24.10+、Linux 内核 5.13+ 与 firewall4 打造，架构更轻巧现代；PassWall2 支持 Xray-core 与 sing-box 双核心，擅长按节点 URI/JSON 精细配置分流与局域网访问控制；HomeProxy 由 ImmortalWrt 官方维护，采用原生 sing-box 架构，但明确主要面向 ImmortalWrt 及 ARM64/AMD64 平台，并非适配全部 OpenWrt 设备。"
  - question: "主路由直连代理和单臂旁路由模式，家庭环境选哪种故障风险更低？"
    answer: "如果首要目标是「折腾代理绝不能让全屋断网」，单臂旁路由风险远低于主路由。旁路由不承担宽带拨号与核心交换职责，您可以先只把自己的电脑或手机网关指向旁路由做单设备灰度验证；万一插件崩溃或配置出错，只要关闭旁路由或把测试设备切回主路由自动获取 IP，全屋宽带零中断。主路由一体模式路径最短且无非对称路由问题，更适合已完成充分验证的稳定架构。"
  - question: "为什么配置单臂旁路由后，国内网站或微信图片经常卡顿，或者每隔几十秒断流一次？"
    answer: "最常见根因是「非对称路由丢包（Asymmetric Routing）」：终端发往公网的去程包经过旁路由再转主路由，但回程包到达主路由后直接二层发回同网段终端、绕过了旁路由，导致旁路由的内核连接追踪（conntrack）看不到完整双向握手而把后续数据包判定为 INVALID 丢弃。通常需要在旁路由防火墙策略中合理处理 LAN 区域动态伪装（MASQUERADE）与无效状态丢弃开关，或规范关闭主路由多余的 ICMP 重定向。"
  - question: "为什么强烈禁止刷入论坛或网盘流出的「预装全家桶闭源魔改固件」？"
    answer: "路由器位于整个家庭或办公网络的咽喉位置，掌控全部内网 DNS 查询、明文流量、设备列表与代理订阅链接。来源不明、缺乏公开源码与透明构建流水线的闭源打包固件，可能暗藏后门程序、恶意劫持 DNS、静默上报订阅 Token 或篡改系统更新源。安全底线是仅使用官方 OpenWrt、ImmortalWrt 源码或官方 ImageBuilder 自行定制所需软件包。"
  - question: "开启 OpenWrt 软件流加速（Flow Offloading）或硬件加速（HWNAT）后，为什么代理分流全部失效？"
    answer: "软件与硬件流加速的核心原理是让已建立连接的数据包直接走内核或交换芯片的快速转发通道，绕过常规的 netfilter/nftables 过滤与重定向钩子点。而 OpenClash、Nikki、PassWall2 与 HomeProxy 的透明代理强依赖 nftables 的 TPROXY 或 TUN 拦截，开启流加速后数据包会被直接放行绕过代理，表现为规则失效、部分网站打不开或流量统计归零。"
  - question: "路由器环境下 Fake-IP 和 Redir-Host 两种 DNS 模式应该怎么选？如何防范 IPv6 泄漏？"
    answer: "Fake-IP 在域名请求阶段直接返回 198.18.0.0/15 虚拟地址，首包响应极快，但对游戏主机、部分物联网设备、NAS 内网穿透及休眠唤醒后的客户端缓存兼容性要求高，需要维护完善的 fake-ip-filter；Redir-Host 返回真实 IP，局域网设备兼容性最好，但依赖准确无污染的分流上游 DNS。IPv6 防泄漏则需二选一：要么确认插件与节点均支持完整的双栈 IPv6 透明代理，要么在插件中屏蔽海外域名 AAAA 解析并规范内网 IPv6 广播，避免终端走直连 IPv6 绕过代理。"
  - question: "改坏 OpenWrt 代理或网络配置导致进不去 LuCI 后台也连不上网，如何安全自救？"
    answer: "不要急着重新刷机。如果 SSH 仍可登录，直接停止代理插件并执行 sysupgrade -r 恢复部署前导出的备份包；如果连 SSH 与 LuCI 都彻底失联，可触发 OpenWrt 原生 Failsafe 安全恢复模式：通电待指示灯快闪时连续轻按 Reset 键，电脑网线直连 LAN 口并手动固定 IP 为 192.168.1.2/24，通过 ssh root@192.168.1.1 登录后执行 mount_root 修正错误配置，或执行 firstboot && reboot now 恢复出厂状态后再导入备份。"
---

## 一、部署前硬件与固件硬性门槛：架构、闪存、内存与防火墙代际

在桌面电脑上装错代理软件，大不了卸载重来；但在 OpenWrt 软路由或硬路由上盲目安装不匹配的插件、内核或防火墙依赖，轻则引发全屋断网、CPU 持续满载与 DNS 污染，重则写爆闪存导致系统锁死无法进入后台。路由器级代理是一项典型的**嵌入式网络工程**，部署前必须先算清硬件预算与固件代际两本账。

### 1. 硬件架构分级与闪存/内存硬性预算矩阵

不同硬件平台的指令集、硬件加解密能力与存储余量差异巨大，切勿拿 x86 工控软路由的教程照搬到十几年前的 16MB 闪存老硬路由上：

| 硬件层级 | 典型处理器与代表设备形态 | CPU 架构标识 | 常见内存 / 闪存规格 | 代理内核与规则承载能力评估 |
|---|---|---|---|---|
| 充裕级（软路由主力） | Intel N100 / J4125 / 低功耗 x86 多网口工控机、迷你主机、虚拟化旁路由（PVE/ESXi） | `x86_64` | 4GB+ RAM / 32GB+ SSD | 具备完整 AES-NI 硬件加密指令集，存储与内存几乎无瓶颈，可平稳承载完整 Mihomo / sing-box、大型规则集与多终端高并发转发 |
| 均衡级（主流 ARM64 路由） | 瑞芯微 RK3568 / RK3528、联发科 MT7986 / MT7981 等现代 ARM64 软硬路由 | `aarch64_cortex-a53` / `aarch64_generic` | 512MB–2GB RAM / 128MB+ NAND 或 eMMC | 多数具备 ARMv8 Crypto 扩展，只要剩余闪存与内存充裕，可稳定运行四大主流 OpenWrt 插件，但应避免同时开启多个重型规则集与冗余日志 |
| 临界级（入门 ARM / 老旧双核） | 早期 ARMv7 双核路由器或 256MB 内存 / 32MB–64MB 闪存机型 | `arm_cortex-a7` / `arm_cortex-a9` | 256MB RAM / 32MB–64MB Flash | 必须严格裁剪规则集，优先轻量方案（如按需精简后的 sing-box / Xray 规则），切忌开启全量 GeoSite 内存常驻与高频测速 |
| 劝退级（低配 MIPS / 极小闪存） | 传统家用 16MB 闪存 / 64MB–128MB 内存硬路由 | `mips_24kc` / `mipsel_24kc` | 64MB–128MB RAM / 16MB Flash | **不建议部署 Mihomo 或复杂透明代理**。强行安装极易导致闪存写满变只读、内存溢出频繁重启，且缺少硬件加密扩展会在加解密环节成为严重瓶颈 |

### 2. 算清一笔硬账：为什么 16MB 闪存 / 128MB 内存路由器必踩 OOM 与只读坑？

很多用户疑惑「插件安装包才几百 KB，为什么装上之后路由器就重启或提示空间不足」。这是因为 LuCI 插件本身只是前端控制脚本，真正消耗资源的是底层核心与规则数据：
- **闪存（Overlay）账本**：16MB SPI 闪存扣除 Bootloader、Linux 内核与只读 SquashFS 根分区后，可供用户写入的 `overlay` 空间往往只剩 **4MB 到 7MB**。单个未压缩的 Mihomo 或 sing-box 核心二进制体积常在 10MB 至 25MB 以上，再加上 `GeoIP.dat`、`GeoSite.dat` 与 `dnsmasq-full` 等依赖，根本放不进 `overlay` 分区；一旦强行写入或把核心塞进 `/tmp` 内存盘，前者会让 `overlay` 满载转为只读（无法保存任何修改），后者会瞬间吃干宝贵内存。
- **内存（RAM）账本**：128MB 内存扣除内核、无线驱动与系统基础服务后，空闲可用往往不足 70MB。当 Mihomo 或 sing-box 加载数万条域名规则、GeoSite 数据库以及局域网数十台设备的并发连接表（conntrack）与 Fake-IP 映射表时，进程常驻内存（RSS）极易冲破可用上限，直接触发 Linux 内核 **OOM Killer** 强行终止核心进程，表现为「每隔十几分钟断网一次、日志中反复出现内核重启或进程被杀」。

### 3. 防火墙代际（`fw4` vs `fw3`）与固件阵营核验

| 核验维度 | 现代标准：OpenWrt 22.03 / 23.05 / 24.10（`fw4`） | 遗留架构：OpenWrt 21.02 及更早分支（`fw3`） |
|---|---|---|
| 底层防火墙引擎 | `firewall4`（原生 `nftables`） | `firewall3`（传统 `iptables` + `ipset`） |
| 核心透明代理内核模块 | `kmod-nft-tproxy`、`kmod-nft-socket`、`kmod-tun` | `iptables-mod-tproxy`、`iptables-mod-extra`、`ipset`、`kmod-tun` |
| DNS 增强依赖 | `dnsmasq-full`（需卸载精简版 `dnsmasq` 以支持 nftset 集合） | `dnsmasq-full`（支持 ipset 集合） |
| 包管理体系演进 | 24.10 及以前主流 `opkg`（`.ipk`）；后续快照及新代际逐步引入 `apk` | 仅 `opkg`（`.ipk`） |
| 关键混装禁区 | 严禁在纯 `fw4` 系统上混装大量 `iptables-nft` 与旧版依赖引发双表冲突 | 新一代纯 `fw4` 插件（如 Nikki、HomeProxy）无法在老旧 `fw3` 固件运行 |

### 4. 官方 OpenWrt 与 ImmortalWrt 对比及固件安全红线

- **官方 OpenWrt**：上游最纯净、安全公告响应快、软件包签名体系严谨。适合自行安装 [OpenClash](/clients/openclash/)、[PassWall2](/clients/passwall2/) 或在 24.10+ 固件上安装 [Nikki](/clients/nikki/)。
- **ImmortalWrt**：面向中文及亚太网络需求维护的知名开源分支，拥有公开 GitHub 源码仓库与自动化编译体系，原生软件源内置更多中文网络驱动与官方维护的 [HomeProxy](/clients/homeproxy/) 插件。
- **厂商定制固件**：部分商业路由器虽底层基于 OpenWrt 二次开发，但往往魔改了内核版本号、精简了 `kmod` 源或锁定了自定义闭源硬件加速模块，**强行跨源安装通用 OpenWrt 插件的内核模块极大概率报内核版本哈希不匹配（kernel magic mismatch）**，甚至触发无线或有线驱动异常。

> [!CAUTION]
> **绝对安全红线——拒绝来历不明的闭源「集成魔改固件」**：切勿刷入论坛、短视频评论区或未知网盘流传的、没有公开 GitHub 仓库与可复现构建日志的所谓「高大全免配置固件」。此类固件既可能内置恶意定时任务窃取您的代理订阅 URL 与家庭局域网拓扑，也可能包含大量陈旧漏洞与冲突插件，一旦故障根本无法排查与升级。请始终坚持官方 OpenWrt、ImmortalWrt 官方镜像或官方在线 Firmware Selector / ImageBuilder 自主定制。

---

## 二、OpenWrt 核心代理插件深度对比矩阵（四大 LuCI 插件与 v2rayA 边界）

根据本站知识库核验记录，`/clients/openwrt/` 平台页共收录 **4 款专职 OpenWrt LuCI 路由插件**（[OpenClash](/clients/openclash/)、[PassWall2](/clients/passwall2/)、[Nikki](/clients/nikki/)、[HomeProxy](/clients/homeproxy/)），以及同带 `openwrt` 标签的 Web 管理守护进程客户端 [v2rayA](/clients/v2raya/)。下表从底层内核、订阅格式、固件前置门槛与资源特征做纯客观工程对比（不构成主观评分或吞吐排名）：

| 插件名称 | 底层核心 | 适配订阅与配置格式 | 防火墙与转发机制 | 资源开销特征（相对定性） | 官方明确的前置条件与兼容性边界 |
|---|---|---|---|---|---|
| [OpenClash](/clients/openclash/) | Mihomo (Clash.Meta) | Clash YAML | 支持 `fw4` (`nftables`) 与旧版 `fw3` (`iptables`)；提供 Fake-IP / Redir-Host、TUN 与混合模式 | 中高（核心 + 规则集 + LuCI 脚本依赖较多，建议充足闪存与内存） | 生态历史最久、教程资料丰富；安装前需仔细核对 `dnsmasq-full`、`curl`、`ca-bundle`、`ruby` 或新版无 ruby 精简依赖变更 |
| [PassWall2](/clients/passwall2/) | Xray-core / sing-box | 节点 URI、Xray JSON、sing-box JSON | 支持 `fw4` (`nftables`) 与 `fw3` (`iptables`)；支持按局域网设备 MAC/IP 做精细访问控制 | 中等（随所选核心与分流规则体积浮动；节点直管场景较轻便） | 适合不习惯 Clash YAML、偏好直接管理 VLESS/VMess/Trojan/Hysteria 2 节点列表或分流规则组的运维者；需确认配套核心与 `geosite`/`geoip` 资源匹配 |
| [Nikki](/clients/nikki/) | Mihomo (Clash.Meta) | Clash YAML | 纯原生 `firewall4` (`nftables`) TPROXY / TUN 架构，摆脱历史包袱 | 中等偏轻（脚本精炼、依赖链明显短于传统多代兼容方案） | **硬性前置门槛**：官方仓库明确列出需要 **OpenWrt 不低于 24.10**、**Linux 内核不低于 5.13** 且基于 **`firewall4`**，老旧固件不可强装 |
| [HomeProxy](/clients/homeproxy/) | sing-box | sing-box JSON（及面板内置规则生成） | 纯原生 `firewall4` (`nftables`) + sing-box 原生路由/DNS 引擎 | 中等偏轻（原生 sing-box 内存模型较为克制） | **固件与架构边界**：官方项目明确主要定位 **ImmortalWrt** 环境并明确面向 **ARM64 / AMD64（x86_64）** 平台，不能将其等同于适配全部官方 OpenWrt 或老旧 MIPS 设备 |
| [v2rayA](/clients/v2raya/) | V2Ray / Xray-core | 节点 URI、Xray JSON | 独立 Web 控制台（非 LuCI 原生界面），支持基于防火墙的透明代理 | 中等（需额外运行 Web 服务与 Xray 核心） | 适合已经在 Linux 服务器熟悉 v2rayA 交互界面、希望在充裕配置的 x86_64/ARM64 软路由上复用同一套 Web 管理工作流的用户 |

### 订阅权限前置检查与「固件 + 订阅」组合决策矩阵

无论选择上述哪一款 OpenWrt 插件，都必须满足一个硬前提：**您的机场服务套餐必须支持导出标准第三方订阅格式**（Clash YAML、sing-box JSON 或通用节点 URI）。部分仅提供专属闭源 App 的服务商不开放第三方订阅接口，此类套餐无法直接导入任何 OpenWrt 路由插件。选型前建议先通过本站 [接入兼容检查器](/tools/access-check/?os=openwrt) 与 [订阅格式说明](/guides/subscription-formats/) 核对格式匹配度。

在确认套餐支持标准第三方订阅后，可按以下组合矩阵直接收口插件选型，避免跨代际混装：

| 您的固件与硬件现状 | 机场主要提供的订阅格式 | 首选评估插件 | 关键核验动作 |
|---|---|---|---|
| 官方 OpenWrt 24.10+（原生 `fw4`、内核 >= 5.13） | Clash YAML | [Nikki](/clients/nikki/) 或 [OpenClash](/clients/openclash/) | 确认已替换 `dnsmasq-full`、核对 `kmod-nft-tproxy` 与 Mihomo 内核架构匹配 |
| 官方 OpenWrt 22.03 / 23.05（`fw4`） | Clash YAML | [OpenClash](/clients/openclash/) | 核对官方 Release 对应分支说明；切勿强装要求 24.10+ 的新版 Nikki |
| ImmortalWrt（ARM64 / x86_64，原生 `fw4`） | sing-box JSON | [HomeProxy](/clients/homeproxy/) 或 [PassWall2](/clients/passwall2/) | 核对固件内置源是否直接提供 `luci-app-homeproxy` 及对应版本 `sing-box` 核心 |
| 任意主流 `fw4` 软路由，需要按局域网 MAC/IP 精细分流 | 节点 URI / Xray JSON / sing-box JSON | [PassWall2](/clients/passwall2/) | 确认仅启用 Xray-core 或 sing-box 所需核心，避免把无用核心全量塞进闪存 |
| 充裕配置 x86_64 软路由，且习惯 Linux 桌面/服务器同款 Web 控制台 | 节点 URI / Xray JSON | [v2rayA](/clients/v2raya/) | 确认已关闭冲突的其他 LuCI 代理插件，并收紧 Web 端口仅限局域网管理网段访问 |

此外，在手动更新或上传代理内核二进制（如 `mihomo`、`sing-box`、`xray`）到路由器时，务必核验三项基础工程规范：第一，下载自上游核心官方 GitHub Release 并严格匹配 `uname -m` 与芯片浮点指令集（例如 `linux-amd64`、`linux-arm64`、`linux-mipsle-softfloat`）；第二，上传至插件约定目录后执行 `chmod +x` 赋予可执行权限，并通过 `<core-binary> -v` 在 SSH 中先行验证能正常打印版本号再启动 LuCI 服务；第三，严禁为了省事把内核下载源指向未核验的个人加速镜像，防止二进制在传输途中被篡改。

---

## 三、家庭与办公网络拓扑架构：主路由模式 vs 单臂旁路由模式

在 OpenWrt 软路由落地过程中，超过一半的「能连外网但国内 App 卡死」「全屋突然断网进不去后台」「内网 NAS 端口映射失效」问题，根源并不在插件参数，而在于**物理与三层网络拓扑设计不合理**。下面通过两种标准架构图把数据流向讲透。

### 拓扑 A：主路由一体模式（Main Router）

```text
[运营商光猫 (推荐桥接模式)]
            │ (PPPoE 拨号 / WAN)
            v
+---------------------------------------------------+
|       OpenWrt 主路由 (例: 192.168.50.1/24)         |
|  承担：PPPoE 拨号 + NAT + DHCP + DNS + 透明代理    |
+---------------------------------------------------+
      │                │                │
      v                v                v
  [无线 AP]       [桌面电脑/手机]   [NAS / 智能家居]
(AP 模式不二次NAT)
```

- **工作机制**：局域网所有终端的默认网关与 DNS 均为 OpenWrt 主路由，流量只经过一跳路由即完成分流或直连出站，天然不存在非对称路由问题，且原生支持完整的 IPv4/IPv6 双栈控制与外网端口映射。
- **核心风险**：**故障爆炸半径最大**。如果升级插件内核失败、防火墙规则写错或内存溢出导致路由器死机，整个家庭或办公室的所有有线与无线网络都会瞬间中断。因此主路由模式仅建议运行在硬件充裕、配置已稳定验证的 x86_64 或高性能 ARM64 设备上，并严格做好离线备份。

### 拓扑 B：单臂旁路由 / 网关模式（Side-Router / Single-Arm Gateway）

```text
[运营商光猫] ──> [原厂稳定主路由 (192.168.50.1/24)]
                 承担：拨号 + 无线 Wi-Fi + 基础交换 + 默认 DHCP
                       │                      │
         (普通直连设备 │ 网关=192.168.50.1)    │ (单网线接 LAN 口)
                       v                      v
               [智能电视/门锁]     +-------------------------------+
               (完全不经代理)      | OpenWrt 旁路由 (192.168.50.2) |
                                   | LAN 静态 IP，网关指向 .50.1   |
                                   | 关闭多余 DHCP/RA 冲突服务     |
                                   +-------------------------------+
                                              ^
                         (灰度/代理设备        │ 默认网关 & DNS = 192.168.50.2)
                                              │
                                     [开发电脑 / 手机 / 测试终端]
```

- **核心优势**：**故障爆炸半径极小、灰度能力极强**。日常普通智能家居默认走稳定原厂主路由（`.50.1`），需要代理的电脑或手机手动（或通过主路由 DHCP Option 3/6 精准下发）将网关与 DNS 设为旁路由（`.50.2`）。一旦旁路由重启、维护或插件崩溃，原厂主路由纹丝不动，全屋基础联网不受丝毫影响。

### 单臂旁路由必须避开的三大工程陷阱

1. **DHCP 分配冲突与 Option 3 / Option 6 规范配置**：
   - 同一二层广播域内，**绝对禁止主路由和旁路由同时开启普通 DHCPv4 服务**，否则终端会随机抢到不同网关导致网络时好时坏。
   - **稳妥方案一（单设备手动灰度）**：主路由照常开 DHCP（默认下发 `.50.1`），旁路由彻底勾选「忽略此接口（关闭 DHCP）」；只在需要走代理的电脑、手机 Wi-Fi 详情里把网关和 DNS 手动改为 `.50.2`。
   - **稳妥方案二（主路由下发 Option 3/6）**：如果主路由支持自定义 DHCP 选项，可由主路由继续分配 IP，但将 **Option 3（默认网关）** 与 **Option 6（DNS 服务器）** 指向旁路由 `.50.2`（需确保同时排除旁路由自身，切勿把旁路由的网关又指回它自己形成死循环）。
2. **非对称路由丢包（Asymmetric Routing）与 LAN 伪装（MASQUERADE）权衡**：
   - 当终端（`.50.10`）访问直连公网地址时，如果旁路由未做源地址转换（SNAT/MASQUERADE），去程路径是「终端 `.50.10` → 旁路由 `.50.2` → 主路由 `.50.1` → 公网」；但公网回包回到主路由 `.50.1` 后，主路由发现目的地址 `.50.10` 就在自己直连的同一网段内，于是直接通过二层交换发给终端，**完全绕开了旁路由**！
   - 此时旁路由防火墙的 Linux 连接追踪（conntrack）只能看到单向去程包，收不到回程 ACK，会判定该连接处于非法状态（INVALID）并丢弃后续数据包，导致国内网页加载半截卡死、微信图片转圈或 TCP 连接频繁断开。
   - **工程解法**：最经典的做法是在旁路由防火墙的 LAN 区域启用 **IP 动态伪装（MASQUERADE）**，让经旁路由转发至主路由的流量源 IP 改写为 `.50.2`，强制回包必须先回到旁路由再交回终端，彻底消除非对称路由。同时注意关闭旁路由 LAN 区域不必要的「丢弃无效数据包（drop_invalid）」误杀，并关闭主路由可能干扰转发的 ICMP Redirect。
   - **取舍提示**：启用 LAN 动态伪装后，在原厂主路由后台的「在线设备流量统计」中，所有经旁路由转发的流量都会合并显示在旁路由（`.50.2`）名下，且若需从公网对内网 NAS 做端口映射，建议将 NAS 的网关保持指向主路由 `.50.1` 避免回程绕路。
3. **关闭旁路由重复网口桥接与 IPv6 冲突广播**：
   - 单网口旁路由在「网络 → 接口 → LAN → 物理设置」中通常无需勾选多余的网桥接口（多网口作二层交换时除外），并在 LAN 的 DHCP 服务器设置中将 IPv6 的 **RA 服务、DHCPv6 服务与 NDP 代理** 全部设为「已禁用」（除非您明确规划由旁路由全权接管双栈），防止内网终端获取到两套互相打架的 IPv6 默认路由。

### 主路由 vs 单臂旁路由决策对照表

| 决策维度 | 主路由一体模式 | 单臂旁路由模式 |
|---|---|---|
| 断网爆炸半径 | 高（插件或防火墙崩溃将影响全屋联网） | 极低（拔掉旁路由网线或切回网关即可恢复） |
| 数据转发跳数 | 单跳直达，无非对称路由问题 | 局域网内多一跳，需处理 MASQUERADE 避免非对称丢包 |
| 内网设备灰度控制 | 依赖插件访问控制列表（MAC/IP 规则） | 天然支持单台终端独立指定网关灰度上线 |
| 内网穿透 / 端口映射 | 原生最简单，源 IP 清晰可见 | 建议将需对外映射的 NAS 保留在主路由网关下 |
| 硬件要求 | 需独立双网口（或单臂 VLAN 交换机）与高可靠供电 | 任意单网口迷你主机、ARM 盒子或虚拟机均可胜任 |

---

## 四、部署前只读 SSH 体检、sysupgrade 备份与标准落地 SOP

在点击任何「安装」按钮或修改 `/etc/config/` 之前，请先通过 SSH 登录 OpenWrt，完整执行**只读体检**与**离线配置备份**两步动作。以下命令全部为脱敏安全格式，不含任何破坏性写入。

### 1. 只读 SSH 硬件与固件基线体检命令（可直接复制）

```sh
# 1. 核对硬件型号、目标平台、Linux 内核与 OpenWrt 发行版本
ubus call system board

# 2. 核对系统发行版变量与 CPU 架构（用于匹配 .ipk / .apk 与代理内核架构）
cat /etc/openwrt_release
uname -a

# 3. 核对闪存剩余空间（重点看 /overlay 的 Available 栏，严禁低于 20MB 强装重型插件）
df -h / /overlay /tmp

# 4. 核对真实可用内存（重点看 free 与 available 栏，以 MB 为单位）
free -m

# 5. 核对防火墙代际（fw4 / nftables vs 旧版 fw3 / iptables）及现有规则表
which fw4 nft iptables ipset 2>/dev/null
nft list tables 2>/dev/null || echo "当前固件未启用 nftables"

# 6. 检查当前已安装的关键基础依赖与 dnsmasq 版本（核实是否为 dnsmasq-full）
opkg list-installed 2>/dev/null | grep -E '^(firewall|dnsmasq|kmod-nft-tproxy|kmod-nft-socket|kmod-tun|ca-bundle|curl)' || true

# 7. 检查当前是否开启了软件或硬件流加速（Flow Offloading）
uci get firewall.@defaults[0].flow_offloading 2>/dev/null || echo "flow_offloading 未开启"
uci get firewall.@defaults[0].flow_offloading_hw 2>/dev/null || echo "flow_offloading_hw 未开启"
```

### 2. 动手前强制配置备份（`sysupgrade -b` 离线存档）

OpenWrt 的 `/tmp` 目录挂载在内存中，路由器重启后 `/tmp` 内的文件会立刻消失！因此生成备份包后，**必须立刻通过 `scp` 下载到您的个人电脑本地保存**：

```sh
# 在 OpenWrt SSH 终端中生成包含网络、防火墙、DHCP 与系统配置的备份归档
sysupgrade -b /tmp/openwrt-backup-pre-proxy-2026-12-22.tar.gz
ls -lh /tmp/openwrt-backup-pre-proxy-2026-12-22.tar.gz
```

随后在您的个人电脑终端（macOS / Linux / Windows PowerShell）执行拉取（将 `192.168.50.1` 替换为路由器实际 LAN 管理地址；OpenWrt 较新版本若 Dropbear 仅支持 SCP 协议，现代 OpenSSH 客户端可附加 `-O` 参数）：

```bash
scp -O root@192.168.50.1:/tmp/openwrt-backup-pre-proxy-2026-12-22.tar.gz ./
```

### 3. 六步标准化安全落地 SOP

1. **通过硬性门禁**：核对只读体检结果——确认 `overlay` 剩余空间充裕、内存留有冗余、清楚区分 `fw4` 与 `fw3` 且已明确 CPU 架构标识。
2. **锁定离线备份**：确认电脑本地已收到上述 `openwrt-backup-pre-proxy-*.tar.gz` 文件，且核对大小正常非零。
3. **清理冲突源与补齐依赖**：若使用 `fw4` 且目标插件需要 `dnsmasq-full`，请严格按官方说明先下载好软件包或确认在线源可达，再移除精简版 `dnsmasq` 并安装 `dnsmasq-full`（切忌在无网络缓存的情况下先卸载 `dnsmasq` 后导致路由器自身失去域名解析而无法继续下载！）。
4. **从官方渠道安装插件与匹配架构的核心**：仅从对应插件的官方 GitHub Release 或官方软件源安装，严禁在单台路由器上**同时启用两个透明代理插件**（例如同时开启 OpenClash 与 PassWall2 会瞬间抢占防火墙钩子与 DNS 端口导致全网瘫痪）。
5. **单设备灰度接入验证**：在旁路由模式下，先仅用一台电脑手动指向旁路由网关；在主路由模式下，先用插件的「仅代理指定局域网 IP/MAC」功能圈定单台测试机。导入经过格式核验的标准第三方订阅，测试完成后再放开全网。
6. **只读运行态巡检与健康备份**：观察至少 15 分钟后的内存水位（`free -m`）、系统负载（`uptime`）与系统日志（`logread | tail -n 80`），确认无报错、无 OOM 与无 DNS 环路后，再次用 `sysupgrade -b` 导出一次「健康上线基线备份」。

---

## 五、DNS 链路设计、IPv6 防泄漏与硬件流加速冲突规避

在 OpenWrt 路由器上，「节点连得上却经常打不开国内 App」「浏览器提示 DNS 解析失败」或「打开海外站仍显示本地运营商 IP」，绝大多数都卡在 **DNS 转发链**、**IPv6 双栈绕路** 和 **流加速绕过 Netfilter** 这三大底层机制上。

### 1. 标准路由器 DNS 链路拆解

```text
[局域网终端设备]
       │ (标准 UDP/TCP 53 查询)
       v
[OpenWrt dnsmasq (监听 53)]
       │ (按插件托管模式：转发至本地代理内核 DNS 端口，例如 127.0.0.1:7874 或 1053)
       v
[代理内核分流 DNS 引擎 (Mihomo / sing-box)]
       ├── 命中中国大陆直连规则列表 ──> 上游国内可信 DNS ──> 返回真实国内低延迟 IP（直连出口）
       └── 命中海外或代理规则列表   ──> 经加密隧道/海外 DoH-DoT 解析或返回 Fake-IP ──> 经代理节点转发
```

### 2. 路由器环境 Fake-IP 与 Redir-Host 工程取舍矩阵

| 评估维度 | Fake-IP 模式（常用 `198.18.0.0/15`） | Redir-Host 模式（返回真实 IP） |
|---|---|---|
| 解析延迟与防污染 | 收到域名查询瞬间返回虚拟保留 IP，零首包等待，几乎杜绝本地污染 | 需等待上游解析返回真实 IP，强依赖无污染的国内/海外分流上游 DNS |
| 局域网异构设备兼容 | 部分游戏主机（NAT 类型检测）、物联网设备、企业 VPN 客户端或内网服务容易被虚拟 IP 干扰 | 局域网全终端兼容度最高，行为与传统标准路由器完全一致 |
| 重启与休眠缓存问题 | 路由器重启后 Fake-IP 内存映射表清空，终端若缓存旧虚拟 IP 会出现短时打不开网页 | 真实 IP 映射不依赖内存临时表，重启后终端恢复更平滑 |
| 维护要求 | 必须维护合理的 `fake-ip-filter`（排除 `.lan`、NTP、STUN、国内常见基础服务与自建内网域名） | 需保持国内直连域名清单与上游 DoH/DoT 可达，避免国内域名误走海外解析导致 CDN 绕远 |

### 3. IPv6 流量泄漏与国内直连分流治理

现代家庭宽带普遍默认开启运营商原生 IPv6 双栈。如果您的路由器向局域网广播了 IPv6 地址与 IPv6 DNS，而代理插件只配置了 IPv4 透明劫持（或机场套餐节点仅提供 IPv4 出口），就会出现两个典型故障：
- **隐蔽泄漏与访问失败**：终端系统遵循 RFC 6724 规范优先尝试访问目标域名的 `AAAA`（IPv6）记录，该流量直接绕过 IPv4 透明代理直连公网，不仅会直接撞上网络阻断导致网页长期转圈超时，还会把本地真实宽带 IPv6 地址暴露给目标网站。
- **两条工程治理路径**：
  1. **完整双栈透明代理（推荐配置充裕且节点支持时）**：确认固件已安装 `kmod-nft-tproxy` 支持 `inet` 双栈、在代理插件中显式开启 IPv6 代理转发与 IPv6 DNS 解析，并核验远端节点支持双栈出站；同时保持中国大陆 IPv6 规则直连，不影响国内教育网、PT 与国内视频站点的原生 IPv6 体验。
  2. **可控降级与防泄漏（推荐纯 IPv4 订阅或低配硬件）**：在代理内核 DNS 模块中针对走代理的海外域名屏蔽 `AAAA` 记录返回（仅返回 IPv4 `A` 记录强迫海外连接进入代理隧道），同时保留国内直连域名的正常解析；若采用单臂旁路由且不希望 IPv6 干扰路由选择，可在旁路由侧彻底关闭 RA 与 DHCPv6 广播，并在主路由端统一规划内网 IPv6 策略。

### 4. 中国大陆直连分流维护与路由器闪存寿命保护

在路由器级透明代理中，全屋所有设备（包括老人手机、智能电视、网银 App、国内视频与在线网课）都会经过同一套规则引擎。如果中国大陆直连分流规则维护不当，不仅会把国内高清视频流量误送出国白白消耗套餐流量，还会导致国内网银触发异地风控拦截或国内网站打开缓慢：

- **定期但克制地同步规则库**：GeoIP（中国大陆 IP 段）与 GeoSite（中国大陆域名集合）会随互联网分配动态缓慢变化。建议保持按周或按双周频率在低峰时段更新规则集即可，无需设置每小时高频拉取。
- **重视硬路由闪存擦写寿命（Flash Wear-Leveling）**：x86 软路由配备 SSD 或 eMMC 空间充裕，但大量 ARM 硬路由采用的是擦写次数有限的 NAND 或 SPI NOR 闪存。切勿把实时访问连接日志（Access Log）持续高频写入 `/overlay` 闪存分区！调试排障时应将运行日志限制在 `/tmp` 内存临时目录并设置严格的体积上限（例如仅保留最近数百行），排障完成后把日志级别调回 `warning` 或 `error`，既保护闪存寿命，也防止日志撑爆内存引发 OOM。
- **建立局域网业务白名单**：将路由器管理域名、内网 NAS、打印机、智能家居云控制域名以及本地运营商认证/IPTV 业务网段明确固定在直连列表顶部，确保即便外网节点全部不可用，家庭基础局域网与国内关键服务仍旧丝滑可用。

### 5. 软件/硬件流加速（Flow Offloading / HWNAT）冲突警示

这是 OpenWrt 透明代理场景下**破坏力最大、却最容易被忽略的开关**。
在 OpenWrt LuCI 的「网络 → 防火墙 → 路由/NAT 卸载（Routing/NAT Offloading）」中，提供了**软件流量分载**（Software flow offloading）与**硬件流量分载**（Hardware flow offloading）两个加速开关；部分联发科（MTK）或高通定制固件还自带 HWNAT / SFE 加速模块。

当这些加速功能开启时，Linux 内核或网卡硬件芯片会对已经建立连接的 TCP/UDP 流执行**捷径转发（Fast Path）**——后续数据包不再经过常规的 `netfilter` / `nftables` `prerouting` 与 `forward` 钩子。其直接后果包括：
- 依赖 `nftables` TPROXY 的流量在握手首包后突然被硬件通道接管绕过代理，表现为网页加载一半卡死、代理规则完全失效或连接随机中断。
- 代理插件的流量监控、分流统计与连接列表数据严重失真。

**标准处置命令（如检查发现已开启且出现分流异常，建议先关闭验证）**：

```sh
# 关闭防火墙软硬件流加速并原子重载防火墙
uci set firewall.@defaults[0].flow_offloading='0'
uci set firewall.@defaults[0].flow_offloading_hw='0'
uci commit firewall
/etc/init.d/firewall restart
```

> [!WARNING]
> **切勿盲目混开多个加速插件**：部分第三方固件同时预装了 Turbo ACC、Shortcut-FE、FullCone NAT 与透明代理插件。排障时请务必先全部关闭各类网络加速与实验性 NAT 开关，待透明代理本身完全稳定运行后，再严格对照对应插件官方最新文档评估哪些选项明确兼容。

---

## 六、全屋断网紧急自救与安全回滚 SOP（从 LuCI 回退到 Failsafe 恢复）

运维路由器必须坚持「先想退路、再动配置」的原则。一旦配置代理导致网络中断，请根据当前路由器仍保留的可达级别，按以下三级预案冷静回滚：

### Level 1：代理异常，但 LuCI 后台或 SSH 仍可正常登录（30 秒恢复直连）

```sh
# 1. 按您实际安装的插件名称，停止并禁用开机自启（仅执行对应那一条即可）
/etc/init.d/openclash stop && /etc/init.d/openclash disable 2>/dev/null || true
/etc/init.d/passwall2 stop && /etc/init.d/passwall2 disable 2>/dev/null || true
/etc/init.d/nikki stop && /etc/init.d/nikki disable 2>/dev/null || true
/etc/init.d/homeproxy stop && /etc/init.d/homeproxy disable 2>/dev/null || true

# 2. 重载系统防火墙与 dnsmasq，清理插件注入的转发链与 DNS 劫持
/etc/init.d/firewall restart
/etc/init.d/dnsmasq restart

# 3. 核查防火墙表已回归干净状态（正常仅剩原生 inet fw4 等基础表）
nft list tables 2>/dev/null
```

### Level 2：网络、DHCP 或防火墙配置已改乱，但 SSH 仍可连通（恢复离线备份）

将第四章保存在个人电脑本地的部署前备份上传回路由器 `/tmp` 目录并一键还原：

```bash
# 在个人电脑端上传之前留存的干净备份包
scp -O ./openwrt-backup-pre-proxy-2026-12-22.tar.gz root@192.168.50.1:/tmp/
```

```sh
# 在 OpenWrt SSH 终端中恢复备份配置并重启
sysupgrade -r /tmp/openwrt-backup-pre-proxy-2026-12-22.tar.gz
reboot
```

### Level 3：彻底进不去 LuCI 且 SSH 失联（Failsafe 原生安全恢复模式）

如果改错了 LAN 口 IP、误封了防火墙 INPUT 规则或写爆了 `overlay` 分区，无需拆机 TTL 救砖，绝大多数标准 OpenWrt 固件均内置 **Failsafe 安全恢复模式**：
1. 拔掉路由器电源重新上电，观察系统状态指示灯（SYS/Power 灯）：当灯开始慢闪转快闪的数秒窗口内，连续轻按或短按机身 **Reset** 按键，直至指示灯变为**极高频率快闪**，即表示已进入 Failsafe 模式（此模式下固定 LAN 地址为 `192.168.1.1`，不加载损坏的用户配置）。
2. 用网线将电脑直连路由器任意 LAN 口，手动把电脑网卡 IPv4 固定为 `192.168.1.2`，子网掩码 `255.255.255.0`（无需填网关与 DNS）。
3. 打开电脑终端执行 `ssh root@192.168.1.1`（Failsafe 下通常免密直接进入只读恢复环境）。
4. 按需二选一执行修复：
   - **精细修复**：执行 `mount_root` 挂载原用户分区后，手动编辑修复 `/etc/config/network`、`/etc/config/firewall` 或删除占满空间的过大核心文件，随后 `reboot -f` 重启。
   - **干净恢复出厂**：执行 `firstboot -y && reboot -f` 清空损坏的 `overlay` 配置区恢复初始状态，重启后再用 `192.168.1.1` 登录 LuCI 导入您电脑本地的干净备份。

### OpenWrt 代理 8 大高频真实报错速查矩阵

| 序号 | 典型故障现象 / 系统日志报错 | 根因定位 | 诊断与排查命令 | 推荐修复动作 |
|---:|---|---|---|---|
| 1 | `opkg_install_cmd: Cannot install package ...` / `satisfy_dependencies_for` | 内核模块 `kmod-*` 版本哈希与当前固件编译版本不一致，或官方软件源版本错配 | `uname -r; opkg info kernel` | 严禁加 `--force-depends` 硬装内核模块！应安装与当前固件大版本完全匹配的官方源包，或通过官方 Firmware Selector 重新打包包含所需 `kmod` 的同源镜像 |
| 2 | 无法保存 LuCI 配置，日志报 `Read-only file system` / `No space left on device` | `overlay` 闪存分区被代理核心、日志或规则库彻底写满 | `df -h /overlay` | 立刻清理过大的内核备份或日志文件；若总闪存仅 16MB，应停止部署重型代理插件，改由具备独立存储的设备承担软路由 |
| 3 | 插件启动后报错缺少 `nftset` 支持或 `dnsmasq` 启动失败 | 固件预装的是精简版 `dnsmasq`，缺少完整版集合支持；或与插件内置 DNS 抢占 53 端口 | `opkg list-installed \| grep dnsmasq; logread \| grep dnsmasq` | 按官方指引替换为 `dnsmasq-full`，检查 `/etc/config/dhcp` 中端口与上游转发配置是否出现双插件互相覆盖 |
| 4 | 透明代理已显示运行，但局域网所有设备海外直连超时、代理日志无任何流量记录 | 开启了软件/硬件流加速（Flow Offloading），或旁路由客户端未将网关指向旁路由 | `uci get firewall.@defaults[0].flow_offloading; nft list tables` | 关闭软硬件流加速并重启 `firewall`；旁路由场景在测试终端用 `ip route` / `route print` 确认默认网关确实指向旁路由 IP |
| 5 | 旁路由模式下海外站正常，但国内网页加载慢、微信图片转圈或每隔几十秒断流 | 非对称路由触发旁路由连接追踪丢包，或国内域名误走海外 DNS 返回境外 CDN | `uci show firewall \| grep masq` | 核对旁路由 LAN 区域是否开启 IP 动态伪装（MASQUERADE）并关闭无效状态误丢弃；检查国内直连 DNS 分流规则是否命中 |
| 6 | 部分浏览器或手机应用无视代理规则，或访问海外测试页显示运营商原生地址 | 运营商双栈 IPv6 流量绕过仅接管 IPv4 的透明代理规则（IPv6 泄漏） | 终端检查是否获取公网 IPv6 与 `AAAA` 解析结果 | 要么启用完整的双栈 IPv6 透明代理与双栈节点，要么在代理 DNS 中屏蔽海外域名 `AAAA` 返回并规范局域网 IPv6 广播 |
| 7 | 插件运行一段时间后自动停止，或路由器无预警重启 | 内存耗尽触发 OOM Killer（加载过大规则集或日志写入内存盘未轮转） | `free -m; dmesg \| grep -iE 'oom|killed'` | 精简冗余 GeoSite/规则集，关闭非必要的全量连接日志与高频定时测速，将运行日志限制在合理条数上限 |
| 8 | 代理规则与订阅都正常，但开机重启后代理不会自动拉起或拉起后无网络 | 拨号/WAN 接口尚未获取公网 IP、系统时钟尚未 NTP 同步时代理核心即提前拉起 | `logread \| grep -iE 'ntp|ntpd|time'` | 在插件设置中配置合理的开机延迟启动时间（如等待 WAN 上线与系统校时完成后再拉起核心），确保 VMess/TLS 握手时钟准确 |

---

## 七、按角色分层的 OpenWrt 软路由落地核查清单

请根据您的网络环境与维护目标，按对应角色逐条验收，确保既满足代理需求又守住家庭与办公网络的稳定性底线：

### 角色 A：首次尝试单臂旁路由的家庭用户（零断网灰度清单）
- [ ] 已保留原厂稳定主路由负责宽带拨号、Wi-Fi 与默认 DHCP，未在未验证前贸然替换全屋主路由。
- [ ] 旁路由 LAN 口已配置同网段静态 IP（避开主路由 DHCP 地址池），网关与 DNS 明确指向主路由，且已关闭旁路由的 DHCPv4、DHCPv6 与 RA 广播。
- [ ] 已按单臂旁路由规范开启旁路由 LAN 动态伪装（MASQUERADE），消除非对称路由引发的国内网页与微信图片卡顿。
- [ ] 仅在单台测试手机或电脑上手动指定网关与 DNS 为旁路由 IP 进行灰度验证，确认直连、海外与内网互访全部稳定后再决定是否扩大范围。
- [ ] 个人电脑本地已留存通过 `sysupgrade -b` 导出的部署前备份文件。

### 角色 B：x86_64 / ARM64 主路由全屋透明代理运维者（稳定与安全清单）
- [ ] 所用固件来自官方 OpenWrt、ImmortalWrt 或官方透明构建流程，绝未使用来源不明的闭源预装魔改镜像。
- [ ] 已核对防火墙代际（优先原生 `fw4` / `nftables`）、确认仅启用单一透明代理插件（无多插件并存争抢端口与防火墙钩子）。
- [ ] 已显式关闭会绕过 `nftables` 的软硬件流加速（Flow Offloading / HWNAT），并验证分流规则与连接统计准确生效。
- [ ] 已根据局域网设备特征合理抉择 Fake-IP（配套完善的 `fake-ip-filter`）或 Redir-Host 模式，并完成 IPv6 防泄漏治理（完整双栈代理或可控屏蔽海外 AAAA）。
- [ ] 已核对系统时钟自动同步（NTP）与断电重启后的开机自愈逻辑，并建立每次变更前 `sysupgrade -b` 离线存档习惯。

### 角色 C：老旧或小闪存/小内存硬路由持有者（止损与评估清单）
- [ ] 已通过 `df -h /overlay` 与 `free -m` 客观评估硬件底线，明确 16MB 闪存 / 128MB 内存机型不适合强行部署 Mihomo 与完整规则集。
- [ ] 拒绝通过强加 `--force-depends` 安装不兼容的 `kmod` 内核模块，避免导致无线驱动崩溃或重启变砖。
- [ ] 如确需在该网络环境使用代理，优先采取「旧硬路由保留纯稳定转发/无线 AP 职责 + 独立终端运行桌面/移动端客户端，或额外增加一台充裕内存的轻量单臂旁路由」架构替代强刷硬扛。
- [ ] 已经提前熟悉当前机型的 Reset 按键位置与 Failsafe 安全恢复模式进入流程，确保任何误操作均可在数分钟内自行恢复。
