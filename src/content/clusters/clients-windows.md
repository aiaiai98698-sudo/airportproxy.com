---
slugKey: "clients-windows"
sectionTitle: "Windows 10/11 代理客户端底层架构、权限治理与全场景排障工程手册"
sectionSubtitle: "覆盖 x64/ARM64 架构选型、10 款 Windows 收录客户端深度横向对照、服务模式与 Wintun 驱动边界、WSL2 镜像网络联动、PowerShell 运维脚本及 60 秒断网应急回滚 SOP。"
updatedAt: "2026-12-22"
faqs:
  - question: "Windows 10/11 如何准确判断应该下载 x64 还是 ARM64 版本的代理客户端？"
    answer: "在 PowerShell 中运行 `$env:PROCESSOR_ARCHITECTURE` 或查看「系统设置 → 系统 → 系统信息 → 系统类型」。返回 AMD64（64 位操作系统，基于 x64 的处理器）的绝大多数 Intel 与 AMD 电脑应下载 x64/amd64 包；返回 ARM64（如搭载骁龙处理器的 Surface 或 Copilot+ PC）则必须下载 arm64 原生包。尤其在开启 TUN 模式时，Wintun 内核态驱动必须与系统原生架构完全一致，x64 模拟运行无法加载异构驱动。"
  - question: "安装 Clash Verge Rev 或 Clash Nyanpasu 时提示缺少 WebView2 Runtime 怎么办？"
    answer: "基于 Tauri 框架构建的桌面客户端依赖 Windows 内置的 Microsoft Edge WebView2 Runtime 渲染界面。Windows 11 通常已预装，但部分精简版或老旧 Windows 10 镜像可能缺失。只需前往微软官网下载「常青独立安装程序（Evergreen Standalone Installer）」对应架构版本安装，或改用自带完整运行时不依赖 WebView2 的便携包与 FlClash 等方案。"
  - question: "Windows 代理客户端选安装版（Setup/MSI）还是免安装便携版（Portable ZIP）更好？"
    answer: "日常主力机需要开机自启、系统服务模式（Service Mode）与稳定 TUN 虚拟网卡时，优先选官方安装版（Setup/MSI），其注册表项、防火墙路径与服务权限更规整；若需要在多台设备间同步纯配置文件、做多客户端并行测试或避免写入系统程序目录，可选便携版，但便携版切勿解压到 Program Files 等受 UAC 写入限制的目录，否则保存配置和更新 Geo 数据库会报权限拒绝。"
  - question: "在 Windows 上开启 TUN 虚拟网卡，必须一直右键「以管理员身份运行」客户端吗？"
    answer: "不需要，且不推荐长期以管理员权限运行完整图形界面（尤其含浏览器内核的 GUI 会扩大安全攻击面）。正确做法是在客户端内一次性以 UAC 提权安装后台「服务模式（Service Mode）」，让受限的系统服务仅负责托管代理内核与 Wintun 虚拟网卡，日常主界面保持普通用户权限运行，既满足最小权限原则，又不会阻断拖拽文件和剪贴板互通。"
  - question: "杀毒软件或 Windows Defender 报毒拦截代理内核，可以直接关掉 Defender 吗？"
    answer: "绝对不要关闭 Windows Defender 实时保护或卸载系统安全防线。首先应使用 PowerShell 的 Get-FileHash 命令核对安装包的 SHA-256 摘要是否与官方 GitHub Releases 公示值完全一致：若哈希不符，说明文件被篡改应立即删除；若确认是官方原版且因开源 Go/Rust 二进制未购买商业代码签名触发 SmartScreen 或误报，仅在核实来源无误后处理单一路径告警，切勿放开整个 C 盘或关闭云端防护。"
  - question: "Windows 开启系统代理后，为什么 WSL2 里的 git、curl、pip 或 apt 依然连不上网？"
    answer: "Windows 宿主机开启的「系统代理（WinINET）」默认不会自动同步给独立的 Linux 虚拟机网络栈。在 Windows 11 22H2 及以上版本且搭配较新 WSL 时，推荐在用户目录的 `.wslconfig` 中启用 `networkingMode=mirrored` 与 `autoProxy=true` 镜像网络模式，让 WSL2 直接共享宿主机回环网络与代理配置；旧版 Windows 10 则需开启客户端允许局域网连接并在防火墙仅对 WSL 虚拟子网放行代理端口。"
  - question: "公司电脑同时运行 Cisco AnyConnect、WireGuard 或 EasyConnect 企业 VPN 时，怎么避免与代理客户端冲突？"
    answer: "核心铁律是禁止同时开启两个三层虚拟网卡（即企业 VPN 与客户端 TUN 严禁叠加），否则默认路由表互相覆盖会导致全机断网或路由环路。混合办公时建议关闭个人代理客户端的 TUN 模式，必要时仅对特定浏览器使用独立代理端口或系统代理，并将企业内网域名与私有网段（10.0.0.0/8、172.16.0.0/12、192.168.0.0/16）加入直连排除列表；若公司明确禁止第三方代理工具，应严格遵守企业 IT 合规策略。"
  - question: "启动客户端提示 7897、7890 或 10808 端口被占用，如何快速定位并解决？"
    answer: "在 PowerShell 中运行 `Get-NetTCPConnection -LocalPort 7897`（可替换为实际冲突端口）获取 `OwningProcess` PID，再用 `Get-Process -Id <PID>` 查明占用程序。常见原因是上一个代理客户端残留内核进程未退出、多个客户端同时开机自启，或是 Hyper-V/WSL2 动态端口保留区间（excludedportrange）恰好涵盖了该端口。结束冲突进程或在客户端设置中将混合端口修改为未占用的高位端口（如 17897）即可恢复。"
  - question: "不小心强制结束代理客户端，导致整个 Windows 无法打开网页、软件全部断网怎么 60 秒恢复？"
    answer: "这是因为异常退出前客户端来不及撤销写入注册表的 WinINET 代理指针，或 Wintun 虚拟网卡路由仍未释放。立即执行三步恢复：先按 Win+I 打开「网络和 Internet → 代理」关闭手动代理服务器开关（或在 PowerShell 清除 Registry ProxyEnable）；再检查网络连接中是否残留虚拟网卡并停止代理后台服务；最后运行 `ipconfig /flushdns` 刷新 DNS 缓存即可在 60 秒内恢复本地直连。"
  - question: "本站收录的 10 款 Windows 客户端里，新手、AI 办公和开发者各自最推荐哪一款？"
    answer: "没有绝对唯一的「第一名」，应按机场订阅格式与使用习惯匹配。如果服务商主推 Clash YAML，桌面通用与 AI 办公优先考虑 Clash Verge Rev 或 Clash Party，需要兼顾安卓一致体验可选 FlClash 或 Clash Mi；如果订阅为通用节点 URI、Xray JSON 或需要频繁切换多核心，v2rayN 是最成熟的选择；如果希望多端统一在 sing-box 生态下聚合多订阅，可评估 Hiddify、Karing 或官方 sing-box for Desktop；仅当明确需要 Web 界面远程或后台管理时再考虑 v2rayA。"
