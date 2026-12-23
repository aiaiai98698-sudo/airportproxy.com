---
slugKey: "clients-linux"
sectionTitle: "Linux 代理客户端架构选型、系统接管与无桌面网关工程手册"
sectionSubtitle: "覆盖桌面发行版与无桌面服务器架构核验、10 款收录客户端对照矩阵、GUI/环境变量/TUN/TPROXY 四级流量接管、最小权限 systemd 服务与 Docker/Git 代理模板、Wayland 托盘与 systemd-resolved 排障及一键回滚清单。"
updatedAt: "2026-12-22"
faqs:
  - question: "Ubuntu、Debian、Fedora、Arch 桌面与无桌面 Linux 服务器应该如何区分选型？"
    answer: "有图形桌面的个人工作站（GNOME、KDE、XFCE 等）优先选择带本地配置管理与托盘控制的原生桌面客户端，例如支持 Mihomo 的 Clash Verge Rev、FlClash、Clash Nyanpasu 或支持 sing-box 的 Hiddify、Karing、sing-box for Desktop；无桌面环境（Headless Server）、容器宿主机或内网透明网关则应避免硬装图形界面依赖，改用提供 Web 管理界面的 v2rayA，或直接通过 systemd 托管独立 Mihomo / sing-box 核心进程。"
  - question: "在 Linux 下载客户端或核心二进制前，必须核对哪三项系统环境参数？"
    answer: "必须依次核对三项参数：第一是处理器指令集架构（通过 uname -m 确认 x86_64/amd64 还是 aarch64/arm64，严禁跨架构安装）；第二是发行版包格式与 C 运行库版本（.deb、.rpm、AUR 或 AppImage，并通过 ldd --version 核对 glibc 下限，Alpine 等发行版需选择 musl 静态构建）；第三是内核虚拟网卡与防火墙能力（确认 /dev/net/tun 存在且支持 nftables）。"
  - question: "为什么 Linux 桌面客户端已经开启系统代理，但终端里的 curl、git、apt 或 docker 全部超时？"
    answer: "Linux 桌面环境的系统代理（如 GNOME gsettings 或 KDE kioslaverc）仅向主动读取桌面设置的浏览器和部分图形应用广播代理地址，默认不会被 Shell 终端、包管理器、Git 或 Docker 守护进程继承。需要为终端显式导出 http_proxy/https_proxy/all_proxy/no_proxy 环境变量，为 apt/dockerd 单独编写代理配置文件，或者开启客户端的 TUN 虚拟网卡模式从内核网络栈统一接管流量。"
  - question: "Linux 环境变量 http_proxy（小写）与 HTTP_PROXY（大写）有什么区别？为什么经常配置无效？"
    answer: "Linux 生态中不同工具对代理环境变量的大小写敏感度并不统一：curl 优先读取小写 http_proxy 且在部分场景下对大写 HTTP_PROXY 行为有差异，Go 标准库和 Python requests 通常同时兼容但存在优先级差异，而部分老旧工具只认大写或只认小写。工程实践中最稳妥的做法是在切换脚本中成对同时导出小写与大写版本，并且一并配置 no_proxy 与 NO_PROXY 排除本地回环与内网网段。"
  - question: "Linux 下的 TUN 模式与 nftables TPROXY 透明代理有什么本质区别？"
    answer: "TUN 模式通过 /dev/net/tun 创建三层虚拟网卡并插入策略路由，把本机或转发流量送入用户态代理内核重组，部署门槛低、适合个人桌面和单机开发；TPROXY 则依托 Linux 内核的 nftables socket transparent 机制在内核态直接将 TCP/UDP 流量零拷贝重定向到本地监听端口，无需虚拟网卡封包解包，更适合无桌面 Linux 服务器与局域网透明代理网关，但防火墙规则与路由标记配置复杂度更高。"
  - question: "Ubuntu 22.04/24.04 运行客户端 AppImage 提示缺少 libfuse.so.2 怎么安全解决？"
    answer: "新版 Ubuntu 默认移除了旧版 FUSE2 运行库导致 AppImage 无法挂载。切忌执行会卸载系统 fuse3 与桌面环境的旧教程命令；安全做法是按系统版本安装兼容包（Ubuntu 24.04 使用 libfuse2t64，22.04 使用 libfuse2），或者在完全不安装 FUSE2 的情况下直接执行 ./client.AppImage --appimage-extract 将其解包到本地目录运行。"
  - question: "为什么 Wayland 桌面下代理客户端启动了却看不到右上角托盘图标，或者窗口白屏？"
    answer: "GNOME 桌面默认隐藏传统系统托盘，必须安装并启用 AppIndicator 支持扩展（如 gnome-shell-extension-appindicator）才能显示客户端托盘菜单；部分基于 WebKitGTK 或 Tauri 的桌面客户端在 Wayland 搭配特定显卡驱动时可能出现白屏或渲染闪烁，通常需要核对官方 Release 说明，按需附加 WEBKIT_DISABLE_DMABUF_RENDERER=1 或切换至对应打包格式进行兼容验证。"
  - question: "开启 Mihomo 或 sing-box 本地 DNS 模块时，与 systemd-resolved 抢占 53 端口报错怎么办？"
    answer: "现代 Ubuntu、Debian 和 Fedora 默认由 systemd-resolved 占用 127.0.0.53:53。最安全且零破坏的方案是将代理内核 DNS 监听在非特权高位端口（例如 127.0.0.1:1053），通过路由或配置按需转发，完全不触碰系统原生的 53 端口；若作为局域网网关确需占用 53 端口，则应通过 /etc/systemd/resolved.conf.d/ 独立配置片段关闭 DNSStubListener=no 并妥善接管 /etc/resolv.conf，操作前务必保留回滚副本。"
  - question: "为什么不建议在 Linux 服务器上直接用 root 身份运行代理内核？如何做最小权限隔离？"
    answer: "代理内核直接处理不可信网络输入、解析远端订阅配置并对外建立连接，一旦存在漏洞，以 root 运行意味着整台服务器沦陷。生产与家庭网关应创建无登录 Shell 的专用低权限系统用户，并在 systemd unit 文件中通过 AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE 仅授予创建虚拟网卡、配置路由与绑定低位端口所需的最小内核能力，同时叠加 NoNewPrivileges=true 与 ProtectSystem=strict 沙箱保护。"
  - question: "Linux 代理配置改乱、TUN 路由残留或 resolv.conf 异常导致全机断网，如何快速回滚恢复？"
    answer: "按五步回滚即可在 60 秒内恢复纯净直连：第一，停止并禁用代理客户端与自定义 systemd 服务；第二，执行 unset 清理终端代理变量并把 GNOME/KDE 系统代理模式复位为 none；第三，检查 ip link 与 ip rule 删除残留虚拟网卡路由及自定义 nftables 代理表；第四，删除 /etc/apt/apt.conf.d/ 与 dockerd 的代理 drop-in 并重启 systemd-resolved 恢复原生解析；第五，用 curl --noproxy '*' 验证基础直连。"
