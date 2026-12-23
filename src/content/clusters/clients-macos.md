---
slugKey: "clients-macos"
sectionTitle: "macOS 代理客户端架构选型、终端接管与多网共存工程手册"
sectionSubtitle: "覆盖 Apple Silicon 与 Intel 双架构核验、Gatekeeper 公证安全安装、11 款收录客户端能力矩阵、networksetup 系统代理与 utun 虚拟网卡隔离、开发者 CLI 与容器接管、苹果生态及企业 VPN 共存以及一键安全回滚 SOP。"
updatedAt: "2026-12-22"
faqs:
  - question: "Apple Silicon（M1 至 M4 芯片）Mac 误装了 Intel（x64）版本客户端会有什么问题？"
    answer: "虽然 macOS 的 Rosetta 2 可以转译运行 x86_64 图形界面，但代理内核持续处理高并发网络包时会产生额外 CPU 占用与电量消耗，且在安装特权服务或启用 TUN 虚拟网卡时更容易出现架构不匹配报错。建议通过终端执行 uname -m 确认输出为 arm64 后，优先下载标注 arm64、aarch64 或 universal 的官方发行包。"
  - question: "双击从 GitHub 下载的 macOS 客户端提示「无法验证开发者」或「已损坏」时，应该如何安全处置？"
    answer: "首先切勿直接对来源不明的软件包执行任何解除系统保护的终端命令。正确步骤是回到项目官方仓库核对发布者身份与 SHA-256 校验值，确认文件确实来自官方未篡改版本后，先查看系统设置中的「隐私与安全性」是否提供官方允许入口；若文件下载不完整或哈希不一致，应直接删除并重新从官方渠道获取。"
  - question: "macOS 上应该优先用系统代理（System Proxy）还是虚拟网卡模式（TUN / 增强模式）？"
    answer: "日常以 Safari、Chrome 和常规桌面应用为主时，系统代理（System Proxy）架构最轻量、对系统路由侵入最小，且不易与企业 VPN 或局域网设备冲突；只有当您需要让命令行工具、容器引擎、非系统代理应用或 UDP 流量统一走分流规则，且明确掌握回滚方法时，再按需启用 TUN 或增强模式。"
  - question: "为什么 Mac 浏览器可以正常访问目标网站，但终端里的 git、brew、curl 或 pip 依然超时？"
    answer: "macOS 的系统代理配置存储在 System Configuration 框架中，浏览器与原生 URLSession 应用会自动读取，但大多数命令行工具默认只认当前 Shell 进程里的 HTTP_PROXY、HTTPS_PROXY 与 ALL_PROXY 环境变量。解决办法是在 ~/.zshrc 中定义按需启停的终端代理函数，或合规开启客户端的 TUN 模式。"
  - question: "退出或卸载 macOS 代理客户端后，Safari 和微信突然全部断网该如何快速恢复？"
    answer: "这通常是客户端异常退出导致系统网络服务中残留了指向 127.0.0.1 本地端口的手动代理开关。无需重启电脑或重装系统，打开系统设置关闭对应 Wi-Fi 或以太网接口下的网页代理与 SOCKS 代理，或在终端执行 networksetup 命令将所有活跃接口代理状态置为 off 即可立即恢复直连。"
  - question: "开启代理或 TUN 模式后，Mac 的隔空投送（AirDrop）、通用剪贴板和随航（Sidecar）失效怎么办？"
    answer: "苹果生态的接力与隔空投送高度依赖局域网 mDNS（.local 域名）、特定多播地址（224.0.0.251）以及直连对等网络。若客户端开启了全局模式或 Fake-IP 未放行 .local 与局域网保留网段，设备发现数据包会被错误劫持。将 .local、lan、保留私网 CIDR 以及苹果本地发现域名加入 fake-ip-filter 与直连规则即可恢复。"
  - question: "macOS 上的 iCloud 专用代理（Private Relay）可以和本地代理客户端同时开启吗？"
    answer: "不建议同时启用。iCloud 专用代理会将 Safari 与部分系统流量经由苹果双跳加密隧道发送，当本地代理客户端开启规则分流或 TUN 接管时，容易造成双重封装、出口地区漂移、网页加载超时或分流规则失效。日常使用第三方代理客户端时，建议在系统设置的 iCloud 选项中暂时关闭专用代理。"
  - question: "工作 Mac 需要连接公司的 Cisco Secure Client 或 GlobalProtect 等企业 VPN，能和个人代理同时开吗？"
    answer: "强烈不建议同时开启两个都会修改路由表与 DNS 的虚拟网卡工具。双 TUN 并发极易触发路由死循环、内网域名解析失败，甚至违反企业终端安全合规政策。稳妥做法是工作连企业 VPN 前先彻底关闭个人客户端的 TUN 与系统代理，两者严格分时切换，或在受管工作机上仅遵循公司 IT 规范。"
  - question: "Docker Desktop 或 OrbStack 在 macOS 上拉取镜像失败，应该如何配置代理而不影响宿主机？"
    answer: "容器守护进程运行在轻量级 Linux 虚拟机内部，容器内看到的 127.0.0.1 指向虚拟机自身而非 macOS 宿主机。您需要在 Docker Desktop 的 Resources -> Proxies 或 OrbStack 的网络设置中，将代理地址指向宿主机的网桥别名（如 http://host.docker.internal:7890）并在客户端允许局域网或本机网桥连接，同时将私有镜像仓库域名加入免代理列表。"
  - question: "Clash Verge Rev、FlClash、v2rayN、Surge Mac 和 sing-box for macOS 之间应该如何选型？"
    answer: "选型核心不看主观排名，而看订阅格式、内核形态与使用场景：如果机场提供标准 Clash YAML 且希望界面简洁，可在 Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Mi 或 Clash Party 中核对最新发行版后择一；如果使用 Xray/V2Ray URI 或需多核心切换，可看 v2rayN；偏原生 sing-box JSON 生态可选 sing-box for macOS、Hiddify 或 Karing；若需要深度网络抓包调试且接受商业授权，可评估 Surge Mac。"
---

## 一、Apple Silicon 与 Intel 双架构识别、安装包校验与 Gatekeeper 安全边界

