---
slugKey: "diagnosis-client-startup"
sectionTitle: "代理客户端无法启动全链路排障工程手册"
sectionSubtitle: "覆盖架构与依赖校验、本地监听端口冲突清理、损坏配置隔离恢复及 TUN 虚拟网卡服务权限排错"
updatedAt: "2026-12-22"
faqs:
  - question: "为什么刚下载的代理客户端双击没有任何反应，或窗口闪一下立刻退出？"
    answer: "最常见原因是安装包与 CPU 架构或运行库不匹配（例如 Windows 缺少 WebView2 Runtime 或 .NET Desktop Runtime，Intel Mac 误装 arm64 版本，或 Linux 缺少 libfuse2 导致 AppImage 无法挂载），其次是上次导入的损坏配置文件触发内核启动异常。建议先用系统命令核对架构与依赖，再在终端直接拉起可执行文件查看首屏报错。"
  - question: "macOS 提示“无法验证开发者”或“已损坏”时，应该关闭 Gatekeeper 或 SIP 吗？"
    answer: "绝对不要全局关闭 Gatekeeper，更不要关闭 SIP（系统完整性保护），也不要安装来历不明的第三方打包或破解版本。正确做法是先核对是否从软件官方 GitHub Release 或 Mac App Store 下载、安装包是否对应 Apple Silicon（arm64）或 Intel（x86_64），并使用 codesign 与 spctl 校验签名状态；仅对已核验官方来源与哈希值的构建，按系统「隐私与安全性」的标准流程放行。"
  - question: "客户端日志提示 address already in use 或 7890/7897 端口被占用怎么办？"
    answer: "说明本机已有残留内核进程（如未完全退出的 mihomo、xray、sing-box）、另一款代理软件、本地开发服务或 Windows Hyper-V/WSL2 动态保留端口段占用了该端口。先用 Windows 的 netstat -ano 搭配 tasklist，或 macOS/Linux 的 lsof 与 ss 定位占用的 PID；若属残留进程则正常结束，若属常驻业务或系统保留段则将代理监听端口改配到 17897、19097 等空闲高位端口。"
  - question: "Windows 上端口没被任何软件占用，但绑定 7890 或 7897 仍然失败是什么原因？"
    answer: "开启 Hyper-V、WSL2 或 Docker Desktop 后，Windows WinNAT 服务会动态预留大段 TCP 端口。运行 netsh interface ipv4 show excludedportrange protocol=tcp 即可看到被系统排除的端口区间。无需卸载虚拟机，只需将客户端的 mixed-port 与 external-controller 调整到排除区间之外的 127.0.0.1 空闲端口即可解决。"
  - question: "修改或导入新订阅后客户端打不开了，如何恢复而不丢失以前保存的配置？"
    answer: "切勿直接卸载清空数据目录。先彻底结束图形界面和后台内核进程，将配置目录整体重命名备份（例如在原目录名后加 .bak-20261222），再冷启动客户端确认程序本体正常，最后使用内核自带的离线校验命令逐个验证旧配置语法，仅迁回校验通过的配置文件即可。"
  - question: "Windows 开启 TUN 模式提示服务安装失败或 Wintun 驱动异常如何排查？"
    answer: "先以普通系统代理模式验证客户端能否正常运行，再排查三处：一是服务模式守护进程（如 Clash Verge Service）是否已注册并处于 RUNNING 状态；二是是否同时开启了企业 VPN（AnyConnect、GlobalProtect、WireGuard）或其他代理软件的 TUN 网卡导致驱动与路由冲突；三是核对官方安装包哈希后确认核心二进制未被安全软件隔离。"
  - question: "Linux 下非 root 用户如何安全启用 TUN 模式，避免直接用 sudo 启动图形界面？"
    answer: "不要使用 sudo 直接运行桌面 GUI 客户端，以免引发配置文件属主错乱和桌面环境权限风险。应先确认 /dev/net/tun 设备节点存在且内核已加载 tun 模块，再仅为官方内核二进制授予最小必要能力（cap_net_admin 与 cap_net_bind_service），或采用软件官方提供的独立 systemd 服务单元完成提权。"
  - question: "卸载或强制关闭代理客户端后，所有浏览器突然无法上网怎么办？"
    answer: "这是因为异常崩溃或强制杀进程导致操作系统残留了指向 127.0.0.1 的手动系统代理配置。前往 Windows「设置 > 网络和 Internet > 代理」或 macOS「系统设置 > 网络 > 代理」关闭手动代理并清空残留地址，或在终端执行系统代理复位命令即可立即恢复直连。"
  - question: "公司电脑同时装有企业办公 VPN 和代理客户端，怎样避免 TUN 冲突导致启动报错？"
    answer: "办公环境优先保持代理客户端处于纯系统代理模式（关闭 TUN 虚拟网卡与系统服务模式），避免与企业 VPN 争抢默认路由表和虚拟网卡驱动；若必须使用终端代理，优先在当前终端会话临时设置指向 127.0.0.1 的环境变量，用完后在同会话取消变量即可安全回滚。"
  - question: "Android 手机更新代理客户端时提示“与现有软件包存在冲突”或“解析包出错”怎么解决？"
    answer: "提示解析包出错通常是 APK 架构（ABI）与设备不匹配（主流手机应选 arm64-v8a）或文件未下载完整；提示与现有软件包冲突则是因为新旧安装包出自不同构建者的签名密钥（例如混合了不同渠道或测试版与正式版）。务必先在旧客户端内导出备份现有订阅和自建配置，卸载旧包后再从官方 Release 安装同一签名源的正式版 APK。"
---

代理客户端无法启动、闪退、报端口冲突或 TUN 服务启动失败，本质上属于**本机运行环境与进程初始化阶段的故障**，与远端机场节点质量或订阅内容是否高速尚无直接关系。若在尚未确认进程与本地端口正常前盲目更换订阅或重装系统，往往会破坏原有配置并引入新的环境残留。

本站[客户端总览](/clients/)收录的 28 款覆盖 6 大平台（Windows、macOS、Linux、Android、iOS、OpenWrt）的官方代理客户端，其桌面端与移动端架构虽然形态各异，但在启动链路上高度收敛：绝大多数客户端底层均调用 Mihomo（Clash.Meta）、Xray-core 或 sing-box 三大主流内核之一（或苹果生态客户端的内置引擎）。因此，只要把启动链路拆解为**二进制加载 → 图形壳运行库 → 配置解析 → 本地回环监听 → 虚拟网卡/系统服务**五个阶段，就能在 10 分钟内精准锁定根因并无损恢复。

