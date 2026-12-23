---
title: "系统代理、TUN 虚拟网卡与 DNS 分流架构工程手册｜机场代理"
h1: "系统代理、TUN 虚拟网卡与 DNS 架构深度指南：流量接管、冲突治理与断网急救"
description: "拆解 Windows/macOS/Linux 系统代理机制、Layer 3 TUN 虚拟网卡路由接管、Fake-IP 与 Redir-Host DNS 防污染架构，提供残留清理命令、CLI 代理模板与企业 VPN/Docker 冲突排障 SOP。"
answerFirst: "系统代理仅在操作系统中登记本地 HTTP/SOCKS5 代理端口，只有主动读取系统设置的软件（如主流浏览器）才会走代理，权限低、冲突少；TUN 模式则创建三层虚拟网卡并改写本机路由表，可接管终端 CLI、游戏 UDP 与忽略系统代理的桌面应用，但需要管理员或系统扩展权限，更容易与企业 VPN、Docker 网桥或网银控件冲突。DNS 环节则决定域名是否被污染及分流规则能否准确命中，日常建议先用系统代理完成验证，再按需配合合理的 fake-ip-filter 启用 TUN。"
category: "接入指南"
updatedAt: "2026-12-22"
evidenceStatus: "user_supplied"
sourceLabel: "机场代理网络技术组"
faqs:
  - question: "为什么开了代理后浏览器能正常访问网页，但终端里的 curl、git、npm 或游戏却完全不通？"
    answer: "因为你只开启了「系统代理（System Proxy）」。绝大多数命令行工具、部分 Electron 或游戏客户端默认不读取操作系统的 WinINET 或 macOS 系统代理设置，流量会直接走物理网卡直连出去。解决方法有两种：仅在终端配置 HTTP_PROXY / HTTPS_PROXY 环境变量，或开启客户端的 TUN 虚拟网卡模式从三层接管全部流量。"
  - question: "日常只用来看网页和刷视频，有必要一直开着 TUN 模式吗？"
    answer: "不建议常开。仅浏览网页时系统代理已经足够，资源消耗更低，且不会改动系统路由表，与公司办公 VPN、网银安全控件、本地 Docker 容器和局域网打印机的冲突风险远低于 TUN。只有在确实需要终端、AI 编程 IDE、UWP 应用或 UDP 游戏走代理时再按需开启。"
  - question: "退出代理客户端后电脑所有网页都打不开，显示代理服务器拒绝连接怎么办？"
    answer: "这是典型的「系统代理残留」。客户端异常闪退、强杀进程或系统直接休眠关机时，未能自动清除写入操作系统的 127.0.0.1 代理地址。只需在 Windows 设置或 macOS 网络设置中关闭手动代理，或运行本文提供的 PowerShell / networksetup 一键清理命令即可秒级恢复直连。"
  - question: "什么是 Fake-IP（198.18.0.0/15）？它和 Redir-Host 模式有什么核心区别？"
    answer: "Fake-IP 在收到本机 DNS 查询时，不等待真实远程解析结果，而是立刻返回一个保留网段（198.18.0.0/15）的虚拟 IP，并在内核内存中记录域名映射，待连接建立时直接将原始域名交给远端代理节点解析，显著降低首包延迟并杜绝本地 DNS 污染。Redir-Host 则先等待真实 IP 解析再按规则转发，兼容部分强校验真实 IP 的软件，但延迟较高且依赖更复杂的防污染配置。"
  - question: "开启 TUN 与 Fake-IP 后，公司内网域名打不开或局域网 NAS 连不上怎么处理？"
    answer: "原因是企业内网域名或局域网本地域名被代理内核分配了 Fake-IP，或被路由到了外部公共 DNS，而外部 DNS 根本无法解析公司内网记录。正确做法是将企业内网后缀、*.lan、*.local 及 mDNS/NTP 域名加入 fake-ip-filter 列表，并在 nameserver-policy 中将公司内网域名定向转发给内网 DNS 服务器。"
  - question: "浏览器里装了 SwitchyOmega 或 ZeroOmega 插件，为什么切换代理客户端模式不生效？"
    answer: "浏览器代理扩展的优先级高于操作系统全局系统代理。如果扩展处于「手动指定端口」或「直连」情景模式，它会覆盖系统代理设置；若将插件设为「系统代理」情景，则重新交由操作系统与代理客户端接管。排障时应先确认插件是否指向了与当前客户端一致的本地端口（如 7897）。"
  - question: "同时使用企业 VPN（如 WireGuard、OpenVPN、Cisco AnyConnect、GlobalProtect）和代理客户端为什么会互相顶掉断网？"
    answer: "因为企业 VPN 与代理客户端的 TUN 模式都会在操作系统内创建虚拟网卡并争夺默认路由（0.0.0.0/0）和 DNS 接管权。安全共存的黄金法则是在连接企业 VPN 期间关闭代理客户端的 TUN 模式，改为仅用系统代理并结合浏览器插件按域名分流，确保办公内网与个人代理互不抢夺底层路由表。"
  - question: "WSL2 或 Docker 容器内拉取镜像超时，是否必须开启宿主机 TUN 模式？"
    answer: "不必盲目强开 TUN，有时开 TUN 反而会与 Docker 虚拟网桥或 WSL2 NAT 网卡产生回环冲突。更稳妥的工程方案是在 Docker daemon 配置中显式声明代理地址，或在 WSL2 启用 mirrored 网络模式并设置终端代理环境变量；若确需 TUN，需确保将 Docker 虚拟网段（如 172.17.0.0/16）排除在代理路由之外。"
  - question: "如何判断自己的网络是否存在 DNS 泄漏？"
    answer: "DNS 泄漏指代理流量虽然走了境外节点，但域名解析请求却通过本地运营商 DNS 发出。可通过检查客户端日志中的 DNS 解析目标，或在分流规则下验证境外域名的解析出口归属来排查；在 Mihomo 与 sing-box 中，正确启用 Fake-IP 或将境外 DNS 查询经由代理节点（detour/proxy）发送加密 DoH/DoT 是根治泄漏的关键。"
  - question: "为什么 Windows 上点击开启 TUN 开关后立刻自动弹回关闭状态？"
    answer: "Windows 下创建 Wintun 虚拟网卡与修改系统路由表需要高权限。在 Clash Verge Rev、FlClash 等桌面客户端中，必须先安装并启动内置的「服务模式（Service Mode）」，或以管理员身份运行客户端，同时检查第三方杀毒软件是否拦截了虚拟网卡驱动安装或服务进程启动。"