在 macOS 平台部署网络配置与代理客户端，第一步绝不是盲目搜索「一键下载」，而是建立「硬件指令集匹配」「官方发布源核验」与「系统安全边界」三项工程前置基准。与 Windows 不同，当前在役的 Mac 设备横跨 Apple Silicon（M1、M2、M3、M4 系列，底层架构 `arm64`）与历史 Intel 处理器（底层架构 `x86_64`）两大分支；同时 macOS 拥有严格的 Gatekeeper 公证校验、System Extensions（系统扩展）审批以及独立的网络配置数据库，任何一个前置环节出错，都会在后续演变为「应用闪退」「TUN 权限反复弹窗失败」或「升级后配置无法加载」。

### 1.1 精确识别本机芯片架构与 Rosetta 2 转译状态

在下载任何 `.dmg`、`.pkg` 或 `.zip` 安装包前，请先打开「终端（Terminal）」，通过以下命令确认宿主机的真实 CPU 架构、macOS 版本以及当前终端是否运行在 Rosetta 2 转译环境中。以下全部命令均为只读查询，不会修改任何系统状态：

```zsh
# 1. 查看硬件架构：Apple Silicon 返回 arm64，Intel Mac 返回 x86_64
uname -m

# 2. 查看 macOS 完整版本号与构建号（用于核对客户端最低系统要求）
sw_vers

# 3. 检查当前 Shell 是否处于 Rosetta 2 转译模式（0 表示原生，1 表示正在转译）
sysctl -n sysctl.proc_translated 2>/dev/null || echo "Intel 原生环境"

# 4. 如果已经安装客户端，核验主程序与内置内核二进制文件的真实架构
# 示例占位路径，请替换为 /Applications 下实际应用名称
file "/Applications/ExampleClient.app/Contents/MacOS/"* 2>/dev/null
```

**工程判断标准**：
- 若 `uname -m` 返回 `arm64`，应优先选择官方 Release 页面标注为 `arm64`、`aarch64`、`apple-silicon` 或 `universal`（通用二进制）的安装包。
- 尽量避免在 Apple Silicon 设备上长期通过 Rosetta 2 转译运行 `x64` / `x86_64` 版本的代理客户端。图形界面转译虽可勉强打开，但后台内核在高频处理加密隧道与虚拟网卡数据包时，会触发额外的二进制指令转译损耗、增大内存占用，并且部分涉及特权辅助服务（Privileged Helper）的组件在跨架构调用时更容易失败。
- 若您使用的是 2020 年前发布的 Intel 芯片 Mac，则必须选择 `x64` / `x86_64` 或 `universal` 安装包，切勿误下 `arm64` 版本，否则双击会直接提示「无法在此 Mac 上打开」。

### 1.2 官方发布渠道核验与 Gatekeeper 安全守则

macOS 代理生态同时存在三类分发渠道：开源项目的 GitHub Releases（如 Clash Verge Rev、FlClash、v2rayN、Clash Nyanpasu、Hiddify、Karing、Clash Mi、Clash Party、v2rayA）、商业独立官网签名包（如 Surge Mac，官方明确说明非 Mac App Store 分发）以及部分支持 Mac App Store 或苹果官方生态分发的客户端（如 sing-box for macOS 需以官方文档复核最新入口）。无论通过哪种渠道获取，都必须坚守以下安全验证 SOP：

1. **只从知识库核对后的官方入口获取**：绝不通过搜索引擎广告位、第三方「高速下载器」、网盘合集包或他人转发的压缩包安装客户端。代理客户端在开启系统代理或 TUN 模式后会接管本机明文或元流量，非官方二次打包产物存在窃取订阅凭据、注入恶意证书或植入后门的高风险。
2. **核对文件哈希与代码签名状态**：对于开源项目提供的 `checksums.txt` 或 `.sha256` 清单，安装前应在本地比对校验值，并检查应用的代码签名与 Gatekeeper 公证状态：

```zsh
# 计算下载镜像的 SHA-256 哈希值，并与官方 Release 页面公布的校验值逐字比对
shasum -a 256 ~/Downloads/ExampleClient-arm64.dmg

# 查看已拖入 /Applications 的应用签名信息（只读核验）
codesign -dv --verbose=4 "/Applications/ExampleClient.app" 2>&1 | head -n 20

# 检验应用是否通过 macOS Gatekeeper 评估（只读检查，不修改安全策略）
spctl --assess --type execute --verbose=4 "/Applications/ExampleClient.app"
```

3. **正确处理未公证开源应用的系统拦截提示**：部分完全由社区志愿者维护的开源客户端未每年向苹果购买开发者公证证书，首次打开时 macOS 可能弹窗提示「无法验证开发者」。此时**绝对不要**为了省事去全局关闭 SIP（系统完整性保护）或全局禁用 Gatekeeper，更不要复制网络上来源不明的 `curl ... | sh` 脚本执行提权操作。合规且安全的做法是：先完成官方仓库来源与 SHA-256 校验，再前往「系统设置 -> 隐私与安全性」底部查看系统是否为该应用提供了「仍要打开」的官方单次授权按钮；如果哈希值无法核对或来源存疑，应立即删除文件并改选已提供完整签名的官方客户端。
4. **使用 Homebrew Cask 时的来源复核**：许多开发者习惯使用 Homebrew 安装桌面软件，但在执行安装前建议先用 `brew info --cask <cask_name>` 核对其中记录的 `url` 与 `homepage` 是否严格指向项目官方仓库或官方网站，确认无误后再继续安装。

---

## 二、macOS 11 款收录客户端内核能力与工程场景对比矩阵

根据本站客户端知识库收录档案，目前明确列出支持 macOS 平台的客户端共有 **11 款**。不同客户端在底层内核、订阅格式兼容性、原生体验、多核调试能力与商业授权形态上存在显著差异。下表从纯粹的技术架构与工程适配维度进行横向对照，不构成任何主观性能排名：