---

Windows 10 与 Windows 11 是个人桌面办公、内容创作、全栈开发以及混合内网环境最密集的操作系统，同时也是代理客户端故障率最高的平台——因为 Windows 内部并存着 WinINET 用户级代理、WinHTTP 系统服务级代理、Wintun 三层虚拟网卡、Hyper-V 虚拟交换机、WSL2 隔离网络栈以及企业 VPN 客户端等多套网络子系统。一旦权限边界、端口规划或安全防护策略处理不当，轻则终端与桌面 AI 应用绕过代理，重则触发全机断网或路由环路。本手册基于本站收录的 10 款 Windows 代理客户端档案，提供从系统基线、深度横评、服务与驱动治理到 PowerShell 诊断脚本及 60 秒应急恢复的完整工程方案。所有命令均已脱敏，采用占位域名 `example.invalid` 与本地地址 `127.0.0.1`。

---

## 一、Windows 系统架构、运行库前置条件与分发形态选型

在 Windows 上安装代理客户端，超过三成的「双击打不开」「白屏闪退」或「TUN 开关一点就回弹」，根源并非订阅问题，而是安装前未核实 CPU 架构、桌面运行库与目录写入权限。

### 1. x64（AMD64）与 ARM64 架构判定及驱动陷阱

绝大多数 Intel 酷睿与 AMD 锐龙台式机、笔记本均为 64 位 **x64**（AMD64）架构；但搭载高通骁龙（Snapdragon）芯片的 Surface 与新一代 ARM 笔记本属于 **ARM64** 架构。尽管 Windows 11 on ARM 内置了 Prism 转译层，能够勉强运行部分 x64 用户态界面程序，但**代理客户端一旦涉及 Wintun 虚拟网卡驱动，内核态驱动绝对无法跨架构转译加载**。在 ARM64 电脑上错装 x64 版客户端，系统代理也许能凑合运行，开启 TUN 模式则必然报驱动加载失败。同理，切勿把早就淘汰的 32 位 x86 安装包用在 64 位现代系统上。

### 2. 三大关键运行时依赖核查

不同技术栈开发的 Windows 代理客户端，对系统预装运行库有明确依赖，提前核查可避免首次启动报错：

| 运行时组件 | 涉及典型客户端 | 缺失时的常见报错现象 | 正规处理方式 |
|---|---|---|---|
| Microsoft Edge WebView2 Runtime | [Clash Verge Rev](/clients/clash-verge-rev/)、[Clash Nyanpasu](/clients/clash-nyanpasu/) 等 Tauri 框架桌面端 | 安装时弹窗提示缺少 WebView2、主界面长期白屏或渲染崩溃 | Windows 11 通常自带；Windows 10 请从微软官网安装对应架构的 Evergreen Standalone Runtime，或选用含固定运行时的官方安装包 |
| Visual C++ Redistributable（VC++ 2015–2022） | Flutter/Electron/C++ 绑定组件客户端（如 [FlClash](/clients/flclash/)、[Hiddify](/clients/hiddify/)、[Clash Party](/clients/clash-party/) 等） | 启动弹窗提示缺少 `VCRUNTIME140.dll` 或 `MSVCP140.dll` | 仅从微软官方支持页安装与架构匹配的 `vc_redist.x64.exe` 或 `vc_redist.arm64.exe`，严禁去第三方 DLL 下载站单独拷文件 |
| .NET Desktop Runtime | [v2rayN](/clients/v2rayn/)（非自包含版本） | 双击无反应或提示「必须安装 .NET 桌面运行时」 | 从官方 Release 页核对是否下载了 `SelfContained` 自包含整合包；若下载轻量包，则按提示从微软官网补装对应主版本 .NET Desktop Runtime |

### 3. 安装版（Setup / MSI）vs 免安装便携版（Portable ZIP）对比矩阵

| 对比维度 | 官方安装版（Setup.exe / .msi） | 免安装便携版（Portable.zip） | 工程选型建议 |
|---|---|---|---|
| 默认安装与数据目录 | 程序位于 `Program Files` 或 `AppData\Local`，配置存于用户 `AppData\Roaming` | 程序与配置通常同目录（取决于具体客户端便携标记） | 便携版**绝不可**解压在 `C:\Program Files\` 下，建议放在 `D:\Tools\ProxyClient\` 等无 UAC 写入限制的纯英文路径 |
| 服务模式（Service Mode）与 TUN | 路径固定，注册 Windows 服务与更新覆盖最稳定 | 移动文件夹路径后，已注册的服务指向会失效导致 TUN 无法启动 | 长期依赖 TUN 虚拟网卡的主力电脑，强烈优先使用安装版 |
| 升级与清理干净度 | 通过「设置 → 应用」标准卸载，部分客户端支持内置更新检测 | 覆盖二进制文件即可升级，适合快速回退到旧版内核 | 研发与排障人员并行对比多款客户端时，便携版最方便隔离环境 |
| 多机迁移与备份 | 需手动定位 `%APPDATA%` 下的配置目录进行导出 | 打包整个目录即可带走（注意清理敏感日志与缓存） | 无论哪种形态，**切勿把含真实订阅 Token 的整个目录同步到公共云盘** |

### Windows 安装前系统基线自检 SOP

- **前置条件**：已登录具备标准用户权限的 Windows 10（建议 21H2 及以上）或 Windows 11 桌面账户；如计划使用 TUN 模式，需确保拥有本地管理员 UAC 审批权限。
- **操作步骤**：
  1. 按 `Win + X` 打开「终端（PowerShell）」，执行下方只读检测命令确认系统版本、CPU 架构及 WebView2 安装状态。
  2. 检查系统时间与时区是否已开启「自动设置时间」（系统时间与标准 UTC 偏差超过 90 秒会导致 VMess 与部分 TLS 握手鉴权失败）。
  3. 检查当前系统「设置 → 网络和 Internet → 代理」中是否已存在其他残留代理软件写入的地址，若有先记录并关闭。
- **验证方法**：PowerShell 清晰输出 `AMD64` 或 `ARM64` 架构标识，时间误差在数秒内，且无未知后台代理进程运行。
- **回滚与止损步骤**：本阶段为纯只读信息采集，不修改任何系统注册表与网络配置；若发现公司域控组策略锁死了代理设置或禁止安装未知程序，应立即停止个人安装尝试并咨询企业 IT 部门。

```powershell
# Windows 系统基线只读自检脚本（脱敏）
Write-Host "=== 1. 操作系统与 CPU 架构 ===" -ForegroundColor Cyan
Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, OSArchitecture
Write-Host "环境变量架构标识: $env:PROCESSOR_ARCHITECTURE"