---

## 一、部署前环境核验：桌面发行版与无桌面服务器双路径决策

Linux 生态在网络代理部署上与 Windows、macOS 存在本质差异：它没有统一的图形应用商店，也没有单一的全局代理接管入口。同一份代理订阅放在 Ubuntu 桌面工作站、Arch Linux 开发机与无桌面 Debian 服务器上，所对应的软件形态、权限边界、流量接管层与故障点截然不同。在下载任何安装包之前，必须先完成**运行形态分类**与**底层环境核验**两项动作。

### 1. 两大核心使用形态：桌面工作站 vs 无桌面服务器与网关

| 评估维度 | 路径 A：Linux 桌面工作站（Desktop） | 路径 B：无桌面服务器 / 局域网网关（Headless / Gateway） |
|---|---|---|
| 典型发行版 | Ubuntu Desktop、Debian、Fedora Workstation、Arch、Manjaro、NixOS | Debian Server、Ubuntu Server、Rocky/AlmaLinux、Alpine Linux |
| 交互方式 | GNOME / KDE / XFCE / Hyprland 图形界面与托盘快捷切换 | 纯 SSH 命令行、浏览器远程访问 Web UI、基础设施即代码管理 |
| 推荐软件形态 | 原生桌面图形客户端（`.deb` / `.rpm` / AUR / AppImage） | Web 管理守护进程（如 v2rayA）或 `systemd` 托管纯 Mihomo / sing-box 内核 |
| 默认接管策略 | 桌面系统代理 + 终端环境变量函数；按需启用 TUN 模式 | 精准服务级代理（`dockerd`/`apt`/`git`）或 `nftables` TPROXY / TUN 透明转发 |
| 典型高频故障 | Wayland 托盘消失、AppImage 缺 FUSE2、终端不继承 GUI 系统代理 | `systemd-resolved` 抢占 53 端口、glibc 版本偏低、容器网桥与 TUN 路由冲突 |

### 2. 下载前必查四项底层参数（架构、打包格式、C 库与内核模块）

许多 Linux 用户双击安装包无响应或命令行直接报错 `Exec format error`、`cannot execute binary file`、`GLIBC_2.38 not found`，几乎全部源于未核对底层架构与运行库。请先在终端执行以下**纯只读环境体检脚本**（不包含任何修改动作，可直接复制运行）：

```bash
#!/usr/bin/env bash
# Linux 代理部署前只读环境体检脚本（无任何系统写入操作）

echo "=== 1. 发行版与内核版本 ==="
grep -E '^(PRETTY_NAME|ID|VERSION_ID)=' /etc/os-release 2>/dev/null || uname -a
uname -r

echo "=== 2. CPU 处理器架构（核对 x86_64/amd64 或 aarch64/arm64） ==="
uname -m

echo "=== 3. C 运行库类型与版本（区分 glibc 版本下限与 musl） ==="
ldd --version 2>&1 | head -n 2

echo "=== 4. 图形会话类型（桌面环境区分 wayland / x11 / tty） ==="
echo "XDG_SESSION_TYPE=${XDG_SESSION_TYPE:-headless_or_tty}"
echo "XDG_CURRENT_DESKTOP=${XDG_CURRENT_DESKTOP:-none}"

echo "=== 5. 内核 TUN 设备、nftables 与 DNS 监听现状 ==="
ls -l /dev/net/tun 2>/dev/null || echo "警告：未检测到 /dev/net/tun，容器或精简内核可能不支持 TUN"
command -v nft >/dev/null && nft --version || echo "提示：未安装 nftables 用户态工具"
systemctl is-active systemd-resolved 2>/dev/null || echo "systemd-resolved 未运行或非 systemd 发行版"
ss -lntup 2>/dev/null | grep -E '(:53 |:7890 |:7891 |:10808 |:2017 )' || echo "常见代理与 DNS 端口未发现冲突占用"
```

### 3. 主流 Linux 打包格式与运行库兼容矩阵

| 发行版或打包格式 | 文件后缀 / 来源 | 优势与适用边界 | 常见依赖坑点与核验重点 |
|---|---|---|---|
| Debian / Ubuntu 原生包 | `.deb`（官方 GitHub Release） | 自动注册桌面图标、菜单项与 systemd 服务，便于 `apt remove` 干净卸载 | 需核对 `amd64` 与 `arm64`；老旧 LTS 版本（如 Ubuntu 20.04）可能因 `libwebkit2gtk` 或 `glibc` 过旧无法安装最新版 |
| Fedora / RHEL / openSUSE | `.rpm`（官方 GitHub Release） | 融入 `dnf`/`rpm` 事务管理与 SELinux 上下文标记 | Fedora 40+ 默认 Wayland + 新版 WebKitGTK；开启 TUN 涉及 SELinux 策略时需核查 `audit.log` |
| Arch Linux / Manjaro | AUR（`-bin` 或源码构建） | 紧跟上游版本更新，`pacman` 统一追踪文件清单 | 安装前必须审阅 `PKGBUILD` 下载地址是否直指官方 GitHub 仓库，严禁盲目信任未核验的第三方镜像脚本 |
| 跨发行版便携包 | `.AppImage` | 无需安装即可运行，免去系统库依赖冲突，适合快速验证 | Ubuntu 22.04/24.04 缺少 FUSE2 会启动失败；不可自动接管提权服务，开启 TUN 通常需额外配置权限或解包部署 |
| 纯二进制 + `systemd` | `.tar.gz` / `.gz`（官方核心 Release） | 零桌面依赖、资源占用极低，适合无桌面服务器与容器宿主机 | 必须区分 `linux-amd64` 与 `linux-arm64`，以及针对较老 CPU 区分 `v1`/`v2`/`v3` 指令集层级；Alpine 必须选静态 `musl` 版 |

> [!IMPORTANT]
> **官方渠道安全守则**：Linux 权限高度开放，一条来历不明的 `curl ... | sudo bash` 闭源一键安装脚本即可篡改系统 SSH 公钥与路由表。无论安装图形客户端还是纯代理内核，均应仅从发行版官方源、软件官方 GitHub Release 或官方签名仓库获取资产，并在部署前比对官方公布的 SHA256 校验值。

---

## 二、Linux 平台 10 款收录客户端全维度工程对照矩阵

根据本站客户端知识库核验记录，当前 `/clients/linux/` 专题共收录 **10 款**具备明确 Linux 平台支持记录的客户端档案。软件支持 Linux 不等同于能自动兼容任意机场套餐订阅，选型时必须将**底层内核**、**订阅配置格式**、**运行形态**与**维护现状**一并核对（下表仅作客观技术事实对照，不构成任何性能打分或主观排名）：