| 客户端档案 | 底层核心 | 主要配置/订阅格式 | 授权与分发渠道 | macOS 典型流量接管能力 | 适合的工程使用场景与关键注意项 |
|---|---|---|---|---|---|
| [Clash Verge Rev](/clients/clash-verge-rev/) | Mihomo（Clash.Meta） | Clash YAML | 开源免费（GPL-3.0），GitHub Releases | 系统代理 + Service Mode / TUN 虚拟网卡 | 规则分流主力桌面端；支持脚本与合并覆写，开启 TUN 前需按官方说明安装服务模式 |
| [FlClash](/clients/flclash/) | Mihomo（Clash.Meta） | Clash YAML | 开源免费，GitHub Releases（原 `chen08209/FlClash` 跳转至 `concord-net/FlClash`） | 系统代理 + TUN（以发行版为准） | 跨 Windows/macOS/Android/Linux 统一界面体验；注意识别仓库迁移后的官方地址 |
| [Clash Nyanpasu](/clients/clash-nyanpasu/) | Mihomo / Clash-rs | Clash YAML | 开源免费（GPL-3.0），GitHub Releases | 系统代理 + 服务模式 / TUN | 偏重桌面配置链增强与多内核切换；各内核对新协议的支持差异需以对应版本核对 |
| [Clash Mi](/clients/clash-mi/) | Mihomo（Clash.Meta） | Clash YAML | 开源免费，官方仓库与商店渠道 | 系统代理 + TUN（以版本为准） | 覆盖五大平台的轻量 Mihomo 客户端，适合希望在 iOS/Android 与 macOS 间沿用同一套 YAML 逻辑的用户 |
| [Clash Party](/clients/clash-party/) | Mihomo（Clash.Meta） | Clash YAML | 开源免费（GPL-3.0），GitHub Releases（旧称 Mihomo Party） | 系统代理 + 内核接管（依发行版核对） | 适合熟悉旧名 Mihomo Party 覆写体系的用户；下载 macOS 安装包时需在发布页逐一核对架构资产 |
| [v2rayN](/clients/v2rayn/) | Xray-core / sing-box / Mihomo | Xray JSON、sing-box JSON、节点 URI | 开源免费（GPL-3.0），GitHub Releases | 系统代理 + TUN（依所选核心与版本） | 多核心节点管理工具，适合同时维护 VLESS/VMess URI 节点与多核心对照测试的进阶用户 |
| [Hiddify](/clients/hiddify/) | sing-box | sing-box JSON、Clash YAML、节点 URI | 开源免费（GPL-3.0），GitHub Releases | 系统代理 + VPN/TUN 模式 | 多协议兼容性广，适合希望一套客户端覆盖桌面与移动端、且订阅格式多样的新手与跨平台用户 |
| [Karing](/clients/karing/) | sing-box | sing-box JSON、Clash YAML、节点 URI | 免费/商店条款以官方为准，GitHub 与商店渠道 | 系统代理 + TUN 接管 | 主打多订阅聚合与 sing-box 路由规则，适合手头有多个机场订阅需要统一规则编排的用户 |
| [sing-box for macOS](/clients/sing-box-macos/) | sing-box | sing-box JSON | 开源免费（GPL-3.0），官方 Apple 平台文档入口 | Apple 原生 Network Extension / 系统代理 | 官方 SFM（sing-box for macOS）客户端，原生贴合 macOS 网络扩展架构，但要求配置为标准 sing-box JSON |
| [Surge Mac](/clients/surge-mac/) | Surge Mac 内置引擎 | Surge Conf | 闭源商业授权（官网独立分发，非 Mac App Store） | 系统代理 + 增强模式（虚拟网卡）+ 网关模式 | 面向开发者与重度苹果用户的网络调试工具，内置请求捕获、重写与局域网网关能力；授权独立于机场服务 |
| [v2rayA](/clients/v2raya/) | V2Ray / Xray-core | 节点 URI、Xray JSON | 开源免费（AGPL-3.0），GitHub Releases | Web 控制台管理 + 代理端口（透明代理需按平台文档核实） | 偏重 Web UI 与多设备后台管理；在 macOS 上更适合作为本地端口服务或与 Linux 习惯一致的开发者使用 |

### 2.1 三步工程选型决策法（告别盲目堆装客户端）

许多 macOS 用户会在电脑里同时装三四个代理软件，结果不仅端口频繁冲突，还常搞混到底是谁接管了系统代理。建议严格按以下三步收口为「1 款主力客户端 + 至多 1 款停用状态的应急备用客户端」：

1. **先锁定机场套餐实际下发的订阅格式**：在品牌面板确认对方原生输出的是 Clash YAML、sing-box JSON、Surge Conf 还是通用 V2Ray URI，可先使用 [订阅格式对照指南](/guides/subscription-formats/) 核对。订阅格式与客户端原生格式一致时，排障成本最低。
2. **再判断日常是否需要强终端/容器接管与抓包调试**：仅浏览器与常规桌面应用访问时，任意一款活跃维护的 Mihomo 或 sing-box 桌面端搭配系统代理即可稳定胜任；若需要频繁对移动端设备做抓包、HTTP 重写或软网关接管，再评估商业授权的 Surge Mac。
3. **坚持同机单活原则**：任何时候只允许 1 款客户端处于运行与接管状态，其余备用软件务必彻底退出（`Cmd + Q`）并关闭开机自启与后台 Helper，防止多个客户端争抢 `7890` / `7891` / `10808` 端口或写入互相覆盖的代理配置。

---

## 三、macOS 系统代理与 TUN 虚拟网卡底层机制及 SOP

理解 macOS 上「系统代理（System Proxy）」与「TUN 虚拟网卡（含 Network Extension 与增强模式）」的底层分工，是解决 90% 疑难杂症的钥匙。

### 3.1 底层机制对照：System Configuration vs `utun` 虚拟接口

```text
【路径 A：macOS 系统代理（System Proxy）模式】
Safari / Chrome / Electron / 原生 URLSession 应用
   └── 读取 System Configuration 代理字典 (scutil --proxy)
         └── 主动将 HTTP/SOCKS 请求发往 127.0.0.1:7890
               └── 本地代理内核（Mihomo / sing-box / Xray / Surge）执行分流并出站
* 局限：多数 CLI（curl/git/brew）、Go/Rust 程序、容器与非 SOCKS5 UDP 流量默认不读取系统代理。

【路径 B：macOS TUN / Network Extension（增强模式）】
本机全部 TCP / UDP / DNS 流量（含浏览器、终端、应用、游戏等）
   └── macOS 内核路由表将目标路由（含 Fake-IP 198.18.0.0/15）导向虚拟网卡 utunX
         └── 代理内核或系统扩展（NEPacketTunnelProvider）从 utunX 读取三层 IP 包
               └── 解析域名与规则后经由物理网卡（en0 等）发出真实加密隧道流量
* 注意：需要特权辅助服务或系统扩展授权，若配置不当更容易与企业 VPN、Docker 或局域网发现冲突。
```