---

## 一、客户端启动故障总览与四分支决策树

当客户端双击无响应、弹窗报错、托盘图标消失或内核反复重启时，应首先判断故障停留在哪一阶段，切忌跳过诊断直接覆盖安装或删除全部数据。

### 启动链路五阶段与典型失败信号

| 启动阶段 | 负责组件 | 典型报错或异常现象 | 对应排查分支 |
|---|---|---|---|
| 阶段 1：可执行文件加载 | 操作系统加载器、CPU 指令集、代码签名校验 | 无法运行此应用、Bad CPU type、Exec format error、AppImage 无法挂载、Android 安装解析失败 | 分支一：架构与系统依赖 |
| 阶段 2：GUI 壳与运行库 | WebView2、.NET Desktop Runtime、Electron/Tauri、glibc | 白屏、闪退无日志、缺少 dll 或 shared library、glibc version not found | 分支一：架构与系统依赖 |
| 阶段 3：配置文件加载 | Mihomo / Xray-core / sing-box 内核解析器 | 刚打开主窗口 1–3 秒内核报错退出、YAML syntax error、unknown field、MMDB 文件损坏 | 分支三：损坏配置隔离 |
| 阶段 4：本地套接字绑定 | 操作系统 TCP/UDP 协议栈与回环端口 | bind: address already in use、listen tcp 127.0.0.1:7897 failed、access denied（端口保留段） | 分支二：端口冲突与重分配 |
| 阶段 5：三层接管与提权 | Wintun 驱动、Windows 服务、macOS Network Extension、Linux `/dev/net/tun` | TUN 启动失败、Service 未连接、创建虚拟网卡超时、开启后断网或与企业 VPN 互踢 | 分支四：TUN 与服务权限 |

### 四分支快速决策树

```text
客户端无法启动 / 启动即闪退 / 内核离线
├─ [现象 A] 程序根本打不开，系统弹窗报架构/签名/缺依赖/无响应
│   └─ 进入【分支一：架构与系统依赖矩阵】
│       ├─ 核对官方渠道与 CPU 架构（x64 / arm64 / ABI）
│       ├─ 核对运行库（WebView2 / .NET / libfuse2 / glibc）
│       └─ 核对系统签名状态（严禁关闭 SIP 或安装破解重打包版本）
│
├─ [现象 B] GUI 界面能打开，但内核报 bind / listen / 端口占用错误
│   └─ 进入【分支二：端口冲突定位与重分配】
│       ├─ 排查 7890 / 7897 / 9090 / 10808 / 10809 占用进程 PID
│       ├─ Windows 额外检查 Hyper-V / WSL2 排除端口段
│       └─ 清理残留僵尸内核或改配 17897 / 19097 高位端口
│
├─ [现象 C] 此前能启动，导入新订阅/编辑规则/异常断电后一开就闪退
│   └─ 进入【分支三：损坏配置隔离与冷启动恢复】
│       ├─ 结束残留进程并将配置目录重命名为 .bak-YYYYMMDD
│       ├─ 冷启动确认软件本体正常
│       └─ 使用内核 -t / check 离线校验后再逐份迁回配置
│
└─ [现象 D] 普通系统代理可启动，唯独开启 TUN / 服务模式报错或内核掉线
    └─ 进入【分支四：TUN 虚拟网卡与服务权限排障】
        ├─ Windows：核查服务状态、Wintun 冲突与企业 VPN 网卡
        ├─ macOS：核查系统扩展授权、utun 冲突与 Helper 守护进程
        └─ Linux：核查 /dev/net/tun、内核模块与最小 cap_net_admin 授权
```

### 28 款官方客户端常见架构与内核速查（桌面与移动端代表）

在实际排障中，不同客户端的依赖栈差异极大。下表汇总本站[客户端总览](/clients/)中代表性桌面与移动端客户端的核心架构差异，便于排查前快速对号入座：

| 代表客户端 | 覆盖平台 | 底层核心 | 主要运行时与权限特征 | 详细档案 |
|---|---|---|---|---|
| Clash Verge Rev | Windows、macOS、Linux | Mihomo（Clash.Meta） | Tauri 架构；Windows 依赖 WebView2，TUN 依赖系统服务模式 | [查看档案](/clients/clash-verge-rev/) |
| v2rayN | Windows、macOS、Linux | Xray-core / sing-box / Mihomo | 跨平台版本依赖 .NET 运行时，默认混合/独立端口多为 10808/10809 | [查看档案](/clients/v2rayn/) |
| FlClash | Windows、macOS、Android、Linux | Mihomo（Clash.Meta） | Flutter 图形栈；跨端配置统一，移动端需核对 APK ABI | [查看档案](/clients/flclash/) |
| Clash Nyanpasu / Clash Party | Windows、macOS、Linux | Mihomo / Clash-rs | Tauri 或 Electron 壳；多分支并行安装时最易出现 7890/9090 冲突 | [查看档案](/clients/clash-nyanpasu/) |
| Hiddify / Karing | 全 5 端（Win/macOS/Linux/Android/iOS） | sing-box | sing-box JSON 校验严格，旧字段或语法错误易导致核心拒启 | [查看档案](/clients/hiddify/) |
| Clash Mi / sing-box for Desktop | 桌面多端 | Mihomo / sing-box | 轻量化封装；Linux 端需关注 glibc 版本与打包格式 | [查看档案](/clients/clash-mi/) |
| v2rayA | Windows、macOS、Linux、OpenWrt | V2Ray / Xray-core | 后台守护进程 + Web UI（默认 2017 端口），依赖 systemd 或服务注册 | [查看档案](/clients/v2raya/) |
| Surge Mac | macOS | Surge 内置引擎 | 原生 macOS 应用，深度集成 Network Extension 与 Helper 服务 | [查看档案](/clients/surge-mac/) |
| v2rayNG / Clash Meta for Android / NekoBox | Android | Xray-core / Mihomo / sing-box | 需严格匹配 arm64-v8a / armeabi-v7a ABI，且不同签名包不能覆盖安装 | [查看档案](/clients/v2rayng/) |