relatedLinks:
  - label: "客户端无法启动排查"
    href: "/diagnosis/client-startup/"
    desc: "解决 TUN 服务模式权限失败与本地监听端口冲突"
  - label: "连接超时与断流排障"
    href: "/diagnosis/connection-timeout/"
    desc: "区分节点链路故障、DNS 解析异常与路由冲突"
  - label: "订阅与配置格式工程手册"
    href: "/guides/subscription-formats/"
    desc: "查阅 Mihomo 与 sing-box 的 DNS 与嗅探字段语法"
  - label: "多设备跨平台兼容性指南"
    href: "/guides/device-compatibility/"
    desc: "对比六大操作系统在代理权限与网关架构上的差异"
---

## 一、底层接管机制解剖：应用层系统代理 vs 三层 TUN 虚拟网卡

很多用户在 Windows、macOS 或 Linux 上配置好 [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/) 或 [v2rayN](/clients/v2rayn/) 后，最困惑的现象往往不是「完全连不上」，而是「部分软件通、部分软件不通」或者「开启后某些本地工具突然异常」。要彻底掌握代理行为，必须先看清操作系统网络栈中两种接管模式的本质区别。

### 系统代理（System Proxy）在三大桌面 OS 中的真实存储位置

系统代理并不会拦截操作系统内核里的 IP 数据包，它本质上只是一个「布告栏」——代理客户端在本地回环地址（通常是 `127.0.0.1:7897` 或 `127.0.0.1:7890`）启动 HTTP/SOCKS5 监听端口后，把这组地址写入操作系统的配置中心，等待其他应用程序主动去读取：

1. Windows（WinINET 与 WinHTTP 双轨分离）：桌面浏览器（Chrome、Edge）与部分 Windows 设置页面读取的是当前用户注册表 `HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings`（WinINET 层，包含 `ProxyEnable`、`ProxyServer`、`ProxyOverride`）；而 Windows Update、部分系统后台服务与 PowerShell 旧组件读取的却是独立的 WinHTTP 层（由 `netsh winhttp` 管理）。这正是「浏览器能上，系统组件或命令行依然直连」的根源。
2. macOS（SystemConfiguration 与 `networksetup`）：macOS 按网络服务接口（如 `Wi-Fi`、`USB 10/100/1000 LAN`、`Thunderbolt Bridge`）分别记录 Web Proxy（HTTP）、Secure Web Proxy（HTTPS）和 SOCKS Firewall Proxy 状态。Safari、Chrome 及遵循 `CFNetwork` 框架的原生应用会读取该设置，但终端内多数 POSIX 工具默认忽略它。
3. Linux（桌面环境变量与 GSettings 割裂）：Linux 没有统一的全局应用层代理注册表。GNOME/KDE 桌面设置仅对读取 GSettings 的图形程序生效，终端和后台服务普遍只认大小写敏感的环境变量（`HTTP_PROXY`、`HTTPS_PROXY`、`ALL_PROXY`、`NO_PROXY` 及对应小写形式）。

### TUN 虚拟网卡（Layer 3）的接管链路

当开启 TUN 模式后，代理内核（Mihomo、sing-box 或商业引擎的 Network Extension）会向操作系统注册一块虚拟的三层网络接口（例如 Windows 上的 Wintun、macOS 上的 `utunX`、Linux 上的 `tun0`），并向系统路由表注入高优先级路由条目（常见为覆盖 `0.0.0.0/1` 与 `128.0.0.0/1` 或默认路由，配合 `strict-route` 与本地物理网卡策略路由）。

随后，本机几乎所有进程发出的 TCP、UDP 乃至 ICMP 报文，无论该应用是否支持代理设置，都会由操作系统内核直接送入虚拟网卡，再由代理内核内置的用户态网络协议栈（如 gVisor 或 System Stack）重组连接、执行域名嗅探与分流规则，最后通过物理出口网卡发往远端代理节点或直连目标。

### 系统代理 vs TUN 虚拟网卡深度对比矩阵