### 3.2 标准部署与分层验收 SOP（含验证与失败停止条件）

请严格按以下 4 个阶段推进，**切勿首次安装就直接同时打开系统代理、TUN、覆写脚本与自定义 DNS**。

#### 阶段一：采集纯净网络基线（变更前留档）

在导入任何订阅之前，打开终端记录当前活跃网络接口、系统代理状态与 DNS 基准，确保后续出现任何异常都能精准比对：

```zsh
# 1. 列出 macOS 所有网络服务名称（常见如 "Wi-Fi"、"USB 10/100/1000 LAN"、"Thunderbolt Bridge"）
networksetup -listallnetworkservices

# 2. 查看当前 System Configuration 全局代理字典（纯净状态下 HTTPEnable/HTTPSEnable/SOCKSEnable 应均为 0）
scutil --proxy

# 3. 查看当前系统 DNS 解析器列表前 30 行
scutil --dns | head -n 30

# 4. 记录当前 utun 虚拟接口列表（用于后续识别哪一个是代理客户端新建的）
ifconfig | grep -E '^utun[0-9]+:'
```

**验收标准**：`scutil --proxy` 中不存在残留的 `127.0.0.1` 代理地址；直连常规国内站点正常。若基线阶段就已经断网，先完成本文第七章的安全回滚，再继续部署。

#### 阶段二：仅启用本地端口与系统代理（最小化首连验证）

1. 打开选定的 macOS 客户端，保持「系统代理」与「TUN 模式」均处于关闭状态。
2. 在配置页导入经核验的订阅链接（注意区分格式），确认节点列表非空且内核启动日志无报错。若导入报错，先按 [订阅导入失败排查](/diagnosis/subscription-failed/) 处置。
3. 记下客户端设置页显示的本地混合监听端口（下文统一以 `7890` 为占位示例，若使用 v2rayN 等默认 `10808` 请自行替换），在终端执行绕开浏览器的端口直测：

```zsh
# 检查本地代理端口是否处于 LISTEN 监听状态及所属进程
lsof -nP -iTCP:7890 -sTCP:LISTEN

# 绕开系统代理与浏览器插件，直接经由本地端口测试出口连通性（使用 RFC 2606 保留测试域占位）
curl -x http://127.0.0.1:7890 -sS -I --max-time 10 https://connectivity.example.invalid/generate_204
```

4. 确认本地端口转发正常后，再在客户端界面打开「系统代理（System Proxy）」，回到终端执行 `scutil --proxy`，确认 `HTTPEnable : 1`、`HTTPProxy : 127.0.0.1`、`HTTPPort : 7890`（及 HTTPS/SOCKS 对应项）已生效，且 `ExceptionsList` 包含 `127.0.0.1`、`localhost`、`*.local` 与私网网段。

#### 阶段三：按需开启 TUN / 增强模式（进阶接管）

仅在您确实需要接管命令行、桌面非代理应用或 UDP 流量时执行本阶段：

1. 先暂时关闭系统代理，或按所选客户端官方文档确认「系统代理与 TUN 是否建议同时开启」（多数 Mihomo / sing-box 客户端在开启 TUN 后可关闭系统代理，减少冗余配置）。
2. 在客户端内安装特权服务（Service Mode）或根据系统弹窗提示前往「系统设置 -> 隐私与安全性」与「通用 -> 登录项与扩展」中批准对应的网络扩展（Network Extension）。
3. 开启 TUN 后，在终端执行以下核验命令，确认新增了 `utun` 网卡、Fake-IP 路由已注册且本机未出现 DNS 解析黑洞：

```zsh
# 核对新增的 utun 接口与分配的内网/保留网段地址（常见 198.18.0.1/16 或 172.19.0.1/30）
ifconfig | grep -A 3 -E '^utun[0-9]+:'

# 检查路由表中是否出现指向 utun 的接管条目
netstat -rn -f inet | head -n 35

# 检查默认解析器状态（确认 Fake-IP 或本地 DNS 监听已生效且响应及时）
scutil --dns | grep -E 'nameserver|domain|search domain' | head -n 25
```

**失败停止条件**：如果开启 TUN 后连续出现全部域名解析超时、系统频繁弹窗索要管理员密码、或 `utun` 反复断开重连，请立即关闭 TUN 开关，切回阶段二的系统代理模式，并转至 [客户端启动与权限排查](/diagnosis/client-startup/) 核查服务状态。

### 3.3 `networksetup` 精准巡检脚本（支持多网卡与拓展坞）

macOS 用户经常在家庭 Wi-Fi、公司雷雳拓展坞有线网卡与手机 USB 热点之间来回切换。如果只查 Wi-Fi 往往会漏掉残留代理的以太网接口。以下只读巡检脚本可一键遍历全部已启用的网络服务并输出代理详情：

```zsh
# 遍历 macOS 所有未禁用的网络服务，逐项打印 Web / Secure Web / SOCKS / Auto Proxy 状态
networksetup -listallnetworkservices | tail -n +2 | grep -v '^\*' | while IFS= read -r svc; do
  echo "=== 网络服务: $svc ==="
  networksetup -getwebproxy "$svc" | grep -E 'Enabled|Server|Port'
  networksetup -getsecurewebproxy "$svc" | grep -E 'Enabled|Server|Port'
  networksetup -getsocksfirewallproxy "$svc" | grep -E 'Enabled|Server|Port'
  networksetup -getautoproxyurl "$svc" | grep -E 'Enabled|URL'
done
```

---

## 四、macOS 开发者终端、包管理器与容器网络接管实战模板

在 macOS 上做研发、数据分析或本地 AI 工程时，最常见的痛点是「浏览器丝滑打开，终端里的 `git clone`、`brew upgrade`、`npm install`、`pip`/`uv` 和 `docker pull` 却全部卡死」。直接把静态 `export http_proxy=...` 写死进 `~/.zshrc` 是非常糟糕的做法——一旦你关掉代理客户端，整个终端所有网络请求都会瞬间报错 `Connection refused`。