---

## 二、分支一：架构与系统依赖不匹配排查矩阵

当双击图标毫无反应、弹窗提示架构不兼容或终端直接报错退出时，切勿反复重装同一个安装包。先按操作系统核对**硬件指令集、基础运行库与官方签名来源**。

> 安全底线：严禁为了强行运行来历不明的安装包而关闭 Windows Defender 实时保护、关闭 macOS Gatekeeper 全局校验或禁用 SIP（System Integrity Protection），也绝不要从非官方下载站获取“绿色破解版”或“内置节点修改版”。代理软件直接接管设备网络与证书信任边界，官方来源校验是不可妥协的第一防线。

### 四大平台架构与依赖不匹配诊断矩阵

| 平台 | 常见不匹配类型 | 典型报错特征 | 正确核验方向 |
|---|---|---|---|
| Windows | x64 与 ARM64 混装 | 此应用无法在你的电脑上运行 | 核对 `PROCESSOR_ARCHITECTURE` 与安装包后缀（`x64` vs `arm64`） |
| Windows | 缺少 Microsoft Edge WebView2 Runtime | Tauri 类客户端（如 Clash Verge Rev）启动白屏或静默退出 | 检查系统已安装的 WebView2 Evergreen 运行时，必要时从微软官网补装 |
| Windows | 缺少 .NET Desktop Runtime 或 VC++ Redistributable | v2rayN 弹窗提示 You must install .NET 或缺少 `VCRUNTIME140.dll` | 按官方 Release 说明安装对应主版本的官方运行时，或改用官方 self-contained 包 |
| macOS | Apple Silicon（arm64）与 Intel（x86_64）混装 | Intel Mac 报“不支持此类型 Mac”；Apple Silicon 误装 x64 虽可能借 Rosetta 2 启动但 TUN/性能易异常 | 优先选用对应原生架构包（`aarch64`/`arm64` 给 M 系列，`x64`/`intel` 给 Intel） |
| macOS | 未通过公证或签名异常 | 无法打开，因为 Apple 无法检查其是否包含恶意软件；或文件已损坏 | 先校验官方 Release SHA256 与代码签名状态，确认来源无误后再通过系统「隐私与安全性」单次放行 |
| Linux | AppImage 缺少 FUSE 2 支持 | `dlopen(): error loading libfuse.so.2` 或 `AppImages require FUSE to run` | 使用 `--appimage-extract` 解包运行，或改用发行版原生 `.deb` / `.rpm` / Flatpak 官方包 |
| Linux | glibc 版本过低或图形库缺失 | `GLIBC_2.38 not found`、`libwebkit2gtk-4.1.so.0: cannot open` | 核对发行版 `ldd --version`，老旧 LTS 系统选用官方兼容构建或独立内核 + WebUI（如 v2rayA） |
| Android | APK ABI 不匹配或签名冲突 | 应用程序未安装、安装包与此手机不兼容、与现有软件包存在冲突 | 用 `ro.product.cpu.abi` 确认 `arm64-v8a`，并卸载不同构建者签名的旧包后再装官方包 |

### 脱敏可复制的环境核查命令（Windows / macOS / Linux）

在盲目更换安装包前，先复制以下命令收集本机架构、运行库与签名事实：

```powershell
# Windows PowerShell：核对 CPU 架构、系统版本、WebView2 与 .NET 运行时
[System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture
(Get-CimInstance Win32_OperatingSystem) | Select-Object Caption, Version, OSArchitecture

# 检查 WebView2 Evergreen 运行时是否已注册
Get-ItemProperty -Path `
  "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}", `
  "HKCU:\Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" `
  -ErrorAction SilentlyContinue | Select-Object name, pv

# 检查已安装的 .NET 运行时列表（v2rayN 等应用需要）
dotnet --list-runtimes 2>$null

# 校验官方下载安装包的 SHA256 哈希（替换为实际本地安装包文件名）
Get-FileHash -Path ".\client-installer.exe" -Algorithm SHA256
```

```bash
# macOS zsh：核对芯片架构、系统版本、Rosetta 2 与官方应用签名状态
uname -m
sw_vers
# 检查是否已安装 Rosetta 2（仅 Apple Silicon 参考）
pkgutil --pkg-info com.apple.pkg.RosettaUpdateAuto 2>/dev/null || echo "Rosetta2 not installed"

# 检查目标官方应用的可执行架构（arm64 / x86_64 / universal）
lipo -archs "/Applications/YourClient.app/Contents/MacOS/YourClient" 2>/dev/null

# 只读校验代码签名与公证评估（切勿执行 spctl --master-disable）
codesign -dv --verbose=2 "/Applications/YourClient.app"
spctl --assess --type execute --verbose=4 "/Applications/YourClient.app"

# 核对官方下载 DMG 的 SHA256 摘要
shasum -a 256 "./client-installer.dmg"
```

```bash
# Linux bash：核对 CPU 架构、glibc 版本、FUSE 支持与动态库缺失项
uname -m
ldd --version | head -n 1
cat /etc/os-release | grep -E '^(NAME|VERSION_ID)='

# 检查动态链接库缺失（替换为实际客户端二进制路径）
ldd /usr/bin/your-proxy-client 2>/dev/null | grep "not found"