| 对比维度 | 系统代理（System Proxy） | TUN 虚拟网卡模式（Layer 3） | 工程选型建议 |
|---|---|---|---|
| OSI 工作层级 | 应用层（HTTP CONNECT / SOCKS5） | 网络层（IP / TCP / UDP / ICMP 报文接管） | 纯网页办公优先系统代理；全终端与游戏按需开 TUN |
| 系统权限门槛 | 普通用户权限即可修改 | Windows 需管理员/Service Mode；macOS 需系统扩展或 root 授权；Linux 需 `CAP_NET_ADMIN` | 公司受控无管理员权限电脑优先走系统代理 |
| UDP 与 QUIC 能力 | 仅 SOCKS5 支持 UDP Associate，HTTP 代理不支持原生 UDP | 原生完整接管 UDP 流量（支持语音、视频通话、游戏与 HTTP/3） | 涉及联机游戏、VoIP 或完整透明代理时需用 TUN |
| 终端 CLI 覆盖度 | 默认不覆盖，需手动设置 `HTTP_PROXY` / `ALL_PROXY` | 自动覆盖绝大多数 CLI 工具（含 `curl`、`git`、`docker` 宿主机请求等） | 开发者若仅需终端代理，显式环境变量往往比全局 TUN 更干净 |
| 异常退出破坏面 | 仅残留本地代理指向，导致浏览器报代理拒绝连接 | 若路由表与 DNS 未正确还原，可能导致整机无网络或解析瘫痪 | 任何时候严禁直接用任务管理器暴力结束正在运行 TUN 的进程 |
| 与企业 VPN 冲突度 | 低（两者处于不同网络层级，可配合浏览器插件隔离） | 极高（直接争抢系统默认路由、路由指标与 DNS 接管权） | 办公连公司 VPN 时必须关闭代理客户端的 TUN 模式 |

### 接管模式选择决策树

```text
[开始] 你需要哪些程序通过代理访问网络？
  ├── 仅浏览器（Chrome / Edge / Safari / Firefox）
  │     └── 开启「系统代理」即可（关闭 TUN，最低开销、零路由冲突）
  ├── 浏览器 + 少量开发工具（git / npm / pip / curl / AI CLI）
  │     ├── 当前电脑同时需要连公司企业 VPN 或运行大量 Docker/WSL2 容器？
  │     │     └── 保持「系统代理」+ 为终端按需加载脱敏环境变量脚本（避免 TUN 抢路由）
  │     └── 个人独立开发环境、无企业 VPN 冲突？
  │           └── 可二选一：环境变量精准控制，或开启「TUN + 完整 fake-ip-filter」
  └── 联机游戏（UDP）、UWP/微软商店应用、或硬编码忽略系统代理的桌面软件
        └── 必须开启「TUN 模式」（先确认服务模式权限正常且已排除局域网/冲突网段）
```

### 数据包在两种模式下的真实流转链路对比

为了在排障时一眼判断问题卡在「本机应用」「操作系统」「代理内核」还是「远端节点」，下面用两条精简流转链路对照同一笔 HTTPS 请求的完整路径：

```text
【路径 A：应用层系统代理模式】
浏览器/支持代理的软件
  -> 主动查询操作系统代理设置（如 127.0.0.1:7897）
  -> 直接向本地回环端口发起 HTTP CONNECT 或 SOCKS5 握手（不走本地运营商 DNS）
  -> 代理内核读取目标域名，按 rules 规则树判定 DIRECT 或 PROXY
  -> 若为 PROXY：内核经物理网卡与机场节点握手加密转发，由远端节点解析域名并访问目标站
  -> 若为 DIRECT：内核经物理网卡直连目标站

【路径 B：三层 TUN 虚拟网卡模式】
任意本机进程（浏览器 / 终端 / 游戏 / 后台服务）
  -> 发起系统级 DNS 查询（UDP/TCP 53） -> 被 TUN/DNS 模块劫持，返回 Fake-IP（198.18.x.x）
  -> 进程向 198.18.x.x 发起 TCP/UDP 连接 -> 操作系统查路由表送入虚拟网卡（Wintun / utun / tun0）
  -> 代理内核通过 Fake-IP 内存表反查原始域名（或经 sniffer 嗅探 TLS SNI），匹配分流规则
  -> 代理内核绑定物理出口网卡（绕过自身虚拟路由避免回环），将加密流量发往机场节点或直连
```

从两条路径即可瞬间明白两个高频现象：第一，系统代理模式下，如果某个应用根本没有「主动查询系统代理设置」这一步，流量在起点就彻底绕开了代理内核；第二，TUN 模式下，即使应用忽略系统代理，数据包仍会落入虚拟网卡，但也正因内核改写了系统路由表与 DNS 解析流，任何物理网卡切换、企业 VPN 注入路由或未放行的本地服务网段都可能引起整机级连锁反应。

### TUN 核心工程调优参数与安全配置骨架

当你的使用场景确实需要开启 TUN 模式时，理解 `stack`（协议栈）、`mtu`（最大传输单元）与路由排除策略，可以避免高负载掉速、CPU 飙高与容器失联：