### 4.1 无侵入 `~/.zshrc` 按需代理开关函数（可直接复制）

将以下脱敏函数追加至 `~/.zshrc`（请将 `7890` 替换为您的实际混合端口，不要在配置文件中写入任何真实凭据或个人路径）：

```zsh
# === macOS 终端代理按需切换工具（仅作用于当前 Shell 会话）===
proxy_on() {
  local port="${1:-7890}"
  local host="127.0.0.1"

  # 启动前先探测本地端口是否真正存活，避免写入无效代理导致终端断网
  if ! nc -z "$host" "$port" 2>/dev/null; then
    echo "[警告] 本地代理端口 ${host}:${port} 未监听，请先启动客户端再执行 proxy_on"
    return 1
  fi

  export http_proxy="http://${host}:${port}"
  export https_proxy="http://${host}:${port}"
  export all_proxy="socks5h://${host}:${port}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"

  # 严格保留本机、局域网、苹果 mDNS 与常见内网后缀直连
  export no_proxy="127.0.0.1,localhost,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,*.local,*.lan,*.example.invalid"
  export NO_PROXY="$no_proxy"
  echo "[已启用] 终端代理 -> ${host}:${port}（已排除本机与内网网段）"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "[已关闭] 终端代理环境变量已清空"
}

proxy_status() {
  env | grep -iE '^(http_proxy|https_proxy|all_proxy|no_proxy)=' || echo "[当前状态] 终端未设置代理环境变量（直连）"
}
```

保存后执行 `source ~/.zshrc` 即可在任意终端窗口随时输入 `proxy_on` 开启（默认 `7890`，也可传入自定义端口如 `proxy_on 10808`）、`proxy_off` 彻底清空、`proxy_status` 检查当前状态。使用 `socks5h://`（带 `h`）而非 `socks5://` 的工程意义在于将域名解析一并交由本地代理端完成，避免终端本地 DNS 污染。

### 4.2 Git、SSH、Homebrew 与包管理器分场景模板

| 研发工具 | 代理读取行为 | 推荐脱敏配置方式 | 常见避坑点 |
|---|---|---|---|
| **Homebrew** | 优先读取终端 `http_proxy` / `https_proxy` / `ALL_PROXY` | 临时执行 `proxy_on && brew update` | 若同时配置了国内镜像源环境变量（`HOMEBREW_API_DOMAIN` 等），避免镜像源又被全局规则绕远路，应把镜像域名保持直连 |
| **Git（HTTPS）** | 继承终端环境变量，也支持按域名精细写入 `~/.gitconfig` | 见下方按域名定向代理模板 | 切忌写死全局 `git config --global http.proxy` 却忘记清理，否则关掉代理后拉取公司内网 GitLab 会直接失败 |
| **Git（SSH）** | **完全忽略** `http_proxy`，直连远端 22 或 443 端口 | 在 `~/.ssh/config` 中按特定 Host 配置 `ProxyCommand nc -X 5 -x 127.0.0.1:7890 %h %p` | 仅对需要代理的远端 Host 生效，切勿写在 `Host *` 全局段，否则会导致连接公司跳板机或局域网服务器失败 |
| **npm / pnpm / yarn / pip / uv** | 多数新版默认继承 `HTTP_PROXY` / `HTTPS_PROXY` | 使用 `proxy_on` 后执行安装，或检查 `~/.npmrc` 是否残留过期 `proxy=` 字段 | 如果以前手动写过 `~/.npmrc` 静态代理，会与环境变量叠加或冲突，建议统一收口到 Shell 按需函数 |
| **Go / Cargo / Maven** | Go 与 Cargo 默认继承环境变量；Maven 需在 `settings.xml` 单独声明 | 优先通过 `proxy_on` 或按需开启 TUN | Go 模块代理（`GOPROXY`）与网络代理是两个独立概念，若使用了国内镜像则无需再经代理中转 |

**仅对特定代码托管域名生效的 Git 脱敏配置示例**（不影响内网 Git 仓库）：

```ini
# 位于 ~/.gitconfig（域名已使用 RFC 2606 占位符，请按实际目标托管域替换）
[http "https://git.example.invalid"]
    proxy = http://127.0.0.1:7890
```

**仅对特定主机生效的 SSH SOCKS5 通道脱敏配置示例**：

```text
# 位于 ~/.ssh/config（使用系统内置 nc，不依赖额外第三方组件）
Host git-remote.example.invalid
    HostName git-remote.example.invalid
    User git
    Port 22
    ProxyCommand /usr/bin/nc -X 5 -x 127.0.0.1:7890 %h %p
```

### 4.3 Docker Desktop、OrbStack 与 Colima 容器网络边界

在 macOS 上，所有容器引擎本质上都通过 Virtualization.framework 或 QEMU 在后台运行一台轻量级 Linux 虚拟机。因此存在一条极其关键的隔离边界：

- **容器构建与镜像拉取（Docker Daemon 层）**：Daemon 运行在虚拟机内部，若直接填入 `http://127.0.0.1:7890`，虚拟机只会连向它自己内部的回环口，必然报错 `connection refused`。
- **正确配置方式**：
  1. 在 macOS 代理客户端中开启「允许局域网连接（Allow LAN）」，或确认仅绑定到宿主机虚拟网桥地址（同时务必确保 macOS 防火墙与路由器侧不会将该端口暴露到公网）。
  2. 在 Docker Desktop 的 `Settings -> Resources -> Proxies` 中，将代理地址设为 `http://host.docker.internal:7890`（OrbStack 默认会自动感知系统代理或允许通过其宿主机网关地址访问，具体以对应版本文档为准）。
  3. 务必在 `Bypass proxy settings for these hosts & domains` 中填入 `localhost,127.0.0.1,.local,*.internal.example.invalid`，防止访问企业内网制品库时流量被误送往外网节点。
  4. 若您同时开启了客户端 TUN 模式，请确保规则集放行容器私有网段（常见 `172.17.0.0/16`、`192.168.64.0/20` 等）与 `host.docker.internal`，避免容器间互通被 Fake-IP 劫持。