# 若 AppImage 因缺少 FUSE2 无法直接挂载，可安全解包并原地测试启动日志
chmod +x ./client.AppImage
./client.AppImage --appimage-extract
./squashfs-root/AppRun
```

### 分支一标准执行步骤（前置条件、验收标准与撤销回滚）

1. **前置条件**：确认浏览器可正常访问对应客户端的官方开源仓库 Release 页面或官方应用商店；可参考[Windows 客户端指南](/clients/windows/)与[macOS 客户端指南](/clients/macos/)核对官方入口，切勿使用搜索引擎竞价广告页。
2. **静默闪退时先抓取系统级崩溃日志**：若双击图标后连错误弹窗都没有，直接靠猜版本效率极低。请按平台先读取系统级崩溃记录，将报错精准定位到具体的缺失库或异常模块：
   - **Windows 端**：打开「事件查看器 > Windows 日志 > 应用程序」，筛选来源为 `Application Error` 或 `.NET Runtime` 的最近记录，重点抄录“错误模块名称”（例如 `WebView2Loader.dll`、`ucrtbase.dll` 或内核 `.exe`）与异常代码（如 `0xc000007b` 往往指向 32/64 位运行库混用）。
   - **macOS 端**：打开自带「控制台（Console.app）> 崩溃报告（Crash Reports）」，查找对应客户端进程名的 `.ips` 记录，重点查看 `Termination Reason` 与 `Dyld Error Message`（能直接暴露架构不匹配或最低 macOS 系统版本不满足）。
   - **Linux 端**：不要反复点击桌面快捷方式，直接打开终端执行客户端可执行文件本体，观察标准错误输出（stderr）中是否出现 `cannot open shared object file`、`GLIBC_` 版本不足或 Wayland 渲染报错（部分 Electron/Tauri 应用在老旧显卡驱动下可通过核对官方启动参数排除 GPU 渲染闪退）。
3. **核对架构并重新获取官方包**：
   - Windows x64 设备选用 `x64`（或 `amd64`）；Windows ARM64 设备（如骁龙本）选用 `arm64`。若为 Tauri 架构客户端报白屏，先从微软官方安装 WebView2 Evergreen Standalone Installer 后重启客户端。
   - macOS M1/M2/M3/M4 设备一律优先选用 `aarch64` / `arm64` 原生包，Intel 设备选用 `x64` / `intel` 包。若 `spctl` 提示未公证但你已逐字节核对官方 GitHub Release 的 SHA256 哈希一致，请打开「系统设置 > 隐私与安全性」，仅针对该单一应用点击“仍要打开”，切勿修改全局安全开关。
   - Linux 发行版（如 Ubuntu 24.04 默认移除 `libfuse2`）优先选择官方提供的 `.deb` / `.rpm` 原生安装包；若仅提供 AppImage，使用 `--appimage-extract` 解包启动即可，无需强行降级系统库。
   - Android 设备优先从官方 Release 选择 `arm64-v8a` APK；若曾安装过非同源构建，先备份本地配置再卸载旧包，避免签名冲突。
4. **验证标准**：终端直接启动客户端主程序后无 `not found`、`Bad CPU type` 或运行库缺失报错，GUI 主窗口在 5 秒内完成渲染，且关于页面显示的客户端版本与内核版本与官方 Release 一致。
5. **撤销与回滚**：若新装运行库或新版本客户端在旧系统上引入渲染异常，卸载刚安装的客户端版本并切回上一个已核验哈希的官方稳定版本；通过 `--appimage-extract` 解包的 Linux 临时目录直接删除 `squashfs-root` 即可彻底清理，不污染系统目录。

---

## 三、分支二：本地端口冲突定位、残留内核清理与端口重分配

如果客户端主界面能够正常打开，但状态栏始终显示“内核未启动”“连接内核失败”，或在日志中看到 `bind: address already in use`、`listen tcp 127.0.0.1:7897: bind: Only one usage of each socket address`、`An attempt was made to access a socket in a way forbidden by its access permissions`，90% 以上属于**本地监听端口冲突或端口段被系统预留**。

### 常见代理客户端默认端口与典型冲突源对照表

| 默认端口 | 常见归属客户端 / 内核用途 | 高频冲突来源 | 推荐安全替代端口 |
|---|---|---|---|
| `7890` / `7891` | Clash 系旧版默认 HTTP / SOCKS5 或 mixed-port | 多款 Clash 分支并存、残留 `mihomo` 进程、本地开发反向代理 | `17890` 或 `27890` |
| `7897` | Clash Verge Rev 等新版 Mihomo 客户端默认 mixed-port | 异常退出后未销毁的子进程、Windows Hyper-V/WSL2 动态排除端口段 | `17897` 或 `27897` |
| `9090` / `9097` | Mihomo External Controller（REST API 面板端口） | Prometheus、Cockpit、IDE 调试器、残留另一 Clash 内核 | `19090` 或 `19097`（务必仅绑定 `127.0.0.1`） |
| `10808` / `10809` | v2rayN 默认 SOCKS5（10808）与 HTTP（10809）端口 | 残留 `xray.exe` / `sing-box.exe`、重复开启多个 v2rayN 实例 | `20808` / `20809` |
| `2017` / `20170`–`20172` | v2rayA Web 管理界面与透明代理端口 | Docker 容器映射、本地微服务端口 | `22017`（仅限回环） |
| `1080` / `2080` / `12334` | sing-box / Hiddify / 通用 SOCKS5 入站 | SSH 动态转发 `ssh -D 1080`、其他安全代理工具 | `12080` 或 `22334` |

### 脱敏可复制的端口占用定位命令（Windows / macOS / Linux）

以下所有命令均只查询本机监听状态，不触发任何外部网络连接：

```powershell
# Windows（建议管理员 PowerShell）：排查 7890/7897/9090/10808/10809 占用 PID
netstat -ano | findstr /R ":7890 :7897 :9090 :9097 :10808 :10809"

# 根据上一步输出的最后一列 PID 查询具体进程名称（将 12345 替换为真实 PID）
tasklist /FI "PID eq 12345"
Get-Process -Id 12345 | Select-Object Id, ProcessName, Path

# 关键检查：若 netstat 无输出却依然报权限/绑定拒绝，检查 Hyper-V / WSL2 系统排除端口段
netsh interface ipv4 show excludedportrange protocol=tcp
netsh interface ipv4 show excludedportrange protocol=udp
```

```bash
# macOS zsh：排查常用代理与控制器端口的监听进程
lsof -nP -iTCP:7890,7897,9090,9097,10808,10809 -sTCP:LISTEN

# 若需查看特定 PID 的完整启动路径与父进程（将 12345 替换为真实 PID）
ps -o pid,ppid,user,comm,args -p 12345

# 检查是否存在孤立残留内核进程
pgrep -fl "mihomo|clash|xray|sing-box"
```

```bash
# Linux bash：使用 ss 定位监听套接字及归属进程（普通用户可能只见自身进程，必要时加 sudo）
ss -tulpn | grep -E ':(7890|7897|9090|9097|10808|10809)\b'