Write-Host "`n=== 2. 检查 Edge WebView2 Runtime ===" -ForegroundColor Cyan
$wv2Keys = @(
  "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}",
  "HKCU:\Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"
)
foreach ($k in $wv2Keys) {
  if (Test-Path $k) {
    $ver = (Get-ItemProperty $k).pv
    Write-Host "已检测到 WebView2 Runtime 版本: $ver ($k)" -ForegroundColor Green
  }
}

Write-Host "`n=== 3. 当前系统时间（UTC） ===" -ForegroundColor Cyan
(Get-Date).ToUniversalTime().ToString("yyyy-MM-dd HH:mm:ss 'UTC'")
```

---

## 二、10 款 Windows 收录客户端深度特性横向对比

本站 `clients.json` 共收录 10 款支持 Windows 平台的官方开源与社区客户端，涵盖 Mihomo、Xray/多核心以及 sing-box 三大技术阵营。切忌仅凭「界面好看」或网传「某某客户端速度更快」做决定——在同一硬件与同一订阅节点下，转发吞吐主要受底层内核协议实现与本地线路影响，客户端选型的真正分水岭在于**订阅格式契合度、配置覆写能力、服务模式成熟度以及多设备生态一致性**。

| 客户端档案 | 核心引擎 | 原生配置格式 | 界面技术与形态定位 | 系统代理 / TUN 特征 | 核心优势与典型适用边界 |
|---|---|---|---|---|---|
| [Clash Verge Rev](/clients/clash-verge-rev/) | Mihomo (Clash.Meta) | Clash YAML | Tauri 桌面原生轻量壳 | 系统代理＋独立 Service Mode TUN | 综合均衡度最高；支持合并覆写、脚本覆写、规则集可视化；Windows 10/11 日常主力首选之一 |
| [v2rayN](/clients/v2rayn/) | Xray-core、sing-box、Mihomo | Xray JSON、sing-box JSON、节点 URI | .NET 桌面多核心管理端 | 系统代理＋集成 sing-box/Mihomo TUN | 多核心切换与批量节点测延/分组能力极强；最适合纯 URI 订阅、自建 VLESS/Reality 及开发者 |
| [FlClash](/clients/flclash/) | Mihomo (Clash.Meta) | Clash YAML | Flutter 跨平台统一界面 | 系统代理＋服务/提权 TUN | Windows、macOS、Android、Linux 四端操作逻辑一致；适合不想在电脑和安卓间切换两套工具的用户 |
| [Clash Nyanpasu](/clients/clash-nyanpasu/) | Mihomo (Clash.Meta)、Clash-rs | Clash YAML | Tauri 桌面增强客户端 | 系统代理＋服务模式 TUN | 主打桌面配置链增强与多核心管理（含 Rust 生态 Clash-rs 探索）；适合从旧 Clash 深度迁移的进阶玩家 |
| [Clash Party](/clients/clash-party/) | Mihomo (Clash.Meta) | Clash YAML | Electron 现代化桌面壳 | 系统代理＋内核服务 TUN | 原名 Mihomo Party，配置项图形化呈现极其细致（DNS、覆写、子规则开箱即调），上手门槛低 |
| [Clash Mi](/clients/clash-mi/) | Mihomo (Clash.Meta) | Clash YAML | 跨五端统一轻量图形界面 | 系统代理＋跨平台一致 TUN | 覆盖含 iOS 在内的五大平台；适合希望 Windows 与苹果手机共用同一套轻量 Mihomo 交互的用户 |
| [Hiddify](/clients/hiddify/) | sing-box（资料亦提 Xray） | sing-box JSON、Clash YAML、节点 URI | Flutter 五端跨平台应用 | 系统代理＋TUN 虚拟网卡 | 对多种订阅格式兼容性极宽，界面极简直观，适合跨设备新手与 sing-box 多协议尝鲜 |
| [Karing](/clients/karing/) | sing-box | sing-box JSON、Clash YAML、节点 URI | Flutter 五端跨平台应用 | 系统代理＋规则分流 TUN | 强调多订阅合并管理与 Clash/sing-box 规则双兼容，适合同时维护多个机场订阅的跨端用户 |
| [sing-box for Desktop](/clients/sing-box-desktop/) | sing-box | sing-box JSON | SagerNet 官方桌面图形入口 | 遵循 sing-box 官方原生入站与 TUN | 与官方核心版本步调最一致，无第三方魔改语义；但要求用户或机场提供严格合规的原生 sing-box JSON |
| [v2rayA](/clients/v2raya/) | V2Ray / Xray-core | 节点 URI、Xray JSON | 后台服务＋浏览器 Web UI | 本地端口/系统代理为主（透明代理以 Linux 为主场） | 适合习惯统一 Web 控制台或需要局域网内其他设备通过浏览器管理代理的进阶场景；Windows 桌面日常不如原生 GUI 顺手 |

### 三大阵营在 Windows 上的精细选型决策

1. **Mihomo 五强怎么挑**（Clash Verge Rev vs FlClash vs Clash Party vs Clash Nyanpasu vs Clash Mi）：
   - 如果你的首要诉求是**长期稳态运行、低内存占用与成熟的 Service Mode TUN 支撑**，[Clash Verge Rev](/clients/clash-verge-rev/) 往往是最稳妥的起点；
   - 如果你希望把 DNS 参数、Fake-IP 过滤、覆写脚本与代理组全部通过直观图形开关完成而不碰 YAML 文本，[Clash Party](/clients/clash-party/) 的引导体验非常友好；
   - 如果你的日常设备是「Windows 电脑 ＋ Android 手机」，希望两端操作逻辑零割裂，[FlClash](/clients/flclash/) 是高契合度方案（下载时请认准迁移后的官方仓库 `concord-net/FlClash`）；
   - 如果你的设备同时包含 Windows 与 iOS，且希望五端全部运行轻量统一的 Mihomo 客户端，可评估 [Clash Mi](/clients/clash-mi/)；
   - 如果你是从旧版 Clash 迁移且热衷于测试多内核（如同时观察 Mihomo 与 Clash-rs 的运行表现），[Clash Nyanpasu](/clients/clash-nyanpasu/) 提供了灵活的桌面扩展框架。

2. **多核心与节点控怎么挑**（v2rayN vs v2rayA）：
   - [v2rayN](/clients/v2rayn/) 是 Windows 生态资历最深的多核心工具。当你的机场主要下发通用 Base64 节点 URI，或者你需要把自建的 VLESS Reality 节点与机场节点混排、按分组精准指定 Xray-core 或 sing-box 核心时，v2rayN 的可控性远高于纯 YAML 客户端。不过注意：在 v2rayN 中开启 TUN 模式通常依赖其内置的 sing-box 或 Mihomo 辅助核心，并需要以对应权限启动。
   - [v2rayA](/clients/v2raya/) 的强项在 Linux 主机与网关透明代理，在 Windows 上它以本地 Web 端口形态运行，适合作为无界面服务端或跨设备远程管理入口，普通单机办公用户无需舍近求远。

3. **sing-box 桌面三驾马车怎么挑**（Hiddify vs Karing vs sing-box for Desktop）：
   - 当你想同时把 Clash 订阅、V2Ray 订阅和 sing-box 订阅聚合在一个窗口内统一分流，[Karing](/clients/karing/) 与 [Hiddify](/clients/hiddify/) 免去了手工改写 JSON 的痛苦；
   - 而 [sing-box for Desktop](/clients/sing-box-desktop/) 更贴近原生工程规范，适合已经具备标准 sing-box JSON 订阅或自建配置模板、希望紧跟官方协议演进的技术用户。务必注意将其与官方发布的纯命令行 `sing-box.exe` 核心程序区分开来。

---

## 三、Windows 服务模式、Wintun 虚拟网卡与权限安全边界治理

理解 Windows 上「系统代理」与「TUN 模式」的底层机制，以及它们与 UAC 权限、Windows Defender、WSL2 和企业 VPN 的交互关系，是彻底告别「开代理就断网」「终端不走代理」的分水岭。

### 1. Windows 双流量接管路径与作用范围

```text
路径 A：系统代理 (System Proxy / WinINET) — 轻量、推荐日常默认
  Chrome / Edge / 支持系统代理的桌面软件
        │ 读取 HKCU\...\Internet Settings (ProxyEnable=1, 127.0.0.1:7897)
        ▼
  客户端本地混合监听端口 (127.0.0.1:7897) ──► 规则分流 ──► 直连 / 境外节点
  [盲区]：PowerShell、Git、curl、WSL2、Docker、UWP 商店应用、部分游戏与桌面 AI 工具常忽略 WinINET