### 4.4 macOS 专用 Mihomo 与 sing-box 规则覆写与防劫持脱敏模板

当您在 Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Mi 或 Clash Party 中启用 TUN 模式时，建议通过「配置覆写（Merge / Override）」保留以下 macOS 系统服务与本地开发保护清单，而不是直接修改原始订阅文件（避免下次更新订阅被覆盖）：

```yaml
# 脱敏示例：适用于 Mihomo (Clash.Meta) 内核的 macOS 覆写保护片段
dns:
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.home.arpa"
    - "localhost.ptlogin2.qq.com"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "time.*.com"
    - "time.*.apple.com"
    - "time-ios.apple.com"
    - "swscan.apple.com"
    - "mesu.apple.com"
    - "captive.apple.com"
    - "connectivity.example.invalid"
    - "*.internal.example.invalid"

tun:
  enable: true
  stack: system
  auto-route: true
  auto-detect-interface: true
  # 排除常见局域网与容器/组网私网网段，防止劫持内网与组网流量
  route-exclude-address:
    - 192.168.0.0/16
    - 10.0.0.0/8
    - 172.16.0.0/12
    - 100.64.0.0/10
    - fc00::/7
```

若您在 macOS 上选用的是基于 `sing-box` 内核的客户端（如 [sing-box for macOS](/clients/sing-box-macos/)、[Hiddify](/clients/hiddify/) 或 [Karing](/clients/karing/)），则需要注意 `sing-box` 采用声明式 JSON 结构，其虚拟网卡排除网段与系统规则的写法与 Clash YAML 截然不同。以下提供一段仅用于结构参考的脱敏 `sing-box` macOS TUN 保护片段（具体字段名需以客户端实际内置的 `sing-box` 主版本号文档为准，切勿跨大版本生搬硬套）：

```json
{
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": false,
      "route_exclude_address": [
        "10.0.0.0/8",
        "172.16.0.0/12",
        "192.168.0.0/16",
        "100.64.0.0/10",
        "fc00::/7"
      ]
    }
  ],
  "route": {
    "auto_detect_interface": true,
    "rules": [
      {
        "domain_suffix": [".local", ".lan", ".home.arpa", ".internal.example.invalid"],
        "action": "route",
        "outbound": "direct"
      },
      {
        "ip_is_private": true,
        "action": "route",
        "outbound": "direct"
      }
    ]
  }
}
```

**跨内核配置的工程提醒**：不要将 Clash YAML 文件的扩展名硬改成 `.json` 塞进 `sing-box for macOS`，也不要将 `sing-box` JSON 直接导入仅支持 Clash YAML 的客户端；当您的订阅来源与目标客户端格式不匹配时，优先核对机场后台是否原生提供对应格式导出入口，切勿将包含个人 Token 的真实订阅地址随意提交到来源不明的公共在线转换网站，以免造成订阅凭据泄露与流量盗刷。

---

## 五、macOS 苹果原生服务、组网工具与企业 VPN 多网共存矩阵

macOS 是生态联动与网络扩展高度密集的桌面系统。很多用户反馈「一开代理整个苹果生态就失灵」或「连上公司 VPN 后外网内网一起崩」，根源几乎全部集中在多套网络栈对 **DNS 解析器、mDNS 局域网广播、`utun` 路由表优先级** 的资源争抢。

### 5.1 五大高频共存冲突与工程化解矩阵

| 共存对象 | 冲突表象 | 底层技术根因 | 工程级合规化解策略 |
|---|---|---|---|
| **iCloud 专用代理（Private Relay）** | Safari 网页反复转圈、分流规则不生效、地区识别混乱 | 苹果专用代理将 Safari 流量强制封装到苹果双跳加密中继，与本地代理的规则匹配和 Fake-IP 冲突 | 前往「系统设置 -> Apple 账户 -> iCloud -> 专用代理」将其关闭，或在特定 Wi-Fi 详情页关闭「限制 IP 地址跟踪」 |
| **AirDrop / 接力 / 通用剪贴板 / 随航（Sidecar）** | iPhone 搜不到 Mac、隔空投送一直「等待中」、iPad 无法连接随航 | 强依赖局域网 AWDL 接口、mDNS（`.local` 与 `224.0.0.251`）及私网直连，被全局代理或未过滤的 Fake-IP 拦截 | 切回规则分流模式（Rule）；在 `fake-ip-filter` 中加入 `*.local`、`*.lan`；在 TUN 配置中排除局域网私有 CIDR 与多播段 |
| **Tailscale / WireGuard / ZeroTier** | 开启本地代理 TUN 后，无法访问 `100.64.0.0/10` 或内网 NAS，甚至全机断网 | 两个工具各自创建 `utun` 虚拟网卡并抢夺默认路由与 `/etc/resolver` / `scutil --dns` 解析权 | 优先方案：本地代理仅用「系统代理模式」，把 TUN 槽位留给 Tailscale/WireGuard；若必须双 TUN，必须在代理侧 `route-exclude-address` 放行 `100.64.0.0/10` 并在 DNS 策略中排除 `*.ts.net` 与私有后缀 |
| **企业 VPN（Cisco Secure Client / GlobalProtect / FortiClient）** | 连上公司 VPN 后内网域名解析失败、VPN 立即掉线或触发安全告警 | 企业 VPN 强制下发拆分隧道或全隧道策略与企业私有 DNS，与个人 TUN 路由及自定义 DNS 发生硬碰撞 | **严格分时切换**：连接企业 VPN 前，彻底关闭个人客户端的系统代理与 TUN 模式；若系公司发放并受 MDM 监管的工作 Mac，应严格遵守企业 IT 安全策略 |
| **休眠唤醒 / 雷雳拓展坞切换** | Mac 合盖休眠一晚后打开无法上网，必须重启客户端才恢复 | 物理默认出口接口在 `en0`（Wi-Fi）与 `en6`/`en7`（有线网口）间切换，旧 `utun` 绑定的出站接口失效或 DNS 缓存过期 | 启用客户端的 `auto-detect-interface`（自动检测出口网卡）；唤醒断网时先执行一次开关重连或刷新 `mDNSResponder` 缓存，而非盲目重装软件 |

### 5.2 苹果系统关键域名直连与时间同步校验