# 查看对应进程的命令行与工作目录
ps -ef | grep -E "mihomo|clash|xray|sing-box" | grep -v grep
```

### 端口清理与干净重分配标准 SOP

1. **前置条件**：先通过客户端托盘菜单执行一次正常“退出”（Quit），等待 3 秒再运行上述端口查询命令，以便区分“正常驻留进程”与“异常孤立进程”。
2. **按占用者性质分类处置**：
   - **情况 1：占用者是残留的代理内核进程**（如 `verge-mihomo.exe`、`mihomo`、`xray`、`sing-box`，且对应 GUI 已关闭）。使用 `taskkill /PID 12345 /F`（Windows）或 `kill -TERM 12345`（macOS/Linux，若 3 秒不退再 `kill -KILL`）清理孤立进程。
   - **情况 2：占用者是另一款同时安装的代理软件**。同一台主机不建议并发运行两套抢占系统代理和相同端口的客户端；关闭不使用的那一款并取消其开机自启。
   - **情况 3：占用者是业务软件（如 Prometheus 占 9090）或 Windows 排除端口段**。不要强制杀掉业务服务，也不要随意关闭 Hyper-V/WSL2；直接为代理客户端重新分配高位空闲端口。
3. **干净重分配配置要点**：
   - 将混合入站端口（`mixed-port`）调整为高位端口（例如 `17897`），控制器端口（`external-controller`）调整为 `127.0.0.1:19097`；v2rayN 类客户端可将本地 SOCKS/HTTP 调整为 `20808` / `20809`。
   - **安全约束**：若无明确的局域网共享需求，务必确保监听地址绑定在 `127.0.0.1`（关闭 `allow-lan`），防止局域网内其他设备未经鉴权接入你的代理端口或控制器 API。
   - 若此前在终端、Git、IDE 或浏览器扩展（如 SwitchyOmega/ZeroOmega）中写死过旧端口（如 `127.0.0.1:7890`），同步更新为新端口，避免“客户端已启动但应用连不上旧端口”。
4. **多客户端长期并存时的端口段与开机自启隔离规范**：不少测试或开发用户会在同一台电脑上同时安装 Clash Verge Rev、v2rayN 与 Hiddify 等多款客户端。为彻底杜绝重启电脑后的“抢端口随机闪退”，建议遵守两条硬性约束：
   - **开机自启唯一原则**：整台设备只允许一款主力客户端开启“开机自启”与“自动接管系统代理”，其余备用客户端一律关闭自启与静默启动。
   - **端口段分区规划**：给不同内核系的客户端预先分配互不重叠的高位端口段，例如 Mihomo 系统一使用 `17897`（代理）+ `19097`（控制器），Xray 系使用 `20808` / `20809`，sing-box 系使用 `22334`，并统一限定监听地址为 `127.0.0.1`。这样即便临时需要对照测试两款软件，也绝不会触发底层套接字争抢。
5. **验收标准**：重新启动客户端后，`netstat` / `lsof` / `ss` 能准确看到目标新端口处于 `LISTEN` 状态且仅绑定 `127.0.0.1`，内核状态指示灯保持在线 60 秒不重启。
6. **撤销与回滚**：若重分配端口后发现某些旧脚本强依赖原端口，先解决原端口占用者（停用冲突软件或调整其端口），再在客户端设置中将 `mixed-port` 与 `external-controller` 改回默认值并重启内核。

---

## 四、分支三：损坏配置文件与启动即闪退的隔离恢复流程

很多用户在“昨天还完全正常，今天导入了一份新订阅、手改了 YAML 规则或升级内核版本后，客户端一启动就崩溃退出”的场景下，最容易犯的错误是直接卸载重装。由于绝大多数客户端卸载时**不会清除用户配置目录**，重装后依然会读取同一份损坏的配置文件，导致问题原封不动复现；反过来，若贸然直接删除配置目录，又会把历史自建分流规则、分组策略和所有有效订阅一并清空。

正确的工程做法是**非破坏性隔离备份（Quarantine）→ 冷启动验本体 → 离线语法校验 → 逐项迁回**。

### 三大桌面系统常见配置目录速查表

不同客户端与安装方式（安装版 vs 便携版）的路径略有差异，下表列出标准环境变量路径，操作前请先确认目标目录确实存在：

| 操作系统 | 常见配置与数据存放位置 | 典型包含文件 | 注意事项 |
|---|---|---|---|
| Windows | `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev\`、`%APPDATA%\clash-nyanpasu\`、`%LOCALAPPDATA%\...` 或 v2rayN 便携目录下的 `guiConfigs\` | `config.yaml`、`verge.yaml`、`profiles\`、`guiNConfig.json`、`.mmdb` / `.dat` 地理数据库 | 便携版通常将配置存放在可执行文件同级目录，而非 `%APPDATA%` |
| macOS | `~/Library/Application Support/<客户端标识>/`、`~/Library/Preferences/<BundleID>.plist`、`~/.config/mihomo/` | 订阅档案目录、GUI 状态文件、核心运行配置、规则缓存 | 某些沙盒或 App Store 应用配置位于 `~/Library/Containers/<BundleID>/Data/` |
| Linux | `$HOME/.config/<客户端标识>/`、`$HOME/.local/share/<客户端标识>/`、`$HOME/.config/mihomo/` | `profiles/`、YAML/JSON 配置、GeoIP/GeoSite 缓存、日志文件 | 曾误用 `sudo` 启动会导致目录属主变成 `root:root`，普通用户无法写入而闪退 |

### 典型配置损坏诱因与离线识别特征

- **YAML 缩进或制表符混用**：在 `rules:` 或 `proxies:` 中混入 Tab 键或缺少冒号后空格，Mihomo 解析阶段直接报 `yaml: line XX: found character that cannot start any token` 并退出。
- **跨内核版本废弃字段**：例如老旧配置中的 Clash Legacy 字段在 Mihomo 新版被移除，或 sing-box 1.11+ 与旧版 `inbound` / `dns` / `rule_set` 结构不兼容，引发核心 `FATAL` 退出。
- **半截地理库文件（Truncated MMDB / GeoSite）**：网络中断导致 `Country.mmdb`、`geoip.dat` 或 `geosite.dat` 仅下载了 0 字节或残缺内容，内核加载规则阶段直接 panic。
- **Linux 属主权限损坏**：曾以 `sudo` 启动过 GUI，导致 `$HOME/.config/...` 内写入了 `root` 属主文件，此后普通用户启动时因无法覆盖锁文件而崩溃。

### 脱敏可复制的安全隔离与离线校验命令

```powershell
# Windows PowerShell：第 1 步先结束可能残留的客户端与内核进程（按实际名称调整）
Get-Process -Name "clash-verge","verge-mihomo","v2rayN","xray","sing-box" -ErrorAction SilentlyContinue | Stop-Process -Force