路径 B：虚拟网卡 (TUN / Wintun) — 全局三层接管、需提权服务
  本机全部 IP 流量 (浏览器 + 命令行 + 游戏 + 桌面 AI + UDP/DNS)
        │ Windows 路由表将默认流量导向 Wintun 虚拟适配器 (如 198.18.0.1)
        ▼
  客户端后台提权服务 (Service Mode) 托管核心 ──► 规则分流 ──► 直连物理网卡 / 境外节点
  [风险]：易与企业 VPN 虚拟网卡、Hyper-V 路由或错误 DNS 配置产生冲突
```

### 2. Service Mode（服务模式）与 UAC 最小权限模型

许多旧教程会教用户在快捷方式属性里勾选「以管理员身份运行此程序」，以此让客户端获得创建 Wintun 虚拟网卡与修改系统路由表的权限。**从系统安全与桌面工程角度看，这是一种高风险反模式**：现代客户端的图形界面往往包含 WebView2 或 Chromium 渲染进程，让整个 UI 长期运行在管理员（High Integrity Level）令牌下，不仅会打破 Windows 用户界面特权隔离（UIPI，导致无法从普通资源管理器拖放配置文件到窗口），还会使任何前端渲染漏洞直接升级为系统级提权风险。

**标准合规做法是采用「前后端权限分离」的 Service Mode**：
- 首次启用 TUN 前，在客户端设置页点击「安装服务模式（Install Service）」，通过一次性 UAC 弹窗注册一个仅负责管理内核生命周期的 Windows 服务（例如 Clash Verge Service）。
- 服务就绪后，前端图形界面始终以**普通标准用户权限**运行，仅通过本地 IPC 通道向后台服务下发指令。
- 当不再需要该客户端或准备卸载时，务必先点击「卸载服务（Uninstall Service）」清理后台常驻服务，再执行常规卸载。

### 3. 与 Windows Defender 及防火墙的安全共存 SOP

代理客户端之所以容易在 Windows 上触发 SmartScreen 蓝屏提示或安全软件拦截，核心原因有两个：其一，绝大多数开源项目没有经费每年购买昂贵的 EV 商业代码签名证书；其二，Go 或 Rust 编译出的代理内核二进制特征偶尔会与恶意隧道工具触发启发式碰撞。

**严禁为了省事直接关闭 Windows Defender 实时保护、关闭防火墙或将整个 C 盘加入排除列表**！请严格遵循以下安全共存 SOP：

- **前置条件**：已从官方 GitHub Releases 下载安装包，且准备好官方公示的 SHA-256 哈希值。
- **操作步骤**：
  1. **先验哈希再信软件**：使用第四节的 PowerShell `Get-FileHash` 脚本核对安装包完整性。若哈希不符，立刻判定为恶意文件并删除，绝不放行。
  2. **处理 SmartScreen 提示**：仅当 SHA-256 完全匹配官方值时，在 Windows SmartScreen 弹出「已保护你的电脑」界面点击「更多信息 → 仍要运行」。
  3. **精细配置 Windows 防火墙**：首次启动内核弹出「Windows Defender 防火墙已阻止此应用的某些功能」时，如仅本机使用，只需勾选当前网络类型（家庭/公司受信任局域网勾「专用网络」，咖啡馆/机场等公共 Wi-Fi **切勿**勾选「公用网络」以防局域网端口暴露）。
  4. **内核被误隔离时的最小化处置**：在「Windows 安全中心 → 病毒和威胁防护 → 保护历史记录」中核对被隔离文件的精确路径（必须是你亲手安装且通过哈希校验的内核可执行文件），切勿盲目放行未知临时目录中的随机文件名程序。
- **验证方法**：Windows Defender 实时保护与防火墙均保持「开启」绿灯状态；客户端内核正常监听本地 `127.0.0.1` 端口，外部局域网扫描无法连接未授权端口。
- **回滚与止损步骤**：若放行后发现 CPU 异常飙升、未知外联或安全中心再次针对其他系统进程告警，立即删除曾添加的排除项、断网卸载客户端并执行 Windows Defender 脱机版扫描。

### 4. 与 Hyper-V、Docker Desktop、WSL2 及企业 VPN 的共存架构

在开发与办公混合的 Windows 机器上，多种虚拟化网络栈叠加极易引发隐蔽故障。下表总结了四类典型并存场景的冲突机理与正确治理策略：

| 并存系统/软件 | 典型冲突症状 | 底层根因 | 工程级共存方案 |
|---|---|---|---|
| WSL2（Windows Subsystem for Linux） | Windows 浏览器正常，WSL2 内 `git clone` / `curl` / `apt` 超时或报 `Connection refused` | 传统 NAT 模式下 WSL2 位于独立虚拟子网，无法访问宿主机仅监听 `127.0.0.1` 的代理端口 | **Windows 11 22H2+ 首选**：在 `.wslconfig` 开启 `networkingMode=mirrored` 与 `autoProxy=true`，零防火墙改洞直接共享宿主机回环与代理 |
| Hyper-V / Docker Desktop | 客户端启动报 `listen tcp 127.0.0.1:7890: bind: An attempt was made to access a socket in a way forbidden` | Hyper-V 的 WinNAT 服务会动态保留大批 TCP 端口段（`excludedportrange`），恰好覆盖常见代理端口 | 使用 `netsh interface ipv4 show excludedportrange protocol=tcp` 查出保留段，将客户端混合端口改为保留段之外的高位端口（如 `17897`） |
| 企业 VPN（Cisco AnyConnect / GlobalProtect / EasyConnect / WireGuard） | 同时开启后公司内网 OA/代码库失联，或公网与内网同时断流 | 企业 VPN 与客户端 TUN 争抢默认路由（`0.0.0.0/0`）与 DNS 接口跃点数 | **严禁双 TUN 同时开启**。连接企业 VPN 期间关闭客户端 TUN，仅在必要时用系统代理并配置企业域名/私有 IP 段直连排除 |
| 浏览器代理扩展（如 SwitchyOmega） | 关闭客户端后浏览器依然报错，或规则模式分流失效 | 浏览器扩展强行接管流量并指向了旧端口或与系统代理形成覆盖 | 二选一：要么让扩展切为「系统代理」模式由客户端统一管控，要么关闭客户端系统代理开关，仅由扩展按情景定向转发至 `127.0.0.1:7897` |

### 5. UWP 商店应用回环隔离、系统级 DoH 与多网卡休眠断流治理

除上述虚拟化与企业 VPN 外，Windows 桌面环境下还有三类高频隐蔽故障值得单独纳入权限与网络治理基线：

1. **UWP 与 Microsoft Store 应用回环隔离**（Loopback Exemption）：Windows 出于沙箱安全设计，默认禁止现代 UWP 应用（如部分微软商店版邮件客户端、协作工具或内置应用）访问本机回环地址 `127.0.0.1`。因此当仅开启系统代理时，这些应用会出现「浏览器正常、商店应用报无网络连接」的现象。解决路径有二：一是使用客户端内置的「UWP 工具 / 回环豁免」仅对确有需求的目标应用勾选豁免（避免盲目勾选「全部豁免」放大沙箱攻击面）；二是通过服务模式启用 TUN 虚拟网卡，从三层路由接管流量从而天然绕开回环隔离限制。
2. **Windows 系统原生 DoH 与客户端 DNS 引擎竞争**：Windows 11 允许在网卡 IPv4/IPv6 属性中开启系统级「通过 HTTPS 的 DNS（DoH）」。如果同时开启了客户端的 Fake-IP DNS 劫持与系统网卡加密 DoH，浏览器或系统解析器可能绕过客户端本地 DNS 模块直接把域名发往外部加密服务器，导致规则分流中依赖域名匹配的策略退化为纯 IP 匹配甚至跨境解析错位。工程建议是：开启客户端规则模式时，将物理网卡 DNS 保持为 DHCP 自动获取或清晰的国内运营商/公共 UDP 解析地址，把境外加密 DNS（DoH/DoT）的解析职责统一收口给客户端内核的 `fallback` 模块处理。
3. **笔记本 Wi-Fi 与有线网切换、休眠唤醒后的 Wintun 断流**：移动办公笔记本在合盖睡眠唤醒、从公司有线网切到家庭 Wi-Fi 或连上手机热点后，底层物理接口的跃点数与网关可能刷新，导致旧 Wintun 会话短时间处于「假连接」状态。若在客户端中发现连接列表全红且物理直连已恢复，优先执行「关闭 TUN → 等待 3 秒 → 重新开启 TUN」以重新绑定默认出站物理网卡，无需重启整个操作系统；同时在 Mihomo/sing-box 配置中开启 `auto-detect-interface: true`（自动检测出口网卡），可显著降低多网卡切换断流概率。

### WSL2 镜像网络模式（Mirrored）配置 SOP 与 `.wslconfig` 脱敏模板

- **前置条件**：Windows 11 22H2 及以上版本，已将 WSL 更新至较新版本（可在 PowerShell 运行 `wsl --version` 核对）。
- **操作步骤**：
  1. 在当前 Windows 用户主目录（`%USERPROFILE%`）下新建或编辑 `.wslconfig` 文件，写入下方脱敏配置模板。
  2. 在 PowerShell 中执行 `wsl --shutdown` 彻底关闭全部正在运行的 WSL 发行版，等待约 8 秒确保轻量虚拟机完全释放。
  3. 重新打开 WSL 终端，验证其是否已自动继承 Windows 系统代理或可直接连通 `127.0.0.1:7897`。
- **验证方法**：在 WSL 终端内执行 `env | grep -i proxy` 检查自动注入的代理环境变量，并执行 `curl -I --max-time 8 https://example.invalid`（实际使用时替换为合规连通性测试端点）确认握手不再被宿主机防火墙拦截。
- **回滚与止损步骤**：若启用镜像模式后出现旧版 Docker 脚本或特定局域网绑定异常，只需删除 `.wslconfig` 中的 `networkingMode=mirrored` 行并再次执行 `wsl --shutdown` 即可瞬间恢复默认 NAT 模式。