| 客户端档案 | 底层核心 | 主要支持配置格式 | 常见 Linux 形态 | 核心技术定位与工程选型注意事项 |
|---|---|---|---|---|
| [Clash Verge Rev](/clients/clash-verge-rev/) | Mihomo (Clash.Meta) | Clash YAML | 桌面 GUI（`.deb`/`.rpm`/AppImage） | 主流 Mihomo 桌面端，支持规则覆写、系统代理与 Service Mode TUN 提权服务；桌面端使用 Clash YAML 订阅时的重点核验对象 |
| [FlClash](/clients/flclash/) | Mihomo (Clash.Meta) | Clash YAML | 跨平台桌面 GUI | 跨平台规则管理客户端，界面风格在桌面与移动端保持一致；注意历史仓库 `chen08209/FlClash` 已跳转至官方新仓库 `concord-net/FlClash`，核对下载来源时切勿误入仿冒仓库 |
| [Clash Nyanpasu](/clients/clash-nyanpasu/) | Mihomo (Clash.Meta) / Clash-rs | Clash YAML | 桌面 GUI | 侧重桌面端配置增强、配置链处理与多核心切换（含实验性 Rust 内核 Clash-rs）；安装前需按发行版核对具体 Release 资产 |
| [Hiddify](/clients/hiddify/) | sing-box | sing-box JSON、Clash YAML、节点 URI | 跨平台桌面 GUI（AppImage/`.deb` 等） | 基于 sing-box 的多协议多格式桌面端，支持导入 sing-box JSON、Clash YAML 及常见节点 URI，适合多套不同格式订阅并存的桌面用户 |
| [Karing](/clients/karing/) | sing-box | sing-box JSON、Clash YAML、节点 URI | 跨平台桌面 GUI | 面向 sing-box 生态的多订阅合并与规则路由客户端，兼容 Clash 与 sing-box 规则体系；Linux 具体发布包与桌面兼容度需以官方仓库当前 Release 为准 |
| [Clash Mi](/clients/clash-mi/) | Mihomo (Clash.Meta) | Clash YAML | 跨平台桌面 GUI | 覆盖五大操作系统的 Mihomo 系轻量规则客户端，适合希望在 Linux 与移动设备间保持同一套 Clash YAML 习惯的用户 |
| [Clash Party](/clients/clash-party/) | Mihomo (Clash.Meta) | Clash YAML | 桌面 GUI | 原名 Mihomo Party，聚焦规则覆写、内核管理与配置迁移；需特别注意其 Linux 发行版安装包格式与架构支持应按官方 Release 页面逐版复核 |
| [v2rayN](/clients/v2rayn/) | Xray-core / sing-box / Mihomo | Xray JSON、sing-box JSON、节点 URI | 跨平台桌面 GUI | 经典多核心节点管理器，已扩展至 Linux 桌面平台；适合习惯按单节点或订阅列表管理 VLESS/VMess/Trojan/Hysteria 2 协议、需要灵活切换 Xray 与 sing-box 核心的进阶用户 |
| [v2rayA](/clients/v2raya/) | V2Ray / Xray-core | 节点 URI、Xray JSON | Web UI 守护进程 + 透明代理 | Linux 生态标志性的 Web 控制台客户端（默认监听本地管理端口通过浏览器操作），原生面向无桌面 Linux 主机、家庭服务器与透明代理网关场景，可配合系统防火墙做全局或分流透明转发 |
| [sing-box for Desktop](/clients/sing-box-desktop/) | sing-box | sing-box JSON | 官方桌面 GUI（SFL） | sing-box 项目官方图形客户端，直接使用原生 sing-box JSON 配置；部署时务必将其与纯命令行 `sing-box` 核心程序区分开，避免把纯内核二进制误当作图形客户端 |

### 按场景与订阅格式的快速决策树

在安装前，可先使用本站 [接入条件检查器](/tools/access-check/?os=linux) 核对您的机场套餐订阅格式，再按以下四条路径收口：