| TUN 核心参数 | 可选取值与差异 | 工程选择建议 |
|---|---|---|
| `stack`（网络协议栈） | `system`（调用系统原生 TCP/IP 栈，吞吐高、内存省）；`gvisor`（纯用户态协议栈，环境兼容性极稳但高带宽 CPU 占用略高）；`mixed`（TCP 走 system、UDP 走 gvisor） | 桌面与现代软路由默认优先 `mixed` 或 `system`；若在特定老旧系统或容器宿主机下出现 TCP 半开异常再回退 `gvisor` |
| `mtu`（虚拟网卡分片上限） | 常见默认 `9000`（仅限回环虚拟接口优化）或 `1500` / `1420` | 常规桌面使用客户端默认推荐值即可；若在移动 5G 热点、PPPoE 拨号或跨境高丢包链路上出现「网页首包通但大图/上传卡死」（典型 PMTU 黑洞），尝试将虚拟网卡 MTU 下调至 `1400` 或 `1280` 验证 |
| `auto-route` 与 `strict-route` | `auto-route` 自动注入接管路由表；`strict-route` 强制收紧规则防止普通网卡旁路泄漏 | 普通用户保持默认；当宿主机同时跑局域网共享、Docker 网桥或企业内网多网卡时，关闭过度激进的严格路由或显式配置 `route-exclude-address` |
| `route-exclude-address` | 声明不送入 TUN 虚拟网卡的私有与容器 CIDR 网段 | 开发者强烈建议显式排除局域网与 Docker/WSL2 虚拟网段，降低本地开发服务延迟与回环冲突 |

以下为脱敏的 Mihomo TUN 段参考模板（可通过客户端覆写功能合并，勿盲目硬改全部参数）：

```yaml
# 脱敏 Mihomo TUN 配置工程参考块
tun:
  enable: true
  stack: mixed
  dns-hijack:
    - "any:53"
    - "tcp://any:53"
  auto-route: true
  auto-redirect: false
  auto-detect-interface: true
  strict-route: false
  mtu: 1420
  # 排除局域网、企业常见内网与 Docker 默认网桥，防止误劫持
  route-exclude-address:
    - 192.168.0.0/16
    - 172.16.0.0/12
    - 10.0.0.0/8
    - fc00::/7
```

---

## 二、残留系统代理排查清理与开发者 CLI 代理模板

在排障实践中，超过一半的「关掉代理就全网断连」或「终端死活不走代理」都可以通过几条只读探测与标准恢复命令解决。以下模板全部采用脱敏本地回环占位端口（以常见 `7897` 为例，使用前请核对你的客户端实际混合端口）。

### 1. Windows：检查与清除 WinINET / WinHTTP 残留（PowerShell）

```powershell
# [只读检查] 查看当前用户 WinINET 系统代理状态
Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" |
  Select-Object ProxyEnable, ProxyServer, ProxyOverride

# [只读检查] 查看系统级 WinHTTP 代理状态
netsh winhttp show proxy

# [一键复原] 清除残留系统代理，立刻恢复浏览器直连
Set-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" -Name ProxyEnable -Value 0
Remove-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" -Name ProxyServer -ErrorAction SilentlyContinue

# [按需复原] 若曾手动设置过 WinHTTP 代理（需管理员权限执行）
netsh winhttp reset proxy
```

### 2. macOS：检查与清除 `networksetup` 残留（Zsh / Bash）

```bash
# [只读检查] 列出当前所有网络服务名称（常见为 "Wi-Fi" 或 "Ethernet"）
networksetup -listallnetworkservices

# [只读检查] 查看 Wi-Fi 接口的 HTTP / HTTPS / SOCKS 代理状态
networksetup -getwebproxy "Wi-Fi"
networksetup -getsecurewebproxy "Wi-Fi"
networksetup -getsocksfirewallproxy "Wi-Fi"

# [一键复原] 关闭 Wi-Fi 上残留的代理开关并刷新 DNS 缓存
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
```

### 3. Linux：检查环境变量与桌面代理残留

```bash
# [只读检查] 查看当前 Shell 注入的所有代理环境变量
env | grep -iE '(_proxy|proxy_)'

# [一键复原] 清除当前终端会话中的所有代理变量
unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY

# [GNOME 桌面检查与复原] 若使用 Ubuntu 等 GNOME 桌面环境
gsettings get org.gnome.system.proxy mode
gsettings set org.gnome.system.proxy mode 'none'
```

### 4. 开发者 CLI / Git / npm / Docker 脱敏代理模板

当你不想开启全局 TUN，只想让特定开发工具临时走本地代理端口时，可直接复用以下可逆模板：

```bash
# A. Shell 会话级临时开关（推荐：关闭终端自动失效，零残留）
proxy_on() {
  export HTTP_PROXY="http://127.0.0.1:7897"
  export HTTPS_PROXY="http://127.0.0.1:7897"
  export ALL_PROXY="socks5h://127.0.0.1:7897"
  export NO_PROXY="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.example.invalid"
  echo "Shell proxy enabled on 127.0.0.1:7897"
}

proxy_off() {
  unset HTTP_PROXY HTTPS_PROXY ALL_PROXY NO_PROXY http_proxy https_proxy all_proxy no_proxy
  echo "Shell proxy cleared"
}

# B. Git 仅针对特定托管域名启用代理（避免影响公司内网 Git 仓库）
git config --global http.https://github.com.proxy "http://127.0.0.1:7897"
# 撤销命令：
git config --global --unset http.https://github.com.proxy

# C. npm 临时单次走代理（不污染全局 ~/.npmrc）
HTTPS_PROXY="http://127.0.0.1:7897" npm install

# D. Linux systemd 下的 Docker Daemon 代理配置模板
# 文件路径：/etc/systemd/system/docker.service.d/http-proxy.conf
# [Service]
# Environment="HTTP_PROXY=http://127.0.0.1:7897"
# Environment="HTTPS_PROXY=http://127.0.0.1:7897"
# Environment="NO_PROXY=localhost,127.0.0.1,registry.example.invalid"
# 生效后执行：sudo systemctl daemon-reload && sudo systemctl restart docker
```