# 第 2 步非破坏性重命名备份配置目录（示例路径，按实际客户端目录替换）
$cfgDir = Join-Path $env:APPDATA "io.github.clash-verge-rev.clash-verge-rev"
if (Test-Path $cfgDir) {
  Rename-Item -Path $cfgDir -NewName ("io.github.clash-verge-rev.clash-verge-rev.bak-20261222")
}

# 第 3 步若需对备份中的 YAML 或 JSON 做离线只读语法测试（不启动代理监听）
# Mihomo 核心示例：
.\verge-mihomo.exe -t -d "$env:APPDATA\io.github.clash-verge-rev.clash-verge-rev.bak-20261222" -f "$env:APPDATA\io.github.clash-verge-rev.clash-verge-rev.bak-20261222\profiles\sample.yaml"
# sing-box 核心示例：
.\sing-box.exe check -c ".\backup-config.json"
```

```bash
# macOS / Linux：第 1 步确认无残留进程
pkill -f "mihomo|sing-box|xray" 2>/dev/null || true

# 第 2 步非破坏性重命名配置目录（macOS 示例；Linux 改为 "$HOME/.config/<client-dir>"）
CFG_DIR="$HOME/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev"
[ -d "$CFG_DIR" ] && mv "$CFG_DIR" "${CFG_DIR}.bak-20261222"

# Linux 额外检查：排查是否曾因 sudo 启动导致属主异常
ls -ld "$HOME/.config" "$HOME/.config/"* 2>/dev/null | head -n 30

# 第 3 步使用内核自带校验开关做离线配置测试（零外网连接）
mihomo -t -d "${CFG_DIR}.bak-20261222" -f "${CFG_DIR}.bak-20261222/profiles/sample.yaml"
# 若为 sing-box 或 Xray-core：
sing-box check -c "${CFG_DIR}.bak-20261222/config.json"
xray run -test -c "${CFG_DIR}.bak-20261222/config.json"
```

### 分支三标准执行步骤（前置条件、验收标准与撤销回滚）

1. **前置条件**：已确认客户端安装包本身无架构与运行库问题，且端口未被占用；备份磁盘至少保留 200 MB 空余空间。
2. **隔离并冷启动**：将整个配置目录重命名追加 `.bak-20261222` 后缀，直接重新启动客户端。客户端会自动生成一份干净的空白初始配置。
   - 若冷启动成功且主窗口稳定在线：100% 证实原故障由旧配置、残缺地理库或状态缓存引起。
   - 若冷启动依然闪退：说明问题不在配置，立即回退检查分支一（运行库/签名）或查看操作系统崩溃日志（Windows 事件查看器 Application 日志、macOS 控制台 Crash Reports、Linux `journalctl --user -xe`）。
3. **定位损坏文件并精准迁回**：
   - 先检查 `.bak-20261222` 目录中体积异常偏小（如 0 KB 或几 KB）的 `.mmdb` / `.dat` / `.srs` 地理与规则库文件，此类文件无需迁回，直接让客户端联网重新拉取即可。
   - 对备份目录中的自建规则和订阅配置逐一执行 `-t` / `check` / `-test` 校验；校验返回 `test is successful` 或退出码 `0` 的文件，才导入或复制回新目录。
   - 凡是校验报错的订阅档案，不要强行覆盖，转往[订阅失败与解析排障](/diagnosis/subscription-failed/)核查订阅格式与内核版本匹配关系。
4. **验收标准**：客户端在干净配置下可正常启动、退出并二次重启，迁回的自定义规则与有效配置均能通过内核语法检查且无 `FATAL` 报错。
5. **撤销与回滚**：若隔离后发现需要还原原始状态，先完全退出客户端，将新建的空配置目录移走（如改名为 `.fresh`），再把 `.bak-20261222` 改回原目录名即可完整回到操作前快照。

---

## 五、分支四：TUN 虚拟网卡、系统服务模式与企业 VPN 网卡冲突排障

不少用户遇到一种更隐蔽的启动失败：普通模式下界面能打开，但一旦勾选“TUN 模式”或“服务模式”，客户端立刻弹出服务连接失败、内核退出，甚至在下次开机自启时因自动恢复 TUN 而陷入无限闪退循环。深入原理可结合[系统代理与 TUN 模式区别](/guides/system-proxy/)阅读，这里聚焦**系统权限、驱动与虚拟网卡冲突的工程排障**。

### 跨平台 TUN / 服务模式故障排查矩阵

| 平台 | 核心依赖机制 | 典型启动失败根因 | 安全排查路径 |
|---|---|---|---|
| Windows | Windows Service（如 Clash Verge Service）+ Wintun 驱动（`wintun.dll`） | 服务未注册或被禁用；非管理员账户无权限创建虚拟网卡；其他 VPN 占用同版本/旧版 Wintun；安全软件拦截未核验侧车核心 | 用 `sc query` 查服务状态；停用冲突 VPN；先关 TUN 验系统代理；核验官方哈希后处理误报 |
| macOS | System Extension / Network Extension（`NEPacketTunnelProvider`）或特权 Helper LaunchDaemon | 系统扩展尚未在「隐私与安全性」批准；旧版残留 `utun` 路由未释放；企业 MDM 策略禁止第三方网络扩展 | 运行 `systemextensionsctl list` 与 `ifconfig` 检查；在受管企业电脑上改回纯系统代理 |
| Linux | `/dev/net/tun` 字符设备 + `tun` 内核模块 + `CAP_NET_ADMIN` 能力 | 容器或精简内核缺失 `/dev/net/tun`；普通用户无能力位却误用 `sudo` 运行 GUI；与 `systemd-resolved` 或 NetworkManager 路由抢占 | 检查设备节点与模块；仅对内核二进制授最小 `setcap` 权限或采用官方 systemd 服务 |

### 脱敏可复制的 TUN 与虚拟网卡检查命令

```powershell
# Windows 管理员 PowerShell：检查相关后台服务与虚拟网卡状态
Get-Service | Where-Object { $_.Name -match "clash|verge|mihomo|v2ray|sing|hiddify" } | Format-Table Name, Status, StartType -AutoSize