1. **桌面工作站 + 机场提供 Clash YAML 订阅**：优先从 [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Clash Nyanpasu](/clients/clash-nyanpasu/)、[Clash Party](/clients/clash-party/) 或 [Clash Mi](/clients/clash-mi/) 中，挑选对当前发行版打包最完善的官方 Release。
2. **桌面工作站 + 需要 sing-box 原生能力或多格式混用**：优先核对 [Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[sing-box for Desktop](/clients/sing-box-desktop/) 或多核心的 [v2rayN](/clients/v2rayn/)。
3. **无桌面 SSH 服务器 / NAS / 局域网网关 + Web 界面管理**：选择 [v2rayA](/clients/v2raya/)（配合 Xray/V2Ray 协议体系），在浏览器中管理订阅与透明代理规则，无需安装任何桌面环境。
4. **纯无桌面生产辅助机 / 极简网关 + Clash YAML 或 sing-box JSON**：直接通过发行版官方源或官方核心 Release 部署纯命令行 Mihomo 或 `sing-box` 二进制，由第四章提供的**最小权限 `systemd` 服务单元**托管运行，内存与依赖开销最低。

---

## 三、四级流量接管机制深度拆解：GUI 系统代理、环境变量、TUN 与 nftables TPROXY

在 Linux 上，「客户端启动成功、节点测速通畅」只完成了整个链路的一半；另一半决定成败的核心是**操作系统如何把目标应用的流量送进代理内核**。Linux 存在四种截然不同的流量接管机制，彼此作用域与副作用完全不同：

```text
应用进程流量去向分层示意（Linux 网络栈）
================================================================================
[浏览器 / Electron 应用] ──(读取桌面配置)──> 层级 1：GUI 系统代理 (gsettings / KDE)
                                                       │
[curl / git / pip / npm] ──(读取进程环境)──> 层级 2：Shell 环境变量 (http_proxy / all_proxy)
                                                       │  (两者均发送至 127.0.0.1:7890)
                                                       v
                                          [代理内核入站端口 Inbound]
                                                       ^
[任意 TCP/UDP 本机进程]  ──(内核路由表)────> 层级 3：TUN 虚拟网卡 (/dev/net/tun + ip rule)
                                                       │
[本机 + 局域网转发流量]  ──(Netfilter Hook)─> 层级 4：nftables TPROXY (fwmark + 零拷贝透明接管)
================================================================================
```

### 四级接管机制工程对比矩阵

| 接管层级 | 覆盖范围 | 权限要求 | 对 CLI / Docker / 游戏生效 | 核心风险与维护成本 | 典型适用场景 |
|---|---|---|---|---|---|
| 1. 桌面 GUI 系统代理 | 仅遵循桌面设置的浏览器与部分图形软件 | 普通桌面用户 | 否（终端与容器默认完全忽略） | 异常退出易残留代理地址导致浏览器打不开网页 | 日常网页浏览、轻度桌面办公 |
| 2. Shell 环境变量 | 当前终端会话及显式配置代理的研发工具 | 普通用户（修改全局需 sudo） | 仅对支持环境变量的工具生效（`dockerd` 需单独配置） | 存在大小写敏感陷阱与 `no_proxy` 漏配导致内网失联 | 开发调试、按需开关终端下载、CI 脚本 |
| 3. TUN 虚拟网卡模式 | 本机绝大多数 TCP/UDP 应用与命令行进程 | 需要 `CAP_NET_ADMIN` 或特权守护服务 | 是（需正确排除容器网桥与内网段） | 可能与 Docker、WireGuard、Tailscale 路由或 Fake-IP 网段冲突 | 需要本机全工具无感代理的桌面开发者 |
| 4. `nftables` TPROXY | 本机流量 + 经过 Linux 网关转发的局域网终端 | 需要 `CAP_NET_ADMIN` + 内核 TPROXY 模块 | 是（支持三层透明转发与 UDP 全锥形映射） | 防火墙规则与回环防循环标记要求严格，排错门槛最高 | 无桌面 Linux 软路由、局域网透明代理网关 |

### 1. 桌面 GUI 系统代理底层逻辑（GNOME 与 KDE）

当您在桌面客户端点击「开启系统代理」时，软件实际上是在后台修改桌面环境的配置数据库：
- **GNOME 桌面**通过 `gsettings` 修改 `org.gnome.system.proxy` 命名空间，将 `mode` 设为 `manual`，并写入 `http`/`https`/`socks` 的 `host`（`127.0.0.1`）与 `port`（如 `7890`）。
- **KDE Plasma 桌面**通过 `kwriteconfig5` / `kwriteconfig6` 写入 `~/.config/kioslaverc` 中的 `ProxyType` 与各协议代理地址。

排查桌面浏览器打不开网页时，可直接用只读命令核验当前桌面代理是否出现端口错位或残留：

```bash
# GNOME 桌面检查当前系统代理状态（只读）
gsettings get org.gnome.system.proxy mode
gsettings list-recursively org.gnome.system.proxy

# KDE Plasma 桌面检查代理配置文件（只读）
grep -E 'ProxyType|httpProxy|httpsProxy|socksProxy|NoProxyFor' ~/.config/kioslaverc 2>/dev/null || echo "未找到 KDE 代理配置"
```

### 2. Shell 环境变量代理与大小写敏感陷阱

命令行代理是 Linux 开发者最容易踩坑的环节，核心陷阱有三处：
1. **大小写并存与冲突**：部分 GNU 工具和老版本脚本只读取小写 `http_proxy`、`https_proxy`、`all_proxy`、`no_proxy`，而某些 Go/Python/Java 封装或企业工具优先读取全大写 `HTTP_PROXY`、`HTTPS_PROXY`、`ALL_PROXY`、`NO_PROXY`。如果系统全局只写了大写，而当前终端又残留了旧的小写变量，就会出现「`env` 里明明看着是对的，但 `curl` 依然报错连向旧端口」的诡异现象。
2. **`socks5://` 与 `socks5h://` 的 DNS 泄露差别**：当 `all_proxy` 设为 `socks5://127.0.0.1:7890` 时，域名先在本地直接解析再把 IP 交给代理，一旦本地 DNS 被污染就会连接失败；改为 `socks5h://127.0.0.1:7890`（末尾带 `h`）才会把原始域名交给代理内核由远端或规则引擎统一解析。
3. **`no_proxy` 漏配拖垮本地微服务与容器通信**：开启环境变量代理后，若未将 `127.0.0.1`、`localhost`、`::1` 以及公司内网私有网段写入 `no_proxy` / `NO_PROXY`，本地前端调用后端 `http://127.0.0.1:3000` 或调用内网 Kubernetes API 都会被绕道发往代理端口，轻则变慢、重则直接返回 `502 Bad Gateway`。

### 3. TUN 虚拟网卡接管与排除规则

启用 TUN 模式后，代理内核会向 Linux 内核申请一个虚拟网络接口（如 `Meta`、`utun` 或 `tun0`），并添加高优先级的策略路由把默认流量导入该接口。Linux 开发机同时运行 Docker、Podman、KVM 虚拟机或 Tailscale/WireGuard 组网时，务必在配置文件中明确三点：
- 确认 `auto-route` 启用后，排除本地容器网桥与内网子网（如 `172.17.0.0/16`、`10.0.0.0/8`、`192.168.0.0/16`），防止容器间互访流量被吸进虚拟网卡。
- 若使用 Fake-IP 模式（常见虚拟网段 `198.18.0.0/15`），必须将公司内网域名后缀（如 `*.corp.example.invalid`）、本地 `.lan` / `.local` 以及 NTP 对时域名加入 `fake-ip-filter` 白名单。
- 避免同时开启两个客户端的 TUN 开关，否则双虚拟网卡会立刻引发路由死循环与全机断网。

### 4. `nftables` TPROXY 透明代理核心架构

现代主流 Linux 发行版（Debian 11+、Ubuntu 22.04+、Fedora、Arch、RHEL 9+）均已将默认防火墙切换为 `nftables`。相比早已进入维护淘汰阶段的 `iptables-legacy`，使用 `nftables` 构建 TPROXY 透明代理具有**单原子事务提交**（避免规则重载瞬间断流）、**`inet` 表同时统一处理 IPv4 与 IPv6** 以及**原生高速集合（Set）匹配**三大优势。

一套规范的 TPROXY 架构必须闭环以下四个要素，缺一不可：
1. **内核路由标记闭环**：在 `nftables` 的 `prerouting` 链中将非私有、非直连、非代理自身发出的流量打上固定 `meta mark`（例如 `0x1`），并执行 `tproxy to :7893` 重定向到代理内核的 TPROXY 入站端口。
2. **策略路由配合**：通过 `ip rule add fwmark 1 table 100` 与 `ip route add local 0.0.0.0/0 dev lo table 100`，把带有标记的数据包投递到本机回环栈供代理进程透明读取。
3. **防流量死循环（Loop Prevention）**：代理内核自己向外发起的加密出站连接，必须通过独立 `routing-mark`（如 `0xff`）或独立 `uid`/`gid`（例如专用 `proxycore` 用户）在 `nftables` `output` 链首行直接 `return` 放行，否则出站包会再次被劫持形成死循环打满 CPU。
4. **开启内核转发（仅网关场景）**：如果 Linux 主机兼作局域网透明网关，需启用 `net.ipv4.ip_forward = 1` 并确保防火墙 `forward` 链允许受信任的局域网网段转发。

下面给出一段**脱敏后的 `nftables` TPROXY 逻辑骨架与远程 SSH 防失联演练要点**（仅用于理解核心钩子与防循环逻辑，实际生产落地需结合您的代理内核文档核对实际监听端口与 `routing-mark` 数值）：

```text
# 策略路由配套命令（将带有 fwmark 0x1 的数据包送入本机回环栈供 TPROXY 接收）
# ip rule add fwmark 0x1 table 100
# ip route add local 0.0.0.0/0 dev lo table 100

table inet proxy_tproxy {
    set local_v4 {
        type ipv4_addr
        flags interval
        elements = {
            0.0.0.0/8, 10.0.0.0/8, 100.64.0.0/10, 127.0.0.0/8,
            169.254.0.0/16, 172.16.0.0/12, 192.168.0.0/16, 224.0.0.0/4, 240.0.0.0/4
        }
    }

    chain prerouting {
        type filter hook prerouting priority mangle; policy accept;
        # 放行局域网与保留网段，避免内网管理流量与 SSH 掉线
        ip daddr @local_v4 return
        # 放行代理内核自身打标后的加密出站连接（防回环死循环）
        meta mark 0xff return
        # 对其余 TCP/UDP 流量打标并透明重定向至代理内核 TPROXY 监听端口（示例 7893）
        meta l4proto { tcp, udp } tproxy ip to 127.0.0.1:7893 meta mark set 0x1 accept
    }

    chain output {
        type route hook output priority mangle; policy accept;
        ip daddr @local_v4 return
        # 专用低权限用户 proxycore 发出的出站连接直接放行，彻底杜绝路由死循环
        meta skuid "proxycore" return
        meta mark 0xff return
        meta l4proto { tcp, udp } meta mark set 0x1 accept
    }
}
```

> [!WARNING]
> **远程 SSH 调试防火墙防失联守则**：在远端无桌面 Linux 服务器上实验加载自定义 `nftables` 透明代理表之前，强烈建议先用 `systemd-run --on-active=180s nft delete table inet proxy_tproxy` 挂载一个 3 分钟自动清理定时任务。只要您在测试通过前没有手动取消该定时任务，即便规则写错把当前 SSH 会话踢断，3 分钟后系统也会自动删除实验表恢复网络连通，避免被迫前往机房或通过带外控制台救场。

---

## 四、生产级脱敏配置与部署模板库（复制即用）

以下全部配置模板均遵循最小权限原则，统一采用本地回环代理地址 `127.0.0.1:7890` 与 RFC 2606 保留测试域名 `example.invalid`。在实际部署前，请将端口号替换为您客户端实际监听的混合端口。

### 模板 1：最小权限 `systemd` 托管服务单元（告别 root 裸跑）

在无桌面服务器或需要开机后台自启的桌面机上，强烈建议创建专用低权限系统账号来运行代理核心（以 `/usr/local/bin/proxy-core` 为占位二进制路径，您可替换为官方核验后的 `mihomo` 或 `sing-box` 路径）：

```bash
# 1. 创建无登录 Shell 的专用低权限系统用户与配置目录
sudo useradd --system --no-create-home --shell /usr/sbin/nologin proxycore
sudo mkdir -p /etc/proxy-core /var/lib/proxy-core
sudo chown -R proxycore:proxycore /etc/proxy-core /var/lib/proxy-core
sudo chmod 750 /etc/proxy-core /var/lib/proxy-core
```

创建服务单元文件 `/etc/systemd/system/proxy-core.service`：

```ini
[Unit]
Description=Least-Privilege Proxy Core Service
Documentation=https://docs.example.invalid/proxy-core
After=network-online.target nss-lookup.target
Wants=network-online.target

[Service]
Type=simple
User=proxycore
Group=proxycore
WorkingDirectory=/var/lib/proxy-core

# 按需替换为实际内核启动命令（示例为通用参数结构）
ExecStart=/usr/local/bin/proxy-core -d /etc/proxy-core -f /etc/proxy-core/config.yaml
ExecReload=/bin/kill -HUP $MAINPID

# 最小权限核心：仅授予 TUN/TPROXY 所需的 CAP_NET_ADMIN 与低位端口绑定所需的 CAP_NET_BIND_SERVICE
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE

# 文件系统与进程沙箱加固
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/var/lib/proxy-core /etc/proxy-core
LimitNOFILE=1048576

Restart=on-failure
RestartSec=5s

[Install]
WantedBy=multi-user.target
```

加载并验证服务安全边界与运行状态：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now proxy-core.service
sudo systemctl status proxy-core.service --no-pager

# 确认进程以非 root 用户运行且仅持有预期能力位
ps -eo user,group,pid,comm | grep proxy-core
systemd-analyze security proxy-core.service | tail -n 5
```

### 模板 2：Shell 终端环境变量一键开关函数（大小写双写防踩坑）

将以下函数追加至 `~/.bashrc` 或 `~/.zshrc` 中。需要终端走代理时执行 `proxy_on`，结束调试执行 `proxy_off`，避免污染常驻环境：

```bash
# 终端代理按需开关（端口 7890 请按客户端实际混合端口调整）
proxy_on() {
  local proxy_http="http://127.0.0.1:7890"
  local proxy_socks="socks5h://127.0.0.1:7890"
  local bypass_list="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local,.internal,.example.invalid"

  export http_proxy="$proxy_http"
  export https_proxy="$proxy_http"
  export all_proxy="$proxy_socks"
  export no_proxy="$bypass_list"

  export HTTP_PROXY="$proxy_http"
  export HTTPS_PROXY="$proxy_http"
  export ALL_PROXY="$proxy_socks"
  export NO_PROXY="$bypass_list"

  echo "[OK] 终端代理已开启 -> $proxy_http (SOCKS5H: $proxy_socks)"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy no_proxy
  unset HTTP_PROXY HTTPS_PROXY ALL_PROXY NO_PROXY
  echo "[OK] 终端代理环境变量已全部清空"
}

proxy_status() {
  env | grep -iE '^(http|https|all|no)_proxy=' || echo "当前终端未设置任何代理环境变量"
}
```

### 模板 3：包管理器（apt / dnf / pacman）、Docker 与 Git 精准代理配置

**1. Debian / Ubuntu `apt` 独立代理配置文件**

切忌直接修改主配置，推荐写入独立的 `/etc/apt/apt.conf.d/95proxy.conf`（随时删文件即可回滚，且不受 `sudo` 重置环境变量影响）：

```text
Acquire::http::Proxy "http://127.0.0.1:7890/";
Acquire::https::Proxy "http://127.0.0.1:7890/";
# 针对本地私有镜像源可单独强制直连
Acquire::http::Proxy::mirror.corp.example.invalid "DIRECT";
```

**2. Fedora / RHEL `dnf` 代理配置**

在 `/etc/dnf/dnf.conf` 的 `[main]` 段按需加入，或仅在单次更新时通过参数传入，避免平时关闭代理后导致离线报错：

```ini
# 方式 A：持久化写入 /etc/dnf/dnf.conf 的 [main] 段（仅建议常驻代理环境使用）
# proxy=http://127.0.0.1:7890

# 方式 B（推荐）：单次命令行按需指定，不污染全局配置
# sudo dnf --setopt=proxy=http://127.0.0.1:7890 check-update
```

**3. Arch Linux `pacman` 代理调用要点**

`sudo` 默认开启 `env_reset` 会剥离当前用户的代理变量。若希望临时让 `pacman` 经代理拉取包，可使用显式传参（比永久修改 `sudoers` 更安全）：

```bash
sudo env http_proxy="http://127.0.0.1:7890" https_proxy="http://127.0.0.1:7890" pacman -Syu
```

**4. Docker 守护进程（`dockerd`）镜像拉取代理 drop-in**

Linux 研发中最常见的误区是「终端配了 `https_proxy`，为什么 `docker pull` 还是超时」。原因是 `docker pull` 由后台守护进程 `dockerd` 发起，而非当前终端进程！正确做法是为 `docker.service` 创建 systemd drop-in 覆盖文件 `/etc/systemd/system/docker.service.d/http-proxy.conf`：

```ini
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7890"
Environment="HTTPS_PROXY=http://127.0.0.1:7890"
Environment="NO_PROXY=localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,registry.corp.example.invalid"
```

生效与验证命令：

```bash
sudo systemctl daemon-reload
sudo systemctl restart docker
# 验证 dockerd 确实已加载代理环境变量
sudo systemctl show --property=Environment docker
```

> [!TIP]
> **区分拉取镜像与容器内构建**：上述 `dockerd` drop-in 仅作用于 `docker pull`/`docker push` 阶段；如果需要在 `docker build` 或容器运行内部也访问代理，且使用默认桥接网络，容器内的 `127.0.0.1` 指向的是容器自己而非宿主机，此时需在 `~/.docker/config.json` 或构建参数 `--build-arg` 中结合宿主机网桥地址及客户端「允许局域网连接」与防火墙最小放行策略进行配置，切勿对公网开放无鉴权代理端口。

**5. Git 精准按域名走代理（HTTP 与 SSH 双方案）**

不建议对 Git 设置无差别的全局代理（容易拖慢公司内网 GitLab），推荐按目标域名精确绑定：

```bash
# 仅针对指定远程托管域名走 HTTPS 代理（其余内网仓库保持直连）
git config --global http.https://git.example.invalid.proxy http://127.0.0.1:7890

# 清理该域名代理配置
git config --global --unset http.https://git.example.invalid.proxy
```

若使用 SSH 协议克隆仓库，可在 `~/.ssh/config` 中按 `Host` 精准启用 SOCKS5 隧道（需确保本机已安装 `openbsd-netcat` 或 `socat`）：

```text
Host git.example.invalid
    HostName git.example.invalid
    User git
    Port 22
    ProxyCommand nc -X 5 -x 127.0.0.1:7890 %h %p
```

**6. 常见研发工具代理生效边界与本地监听安全加固**

除包管理器与 Docker 外，Linux 开发者日常还会高频接触语言包管理器与沙箱打包生态。不同工具对代理变量的遵循程度并不一致，提前核对以下对照表可以避免反复试错：

| 研发工具或运行生态 | 默认代理读取方式 | 常见失效陷阱与安全建议 |
|---|---|---|
| `pip` / `uv` / `poetry` | 遵循小写与大写 `HTTPS_PROXY` 及 `NO_PROXY` | 若同时配置了企业私有 PyPI 源，必须把私有源域名写入 `NO_PROXY`，否则内网依赖安装会经代理绕路失败 |
| `npm` / `pnpm` / `yarn` | 遵循环境变量或 `~/.npmrc` 内 `proxy`/`https-proxy` | 若曾手动执行过 `npm config set proxy`，关闭终端环境变量后 `npm` 仍会继续读取旧地址并报错，排障时需执行 `npm config list` 核查 |
| `go` (`go get` / `go mod`) | 遵循 `HTTPS_PROXY`、`NO_PROXY` 及 `GOPROXY` | 优先通过 `GOPRIVATE` 排除内部私有代码仓库，避免私有模块路径泄漏至外部公共代理模块服务器 |
| `snap`（Ubuntu 商店） | 由后台 `snapd` 守护进程发起，完全无视终端变量 | 必须通过 `sudo snap set system proxy.http=...` 与 `proxy.https=...` 显式配置，取消时执行 `sudo snap unset system proxy.http proxy.https` |
| `flatpak` | 遵循当前用户会话环境变量 | 若通过桌面图形软件中心触发更新，需确保桌面系统代理或会话级环境变量已同步生效 |

同时必须牢记**本地监听安全边界**：在笔记本电脑或公网云主机上，代理客户端或内核的混合端口与控制面板端口（如 `7890`、`9090`）默认应严格绑定在 `127.0.0.1`，**严禁在无认证鉴权的情况下开启「允许局域网连接（绑定 `0.0.0.0`）」并接入公共 Wi-Fi 或暴露公网安全组**。这不仅会让同一热点下的任意陌生设备借用您的节点流量，还会直接暴露外部控制接口导致配置被篡改。若确需在无桌面服务器远程管理 Web UI（例如 v2rayA 或 Mihomo 外部控制台），最安全的工程做法是保持服务端仅监听 `127.0.0.1`，再从个人电脑通过 SSH 本地端口转发（`ssh -N -L 127.0.0.1:19090:127.0.0.1:9090 user@server.example.invalid`）加密映射后在本地浏览器访问。

### 模板 4：`journalctl` 日志审计与脱敏导出命令

向社区或技术支持求助前，严禁直接整份复制含订阅链接、节点域名或认证密钥的原始日志。使用以下命令精准截取最近 15 分钟报错并自动脱敏：

```bash
# 实时追踪自定义代理服务日志
sudo journalctl -u proxy-core.service -f -n 50 --no-pager

# 导出最近 15 分钟告警及以上日志，并对常见敏感字段做基础脱敏占位
sudo journalctl -u proxy-core.service --since "15 minutes ago" -p warning --no-pager \
  | sed -E 's#(https?://)[^/[:space:]]+#\1redacted.example.invalid#g; s#(token|password|uuid|key)=[^&[:space:]]+#\1=REDACTED#gi'
```

---

## 五、标准部署 SOP、验证闭环与 60 秒干净清理回滚方案

### 1. 六步标准化部署 SOP（桌面与服务器通用）

1. **基线体检（Pre-flight）**：运行第一章只读体检脚本，确认 CPU 架构、运行库版本、`/dev/net/tun` 与端口冲突状态；若发现 7890 等目标端口已被旧进程占用，先查阅 [客户端启动排查](/diagnosis/client-startup/) 清理僵尸进程。
2. **官方资产核验**：从客户端官方 GitHub Release 或发行版官方源获取安装包，校验 SHA256；切勿从第三方聚合下载站或未署名网盘下载 Linux 安装包。
3. **订阅格式匹配**：根据机场套餐实际提供的格式（Clash YAML、sing-box JSON 或节点 URI）导入对应客户端；若导入报格式错误或 HTTP 403/502，详见 [订阅失败排查](/diagnosis/subscription-failed/) 与 [订阅格式对照](/guides/subscription-formats/)。
4. **先测纯本地回环出站（不开 TUN、不开系统代理）**：启动客户端或 `systemd` 服务后，仅开启本地混合端口（如 `127.0.0.1:7890`），在终端执行下方的「四项硬性验证」第 1、2 步，确保内核本身与远端节点握手通畅。
5. **按需分层启用流量接管**：桌面用户先开 GUI 系统代理 + `proxy_on` 函数；确有全局需求再开 TUN 并核对排除网段；服务器仅按需配置 `dockerd`/`apt`/`git` 独立代理或规范部署 `nftables` TPROXY。
6. **重启持久化回归验证**：执行一次重启或注销重新登录，确认服务正常拉起、本地 DNS 解析无延迟异常且内网/容器通信不受影响。

### 2. 四项硬性上线验证命令（可逐条复制）

```bash
# 验证 1：确认代理内核仅监听预期端口（如本地使用应优先绑定 127.0.0.1 而非 0.0.0.0 暴露公网）
ss -lntp | grep -E ':(7890|7891|10808|2017)\b'

# 验证 2：先测直连基线，再绕开系统代理直接走本地端口测试远端转发连通性
curl --noproxy '*' -sS -I --max-time 6 https://direct.example.invalid/health
curl -x http://127.0.0.1:7890 -sS -I --max-time 10 https://connectivity.example.invalid/generate_204

# 验证 3：若开启 TUN 或 TPROXY，核查策略路由表是否存在重复冲突规则
ip rule show
ip route show table main | head -n 15

# 验证 4：检查系统时钟偏差（VMess / TLS / Reality 对 UTC 时间高度敏感）
timedatectl status | grep -E 'Local time|Universal time|System clock synchronized'
```

### 3. 60 秒干净卸载与断网安全回滚 SOP

当调试 TUN 模式、TPROXY 防火墙规则或自定义 DNS 导致整台 Linux 主机断网、终端卡死或内网失联时，严格按以下 5 个步骤顺序回滚，即可无损恢复初始直连状态：

```bash
# 步骤 1：停止并禁用自定义代理服务（桌面端请同时彻底退出 GUI 客户端进程）
sudo systemctl disable --now proxy-core.service 2>/dev/null || true
sudo systemctl disable --now v2raya.service 2>/dev/null || true

# 步骤 2：清空当前终端环境变量，并将 GNOME 桌面系统代理复位为 none
unset http_proxy https_proxy all_proxy no_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY NO_PROXY
command -v gsettings >/dev/null && gsettings set org.gnome.system.proxy mode 'none' 2>/dev/null || true

# 步骤 3：移除可能残留的独立代理配置文件（apt 与 dockerd）并重载守护进程
sudo rm -f /etc/apt/apt.conf.d/95proxy.conf
sudo rm -f /etc/systemd/system/docker.service.d/http-proxy.conf
sudo systemctl daemon-reload
systemctl is-active docker >/dev/null 2>&1 && sudo systemctl restart docker

# 步骤 4：检查并清理残留 TUN 接口或自定义代理 nftables 表（执行前先核对表名）
ip link show | grep -iE 'tun|utun|meta|sing' || echo "未发现残留虚拟网卡"
# 如确认存在自定义代理 nft 表（例如 table inet proxy_tproxy），可按实际表名删除：
# sudo nft delete table inet proxy_tproxy

# 步骤 5：恢复 systemd-resolved 原生解析并验证基础直连恢复
sudo rm -f /etc/systemd/resolved.conf.d/no-stub.conf
sudo systemctl restart systemd-resolved 2>/dev/null || true
curl --noproxy '*' -sS -I --max-time 6 https://direct.example.invalid/health
```

---

## 六、Linux 高频疑难排障手册（AppImage、Wayland 托盘、systemd-resolved 与容器冲突）

Linux 平台上的连接故障，超过半数并非节点本身问题，而是发行版桌面组件、系统解析器或容器网络栈与代理软件之间的兼容性摩擦。遇到具体报错时可直接按下表检索定位；若涉及通用远端握手超时或协议错误，请配合查阅 [连接超时排查](/diagnosis/connection-timeout/) 与 [故障排障总览](/diagnosis/)：

| 序号 | 典型故障现象 / 报错原文 | 底层技术根因 | 精准诊断命令 | 推荐工程修复方案 |
|---:|---|---|---|---|
| 1 | 运行 AppImage 报错 `dlopen(): error loading libfuse.so.2` | Ubuntu 22.04/24.04 默认仅预装 FUSE3，而多数 AppImage 运行时依赖 FUSE2 | `ldconfig -p \| grep libfuse` | 切勿执行 `apt install fuse`（可能连带卸载桌面）！Ubuntu 24.04 安装 `libfuse2t64`（22.04 安装 `libfuse2`），或直接执行 `./app.AppImage --appimage-extract` 解包运行 |
| 2 | Wayland 桌面启动图形客户端后右上角无托盘图标，或关闭主窗口即彻底退出 | GNOME 默认屏蔽传统系统托盘；部分 Tauri/Electron 应用缺少 StatusNotifier 支持 | `echo "$XDG_SESSION_TYPE" "$XDG_CURRENT_DESKTOP"` | GNOME 安装启用 `gnome-shell-extension-appindicator` 扩展并重新登录会话；核对客户端设置中是否勾选「关闭窗口最小化到托盘」 |
| 3 | Tauri / WebKitGTK 桌面客户端在 Wayland + 独显环境下启动白屏或闪退 | WebKitGTK 硬件加速 DMABUF 渲染器与部分显卡驱动在 Wayland 合成器下存在兼容缺陷 | 在终端直接运行客户端二进制查看 stderr 图形报错 | 临时在终端前缀 `WEBKIT_DISABLE_DMABUF_RENDERER=1` 启动验证；确认生效后再写入用户级 `.desktop` 启动器覆盖文件 |
| 4 | 启动代理内核 DNS 模块报错 `listen udp 127.0.0.1:53: bind: address already in use` | 系统自带的 `systemd-resolved` 已占用 `127.0.0.53:53` 或本地运行了 `dnsmasq` | `sudo ss -lnup 'sport = :53'` | 桌面机首选将代理内核 DNS 改听高位端口（如 `1053`）；仅当作为专用网关确需占用 53 端口时，通过 `/etc/systemd/resolved.conf.d/no-stub.conf` 设置 `DNSStubListener=no` 并妥善接管 `/etc/resolv.conf` |
| 5 | 开启 TUN 模式后，本机 Docker 容器无法互访或无法解析内部服务名 | Fake-IP 虚拟网段或 TUN 默认路由把 `docker0`/`br-*` 网桥流量错误吸入代理，或内核 `rp_filter` 丢弃非对称回包 | `ip route show; sysctl net.ipv4.conf.all.rp_filter` | 在代理配置 TUN 段落排除 `docker0`、`br-*` 及容器子网；将容器内部域名加入 `fake-ip-filter` 直连白名单；必要时核查反向路径过滤参数 |
| 6 | 终端 `curl` 走代理正常，但 `sudo apt update` 或 `sudo pacman -Syu` 依然超时 | `sudo` 默认安全策略 `env_reset` 会清空当前 Shell 的 `http_proxy`/`https_proxy` | `sudo env \| grep -i proxy` | 按第四章模板为 `apt` 编写 `/etc/apt/apt.conf.d/95proxy.conf`，或为 `dnf`/`pacman` 使用命令行显式传参，不建议宽泛放开全局 `sudoers` |
| 7 | 运行客户端或核心报错 `version 'GLIBC_2.38' not found` | 目标二进制在较新发行版编译，而当前 Debian/Ubuntu LTS 或企业版 Linux 的 glibc 版本过低 | `ldd --version \| head -n 1` | 优先查找官方是否提供静态编译版（如 `musl` 或低 glibc 兼容构建）、使用官方容器镜像运行，或在评估兼容性后升级宿主机 LTS 版本 |
| 8 | Windows 与 Linux 双系统切换后，所有 VMess/TLS/Reality 节点全部握手失败 | Windows 默认把主板 RTC 硬件时钟设为本地时间，Linux 默认视为 UTC，导致切换后时钟偏差达数小时 | `timedatectl status` | 启用 NTP 自动校时（`sudo timedatectl set-ntp true`），并统一双系统硬件时钟基准，确保与标准 UTC 偏差小于 30 秒 |

### `systemd-resolved` 53 端口冲突的双方案安全取舍

在 Linux 上处理 53 端口冲突时，**不要粗暴执行 `systemctl stop systemd-resolved` 后直接手动覆盖 `/etc/resolv.conf`**——这会导致 NetworkManager 切换 Wi-Fi、接入企业 VPN 或连接咖啡馆认证门户（Captive Portal）时彻底失去动态 DNS 同步能力。
- **方案 A（推荐用于个人桌面机）**：保持 `systemd-resolved` 原样运行，将代理核心内置 DNS 监听端口改为 `127.0.0.1:1053`（或仅在开启 TUN 时由虚拟网卡接管 DNS 劫持），零改动系统网络栈，随时关闭客户端立刻无痕恢复。
- **方案 B（仅用于无桌面专用网关）**：创建 `/etc/systemd/resolved.conf.d/no-stub.conf`，写入 `[Resolve]` 与 `DNSStubListener=no` 后重启 `systemd-resolved`，释放 `53` 端口交由网关代理内核或 `dnsmasq` 统一承接，同时确保服务停止脚本具备自动恢复上游解析的回滚保障。

### Linux 桌面代理与企业 VPN（WireGuard / Tailscale / OpenVPN）共存避坑

许多 Linux 工程师既需要连接公司内网 VPN 或私有组网（如 WireGuard、OpenVPN、Tailscale），又需要同时运行日常代理客户端。两者一旦同时开启虚拟网卡，极易出现**路由优先级争抢**与**内网域名解析劫持**。共存部署应遵循三条隔离铁律：

1. **优先采用「企业 VPN 管三层网卡 + 代理客户端走本地端口」组合**：在连接公司 VPN 期间，尽量关闭代理客户端的 TUN 模式，改为仅开启本地混合端口（`127.0.0.1:7890`）配合浏览器分流扩展或终端 `proxy_on` 函数。这样两个工具彻底运行在不同层级，零路由冲突。
2. **必须双开 TUN 时严格划分排除网段与接口**：将企业 VPN 的虚拟接口（如 `wg0`、`tun0`、`tailscale0`）以及分配的私网地址段（例如 Tailscale 使用的 CGNAT 网段 `100.64.0.0/10`、企业内网 `10.0.0.0/8`）显式加入代理客户端的 TUN `route-exclude-address` 与直连规则，防止内网数据包被错误送往公网代理节点。
3. **隔离私有 DNS 与 MagicDNS**：如果同时使用 Tailscale MagicDNS（监听在 `100.100.100.100`）或企业内网 DNS，务必在代理内核的 `nameserver-policy` 中把企业内网后缀（如 `+.corp.example.invalid`）与 `.ts.net` 指定回内网 DNS 解析，并把这些域名写入 `fake-ip-filter` 白名单，防止 Fake-IP 把内网域名替换成无效虚拟地址导致内网系统打不开。

---

## 七、按角色分层的 Linux 落地核查清单

不同 Linux 使用者在稳定性边界、权限模型与故障容忍度上要求完全不同。在正式投入日常使用前，请对照您所属的角色逐项打勾复核：

### 角色 A：Ubuntu / Fedora / Arch 个人桌面开发者
- [ ] 已通过 `uname -m` 与 `ldd --version` 核对架构与运行库，从客户端官方 GitHub Release 或已审阅的 AUR 渠道完成安装。
- [ ] 已测试桌面 GUI 系统代理（浏览器）与终端按需代理函数（`proxy_on` / `proxy_off`）双双正常工作，且 `no_proxy` / `NO_PROXY` 均已排除本地回环及内网开发网段。
- [ ] 已为 Git 按域名精准配置代理，避免污染公司内网代码仓库直连。
- [ ] 如使用 Ubuntu 22.04/24.04 AppImage 或 GNOME Wayland，已安全补齐 `libfuse2t64`（或解包运行）及 AppIndicator 托盘扩展，未误删系统 `fuse3`。
- [ ] 如开启 TUN 模式，已排除 `docker0` / `tailscale0` / `wg0` 接口并验证本地容器与企业内网可同时正常访问。
- [ ] 熟悉 60 秒回滚步骤，客户端异常退出后能快速复位 GNOME/KDE 系统代理设置。

### 角色 B：Docker / CI-CD / 研发测试服务器运维人员
- [ ] 未在无桌面服务器上强行安装桌面环境，已选用最小权限 `systemd` 托管核心或独立 Web 守护进程。
- [ ] 服务进程运行于专用无登录用户（如 `proxycore`），通过 `AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE`、`NoNewPrivileges=true` 与 `ProtectSystem=strict` 完成沙箱收口。
- [ ] 代理监听地址严格绑定在 `127.0.0.1` 或受防火墙精确白名单保护的私有内网地址，绝未向公网 `0.0.0.0` 裸露无鉴权代理端口。
- [ ] 已为 `dockerd` 配置独立 `/etc/systemd/system/docker.service.d/http-proxy.conf` 并验证 `NO_PROXY` 包含内部私有镜像仓库域名。
- [ ] 已为 `apt`/`dnf` 采用独立代理配置片段，确保业务需要下线代理时单文件删除即可无痕恢复。
- [ ] 日志统一归口 `journalctl` 管理，建立脱敏导出习惯，不把真实订阅 Token 写入 Git 仓库或共享工单。

### 角色 C：无桌面 Linux 局域网透明代理网关维护者
- [ ] 已确认宿主机具备双网卡或清晰的单臂旁路由拓扑，且防火墙规则完全基于现代 `nftables`（未混用 `iptables-legacy` 造成规则撕裂）。
- [ ] 已在 `nftables` 中严格落实代理进程出站防死循环标记（`routing-mark` 或专属 UID 放行），并在低负载时段完成压力与回环校验。
- [ ] 已妥善处理 53 端口归属与本地 DNS 链条，关闭或隔离不必要的公网端口暴露。
- [ ] 已配置 `systemd` 异常自动拉起（`Restart=on-failure`）与合理的 `LimitNOFILE` 文件描述符上限，防止高并发连接耗尽句柄。
- [ ] 已留存干净的基准网络与防火墙配置备份，确保透明代理故障时可在 1 分钟内切回网关直通转发而不影响局域网基础联网。