特别提示：在 `ALL_PROXY` 中使用 `socks5h://`（带 `h` 后缀）而非 `socks5://`，可以强制由代理服务端解析域名，避免客户端在本地先发起明文 DNS 请求而引发污染或泄漏。

### 5. `ProxyOverride` 与 `NO_PROXY` 绕过列表的跨语言语法陷阱

很多开发者已经配置了 `NO_PROXY`，却依然发现本地调试接口或公司内网请求被送进了代理端口报错 502。这是因为不同操作系统与不同编程语言 HTTP 客户端对绕过列表的语法解析并不统一：

- Windows `ProxyOverride`（WinINET 注册表）使用分号 `;` 分隔，支持 `<local>` 通配符与 `*` 通配（例如 `localhost;127.*;10.*;192.168.*;*.corp.example.invalid;<local>`）。
- macOS `networksetup -setproxybypassdomains` 接收空格分隔的域名与 CIDR 列表（例如 `networksetup -setproxybypassdomains "Wi-Fi" localhost 127.0.0.1 192.168.0.0/16 "*.corp.example.invalid"`）。
- POSIX `NO_PROXY` 使用英文逗号 `,` 分隔且不能随意夹带空格：Go 标准库与新版 `curl` 支持 CIDR 网段（如 `10.0.0.0/8`）及后缀域名（`.example.invalid` 或 `example.invalid`），但部分旧版 Python/Node.js 库不解析 CIDR 网段、且不识别 `*.example.invalid` 中的星号。因此写 `NO_PROXY` 时最稳妥的跨工具兼容写法是省略星号（用 `.corp.example.invalid` 代替 `*.corp.example.invalid`），并同时显式列出 `localhost,127.0.0.1,::1`。

### 6. 本地监听端口安全审计与冲突排查命令

代理客户端默认仅应绑定在本地回环地址 `127.0.0.1`，绝不要在咖啡厅、机场候机楼、酒店或陌生办公 Wi-Fi 下随手勾选「允许局域网连接（`allow-lan: true`）」。一旦端口绑定到了 `0.0.0.0` 且未设置强认证账号密码，同一局域网下的任意主机都可以扫描发现你的 7897 端口，直接盗用你的机场流量甚至借用你的节点出口发起违规请求。

在遇到客户端提示「端口已被占用（address already in use）」或需要核验本机代理是否意外向外部网卡暴露时，可使用以下只读排查命令：

```bash
# macOS / Linux：核查常见代理端口（7890/7897/10808/10809）的监听地址与归属进程
# 安全基线应显示 127.0.0.1:7897，若出现 *:7897 或 0.0.0.0:7897 说明已对局域网开放
lsof -nP -iTCP:7890,7897,10808,10809 -sTCP:LISTEN
# Linux 若无 lsof 可使用 ss：
ss -tlnp | grep -E ':(7890|7897|10808|10809)\b'
```

```powershell
# Windows PowerShell：查看目标端口监听地址与占用进程名
Get-NetTCPConnection -LocalPort 7890,7897,10808,10809 -State Listen -ErrorAction SilentlyContinue |
  Select-Object LocalAddress, LocalPort, OwningProcess,
    @{Name="ProcessName";Expression={(Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue).ProcessName}}
```

若排查发现端口被残留的旧代理内核或本地开发服务占用，切勿盲目强杀未知系统进程：优先在客户端设置中将混合端口修改为一个未被占用的高位端口（如 `17897`），再同步核对浏览器插件或终端变量中的端口号即可安全解除冲突。

---

## 三、DNS 深度架构：Fake-IP vs Redir-Host、防污染分流与排障过滤

如果说系统代理与 TUN 决定「数据包走哪条路」，那么 DNS 就决定了「流量能不能被分流规则准确认出来」。大量用户遇到「节点延迟显示正常，但浏览器一直转圈或错把国内站送去绕地球」，十有八九卡在 DNS 架构设计上。

### Fake-IP（198.18.0.0/15）与 Redir-Host 机制拆解

| 机制维度 | Fake-IP 模式（198.18.0.0/15 保留网段） | Redir-Host 模式（真实 IP 探测映射） |
|---|---|---|
| 解析响应速度 | 极快：客户端拦截 DNS 查询后微秒级返回本地分配的虚拟 IP（如 `198.18.0.12`），不等待上游 RTT | 较慢：必须先向真实上游 DNS 请求并拿到结果，再按 IP/域名判定分流 |
| 防本地 DNS 污染能力 | 强：需要走代理的域名根本不在本地求真实 IP，而是把原始域名随代理协议发给远端节点解析 | 依赖复杂的 `nameserver` / `fallback` / `fallback-filter` 或 DoH 分流校验，配置不当极易污染 |
| 规则匹配准确度 | 极高：内核本地维护 `Fake-IP <-> 原始域名` 内存映射表，域名规则与 GEOIP 协同稳定 | 若应用缓存了旧 IP 或跳过域名直连，较易出现误判 |
| 典型兼容性短板 | 对 `ping` 诊断显示 `198.18.x.x`、部分校验真实目标 IP 的企业 VPN/STUN/网银/局域网设备敏感 | 仅在极端抗拒保留网段的专有软件下更具优势，但日常网页加载明显偏慢 |

### Split-DNS（分流解析）架构与引导死循环防范

在 Mihomo 与 sing-box 的标准 DNS 配置中，必须严格区分四类解析职责，避免「代理节点本身的域名需要通过代理才能解析」的鸡生蛋死循环：