```ini
# 存放路径：%USERPROFILE%\.wslconfig（脱敏标准模板）
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
firewall=true

[experimental]
# 按需回收空闲内存，避免与桌面代理客户端争抢物理内存
autoMemoryReclaim=gradual
```

---

## 四、Windows 脱敏 PowerShell 运维与诊断工具箱

面对连接失败、端口冲突或终端不走代理，盲目重启电脑或反复重装客户端既耗时又无法定位根因。以下六组脱敏 PowerShell 脚本覆盖了 Windows 安装校验、双层代理审计、端口冲突定位、虚拟网卡核查以及 WSL2 与主流研发工具链代理注入/撤销的全场景运维动作，均可直接复制到终端运行（只读审计脚本无任何副作用，修改类命令均附带明确撤销语句）。

### 1. 官方安装包 SHA-256 哈希核验与架构一致性校验

任何从 GitHub Releases 下载的 `.exe`、`.msi` 或 `.zip` 安装包，在首次双击或解压前都应先验证 SHA-256 摘要，并顺手确认包名架构与当前系统一致：

```powershell
# Windows 安装包 SHA-256 与系统架构一致性核验（脱敏模板）
$PackagePath  = ".\Clash.Verge_x64-setup.exe"
$ExpectedHash = "OFFICIAL_SHA256_FROM_RELEASE_PAGE"

Write-Host "本机 CPU 架构: $env:PROCESSOR_ARCHITECTURE" -ForegroundColor Cyan
if (-not (Test-Path $PackagePath)) {
  Write-Host "[ERROR] 未找到安装包路径：$PackagePath" -ForegroundColor Red
  return
}

$ActualHash = (Get-FileHash -Path $PackagePath -Algorithm SHA256).Hash
Write-Host "本地 SHA-256: $ActualHash"
Write-Host "官方 SHA-256: $($ExpectedHash.ToUpper())"

if ($ActualHash -eq $ExpectedHash.ToUpper()) {
  Write-Host "[PASS] 哈希一致，可进入后续安装流程。" -ForegroundColor Green
} else {
  Write-Host "[FAIL] 哈希不匹配！严禁运行，请立即删除该文件。" -ForegroundColor Red
}
```