# 查看当前系统所有网络适配器，识别 Wintun、Hyper-V、WSL、企业 VPN 虚拟网卡
Get-NetAdapter | Select-Object Name, InterfaceDescription, Status, InterfaceIndex | Format-Table -AutoSize

# 检查默认路由跃点数，识别是否与企业 VPN（AnyConnect/GlobalProtect/WireGuard）冲突
Get-NetRoute -DestinationPrefix "0.0.0.0/0" | Select-Object InterfaceAlias, NextHop, RouteMetric, InterfaceMetric | Format-Table -AutoSize
```

```bash
# macOS zsh：检查系统网络扩展状态、utun 接口与特权守护进程
systemextensionsctl list 2>/dev/null

# 查看当前活跃的 utun 虚拟网卡（注意 macOS 系统自身也会创建 utun0/utun1，不要误删系统项）
ifconfig | awk '/^utun[0-9]+:/{flag=1} flag{print} /^$/{flag=0}' | head -n 40

# 检查默认路由走向
route -n get default

# 检查本地是否存在相关 LaunchDaemon（只读查询）
ls -la /Library/LaunchDaemons/ 2>/dev/null | grep -iE "clash|verge|mihomo|surge|sing|hiddify"
```

```bash
# Linux bash：检查 /dev/net/tun 节点、tun 内核模块、现有 tun 接口与文件能力位
ls -l /dev/net/tun
lsmod | grep -w tun || modinfo tun | head -n 5
ip -brief link show type tun

# 查看目标内核二进制当前的能力位（替换为实际内核路径）
getcap /usr/local/bin/mihomo 2>/dev/null

# 查看 systemd 服务日志（如使用 v2rayA 或官方 systemd 单元）
systemctl status v2raya --no-pager 2>/dev/null
```

### 场景化排障与“因 TUN 导致启动即崩溃”的离线关闭法

#### 1. Windows：Service Mode、Wintun 与企业 VPN 冲突
- **服务未就绪**：若客户端采用 Service Mode 架构（如 Clash Verge Rev），当 Windows 服务未安装或处于 `Stopped` 状态时，直接开启 TUN 会报内核提权失败。应先在客户端设置中按官方指引安装或重启服务，再验证 `Get-Service` 显示为 `Running`。
- **Hyper-V / WSL2 / 企业 VPN 共存冲突**：Cisco AnyConnect、Palo Alto GlobalProtect、Sangfor EasyConnect 与 WireGuard 等企业 VPN 同样会在三层劫持默认路由并注册虚拟网卡。若 `Get-NetAdapter` 显示已有活跃的企业 VPN 虚拟网卡，**切勿同时开启代理客户端 TUN 模式**，应将代理切换为纯系统代理，或仅在断开企业 VPN 后按需启用 TUN。
- **安全软件隔离侧车核心的合规处置**：部分桌面客户端采用“前端壳 + 独立核心可执行文件（Sidecar）”结构，在首次安装或内核升级时偶发触发 Windows Defender 或终端杀毒软件的启发式误报，表现为界面能开但内核文件消失或无法拉起。遇到此类情况，**严禁直接关闭整个实时防病毒保护**；正确流程是：先回到官方 GitHub Release 页面核对原始安装包的 SHA256 哈希，再在安全中心查看「保护历史记录」确认被拦截的确系该官方目录下的核心二进制（路径与哈希完全吻合），仅在确认无篡改后对该单个已核验版本执行放行，若来源存疑则立即彻底删除。
- **离线关闭导致闪退的 TUN 开关**：如果开启 TUN 后客户端一启动就闪退导致连界面都点不到，先按分支三的方法结束进程，用纯文本编辑器打开配置目录下的运行配置（如 `verge.yaml` 或 `config.yaml`），将 `enable_tun_mode: true` 或 `tun: enable: false` 改为关闭状态，保存后再以普通系统代理启动。

#### 2. macOS：Network Extension 授权与受管设备边界
- 首次启用基于 Network Extension 的客户端（如 Surge Mac、sing-box for macOS 或启用系统扩展的桌面客户端）时，系统会弹窗拦截并要求在「系统设置 > 隐私与安全性」中点击允许，同时在「网络 > VPN 与过滤条件」确认配置已添加。
- 如果在公司发放的 MDM 受管 Mac 上运行 `systemextensionsctl list` 发现扩展始终处于 `waiting for user` 或被策略拒绝，属于企业安全基线限制，切勿尝试绕过 MDM；直接关闭 TUN，使用普通系统代理配合终端临时变量即可满足日常开发需求。
- **休眠唤醒与 Wi-Fi 切换后的 TUN 假死处理**：笔记本合盖休眠、更换有线/无线网卡或从公司内网切换至家庭网络时，旧 `utun` 虚拟网卡的默认路由句柄可能与新的物理出口失步，表现为客户端仍显示运行中但无法重启核心或新开连接。此时无需重启整台电脑，在客户端内依次关闭 TUN → 等待 2 秒待路由表自动归位 → 重新开启 TUN，即可重建干净的路由绑定。

#### 3. Linux：最小权限授权与路由共存
- 若 `ls -l /dev/net/tun` 提示不存在（常见于精简容器或未加载模块的环境），先确认宿主机是否放行了 `tun` 设备；实体桌面机可通过 `sudo modprobe tun` 加载内核模块。
- **最小权限原则**：对独立的 Mihomo 或 sing-box 核心二进制，只需执行 `sudo setcap 'cap_net_admin,cap_net_bind_service=+ep' /path/to/core`（以普通用户身份运行 GUI），绝不要长期用 `sudo` 启动整个图形界面进程。
- **撤销授权命令**：若不再需要 TUN 模式，执行 `sudo setcap -r /path/to/core` 即可立即收回内核的能力位。

---

## 六、启动恢复后的闭环验收与标准回滚 SOP

排障不是“窗口弹出来了就结束”。为了避免下次重启电脑再次复现、或因排障残留导致断网，请按以下 5 项验收指标完成闭环确认。

### 5 步闭环验收命令与通过标准

1. **进程树干净验收**：确认本机只存在一套正在运行的代理 GUI 与对应的单个内核进程，无多份残留 `mihomo` / `xray` / `sing-box` 并存。
2. **回环监听安全验收**：使用 `netstat` / `lsof` / `ss` 确认入站代理端口与控制器端口仅监听在 `127.0.0.1`（除非你明确勾选且需要局域网共享），无意外的 `0.0.0.0` 裸奔暴露。
3. **冷重启复现测试**：点击托盘“正常退出”，等待 3 秒确认端口彻底释放，再重新双击启动一次，确认无闪退、无端口冲突、无残留报错。
4. **本地环回连通自检**：在不依赖外部真实网站的前提下，使用以下命令确认本地代理端口已开始正常接受代理协议请求（对 `example.invalid` 预期能看到代理服务器响应握手或返回代理层状态，而非 `Connection refused`）：

```bash
# Windows PowerShell（使用系统自带 curl.exe，将 7897 替换为你的实际端口）
curl.exe -v --proxy http://127.0.0.1:7897 --max-time 5 http://example.invalid 2>&1 | Select-String -Pattern "Connected to 127.0.0.1|Proxy|HTTP/"