1. 引导解析器（`default-nameserver` / `address_resolver`）：只接受纯 IP 格式的 DNS（如 `223.5.5.5`、`119.29.29.29`），唯一用途是解析 DoH/DoT 加密上游服务器本身的域名。
2. 节点域名专用解析器（`proxy-server-nameserver` / `outbound: any`）：专门负责把机场节点列表里的服务器域名（如 `hk01.example.invalid`）解析为真实入口 IP，且必须走直连链路，否则节点永远无法握手。
3. 境内与私有域名解析器（`nameserver` / `nameserver-policy`）：处理国内常规域名、企业内网私有后缀及局域网地址，确保国内 CDN 拿到最优就近节点 IP，防止「看国内视频却分配到海外 CDN」的跨网慢速问题。
4. 境外防污染解析器（`fallback` 或走代理的 DoH）：处理境外受污染域名，通过加密通道或由远端节点代解析，阻断本地 UDP 53 端口的 DNS 抢答与泄漏。

### 可直接复用的脱敏 `fake-ip-filter` 工程规则块

当你在 Mihomo（Clash Verge Rev、FlClash、OpenClash 等）中启用 TUN 与 Fake-IP 时，强烈建议通过客户端覆写机制合并以下 `fake-ip-filter` 清单，排除局域网、时间同步、连接检测、音视频穿透与企业内网域名，从源头规避 90% 的兼容性故障：

```yaml
# 脱敏 Mihomo DNS 与 fake-ip-filter 覆写参考块
dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  respect-rules: true
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  nameserver-policy:
    # 将企业内网后缀定向交回公司内网 DNS（替换为实际内网地址）
    "+.corp.example.invalid": "10.0.0.53"
    "+.internal.example.invalid": "10.0.0.53"
  fake-ip-filter:
    # 1. 局域网与 mDNS 发现域名（NAS、打印机、AirPlay、投屏）
    - "*.lan"
    - "*.local"
    - "*.home.arpa"
    - "localhost.ptlogin2.qq.com"
    # 2. 操作系统网络连通性检测（避免任务栏/状态栏误报「无 Internet」）
    - "dns.msftncsi.com"
    - "www.msftncsi.com"
    - "www.msftconnecttest.com"
    - "captive.apple.com"
    # 3. NTP 时间同步服务（防止系统时钟漂移导致 TLS/VMess 认证失败）
    - "time.*.com"
    - "time.*.gov"
    - "time.*.apple.com"
    - "ntp.*.com"
    - "*.ntp.org.cn"
    - "+.pool.ntp.org"
    # 4. STUN / WebRTC / 游戏联机穿透域名
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "stun.l.google.com"
    # 5. 企业办公内网私有域（脱敏占位，按需替换为公司后缀）
    - "+.corp.example.invalid"
    - "+.internal.example.invalid"
```

### IPv6 双栈环境下的代理旁路与超时陷阱

目前国内绝大多数家庭宽带与 5G 移动网络已默认开启 IPv4/IPv6 双栈分配。在双栈环境下，如果代理链路规划不当，极易引发两类隐蔽故障：

1. IPv6 旁路直连（IPv6 Leak）：当本地仅接管了 IPv4 路由或机场节点本身不支持 IPv6 出站，而系统 DNS 依然向浏览器返回了境外网站的 `AAAA`（IPv6）记录时，操作系统可能会优先尝试通过本地物理网卡的 IPv6 地址直连目标站，结果要么直接被阻断导致长超时后才回退 IPv4（肉眼表现为网页要等 10–20 秒才突然打开），要么导致真实本地 IPv6 地址意外暴露。
2. 节点端无 IPv6 导致的连接失败：部分中转或专线机场入口仅监听 IPv4，若在配置中盲目开启全局 IPv6 优先，反而会增加无谓的解析往返。

双栈稳妥配置原则：除非你已明确核实所用机场节点与客户端均完整支持 IPv6 隧道传输，否则在 Mihomo 中保持 `ipv6: false`（并在 DNS 段关闭向代理目标返回无用 AAAA 记录），在 sing-box 中将 `dns.strategy` 设为 `prefer_ipv4`（或在无需 IPv6 场景设为 `ipv4_only`），通常能立竿见影地消除网页首包莫名卡顿 15 秒的顽疾。

### 浏览器内置安全 DNS（DoH）与代理分流的隐蔽冲突

很多用户明明已经正确开启了 TUN 模式与 Fake-IP，却发现只有在 Chrome、Edge 或 Firefox 中访问特定境外域名时依然莫名超时、分流失效，而终端里用 `curl` 访问同一个地址却瞬间秒开。这一反差极高概率源自浏览器内置的「安全 DNS（DNS over HTTPS / Secure DNS）」与本地代理 DNS 劫持模块产生了旁路竞争。

其底层机理在于：现代浏览器默认可能开启「使用安全 DNS」，开启后浏览器不再调用操作系统的常规 UDP/TCP 53 端口 DNS 查询，而是直接通过 HTTPS 443 端口向外部 DoH 服务商（或系统预设加密上游）请求解析。结果导致两条链路同时出问题：
- 第一，该查询绕过了代理内核的 `dns-hijack: any:53`，无法获得 Fake-IP 映射，浏览器拿到真实 IP 后直接向该 IP 发起 TLS 连接；如果代理配置未启用 `sniffer` 域名嗅探，分流规则中的域名匹配（`DOMAIN-SUFFIX`）将全部失效。
- 第二，如果浏览器内置 DoH 指向的外部加密服务器本身在当前本地网络中受阻或响应缓慢，浏览器连第一步域名解析都会卡死，造成「代理节点测速正常但浏览器转圈打不开网页」的假象。