### 2. WinINET（当前用户）与 WinHTTP（系统服务层）双层代理审计与重置

很多时候用户在设置面板关闭了代理，但系统更新、PowerShell 模块或后台服务依然超时，往往是因为残留了底层 WinHTTP 代理配置。用下方脚本可一次性核查两层状态，并在需要时安全重置：

```powershell
# 审计 Windows 双层代理状态（纯只读，安全无副作用）
Write-Host "=== 1. WinINET 当前用户代理设置 (HKCU) ===" -ForegroundColor Cyan
$inet = Get-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings"
[PSCustomObject]@{
  ProxyEnable   = $inet.ProxyEnable
  ProxyServer   = $inet.ProxyServer
  ProxyOverride = $inet.ProxyOverride
  AutoConfigURL = $inet.AutoConfigURL
} | Format-List

Write-Host "=== 2. WinHTTP 系统服务层代理设置 ===" -ForegroundColor Cyan
netsh winhttp show proxy

Write-Host "=== 3. 当前会话代理环境变量 ===" -ForegroundColor Cyan
Get-ChildItem Env: | Where-Object { $_.Name -match 'PROXY' } | Format-Table -AutoSize

# 如需将 WinHTTP 同步为当前 WinINET 配置（需管理员终端）：
# netsh winhttp import proxy source=ie
# 如需撤销 WinHTTP 代理并恢复直连（需管理员终端）：
# netsh winhttp reset proxy
```

### 3. 常见代理端口占用与 Hyper-V 动态保留段精准排查

当客户端日志出现 `bind: address already in use` 或 `access a socket in a way forbidden` 时，一次跑完端口进程定位与系统保留端口扫描：

```powershell
# 排查常见代理端口占用与 Hyper-V 保留段（纯只读）
$TargetPorts = @(7890, 7891, 7897, 10808, 10809, 2017)

Write-Host "=== 1. 本地 TCP 监听端口占用进程 ===" -ForegroundColor Cyan
foreach ($p in $TargetPorts) {
  $conns = Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue
  if ($conns) {
    foreach ($c in $conns) {
      $proc = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
      Write-Host ("端口 {0} 被占用 -> 状态: {1} | PID: {2} | 进程: {3}" -f $p, $c.State, $c.OwningProcess, $proc.ProcessName) -ForegroundColor Yellow
    }
  } else {
    Write-Host ("端口 {0} 空闲" -f $p) -ForegroundColor Green
  }
}

Write-Host "`n=== 2. Windows TCP 动态保留端口段（检查是否覆盖代理端口） ===" -ForegroundColor Cyan
netsh interface ipv4 show excludedportrange protocol=tcp
```

### 4. Wintun 虚拟网卡、默认路由与 DNS 服务器状态审计

当启用 TUN 模式后网页打不开、国内网站极慢或疑似 DNS 污染时，检查物理网卡与虚拟网卡的接口跃点数（InterfaceMetric）和 DNS 指向：

```powershell
# 审计网络适配器、默认路由与 DNS 配置（纯只读）
Write-Host "=== 1. 活动网络适配器（含虚拟网卡识别） ===" -ForegroundColor Cyan
Get-NetAdapter | Where-Object { $_.Status -eq 'Up' } |
  Select-Object Name, InterfaceDescription, ifIndex, LinkSpeed | Format-Table -AutoSize

Write-Host "=== 2. IPv4 默认路由表（关注 0.0.0.0/0 的跃点数） ===" -ForegroundColor Cyan
Get-NetRoute -DestinationPrefix "0.0.0.0/0" -ErrorAction SilentlyContinue |
  Select-Object ifIndex, NextHop, RouteMetric, InterfaceMetric | Format-Table -AutoSize

Write-Host "=== 3. 各活动接口当前 DNS 服务器 ===" -ForegroundColor Cyan
Get-DnsClientServerAddress -AddressFamily IPv4 |
  Where-Object { $_.ServerAddresses.Count -gt 0 } |
  Select-Object InterfaceAlias, ServerAddresses | Format-Table -AutoSize
```

### 5. 开发工具链（PowerShell / WSL2 / Git / npm / pip）按需代理注入与一键撤销

如果你不希望在主力开发机上常驻全局 TUN 模式，只需在需要拉取境外依赖包的当前终端窗口按需注入代理，用完即撤，对系统其余应用零干扰（以本地监听端口 `127.0.0.1:7897` 为例，v2rayN 用户按实际端口如 `10808` 或 `10809` 调整）：

```powershell
# ===== 按需开启：仅对当前 PowerShell 会话生效（脱敏模板） =====
$ProxyUrl = "http://127.0.0.1:7897"
$env:HTTP_PROXY  = $ProxyUrl
$env:HTTPS_PROXY = $ProxyUrl
$env:NO_PROXY    = "localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,*.corp.example.invalid"