macOS 的证书校验（OCSP）、系统时间同步（`time.apple.com`）、Wi-Fi 认证门户探测（`captive.apple.com`）与 iMessage / APNs 推送对连接稳定性极其敏感。若您在机场规则中误将这些系统基础设施送入高丢包或不稳定节点，常会出现「连接酒店/咖啡厅 Wi-Fi 弹不出登录页」「系统时钟漂移导致全部 VMess/TLS 节点断连」或「Apple Watch 解锁 Mac 失效」。

日常验证时间同步是否正常的只读命令如下：

```zsh
# 查看本机 UTC 时间与本地时区设置
date -u
systemsetup -gettimezone 2>/dev/null || ls -l /etc/localtime

# 查询苹果或系统配置的时间服务器偏差（只读探测）
sntp -sS time.apple.com 2>/dev/null || sntp time.apple.com 2>/dev/null
```

如发现本机时间与标准 UTC 偏差超过 30 秒，请前往「系统设置 -> 通用 -> 日期与时间」重新打开「自动设置时区与时间」。关于时钟偏移导致节点全灭的底层原因，可进一步查阅 [连接超时与握手异常排查](/diagnosis/connection-timeout/)。

---

## 六、macOS 专属疑难故障速诊矩阵与系统迁移注意事项

除了跨平台通用的订阅失效与节点超时问题之外，macOS 由于其独特的权限模型、应用防火墙机制、IPv6 优先栈与 Electron 桌面应用生态，存在若干高频专属故障。下表汇总了工程实践中最常见的 7 类 macOS 专属症状及其精准处置路径：

| 序号 | macOS 专属故障现象 | 根因定位 | 精准处置动作与核验方法 |
|---:|---|---|---|
| 1 | 开启 TUN / Service Mode 反复弹出密码框，或点击开关后 2 秒自动弹回关闭 | 特权辅助服务（`launchd` 守护进程）未完成注册，或在「系统设置 -> 通用 -> 登录项与扩展」中被关闭 | 先退出客户端，前往「登录项与扩展」核对对应后台项是否允许；重新在客户端设置中卸载并重装 Service Mode；若为 App Store/系统扩展版，检查「隐私与安全性」是否遗漏「允许系统软件」点击 |
| 2 | 浏览器访问正常，但 VS Code、Cursor、Slack、Discord 等桌面软件插件或消息超时 | Electron 系应用在不同版本中对 macOS 系统代理继承策略不一致，且部分内嵌子进程不读 PAC 脚本 | 检查应用内部 `Proxy` 设置是否开启系统代理继承或显式配置 `http://127.0.0.1:7890`；若仍有个别子进程不走系统代理，可临时在客户端切换到 TUN 模式复测对比 |
| 3 | 开启「允许局域网连接」后，同一 Wi-Fi 下的 iPhone 或虚拟机仍无法连上 Mac 的 7890 端口 | macOS 内置「应用防火墙」拦截了入站连接，或路由器的 AP 隔离功能阻止了局域网设备互访 | 前往「系统设置 -> 网络 -> 防火墙 -> 选项」，检查对应客户端与内核进程是否被设为「阻止传入连接」；若仅需给本机容器提供代理，不必对公共 Wi-Fi 敞开全网卡监听 |
| 4 | 某些网站首屏等待 5 至 10 秒才突然打开，或部分 IPv6 站点间歇性丢包 | 当前宽带或校园网分配了不完整的 IPv6 地址，macOS 优先发起 AAAA 解析与 IPv6 连接，超时后才回退 IPv4 | 在终端用 `ifconfig en0 \| grep inet6` 与 `curl -4` / `curl -6` 对比验证；若远端节点不支持 IPv6 出口，在客户端 DNS 与内核配置中关闭 `ipv6` 开关以消除无谓的回退等待 |
| 5 | 本地开发启动 `localhost:3000` 或 `127.0.0.1:8000` 调试接口时，浏览器报 502 或响应极慢 | 代理客户端未将 `localhost`、`127.0.0.1` 与 `::1` 纳入系统代理忽略列表，导致本机回环流量被送进代理内核绕圈 | 执行 `scutil --proxy` 检查 `ExceptionsList` 是否包含 `127.0.0.1` 与 `localhost`；同时检查终端 `no_proxy` 变量是否漏写本机回环地址 |
| 6 | 更换新 Mac 并使用苹果「迁移助理」恢复数据后，原有客户端打不开或直接闪退 | 旧机为 Intel 架构而新机为 Apple Silicon，或迁移助理仅拷贝了 `.app` 本体却丢失了系统扩展授权与特权 Helper 签名 | 切勿强行修补旧版残余文件；先导出或妥善备份自定义规则，卸载旧客户端与残留配置，再到官方渠道重新下载匹配新芯片架构的最新版本干净安装 |
| 7 | 升级 macOS 年度大版本后，代理客户端无报错但所有流量无法接管或 DNS 异常 | 大版本系统重构了 Network Extension 权限策略、防火墙规则或重置了后台登录项许可 | 升级后首次启动前先核对客户端官网是否已发布适配新版 macOS 的更新；重新在系统设置中授权网络扩展，并执行一次第六章与第七章对应的缓存清理与基线校验 |

---

## 七、macOS 网络异常安全回滚 SOP（10 秒恢复纯净直连）

当您遭遇「退出客户端后全机断网」「卸载软件后代理地址清不掉」「开启 TUN 后路由表错乱」或「需要紧急切回纯净网络参加线上会议」时，请按以下 **五步确定性回滚 SOP** 执行。全流程仅调用 macOS 原生网络工具，安全可逆，不会删除您保存的订阅配置或个人文件。

### 6.1 五步回滚操作序列

1. **彻底退出全部代理客户端与后台内核**：在菜单栏退出当前客户端（`Cmd + Q`），并确认没有残留的 `mihomo`、`sing-box`、`xray`、`clash` 进程在后台抢占端口。
2. **清理全部活跃网络服务的系统代理开关**：避免仅清了 Wi-Fi 却遗漏 USB/雷雳有线网卡。
3. **清理终端代理环境变量**：在已打开的终端会话中执行 `proxy_off` 或 `unset` 命令，并检查 `~/.zshrc` / `~/.zprofile` 是否存在误写死的静态 `export http_proxy`。
4. **刷新 macOS DNS 缓存并核查自定义 DNS**：将手动测试改乱的 DNS 恢复为自动获取（DHCP，即 `empty`）并重置系统 DNS 缓存守护进程。
5. **执行直连基线验收**：确认 `scutil --proxy` 全部归零、无残留异常 `utun` 路由且直连常规站点恢复正常。