排查与对齐方法（可随时撤销）：
1. 在 Chrome / Edge 地址栏输入对应隐私与安全设置路径，找到「使用安全 DNS（Use secure DNS）」，将其临时关闭或切换为「使用当前服务提供商」以把解析权完整交回操作系统的代理内核。
2. 在 Firefox 设置中搜索「DNS over HTTPS」，确认未处于强行绕过本地代理的「最大保护」档位，改为默认或关闭，由 Mihomo/sing-box 统一执行加密 Split-DNS。
3. 验证方式：刷新目标网页并观察代理客户端的「连接（Connections）」实时日志面板，确认对应请求的连接目标显示为完整域名而非裸 IP，即代表分流与嗅探链路已恢复对齐。

### 实时连接日志三步诊断法：秒分 DNS 异常、分流误判与节点超时

当网页或工具无法打开时，盲目切换十几个节点往往事倍功半。现代客户端（如 [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Stash](/clients/stash/)、[v2rayN](/clients/v2rayn/)）均内置了「连接（Connections）」与「日志（Logs）」面板，打开它们即可用三个问题在 30 秒内锁定根因：

1. 连接面板里有没有出现目标域名记录？
   - 完全没有记录：说明流量压根没有进入代理内核。检查系统代理是否关闭、浏览器插件（SwitchyOmega/ZeroOmega）是否切到了直连，或者终端 CLI 是否忘记配置环境变量且未开 TUN。
2. 出现记录后，命中了哪条规则与哪个出站链路（Chain）？
   - 目标境外网站命中了 `DIRECT`：说明本地分流规则滞后或被前面某条过宽规则误拦截，或因 Fake-IP/DoH 冲突导致只拿到 IP 未匹配到域名规则。
   - 国内站点或公司内网域名命中了 `PROXY`：说明规则集缺失该私有后缀，或内网域名被送去外部解析后未命中大陆 IP 段，应将该后缀加入 `prepend-rules` 直连与 `fake-ip-filter`。
3. 明确命中了 `PROXY` 且指向具体机场节点，但页面仍超时或报连接重置？
   - 查看日志中该连接的报错类型：若提示 `i/o timeout` 或握手超时，属于当前单节点链路波动、端口被阻断或套餐流量耗尽，应切换不同地区/协议节点并核对面板剩余额度；若提示 `certificate` 证书校验错误或 `time skew`，重点检查本机系统时间是否偏移超过 90 秒（NTP 同步异常会导致 TLS 与 VMess 鉴权全部失败）。

---

## 四、高发环境冲突治理矩阵

在实际办公与开发环境中，代理软件很少「孤立运行」。下面整理了四类最高频的底层冲突场景、定位指标与隔离方案：

| 冲突对象 | 典型症状表现 | 底层冲突机理 | 标准治理与共存方案 |
|---|---|---|---|
| 企业办公 VPN（AnyConnect / GlobalProtect / WireGuard / EasyConnect） | 连上公司 VPN 后外网全断，或开了代理后公司内网 Git/OA/Jira 无法访问 | 两者同时争抢默认路由表、虚拟网卡接口跃点（Metric）与系统 DNS 服务器列表 | 办公连 VPN 时关闭代理 TUN，改用「系统代理」并配置忽略列表（Bypass）放行公司内网域与网段；或把代理限定在单独浏览器 Profile 内运行 |
| Docker / WSL2 / 虚拟机网桥（VMware / Parallels / OrbStack） | 容器内无法联网、宿主机访问 `127.0.0.1` 映射端口超时、WSL2 报 `Temporary failure in name resolution` | TUN 劫持了容器虚拟网桥网段（如 `172.17.0.0/16`）或 Fake-IP 映射未能穿透宿主机与子系统边界 | 将容器网段加入 TUN `route-exclude-address`；WSL2 优先采用 `networkingMode=mirrored` 并显式配置代理环境变量；Docker daemon 使用独立 systemd 代理配置 |
| 浏览器代理插件（SwitchyOmega / ZeroOmega / FoxyProxy） | 客户端切到全局或直连毫无反应，或访问任何页面均报 `ERR_PROXY_CONNECTION_FAILED` | 浏览器扩展接管了浏览器自身的 Proxy API，覆盖了操作系统设置，且插件中残留了旧端口号（如 7890 vs 7897） | 统一只保留一处控制权：若由客户端分流，插件切至「系统代理」或停用；若由插件精细分流，则关闭客户端系统代理开关，仅保留内核本地端口监听 |
| 杀毒软件、防火墙与本地网银/政企安全控件 | TUN 启动瞬间回弹、客户端核心进程被静默隔离、网银 U 盾或税控客户端连接校验失败 | 安全软件拦截 Wintun 驱动加载、篡改本地回环证书或禁止虚拟网卡转发受保护金融进程流量 | 从官方渠道核验客户端哈希后对核心目录做必要放行；操作网银/报税前彻底关闭 TUN 与系统代理，确保走纯净物理网卡直连 |

---

## 五、安全模式切换与断网急救 SOP

当你需要从系统代理切换到 TUN 模式，或遭遇升级、崩溃导致的突发断网时，请按以下具备「前置核对 → 变更验证 → 一键回滚」闭环的步骤执行。

### 前置准备（Prerequisites）