# Python pip 单次走代理安装依赖示例（不污染全局 pip.ini）
# python -m pip install --proxy "http://127.0.0.1:7897" <package-name>

# 如需为 Git / npm 配置持久化代理（仅在明确需要时执行）
# git config --global http.proxy  "http://127.0.0.1:7897"
# git config --global https.proxy "http://127.0.0.1:7897"
# npm config set proxy       "http://127.0.0.1:7897"
# npm config set https-proxy "http://127.0.0.1:7897"

# WSL2 镜像网络（mirrored）模式下在 Bash 中手动切换或清除代理参考：
# export HTTP_PROXY="http://127.0.0.1:7897" HTTPS_PROXY="http://127.0.0.1:7897"
# unset HTTP_PROXY HTTPS_PROXY ALL_PROXY http_proxy https_proxy all_proxy

# ===== 一键撤销：恢复当前会话与工具链直连 =====
Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY, Env:ALL_PROXY, Env:NO_PROXY -ErrorAction SilentlyContinue
# git config --global --unset http.proxy
# git config --global --unset https.proxy
# npm config delete proxy
# npm config delete https-proxy
```

### 6. 本地代理端口握手连通性与 Windows 后台服务状态验真

区分「代理端口根本没通」「后台提权服务异常」还是「机场远端节点故障」，用下方只读命令即可在数秒内拆解清楚：

```powershell
# 1. 验证本地代理端口 TCP 监听是否存活
Test-NetConnection -ComputerName 127.0.0.1 -Port 7897 | Select-Object ComputerName, RemotePort, TcpTestSucceeded

# 2. 检索可能运行的代理后台服务状态（如 Clash Verge / Mihomo / sing-box）
Get-Service | Where-Object { $_.Name -match 'clash|verge|mihomo|sing|v2ray' } |
  Select-Object Name, DisplayName, Status, StartType | Format-Table -AutoSize

# 3. 通过本地代理向占位测试端点发起 HEAD 探测（使用时替换为合法目标域名）
curl.exe -I --proxy "http://127.0.0.1:7897" --connect-timeout 6 "https://example.invalid"
```

---

## 五、60 秒 Windows 断网应急恢复 SOP（异常退出与代理残留专用）

在 Windows 日常使用中，最令人焦虑的突发故障莫过于「软件卡死后我直接任务管理器结束了进程（或者电脑异常重启），结果重启完国内所有网页打不开、微信和办公软件全部断网」。这种现象 99% 并非硬件或宽带损坏，而是**异常退出打断了客户端的退出钩子，导致 WinINET 代理指针仍指向已经死掉的 `127.0.0.1:7897`，或 Wintun 虚拟网卡与静态 DNS 仍滞留在系统网络栈中**。请严格按以下 60 秒四步 SOP 执行应急止损：

### 四阶段 60 秒断网恢复流程

- **前置条件**：无需联网即可本地操作；建议准备管理员权限的 PowerShell 终端（按 `Win + X` 选择「终端管理员」），以便需要时同时清理 WinHTTP 与后台服务。
- **第 0–15 秒**（止血停服）：
  1. 若客户端界面仍可点击，按顺序先关闭 **TUN 模式**、再关闭 **系统代理**，然后正常退出客户端。
  2. 若客户端已假死或崩溃，打开任务管理器结束残留的客户端主进程与底层内核进程（如 `mihomo.exe`、`xray.exe`、`sing-box.exe`）。
- **第 15–30 秒**（清除双层代理指针）：
  1. 执行下方应急脚本清除注册表中的 `ProxyEnable`、`ProxyServer` 与 `AutoConfigURL`，并重置 WinHTTP 为直连。
  2. 打开 `ncpa.cpl`（网络连接面板），检查是否仍存在残留的 `Wintun` 或 `Clash`/`sing-box` 虚拟网卡；若存在，右键禁用该虚拟适配器（或停止对应的客户端后台 Service）。
- **第 30–45 秒**（修复 DNS 与缓存）：
  1. 执行 `ipconfig /flushdns` 清空被 Fake-IP（如 `198.18.x.x`）污染的系统 DNS 解析缓存。
  2. 核对主力物理网卡（以太网或 WLAN）的 IPv4 DNS 设置，若被异常改写为 `127.0.0.1` 或不可达地址，将其恢复为「自动获取 DNS 服务器地址（DHCP）」。
- **第 45–60 秒**（直连验收与留档）：
  1. 重新打开浏览器访问本地路由器管理页或常用国内合规门户，确认恢复正常直连。
  2. 不要立刻重新开启 TUN，先去客户端日志目录查看刚才崩溃或报错的原因（参考 [连接超时排查](/diagnosis/connection-timeout/) 与 [客户端启动排查](/diagnosis/client-startup/)）。

### 常见断网后遗症与分级修复速查表

如果跑完 60 秒脚本后仍有局部应用异常，可按具体症状做最后一步精准收口：

| 残留症状 | 常见诱因 | 精准处置动作 |
|---|---|---|
| 浏览器恢复直连，但 Git / npm / pip 依旧报连接拒绝 `127.0.0.1:7897` | 曾写入过全局 `.gitconfig`、`.npmrc` 或系统级环境变量 `HTTP_PROXY` | 检查「系统属性 → 环境变量」删除残留代理变量，并运行 `git config --global --unset http.proxy` 与 `npm config delete proxy` |
| 所有网页均提示 `ERR_NAME_NOT_RESOLVED` 或域名解析极慢 | 物理网卡 IPv4 DNS 被静态锁定为 `127.0.0.1` 或残留无效 Fake-IP 缓存 | 在 `ncpa.cpl` 将以太网与 WLAN 的 DNS 恢复为自动获取，再次执行 `ipconfig /flushdns` 并重连 Wi-Fi |
| 系统托盘已无图标，但重新启动客户端提示端口已被占用 | 客户端仅最小化退出前端界面，后台 Service Mode 托管的内核仍在监听端口 | 在管理员 PowerShell 运行 `Get-Service` 定位对应服务并先停止服务，或通过 `Get-NetTCPConnection` 查出 PID 正常结束 |
| 彻底卸载客户端后，网络连接里依然能看到未知虚拟适配器或网卡异常 | 卸载前未先在软件内点击卸载服务模式，导致虚拟驱动设备残留 | 打开「设备管理器 → 网络适配器」确认无残留 Wintun 设备；如网络栈严重错乱，最后才考虑在管理员终端执行 `netsh winsock reset` 并重启电脑 |

### 脱敏一键紧急恢复 PowerShell 命令块

以下脚本仅重置代理开关、清理 WinHTTP 并刷新 DNS 缓存，**不会删除你的订阅配置或修改路由器参数**，可放心保存为本地应急参考：

```powershell
# Windows 60 秒断网应急回滚脚本（仅恢复系统直连，不删除客户端配置）
# 如需同时重置 WinHTTP，请以「终端管理员」身份运行