# macOS / Linux：检验本地代理端口是否已正常监听并响应（预期看到 Connected to 127.0.0.1）
curl -v --proxy http://127.0.0.1:7897 --max-time 5 http://example.invalid 2>&1 | grep -E "Connected to 127\.0\.0\.1|HTTP/"
```

5. **异常退出后的断网兜底检查（清除残留 `127.0.0.1` 系统代理）**：若排障途中强制结束了客户端导致系统代理开关残留，可按以下命令一键核查并复位直连：

```powershell
# Windows PowerShell：查询并关闭残留的 IE/WinINET 手动系统代理
Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" | Select-Object ProxyEnable, ProxyServer
# 仅在确认需要恢复直连时取消注释下一行执行：
# Set-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" -Name ProxyEnable -Value 0
```

```bash
# macOS zsh：查看当前系统代理状态（将 Wi-Fi 替换为实际活跃网络服务名，如 Ethernet）
scutil --proxy
# 若需手动关闭残留代理，可执行：
# networksetup -setwebproxystate "Wi-Fi" off
# networksetup -setsecurewebproxystate "Wi-Fi" off
# networksetup -setsocksfirewallproxystate "Wi-Fi" off
```

### 全流程改动撤销与回滚对照表

| 排查阶段做过的改动 | 对应完整撤销 / 回滚方法 | 回滚后核验项 |
|---|---|---|
| 分支一：解包 Linux AppImage（`squashfs-root`） | 直接删除临时 `squashfs-root` 目录，切回官方原生包 | 原安装目录与系统库无改动 |
| 分支二：修改 `mixed-port` 或控制器端口 | 在客户端设置中恢复原端口，并同步恢复浏览器扩展或终端环境变量 | `lsof` / `netstat` 显示原端口正常监听 |
| 分支三：重命名备份配置目录（`.bak-20261222`） | 退出客户端，移走新建空目录，将 `.bak-20261222` 改回原名称 | 客户端重新加载原配置清单 |
| 分支四：启用 Windows 服务模式或 Linux `setcap` | 在客户端内卸载服务（或 `sc stop` 后卸载）；Linux 执行 `sudo setcap -r /path/to/core` | `Get-Service` 无残留运行项；`getcap` 输出为空 |
| 通用兜底：手动清除系统代理 | 客户端正常启动后重新勾选「系统代理」开关即可自动写回 | 浏览器恢复正常分流访问 |

---

## 七、按角色划分的启动前检查清单

不同使用场景的故障触发点差异明显。建议根据自身角色，在首次部署或版本升级前对照执行对应清单：

### 角色 A：普通桌面办公用户（Windows / macOS）
- 安装包来源已核对为[官方客户端档案](/clients/)列出的 GitHub Release 或官方应用商店，且已匹配本机 CPU 架构（x64 vs arm64）。
- 首次启动优先仅开启**系统代理**，确认浏览器可正常使用后再决定是否需要 TUN 模式。
- 遇到 macOS 开发者提示或 Windows 拦截提示时，先校验 SHA256 摘要，绝不关闭系统级安全防护。
- 已知晓异常退出导致网页打不开时，如何进入系统网络设置关闭残留的 `127.0.0.1` 手动代理。

### 角色 B：开发者与多工具环境用户（WSL2 / Docker / 多客户端并存）
- Windows 开启 Hyper-V、WSL2 或 Docker Desktop 时，已运行 `netsh interface ipv4 show excludedportrange protocol=tcp` 避开系统预留端口段。
- 避免同时自启两款代理客户端（例如 Clash Verge Rev 与 v2rayN 并行运行），防止端口冲突与系统代理互相覆盖。
- 控制器端口（如 `9090` / `19097`）严格绑定在 `127.0.0.1` 且配置访问密钥，避免与本地监控或开发服务冲突。
- 修改核心配置文件前已习惯先保留 `.bak-YYYYMMDD` 备份，并使用 `mihomo -t` 或 `sing-box check` 做离线校验。

### 角色 C：Linux 桌面与终端运维用户
- 核对 `uname -m` 与 `ldd --version`，Ubuntu/Debian 新版优先选用 `.deb` 官方包或 `--appimage-extract`，避免强装不兼容旧库。
- 确认 `$HOME/.config/` 下代理目录属主为当前普通用户，杜绝以 `sudo` 直接启动桌面 GUI。
- 开启 TUN 前确认 `/dev/net/tun` 可用，且仅使用最小 `cap_net_admin,cap_net_bind_service` 或官方 systemd 服务单元。

### 角色 D：移动端与 OpenWrt 进阶用户
- Android 安装前核对 `arm64-v8a` ABI，升级时仅使用同一官方签名来源的 APK，不混装第三方修改包。
- iOS 用户核对应用商店区域与客户端支持的订阅格式（参考[接入检查器](/tools/access-check/)），确认网络扩展权限已在系统 VPN 配置中正常授权。
- OpenWrt 路由器用户（OpenClash / PassWall2 / Nikki / HomeProxy）启动前先核对闪存剩余空间、内核二进制架构与防火墙后端（`fw4` / `nftables` vs `iptables`）兼容性，避免服务反复崩溃占用内存。

若客户端已完成上述全部检查、进程与本地端口均处于正常监听状态，但访问网页仍然加载超时或节点无响应，则故障已越过本机启动阶段，请直接进入[连接超时全链路排障手册](/diagnosis/connection-timeout/)继续定位网络、DNS 与节点链路问题。