1. 记录当前物理出口网卡名称与默认网关 IP（Windows 运行 `ipconfig`，macOS 运行 `route -n get default`，Linux 运行 `ip route`）。
2. 确认当前未连接企业 VPN，且浏览器代理插件处于「系统代理」或关闭状态。
3. 核对客户端内配置的混合监听端口（例如 `7897`），避免与其他本地开发服务（如 Node/Python 调试端口）发生占用冲突。

### 步骤一：渐进式安全切换流程

1. 阶段 1（仅监听端口）：启动客户端内核但不开启系统代理和 TUN，使用单条显式代理探测验证节点链路健康：
   ```bash
   curl -I -x "http://127.0.0.1:7897" --max-time 8 https://www.gstatic.com/generate_204
   ```
   预期结果：返回 `HTTP/1.1 204 No Content`（或 `HTTP/2 204`）。若此处即超时，说明是节点或配置问题，与系统代理/TUN 无关，请转入 [连接超时排障](/diagnosis/connection-timeout/)。
2. 阶段 2（开启系统代理）：在客户端打开「系统代理」，用浏览器分别访问一个国内站点与一个目标境外站点，确认分流命中且页面加载正常。
3. 阶段 3（按需开启 TUN）：确认服务模式（Windows）或网络扩展（macOS）已授权后开启 TUN，并先在配置中注入前文 `fake-ip-filter`。执行两条验证命令：
   ```bash
   # 验证直连回环与内网未被误劫持
   curl -I --max-time 5 https://www.baidu.com
   # 验证终端 CLI 无需环境变量即可走代理
   curl -I --max-time 8 https://www.gstatic.com/generate_204
   ```

### 步骤二：突发整机断网急救与撤销（Emergency Rollback）

如果开启 TUN 或异常退出后出现「所有网页和命令行全部打不开」，按以下 4 步顺序在 60 秒内恢复物理直连：

1. 正常退出代理客户端：先在客户端界面手动关闭「TUN 模式」开关，再关闭「系统代理」开关，最后点击菜单中的「退出（Quit）」，让软件主动执行路由与代理清理钩子。
2. 清除残留系统代理：按本文第二节对应系统的 PowerShell / `networksetup` / `gsettings` 复原命令清除 `127.0.0.1` 代理登记。
3. 检查虚拟网卡与默认路由是否残留：
   - Windows：运行 `route print 0.0.0.0`，确认默认路由网关指向路由器真实局域网 IP；若 DNS 被锁死在 `127.0.0.1` 或 `198.18.x.x`，在网卡适配器属性中改回「自动获得 DNS 服务器地址」并执行 `ipconfig /flushdns`。
   - macOS：运行 `scutil --dns | head -n 40` 检查是否残留代理专用 DNS，必要时先关闭再重新开启 Wi-Fi 即可让系统重建默认路由与 DHCP DNS。
   - Linux：运行 `ip route` 与 `cat /etc/resolv.conf`，确认无残留 `tun0` 默认路由及失效的 `nameserver 127.0.0.1`，必要时重启 `NetworkManager` 或 `systemd-resolved`。
4. 验证基线恢复：使用直连测试 `ping -c 3 223.5.5.5`（Windows 为 `ping -n 3 223.5.5.5`）与访问常规境内官网，确认本机物理网络已 100% 恢复纯净直连后再排查客户端配置。

---

## 六、分角色网络接管核查清单

### 角色 A：日常办公与网页浏览用户

- 日常仅启用「系统代理」，关闭 TUN 模式，避免与企业 OA、网银安全控件和局域网共享产生干扰。
- 养成通过客户端托盘菜单正常退出的习惯，避免直接强制结束进程留下代理残留。
- 牢记对应操作系统的系统代理设置入口位置，遇到浏览器报错 `ERR_PROXY_CONNECTION_FAILED` 时第一时间核查手动代理开关。

### 角色 B：全栈开发者与 AI 工程终端用户

- 优先采用 `proxy_on` / `proxy_off` 终端函数或按域名生效的 `git config` 代理，保持系统全局路由表洁净。
- 若因工具链复杂必须开启 TUN，提前将公司内网域、本地开发域、Docker 网段与 WSL2 接口纳入 `fake-ip-filter` 与路由排除列表。
- 区分 `socks5://` 与 `socks5h://`，确保敏感远程请求不在本地发起明文 DNS 查询。

### 角色 C：企业内网混合办公与高安全合规用户

- 严格执行「企业 VPN 与代理 TUN 互斥原则」，连接公司 VPN 期间绝不开启第三方代理虚拟网卡。
- 禁止在公共咖啡厅、酒店 Wi-Fi 下开启代理客户端的 `allow-lan` 局域网共享，防止本机代理端口暴露给同网段未知主机。
- 在处理财务、网银、政务证书签章前，通过只读命令确认系统代理已关闭且无活跃 TUN 网卡，确保交易链路完全直连。
- 在多网卡切换频繁的移动办公场景（有线扩展坞、公司 Wi-Fi、手机热点交替切换），优先保留系统代理配合按需终端环境变量，避免虚拟网卡路由表在 DHCP 租约变更瞬间出现默认出口滞留或 DNS 解析缓存污染。
- 建立「变更前记网关、排障先看日志、异常先复原直连」的三步闭环习惯：任何一次调整 TUN 参数、更新内核或修改分流覆写前，先确认本机纯净直连可达，出现整机断流时按第五节应急命令在 60 秒内退回基线状态，切忌在路由表已经紊乱的状态下盲目叠加重启或重装系统。