Write-Host "[1/4] 关闭当前用户 WinINET 系统代理..." -ForegroundColor Cyan
$regPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings"
Set-ItemProperty -Path $regPath -Name ProxyEnable -Value 0
Remove-ItemProperty -Path $regPath -Name AutoConfigURL -ErrorAction SilentlyContinue

Write-Host "[2/4] 通知系统刷新 WinINET 代理缓存..." -ForegroundColor Cyan
# 触发轻量网络配置刷新（如仍需即时生效，可重启浏览器标签）
rundll32.exe inetcpl.cpl,ClearMyTracksByProcess 8 2>$null

Write-Host "[3/4] 重置系统服务层 WinHTTP 代理为直连..." -ForegroundColor Cyan
netsh winhttp reset proxy | Out-Null

Write-Host "[4/4] 刷新系统 DNS 缓存（清除残留 Fake-IP 记录）..." -ForegroundColor Cyan
ipconfig /flushdns | Out-Null

Write-Host "`n[DONE] 代理指针与 DNS 缓存已重置。请测试打开国内网页确认直连恢复。" -ForegroundColor Green
Write-Host "提示：若仍断网，请运行 ncpa.cpl 检查物理网卡 DNS 是否被固定为 127.0.0.1，并核查是否残留未停用的 Wintun 虚拟网卡。" -ForegroundColor Yellow
```

- **验证方法**：`Get-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings"` 显示 `ProxyEnable : 0`，`netsh winhttp show proxy` 返回「直接访问（没有代理服务器）」，且普通浏览器无需代理即可秒开国内常规站点。
- **撤销/再启用说明**：网络恢复并排查清客户端崩溃原因后，重新打开代理客户端并手动开启系统代理开关即可自动写回代理配置，无需额外还原操作。

---

## 六、Windows 四类典型用户落地配置核对清单

不同 Windows 使用场景对权限、网络栈隔离与容灾能力的要求差异很大。完成客户端安装与基础调试后，请对照所属角色逐项勾选验收，把隐患消除在正式投入使用之前。

### 角色 1：通用办公与轻度网页检索用户（推荐 Clash Verge Rev / FlClash / Clash Party）
- [ ] 已确认系统为 `x64` 或 `arm64`，并通过官方 GitHub Releases 核验 SHA-256 后安装正式版。
- [ ] 已确保 Windows Defender 实时保护与防火墙处于开启状态，仅对受信任专有网络放行客户端。
- [ ] 仅开启「系统代理 ＋ 规则模式」，未盲目开启全局模式（Global）或长期常驻 TUN。
- [ ] 已确认国内常用办公网站、网银、微信与局域网打印机全部命中 `DIRECT` 规则且延迟正常。
- [ ] 已掌握 60 秒断网恢复路径（在「设置 → 网络和 Internet → 代理」中关闭手动代理开关）。

### 角色 2：跨境 AI 协作与多账号桌面办公用户（推荐 Clash Verge Rev / Clash Party / Karing）
- [ ] 已为目标 AI 工具或境外工作区创建独立地区策略组，锁定稳定地区节点，避免自动测速频繁跳区触发账号风控。
- [ ] 针对不遵循 WinINET 的桌面端 AI 客户端，已通过 **服务模式**（Service Mode）安全启用 TUN，而非长期以管理员身份运行主界面。
- [ ] 已开启 `fake-ip-filter` 排除局域网域名与本地回环，并设置订阅每 12–24 小时自动静默更新一次。
- [ ] 已在本地保留自定义覆写（Override）备份文件，不直接修改远程拉取的原始订阅 YAML。
- [ ] 已按 [流量需求估算工具](/tools/traffic/) 核对月度流量配额与节点倍率，并留存备用线路方案。

### 角色 3：全栈研发与 WSL2 / Docker 工程师（推荐 v2rayN / Clash Verge Rev / sing-box for Desktop）
- [ ] 已运行端口与 Hyper-V 保留段审计脚本，确认监听端口（如 `7897` 或 `10808`）未落入系统 `excludedportrange`。
- [ ] Windows 11 环境已在 `%USERPROFILE%\.wslconfig` 启用 `networkingMode=mirrored` 与 `autoProxy=true`，并验证 WSL2 内 `git`、`curl`、`pip` 连通正常。
- [ ] 已为 PowerShell 配置可按需加载、一键撤销的环境变量函数，并在 `NO_PROXY` 中排除了本地回环与内网私网段。
- [ ] 若使用便携版（Portable），已解压在非 `Program Files` 的独立纯英文路径下，且配置目录排除了敏感日志外泄风险。
- [ ] 需要切换多协议自建节点（VLESS/Reality/Hysteria 2）与商业订阅时，已清晰规划单机仅启用一个活动内核，杜绝多客户端端口争抢。

### 角色 4：企业内网与混合 VPN 办公用户
- [ ] 已先行核实公司 IT 安全合规政策，确认允许在个人或授权设备上使用第三方网络代理工具。
- [ ] 严格遵守「企业 VPN 与个人 TUN 绝对互斥」原则：拨入 Cisco AnyConnect、WireGuard、GlobalProtect 或 EasyConnect 期间，保持个人客户端 TUN 关闭。
- [ ] 已将企业内部域名后缀（如 `*.corp.example.invalid`）与全部私网 CIDR 网段（`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`）写入最高优先级直连规则。
- [ ] 公共 Wi-Fi 环境下已确认客户端 `allow-lan`（允许局域网连接）处于关闭状态，防止同网段陌生设备盗用本地代理端口。
- [ ] 已测试在断开企业 VPN 后迅速切换回日常规则分流模式，无 DNS 缓存残留或内网域名解析卡死现象。

完成 Windows 端部署后，如需横向对比全部六大平台软件生态与供应链校验规范，可返回 [28 款代理客户端总览百科](/clients/)；如需进一步排查订阅导入报错或内核启动失败，请直接查阅 [订阅拉取失败 5 阶段排查](/diagnosis/subscription-failed/) 与 [客户端无法启动排障指南](/diagnosis/client-startup/)。