### 6.2 可直接复制的 macOS 纯净直连回滚命令集

```zsh
# 第 1 步：清空当前终端会话可能残留的代理环境变量
unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY

# 第 2 步：批量关闭所有活跃网络服务的 HTTP / HTTPS / SOCKS / 自动代理（PAC）开关
# 注：执行此命令时系统可能会弹窗或在终端请求当前管理员密码
networksetup -listallnetworkservices | tail -n +2 | grep -v '^\*' | while IFS= read -r svc; do
  networksetup -setwebproxystate "$svc" off 2>/dev/null
  networksetup -setsecurewebproxystate "$svc" off 2>/dev/null
  networksetup -setsocksfirewallproxystate "$svc" off 2>/dev/null
  networksetup -setautoproxystate "$svc" off 2>/dev/null
done

# 第 3 步：若曾手动修改过 Wi-Fi DNS 导致解析异常，可按需恢复为路由器 DHCP 自动分配
# （如您有意保留自定义公共 DNS，请跳过本行）
# networksetup -setdnsservers "Wi-Fi" empty

# 第 4 步：刷新 macOS 系统 DNS 缓存（需要管理员权限，安全无副作用）
sudo dscacheutil -flushcache && sudo killall -HUP mDNSResponder

# 第 5 步：回滚后四项基线验收
echo "--- 验收 1：系统代理开关应全部为 0 ---"
scutil --proxy | grep -E 'Enable|Proxy|Port'
echo "--- 验收 2：检查是否仍有常见本地代理端口监听 ---"
lsof -nP -iTCP:7890 -iTCP:10808 -sTCP:LISTEN 2>/dev/null || echo "无残留代理端口监听"
echo "--- 验收 3：直连测试网络栈连通性 ---"
curl --noproxy '*' -sS -I --connect-timeout 6 https://captive.apple.com/hotspot-detect.html | head -n 5
```

> **回滚后仍有异常的升级处理**：如果在完成上述五步后，`ifconfig` 中依然存在无法消失的代理相关 `utun` 接口或「系统设置 -> 网络 -> VPN 与过滤条件」中残留已卸载应用的旧配置项，请先在「系统设置 -> 网络 -> VPN」中手动删除残留配置条目并重启一次 macOS，切勿手动篡改系统底层 `/System` 受保护目录。

---

## 八、macOS 不同角色部署与长期维护检查清单

不同岗位与使用习惯的 Mac 用户，面临的网络冲突与合规边界截然不同。请对照您的角色逐项勾选确认：

### 角色 A：日常办公、学术查阅与轻度桌面用户

- [ ] 已执行 `uname -m` 确认 Apple Silicon（`arm64`）或 Intel（`x86_64`），并从官方仓库或官网下载对应架构安装包。
- [ ] 已在机场品牌档案与 [接入兼容检查器](/tools/access-check/?os=macos) 中核对订阅格式与所选客户端完全匹配。
- [ ] 默认仅使用「系统代理（System Proxy）+ 规则分流（Rule）」模式，不盲目开启全局模式或复杂覆写脚本。
- [ ] 已确认 iCloud 专用代理处于关闭状态，且 AirDrop、微信、国内网银与系统更新均正常直连。
- [ ] 收藏了本文第七章的代理重置步骤，知道客户端异常退出时如何在系统设置中关闭残留代理。

### 角色 B：全栈 / 后端 / 移动端与 AI 工程开发者

- [ ] 已在 `~/.zshrc` 配置按需启停的 `proxy_on` / `proxy_off` 函数，拒绝将静态 `http_proxy` 写死在全局 Shell 初始化文件中。
- [ ] 已在 `no_proxy` 中明确排除 `127.0.0.1`、`localhost`、`*.local`、私网 CIDR 及公司内网测试域名。
- [ ] Git 与 SSH 代理均按具体远端 Host 定向配置，未污染公司内网 Git 仓库与跳板机连接。
- [ ] 使用 Docker Desktop / OrbStack / Colima 时，已正确使用宿主机网关别名而非 `127.0.0.1`，并在 TUN 模式下排除了容器虚拟网段。
- [ ] 定期排查 `lsof -iTCP` 端口占用，避免本地开发服务（如 `7890`、`8080`、`9090`、`10808`）与代理客户端控制面板或监听端口冲突。

### 角色 C：企业受管 Mac（MDM）与公司 VPN 办公人员

- [ ] 已明确区分个人设备与企业资产边界，仅在符合公司信息安全政策的前提下使用网络工具。
- [ ] 严格执行「企业 VPN 与个人代理分时单活」原则，绝不同时开启双 TUN 虚拟网卡。
- [ ] 未在受管设备上安装未经企业批准的系统级网络扩展或根证书，未修改公司统一分发的 `/etc/hosts` 与私有 DNS 解析配置。
- [ ] 遇到公司内网或会议软件断连时，能第一时间用 `scutil --proxy` 核查是否存在残留系统代理。

### 角色 D：多台 Apple 设备生态协同用户（Mac + iPhone + iPad）

- [ ] 已将 `*.local`、`*.lan` 与苹果本地发现域名纳入直连和 `fake-ip-filter`，确保隔空投送、通用控制与随航稳定。
- [ ] 规划跨端客户端组合时已参考 [iOS 客户端平台专题](/clients/ios/) 核对订阅格式是否统一（例如 macOS 使用 Clash Verge Rev / Clash Mi，iOS 对应 Stash / Clash Mi 或兼容同格式的客户端）。
- [ ] 绝不把含明文 Token 的原始订阅链接直接明文同步到公开云剪贴板或未加密公开笔记，若需通过 iCloud 备份本地自定义规则文件，先剥离敏感节点与订阅凭据。
- [ ] 每次升级 macOS 大版本（如跨年度主版本升级）前，先关闭代理客户端开机自启与 TUN 服务，待系统升级完毕并确认客户端官方已发布适配新版系统的发行版后再恢复启用。
