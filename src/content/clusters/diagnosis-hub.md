---
slugKey: "diagnosis-hub"
sectionTitle: "端到端六层代理链路隔离与全局排障工程手册"
sectionSubtitle: "覆盖 6 阶段链路切分、15 条真实报错快速分诊矩阵、跨平台脱敏诊断命令集、Mihomo/Xray/sing-box 日志判读与一键回滚守则。"
updatedAt: "2026-12-22"
faqs:
  - question: "代理突然连不上，最省时间的第一步排查操作是什么？"
    answer: "第一步不要卸载客户端，也不要急着改 DNS，而是先执行「直连基线验证」：完全关闭客户端系统代理与 TUN 开关后，测试能否直连访问常规国内网站。若连直连都断网，说明故障在本地宽带、Wi-Fi 或系统残留代理环境变量，而非机场节点。"
  - question: "为什么代理软件显示节点延迟只有 35ms，但浏览器打开任何网页都转圈超时？"
    answer: "延迟测试大多只测 TCP 握手或 HTTP 204 响应，不等于数据转发、DNS 解析与浏览器代理接管都正常。最常见的三大原因是：客户端未开启系统代理或 TUN 接管、浏览器装有 SwitchyOmega 等扩展抢占了错误端口、或 Fake-IP 虚拟网段与公司内网/Docker 路由冲突。"
  - question: "系统代理（System Proxy）和虚拟网卡模式（TUN）应该如何区分排查？"
    answer: "系统代理仅通知遵循操作系统代理设置的浏览器与应用把流量发往 127.0.0.1:7890 等本地端口；TUN 模式则在内核网络栈注册虚拟网卡接管全局三层流量。排查时建议先关 TUN、仅开系统代理并用 curl 指定本地端口测试，确认内核出站正常后再单独排查 TUN 权限与路由表。"
  - question: "客户端退出后整个电脑断网、微信和国内网站都打不开是怎么回事？"
    answer: "这是典型的「异常退出导致系统代理地址残留」故障。代理软件崩溃或强制杀进程时，没来得及把系统代理开关复位，导致所有应用继续把请求发给已经无人监听的 127.0.0.1:7890 端口。手动关闭操作系统代理设置并清理终端代理环境变量即可立刻恢复直连。"
  - question: "遇到 Mihomo、Xray 或 sing-box 报错日志，向社区或工单求助前必须脱敏哪些信息？"
    answer: "必须抹除订阅链接中的完整路径与 Token 参数、节点真实域名与 IP、UUID 或密码密钥、客户端本地公网 IP 以及操作系统用户名路径。只保留时间戳、日志级别、报错关键词、协议类型与错误码，并用 example.invalid 或 REDACTED 占位。"
  - question: "电脑时间误差 3 分钟真的会导致所有 VMess、VLESS 或 TLS 节点全部断开吗？"
    answer: "会的。VMess 协议硬性要求客户端与服务端 UTC 时间偏差不超过 90 秒；此外 HTTPS/TLS 证书有效期校验、Reality 握手以及 QUIC/Hysteria 2 会话都强依赖准确时钟。跨时区出差或双系统切换（Windows 与 Linux 硬件时钟冲突）后出现全节点超时，首要检查系统时间同步。"
  - question: "如何判断故障到底出在自己本地设备，还是机场服务商远端节点集体故障？"
    answer: "使用「双变量交叉验证法」：其一，在同一台设备切换手机 4G/5G 热点绕开家庭宽带，如果立刻恢复则属本地路由器或 ISP 干扰；其二，在同一宽带下测试完全不同的两个独立地区节点或另一套订阅，如果本地回环端口转发正常但同一服务商全部节点均出现 EOF/timeout，则大概率属远端服务端故障。"
  - question: "同时开启两个代理客户端或杀毒软件 Web 防护，会引发什么隐蔽故障？"
    answer: "两个代理软件同时开启会出现本地监听端口抢占（如 address already in use）、双重 TUN 虚拟网卡导致路由死循环（routing loop），以及系统代理设置互相覆盖。某些安全软件的 HTTPS 扫描模块还会中间人替换 TLS 证书，导致客户端报错 x509 unknown authority。"
  - question: "排障过程中改乱了网络设置，如何不重装系统就把网络干净回滚到初始直连状态？"
    answer: "按四步安全回滚即可：彻底退出全部代理客户端并停止后台常驻服务 -> 关闭系统手动代理与 PAC 脚本并删除虚拟网卡残留路由 -> 刷新系统 DNS 缓存并切回自动获取（DHCP）或公共 DNS -> 验证无代理环境变量后重新测试直连。"
  - question: "什么时候应该立刻停止折腾本机配置，转而联系服务商或切换备用线路？"
    answer: "当满足以下任一停止条件时应立即停手：直连网络完全正常、本地监听端口响应正常、系统时间准确无误，但连续 3 次以上跨运营商网络测试仍复现同一服务商全部节点超时、订阅接口返回 500/502/522、或账号面板明确提示套餐过期与流量归零。"
---

## 一、六层端到端代理链路隔离模型：先切层，再动设置

绝大多数用户排障耗时数小时却毫无进展，根本原因在于把「本地宽带」「操作系统接管」「代理进程」「配置文件」「DNS 分流」和「远端节点」六个完全不同的故障域搅在一起盲目试错——节点挂了却重装显卡驱动，系统代理残留却反复重拉订阅，端口被占却去修改系统 DNS。

本手册采用工程化的**六层链路二分隔离法（6-Stage Proxy Chain Isolation Model）**：任何一次网络访问从浏览器发起到收到远端响应，必然严格依次穿越以下 6 个逻辑层级。排障时只需要从第 1 层向第 6 层（或从中间第 3 层向两端二分）逐层验证输入与输出，在 3 分钟内就能把故障精确锁死在单一层级内：

```text
[应用层请求: 浏览器 / 终端 / App]
        |
        v
第 1 层：物理接入与基础直连层（Wi-Fi / 网线 / 路由器 NAT / 运营商宽带 / 系统时钟）
        |  验证基准：关闭一切代理后，直连常规站点与系统时钟同步是否正常？
        v
第 2 层：操作系统流量接管层（System Proxy 代理开关 / PAC / 环境变量 / TUN 虚拟网卡与路由表）
        |  验证基准：应用流量是否真的送进了本地代理端口或虚拟网卡？是否存在浏览器扩展抢占？
        v
第 3 层：客户端进程与本地监听层（GUI 主程序 / Mihomo・Xray・sing-box 内核进程 / 127.0.0.1:7890）
        |  验证基准：内核是否存活？端口是否处于 LISTEN 状态？是否存在杀软拦截或权限不足？
        v
第 4 层：订阅拉取与配置解析层（远程订阅 URL / YAML・JSON・Base64 结构 / 协议字段兼容性）
        |  验证基准：节点清单是否成功导入且非空？内核日志是否报字段语法或不支持协议？
        v
第 5 层：DNS 解析与分流规则层（Fake-IP / Redir-Host / 国内直连规则 / GEOIP・GEOSITE 库）
        |  验证基准：域名是否正确解析？是否存在国内站点误走代理或国外域名遭遇本地 DNS 污染？
        v
第 6 层：传输协议握手与远端出口层（TCP/UDP/QUIC 握手 / TLS・Reality・VMess 鉴权 / 远端落地 IP）
        |  验证基准：跳过系统代理直接用 curl -x 走本地端口，观察远端节点握手日志是通畅还是超时/EOF？
```

### 六层定位的三个黄金操作铁律

1. **永远单变量修改（One Change at a Time）**：每次只改一个开关（例如只关 TUN 或只换节点）并立刻复测。如果同时改了 DNS、换了内核、又重装了客户端，哪怕碰巧通了，下次复发仍然无法定位根因。
2. **先用命令行绕开浏览器与系统代理**：浏览器常带有缓存、QUIC/HTTP3 实验开关、安全 DNS（DoH）和 Proxy 扩展，噪声极大。直接用终端的 `curl -x http://127.0.0.1:7890`（将 `7890` 替换为您的实际混合端口）直击第 3 层到第 6 层，能一秒把浏览器因素剥离干净。
3. **保留变更前基线状态**：修改系统 DNS、Hosts 文件、路由表或代理配置文件前，先记录原始值或备份副本，确保任何操作都具备 10 秒内原路回滚的能力。

---

## 二、15 条高频真实报错分诊矩阵（症状直达根因与专题分支）

当屏幕弹出具体英文或中文错误提示时，直接按下表检索对应关键词，即可定位所属链路层级并跳转对应的深度专项排障手册：

| 序号 | 真实报错原文 / 典型故障现象 | 故障所属层级 | 核心技术根因 | 首选处置动作与深度排查分支 |
|---:|---|---|---|---|
| 1 | `ERR_PROXY_CONNECTION_FAILED` | 第 2 / 第 3 层 | 系统代理指向了本地端口，但客户端已退出或端口不一致 | 检查系统代理端口与客户端混合端口是否一致；客户端打不开则转 [客户端启动排查](/diagnosis/client-startup/) |
| 2 | `bind: address already in use` / 端口被占用 | 第 3 层 | 7890、7891、9090 或 10808 已被僵尸内核进程或其他代理软件占用 | 用 `lsof`/`netstat` 查出占用 PID 并结束冲突进程，详见 [客户端启动排查](/diagnosis/client-startup/) |
| 3 | `Failed to fetch` / `HTTP 403 Forbidden` / `404` | 第 4 层 | 订阅链接失效、Token 被重置、WAF 拦截 User-Agent 或套餐已到期 | 先关闭旧代理回环再用 `curl` 查状态码，详见 [订阅失败排查](/diagnosis/subscription-failed/) |
| 4 | `yaml: line XX: did not find expected key` | 第 4 层 | 订阅接口返回了 HTML 拦截页或 Base64 文本，被强行当成 Clash YAML 解析 | 核对订阅导出格式是否选错，严禁跨格式硬导，详见 [订阅失败排查](/diagnosis/subscription-failed/) |
| 5 | `unsupported proxy type: hysteria2` / `vless` | 第 4 层 | 客户端内置内核版本过旧，无法识别新协议或 Reality 字段 | 升级至维护中的 Mihomo / sing-box / Xray 新版内核，详见 [订阅失败排查](/diagnosis/subscription-failed/) |
| 6 | `x509: certificate has expired or is not yet valid` | 第 1 / 第 4 / 第 6 层 | 本机系统日期时间错误、根证书过期，或远端域名证书确实失效 | 先校对本机 UTC 时间与自动时区，再测是否远端证书问题，详见 [订阅失败排查](/diagnosis/subscription-failed/) |
| 7 | `i/o timeout` / `context deadline exceeded` | 第 1 / 第 6 层 | TCP 握手无回应、本地运营商阻断入口 IP、或远端中转机宕机 | 切换手机热点交叉对比并更换不同地区节点，详见 [连接超时排查](/diagnosis/connection-timeout/) |
| 8 | `unexpected EOF` / `connection reset by peer` | 第 6 层 | 传输层握手被中断、TLS 指纹不匹配、或远端节点并发连接超限 | 查看内核实时日志是否伴随 TLS 报错，更换协议或节点，详见 [连接超时排查](/diagnosis/connection-timeout/) |
| 9 | 节点测速正常（< 80ms），但打开网页提示 `DNS_PROBE_FINISHED_NXDOMAIN` | 第 5 层 | Fake-IP 缓存失效、上游 DNS 不可达或本地 DNS 劫持返回无效地址 | 刷新系统 DNS 缓存并切换规则组/关闭冗余 DoH 冲突，详见 [连接超时排查](/diagnosis/connection-timeout/) |
| 10 | 开启 TUN 模式报错 `operation not permitted` / 服务未安装 | 第 2 / 第 3 层 | 缺少管理员/Root 提权、macOS 授权被拒或 Windows 服务安装失败 | 安装官方 Service Mode 服务并以合规权限授予网络扩展，详见 [客户端启动排查](/diagnosis/client-startup/) |
| 11 | 双击客户端无任何窗口弹出或 1 秒内闪退 | 第 3 层 | 下载了错误 CPU 架构（ARM64 vs x64）、缺少 WebView2/VC++ 运行库或被杀软隔离 | 校验芯片架构、安装系统运行库并检查安全中心拦截记录，详见 [客户端启动排查](/diagnosis/client-startup/) |
| 12 | 浏览器可以上网，但终端 `git`/`pip`/`npm`/`curl` 全部超时 | 第 2 层 | 系统代理默认不被命令行工具继承，未导出终端代理环境变量或未开 TUN | 临时配置 `HTTP_PROXY`/`HTTPS_PROXY` 或开启合规 TUN 接管 |
| 13 | 开启代理后国内网银、微信图片或公司内网反而打不开 | 第 5 层 | 全局模式（Global）误开，或 Fake-IP 网段（198.18.0.0/15）与企业内网路由冲突 | 切回规则分流模式（Rule），将内网域名加入 `fake-ip-filter` 与直连白名单 |
| 14 | 流媒体或 AI 站点打开极慢、页面反复人机验证或提示地区不支持 | 第 6 层 | 出口落地 IP 风控评级过高、或当前节点并非目标解锁地区 | 切换同套餐内其他地区节点，核对页面显示出口地区，详见 [连接超时排查](/diagnosis/connection-timeout/) |
| 15 | 手机 Wi-Fi 下无法连接，切到 4G/5G 流量立刻恢复 | 第 1 / 第 5 层 | 家庭/公司路由器开启了自定义 DNS、IPv6 优先黑洞或防火墙阻断了高端口 | 关闭路由器异常 IPv6 广播或排查上游 Wi-Fi 防火墙限制，详见 [连接超时排查](/diagnosis/connection-timeout/) |

---

## 三、跨平台脱敏诊断命令工具箱（可直接复制执行）

以下全部命令均使用 RFC 2606 保留测试域名 `example.invalid` 与标准本地回环地址 `127.0.0.1:7890`（若您使用 v2rayN 等默认端口如 `10808`/`10809`，请替换为客户端设置页显示的实际端口）。执行前请确认没有在终端中粘贴任何真实订阅 Token。

### 1. macOS / Linux 终端六层快速体检脚本

```bash
# 阶段 1：检查本机系统时间（核对与标准时间误差是否在 30 秒内）与默认网关路由
date -u
ip route 2>/dev/null || netstat -rn | head -n 20

# 阶段 2：检查终端环境变量中是否存在残留代理配置
env | grep -iE 'proxy|no_proxy' || echo "未检测到终端代理环境变量"

# 阶段 3：检查本地代理监听端口是否存活以及由哪个进程占用（以 7890 为例）
lsof -nP -iTCP:7890 -sTCP:LISTEN 2>/dev/null || ss -lntp 'sport = :7890' 2>/dev/null

# 阶段 4：绕开系统代理，强制直连测试基础网络与订阅域名的 HTTP 响应头（替换为核验后的占位测试）
curl --noproxy '*' -sS -I --connect-timeout 6 https://sub.example.invalid/health

# 阶段 5：检验本机 DNS 解析是否返回异常保留地址或超时
dig +time=3 +tries=1 example.invalid A 2>/dev/null || nslookup example.invalid

# 阶段 6：绕开浏览器，直接经由本地代理端口发起探测（检查本地转发与远端出口连通性）
curl -x http://127.0.0.1:7890 -sS -I --max-time 10 https://connectivity.example.invalid/generate_204
```

### 2. Windows PowerShell 六层快速体检命令

```powershell
# 阶段 1：检查系统时间与同步服务状态
Get-Date -Format "yyyy-MM-dd HH:mm:ss zzz"
w32tm /query /status

# 阶段 2：检查 Windows 注册表中的系统代理开关（ProxyEnable=1 代表开启）与代理服务器地址
Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" |
  Select-Object ProxyEnable, ProxyServer, AutoConfigURL

# 阶段 3：查看 7890 / 10808 端口是否处于 Listen 状态及对应进程名
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
  Where-Object { $_.LocalPort -in 7890, 7891, 10808, 10809 } |
  Select-Object LocalAddress, LocalPort, OwningProcess, @{N='Process';E={(Get-Process -Id $_.OwningProcess).ProcessName}}

# 阶段 4：测试经由本地代理的连通状态（使用脱敏测试地址，无代理直连可去掉 -Proxy）
curl.exe -x http://127.0.0.1:7890 -sS -I --max-time 10 https://connectivity.example.invalid/generate_204

# 阶段 5：检查系统 DNS 服务器配置与虚拟网卡（TUN）状态
Get-DnsClientServerAddress -AddressFamily IPv4 | Where-Object { $_.ServerAddresses.Count -gt 0 }
Get-NetAdapter | Where-Object { $_.Status -eq "Up" } | Select-Object Name, InterfaceDescription, LinkSpeed
```

### 3. 命令行输出的工程判读速查表

| 检测指令 | 正常输出特征 | 异常输出特征 | 对应结论与下一步动作 |
|---|---|---|---|
| `lsof` / `Get-NetTCPConnection` | 明确显示 `mihomo`、`xray`、`sing-box` 监听 `127.0.0.1:7890` | 输出为空，或被未知第三方程序占用 | 端口未监听属内核启动失败；被他程占用需改端口或结束冲突进程 |
| `curl --noproxy '*'` | 返回合法 HTTP 状态码（如 200/204/301）且耗时 < 2s | `Could not resolve host` 或 `Connection timed out` | 本机直连网络、DNS 或目标域名已不可达，与代理端口无关 |
| `curl -x http://127.0.0.1:7890` | 正常返回 HTTP 状态行，且客户端「连接」面板出现对应记录 | `Failed to connect to 127.0.0.1 port 7890` | 客户端本地端口没开或端口填错 |
| `curl -x http://127.0.0.1:7890` | 本地握手成功，但卡住 10 秒后报 `Empty reply` 或 `502` | 本地代理正常收包，但远端节点无法建连 | 故障已隔离到第 5/6 层（DNS、分流规则或远端节点），立即查内核日志 |
| `ProxyEnable` 检查 | 关闭客户端后 `ProxyEnable` 应自动恢复为 `0` | 客户端已退出但 `ProxyEnable` 仍为 `1` | 确诊「系统代理残留」，手动置 `0` 即可恢复电脑正常直连 |

---

## 四、Mihomo、Xray 与 sing-box 日志判读与脱敏求助指南

客户端界面上的「连接失败」四个字几乎不含诊断价值，真正能一眼看穿根因的信息全部藏在内核实时日志（Debug / Info / Warning / Error）中。学会看懂三大主流开源内核的日志结构，可以省去 80% 的盲猜时间。

### 1. 三大主流内核核心日志模式对照

以下示例均已完全脱敏，仅展示真实报错的语法骨架与定位逻辑：

```text
# 示例 A：Mihomo（Clash Meta）内核常见日志结构
time="2026-12-22T20:15:02Z" level=warning msg="[TCP] dial Proxy (match DOMAIN-SUFFIX,app.example.invalid) 127.0.0.1:54321 --> app.example.invalid:443 error: connect failed: dial tcp 203.0.113.10:443: i/o timeout"
-> 判读：分流规则已命中 Proxy（第 5 层正常），本地端口已收到请求（第 2/3 层正常），故障发生在向远端节点 203.0.113.10:443 建立 TCP 连接时超时（第 6 层故障）。

# 示例 B：Xray-core 常见日志结构
2026/12/22 20:16:11 [Warning] [1029384] app/proxyman/outbound: failed to process outbound traffic > proxy/vmess/outbound: failed to find an available destination > common/retry: [tls: first record does not look like a TLS handshake]
-> 判读：出站已选中 VMess 节点，但 TLS 握手收到非 TLS 响应。常见原因：节点端口未开 TLS 却勾选了 TLS、SNI 填错、或远端反代/入口机服务异常。

# 示例 C：sing-box 常见日志结构
ERROR[0042] [9918273 10.02s] inbound/tun[tun-in]: process connection from 172.19.0.1:51234 to api.example.invalid:443: dial tcp: lookup node.example.invalid: no such host
-> 判读：TUN 虚拟网卡成功接管流量（第 2 层正常），但在解析节点自身域名 node.example.invalid 时失败（第 5 层 DNS 解析故障，未配置有效的直连 Bootstrap DNS）。
```

### 2. 日志阅读四步法（30 秒锁定根因）

1. **先看最左侧前缀（`inbound` 还是 `outbound` / `dial`）**：如果完全没有任何请求记录，说明流量压根没进内核（回到第 2 层查系统代理/TUN/浏览器扩展）；如果已经有 `match` 或 `inbound` 记录，说明前 3 层已经通过。
2. **再看命中的规则策略（`DIRECT` / `REJECT` / `Proxy`）**：经常出现国外网站被错误命中 `DIRECT`（本地直连被阻断）或国内网站被误送进故障节点，看一眼 `match` 后面的规则名就能立刻真相大白。
3. **重点看冒号末尾的最内层错误（Innermost Error）**：Go 语言编写的 Mihomo 与 sing-box 会层层包装错误信息，真正的原因往往写在整行日志的**最后一段**，例如 `no such host`（DNS 失败）、`certificate has expired`（证书/时钟问题）、`i/o timeout`（网络丢包/不通）、`EOF`（对端主动断开）。
4. **区分单个节点报错还是全局报错**：如果只有某一个节点报 `i/o timeout` 而切到其他地区节点恢复，属于单节点维护；如果不同地区的全部节点都报 `lookup ... no such host`，则是本地直连 DNS 失效。

### 3. 提问与提交工单前的日志安全脱敏清单

向服务商工单或公开技术社区粘贴日志排障时，**绝对不要整段原样复制配置文件或完整日志**。请先按以下脱敏映射清洗文本：

| 敏感字段类型 | 原始高危内容特征 | 合规脱敏替换格式 | 泄露风险说明 |
|---|---|---|---|
| 订阅链接完整 URL | 包含 `?token=`、`&flag=` 或随机长路径的网址 | `https://sub.example.invalid/REDACTED` | 任何人拿到订阅 URL 即可盗用流量与全部节点 |
| 节点真实主机与 IP | 服务商中转机域名或落地 IPv4/IPv6 | `node-hk-01.example.invalid` / `203.0.113.10` | 暴露服务商入口基础设施，可能违反服务条款 |
| 协议鉴权密钥 | VMess/VLESS UUID、Shadowsocks 密码、Trojan 密码、Reality ShortID | `REDACTED-UUID` / `REDACTED-SECRET` | 导致个人账号凭证直接泄露 |
| 本机隐私路径与内网 | 操作系统用户名目录、公司内网域名、家庭宽带公网 IP | `~/config/profile.yaml` / `corp.example.invalid` | 暴露个人身份与内网拓扑结构 |

---

## 五、安全网络回滚 SOP 与明确停止条件

排障过程中最怕越修越坏，导致原本至少还能访问国内网站的电脑彻底瘫痪。请严格记住下面的「一键安全回滚步骤」与「停止条件」。

### 1. 跨平台安全网络回滚 SOP（4 步恢复纯净直连）

无论当前处于哪个排障环节，只要发现整机断网或系统异常，立刻按以下顺序回滚：

1. **第一步：停止代理内核与守护服务**
   - 在客户端界面依次关闭「系统代理（System Proxy）」和「虚拟网卡（TUN Mode）」，再从托盘右键选择「完全退出」。
   - 若界面卡死，在任务管理器（Windows）或活动监视器（macOS）中结束残留的 `mihomo`、`clash`、`xray`、`sing-box` 进程。
2. **第二步：清理系统代理与 PAC 残留**
   - Windows：打开「设置 -> 网络和 Internet -> 代理」，关闭「使用设置脚本」和「使用代理服务器」。
   - macOS：打开「系统设置 -> 网络 -> 当前 Wi-Fi/以太网 -> 详细信息 -> 代理」，取消勾选网页代理（HTTP）、安全网页代理（HTTPS）和 SOCKS 代理，点击确定保存。
   - 终端用户：检查 `~/.zshrc`、`~/.bashrc` 或 Windows 系统环境变量，移除无效的 `http_proxy` / `https_proxy` / `all_proxy`。
3. **第三步：复位 DNS 与清理缓存**
   - 将网卡 DNS 临时恢复为「自动获取（DHCP）」，避免指向已经停止运行的 `127.0.0.1` 或 `198.18.0.2` 本地代理 DNS。
   - Windows 运行 `ipconfig /flushdns`；macOS 运行 `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`。
4. **第四步：验证纯净直连基线**
   - 打开无痕模式浏览器（屏蔽扩展干扰）测试访问常规国内网站，确认整机基础网络已 100% 恢复，再决定是否重新排查。

### 2. 必须立即停手的 5 条硬性停止条件（Stop Conditions）

满足以下任意一条时，**不要继续重装客户端、不要关闭系统防火墙、更不要下载来源不明的「一键网络修复工具」**：

- **停止条件 1（本地物理断网）**：已执行完整 4 步回滚，但拔掉代理后依然无法直连常规国内网站 -> 联系宽带运营商或重启光猫路由器。
- **停止条件 2（账号配额/周期终结）**：登录服务商官网确认套餐已到期、流量已耗尽，或因异常并发触发了面板封禁 -> 续费或发工单核实，而非折腾客户端。
- **停止条件 3（服务商接口服务端报错）**：在纯净直连且换用手机热点后，订阅接口仍持续返回 `HTTP 500 / 502 / 503 / 522` 或域名解析消失 -> 属服务商后端故障，查看官方公告或启用备用订阅。
- **停止条件 4（全线节点跨网同挂）**：系统时间准确、本地端口正常，且分别用宽带与手机流量测试同一品牌 3 个以上不同地区节点均报 `i/o timeout` -> 属上游链路维护或集体故障，等待恢复或切换备用方案。
- **停止条件 5（高危安全提示）**：任何来历不明的教程要求您永久关闭系统杀毒软件、禁用 macOS SIP 系统完整性保护，或安装来历不明的根证书 -> 立即中止操作，切勿为排障牺牲主机安全基线。

---

## 六、分场景与分角色快速排障核查清单

不同设备与使用环境的高发故障层完全不同，建议按您的实际场景对照勾选：

### 1. Windows 桌面端用户（高频坑：运行库、杀软与注册表残留）
- 确认系统已安装 Microsoft Edge WebView2 Runtime 与 Visual C++ 2015–2022 Redistributable，避免白屏或闪退。
- 检查 Windows Defender 保护历史记录，确认内核可执行文件（如 `mihomo.exe`）未被静默隔离。
- 开启 TUN 模式前，务必先在客户端设置中点击安装系统服务（Service Mode），否则普通权限无法创建虚拟网卡。
- 关机或重启电脑前养成正常退出客户端的习惯，防止注册表 `ProxyEnable` 残留导致开机无网。

### 2. macOS 用户（高频坑：Apple Silicon 架构、Gatekeeper 与网络扩展授权）
- 核对下载安装包是否匹配芯片架构（M 系列选 `arm64`，旧 Intel 选 `x64`/`amd64`）。
- 若同时使用 Surge、Stash、Clash Verge Rev 或公司 VPN，切勿同时开启两个以上的系统代理或增强模式/TUN。
- 退出客户端后若终端或 Safari 异常，前往「系统设置 -> 网络 -> 代理」核查是否存在残留的 `127.0.0.1` 监听端口。

### 3. iOS / Android 移动端用户（高频坑：省电杀后台、私有 DNS 与蜂窝切换）
- Android 端务必在系统设置中为代理 App 关闭电池优化并锁定后台，防止锁屏 5 分钟后内核被系统回收断流。
- Android 若开启了系统级「私人 DNS（Private DNS）」并填写了难以直连的境外 DoT 地址，可能导致代理启动前解析死锁，排障时先暂时改为自动。
- iOS 端每次只能活跃一个系统 VPN 配置，若公司 VPN 与代理 App 交替使用，需在「设置 -> 通用 -> VPN 与设备管理」确认当前生效配置未抢占冲突。

### 4. 开发者与命令行重度用户（高频坑：终端不走系统代理、Git/Docker 断连）
- 牢记桌面端的「系统代理」默认不会自动代理终端里的 `curl`、`git`、`pip`、`npm`、`go get` 与 Docker 守护进程。
- 若使用 TUN 模式进行开发调试，请检查虚拟网段（常见 `198.18.0.0/15`）是否与本地 Kubernetes、Docker Bridge 或公司 VPN 内网网段重叠，必要时改为仅对终端显式导出代理变量或配置精细 `fake-ip-filter`。

### 5. 软路由 / OpenWrt 家庭网关用户（高频坑：双层代理冲突与时间漂移）
- 路由器已运行透明代理时，局域网内的电脑与手机**不要再叠加开启客户端代理**，双重封装会造成严重延迟飙升、MTU 分片丢包与循环路由。
- 每次停电重启后优先检查路由器 NTP 时间是否已同步完成，很多无电池硬件的软路由开机初期时钟停留在出厂日期，会导致所有 TLS/VMess 节点瞬间全红。

## 七、系统代理、TUN 虚拟网卡与多网卡路由冲突深度排查

在实际排障中，超过三分之一的疑难杂症都集中在六层模型的第 2 层（操作系统流量接管层）：客户端内核本身运行良好、节点延迟漂亮，但流量要么绕过了代理，要么在系统虚拟网卡之间打起了死循环。透彻理解系统代理与 TUN 虚拟网卡的接管边界，才能一针见血拆解多网卡冲突。

### 1. 系统代理（System Proxy）与 TUN 虚拟网卡的核心机制差异

| 对比维度 | 系统代理（System Proxy） | 虚拟网卡模式（TUN Mode） | 排障时的隔离判定要点 |
|---|---|---|---|
| 接管网络层级 | 应用层（HTTP / HTTPS / SOCKS5 协议） | 操作系统三层网络栈（IP 层全局路由表） | 系统代理不改路由表；TUN 会新增虚拟网卡并注入默认路由 |
| 覆盖程序范围 | 仅限主动读取系统代理设置的浏览器与部分桌面软件 | 理论上覆盖全部 TCP/UDP 进程（含命令行、游戏、UWP） | 若浏览器通而终端不通，属系统代理天然边界，并非节点故障 |
| 所需系统权限 | 普通用户权限即可开关 | 必须具备管理员/Root 权限或安装系统守护服务（Service Mode） | 无权限硬开 TUN 会立刻报 `operation not permitted` 或静默失效 |
| 典型高发冲突 | 浏览器 Proxy 插件抢占端口、异常退出后注册表/系统设置残留 | 企业 VPN、Docker Bridge、WSL2、Tailscale/ZeroTier 路由表打架 | 凡开着公司 VPN 或虚拟化容器排障，先关 TUN 只留系统代理做基线 |
| DNS 介入方式 | 域名直接交由代理内核远程解析（不改系统网卡 DNS） | 通常伴随 Fake-IP 虚拟网段（`198.18.0.0/15`）或劫持本机 53 端口 | 出现 `198.18.x.x` 残留在本地 DNS 缓存时，会导致关闭代理后打不开网页 |

### 2. 四类典型多网卡/虚拟网络冲突的精确识别与解法

1. **与企业 VPN（Cisco AnyConnect / WireGuard / OpenVPN / GlobalProtect）并存冲突**：
   - **冲突机理**：企业 VPN 与代理 TUN 都会往操作系统路由表写入高优先级的默认路由（`0.0.0.0/1` 与 `128.0.0.0/1`），后启动的一方往往会把前一方的加密隧道流量错误卷入自己的虚拟网卡，形成流量黑洞或无限递归封装。
   - **工程解法**：办公期间同时需要公司内网与常规外网代理时，**关闭代理客户端的 TUN 模式**，仅保留「系统代理 + 规则分流」，并将公司内网域名后缀（如 `*.corp.example.invalid`）与私有网段（`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`）显式加入系统代理忽略列表（Bypass List）。
2. **与 WSL2 / Docker Desktop / 虚拟机 NAT 网段打架**：
   - **冲突机理**：Windows 开启代理 TUN 后，若未勾选兼容选项或防火墙拦截了来自 Hyper-V 虚拟交换机网段的入站连接，WSL2 内部 `apt`/`git` 会全部卡死超时；在 macOS/Linux 上，Fake-IP 网段有时也会与自定义容器网段冲突。
   - **工程解法**：排查期间先在宿主机关闭 TUN 验证 WSL2/Docker 直连是否恢复；日常使用建议在客户端开启「允许局域网连接（Allow LAN）」时限定仅绑定本机回环或明确虚拟网桥 IP，切勿在公共咖啡馆 Wi-Fi 下向不受信任局域网裸奔开放无认证代理端口。
3. **Fake-IP 缓存污染导致国内 App、联机游戏或局域网 NAS 失联**：
   - **冲突机理**：Fake-IP 模式下，内核会对命中规则的域名返回一个落在 `198.18.0.0/15` 内的假 IP，加快首包响应。但部分银行客户端、打印机驱动、局域网设备发现协议或 NTP 时间同步服务会缓存该假 IP，一旦关闭代理或切换网络环境就会连接失败。
   - **工程解法**：将局域网域名（`*.local`、`*.lan`）、NTP 对时域名以及高频冲突的金融/内网域名加入 `fake-ip-filter` 清单，让它们始终返回真实物理 IP，并在调整后执行一次系统 DNS 缓存刷新。
4. **物理双网卡（有线以太网 + Wi-Fi 同开）引发回包路径漂移**：
   - **冲突机理**：台式机或笔记本扩展坞同时插着网线又连着 Wi-Fi 时，操作系统可能按跃点数（Metric）在不同接口间切换出口，导致代理内核的长连接心跳被非对称路由中断。
   - **工程解法**：排障测试时先临时禁用其中一块网卡，确保物理出口唯一后再运行六层排查。

---

## 八、浏览器、命令行与桌面应用分流差异对照矩阵

很多用户疑惑：「为什么 Chrome 能打开测试页面，Safari 或终端里的 `git clone` 却报错超时？」这不是节点不稳定，而是不同应用读取代理配置的底层机制根本不统一。下表把日常高频工具的代理继承规则与脱敏验证方式整理成速查矩阵：

| 应用或运行环境 | 是否自动继承系统代理 | 是否受 TUN 接管 | 常见独有陷阱 | 脱敏独立验证 / 显式代理指令 |
|---|---|---|---|---|
| Chrome / Edge（Chromium 系） | 是（默认跟随系统） | 是 | SwitchyOmega 等扩展优先级高于系统代理；内置「安全 DNS（DoH）」与 QUIC/HTTP3 可能绕过规则或卡顿 | 开无痕模式并禁用全部代理扩展复测；排查超时时临时关闭浏览器的 QUIC 实验项 |
| Firefox（火狐浏览器） | 需核对设置（默认跟随系统，常被误改为无代理） | 是 | 内置独立的「基于 HTTPS 的 DNS」默认开启，容易与本地代理 DNS 冲突 | 在设置中搜索「代理」，确认选中「使用系统代理设置」并核对 DoH 状态 |
| Safari / macOS 原生应用 | 是（强依赖系统网络偏好设置） | 是 | 若系统同时勾选了失效的 PAC 自动配置 URL，Safari 会优先卡死在 PAC 下载超时上 | 检查系统网络代理面板，确认未遗留旧 PAC 链接 |
| macOS / Linux 终端（curl / pip / npm） | 否（多数 CLI 忽略 GUI 系统代理） | 是 | 环境变量区分大小写，部分 Go/Python 工具只认 `HTTPS_PROXY` 或 `ALL_PROXY` | 临时导出 `export HTTPS_PROXY=http://127.0.0.1:7890` 后测试 `curl -I https://connectivity.example.invalid` |
| Git（HTTPS 协议 vs SSH 22 端口） | 否（需单独配置或走 TUN） | 是 | HTTPS 克隆吃 `http.proxy`，而 SSH 克隆（`git@`）走 22 端口，完全不吃 HTTP 环境变量 | HTTPS 临时单次测试：`git -c http.proxy=http://127.0.0.1:7890 ls-remote https://git.example.invalid/repo.git` |
| Windows PowerShell / Winget | 部分继承（WinHTTP 与 WinINET 分离） | 是 | 桌面设置只改 WinINET，部分系统服务与后台下载器读的是 WinHTTP 代理表 | 运行 `netsh winhttp show proxy` 检查是否存在过时的遗留 WinHTTP 代理配置 |
| IDE 与桌面 Electron 应用（VS Code 等） | 部分继承（常有独立 Proxy 设置框） | 是 | IDE 内部设置框如果曾手填过旧端口（如 10809），会覆盖当前系统代理端口 7890 | 打开 IDE 设置搜索 `http.proxy`，清空写死的旧端口或改为当前有效端口 |

---

## 九、跨网络双变量定位法与标准取证归档模板

在把问题归咎于「机场挂了」或「电脑坏了」之前，工程上最可靠的终极仲裁手段是**跨网络 A/B 双变量交叉验证法**。只需准备两样日常工具——家庭/办公 Wi-Fi 与手机 4G/5G 蜂窝热点——按照以下四象限矩阵做一次 2 分钟对比测试，就能以接近 100% 的确定性锁定责任归属：

| 测试组合（宽带 Wi-Fi 结果 vs 手机 4G/5G 热点结果） | 故障归属判定 | 深层根因指向 | 下一步精准处置路径 |
|---|---|---|---|
| 宽带 Wi-Fi 失败 + 手机热点立刻恢复正常 | 100% 属本地宽带 / 路由器 / 上游 ISP 问题 | 家庭路由器自定义 DNS 劫持、光猫 IPv6 优先黑洞、运营商晚高峰 QOS 限流或公司防火墙拦截高端口 | 检查路由器 DNS 与 IPv6 开关；公司网则属企业防火墙策略限制，无需折腾客户端 |
| 宽带 Wi-Fi 正常 + 手机热点失败 | 100% 属蜂窝运营商链路或移动端子网问题 | 手机热点默认分配 IPv6 优先、蜂窝运营商对 UDP/QUIC 协议限速、或客户端未适配移动网络切换 | 关闭代理节点的 UDP/Hysteria 2 尝试 TCP 协议节点，或在客户端关闭偏好 IPv6 解析 |
| 宽带与手机热点下「仅单个节点」失败，换其他地区节点正常 | 远端单节点维护或该落地机波动 | 目标节点入口机重启、上游中转线路割接或单个落地 IP 异常 | 切换同套餐其他可用地区节点即可，等待服务商修复单节点 |
| 宽带与手机热点下「同一品牌全部地区节点」均超时，但本机直连与端口监听均正常 | 极高概率属该服务商全线故障、账号异常或本机系统时钟/全局配置损坏 | 优先复核系统 UTC 时间是否漂移、套餐是否刚到期清零；排除后即为服务商全局故障 | 触发停止条件，停止修改本机网络，整理下方脱敏证据包查询官方公告或切换备用线路 |

### 标准脱敏全链路排障取证模板（提交工单 / 社区排障前复制填写）

当您完成六层隔离仍需外部技术支持时，把下面这份结构化脱敏报告填好提交，能帮维护人员跳过 90% 的无效来回追问，同时保证零隐私泄露：

```text
[六层代理链路脱敏诊断报告]
1. 基本环境（日期 YYYY-MM-DD）：2026-12-22  |  操作系统：Windows 11 / macOS 15（请保留实际项）
2. 客户端与内核：Clash Verge Rev v2.x（Mihomo v1.19.x） / 接管模式：仅系统代理（TUN 已关闭）
3. 第 1 层基线：关闭全部代理后直连常规国内网站 [正常]；本机 UTC 时间误差 [< 5 秒]
4. 第 2/3 层基线：本地端口 127.0.0.1:7890 处于 LISTEN 状态；终端无残留旧 proxy 环境变量
5. 第 4 层基线：订阅于 2026-12-22 拉取成功，节点总数 XX 个，后台核实套餐未过期且余量充足
6. 第 5/6 层实测：执行 curl -x http://127.0.0.1:7890 -I https://connectivity.example.invalid/generate_204
   - 家庭宽带结果：超时 / 返回 502 / 正常（保留实际项）
   - 手机 4G/5G 热点结果：超时 / 返回 502 / 正常（保留实际项）
7. 脱敏内核报错原文（已将域名/IP/UUID 替换为 example.invalid 与 REDACTED）：
   level=warning msg="[TCP] dial Proxy ... error: dial tcp 203.0.113.10:443: i/o timeout"
```

## 十、多客户端端口规划、资源泄漏监测与长期稳定运行规范

许多桌面用户的代理环境在刚装好第一周顺畅无阻，但连续开机几周、或者为了测试不同套餐同时装了 2 到 3 款代理客户端后，就开始频繁出现莫名断流、网页假死、端口随机失联。根因通常不是某条线路变差，而是**端口规划冲突、长时间运行后的连接句柄堆积，以及多套守护服务互相抢权**。

### 1. 标准本地端口隔离规划表（避免多客户端与开发服务撞车）

如果您因开发测试或「主力 + 备用」双方案需要在同一台电脑上保留多款客户端（注意：任何时刻仅允许其中一款开启系统代理或 TUN），建议按以下端口段做固定隔离，彻底杜绝 `bind: address already in use`：

| 客户端或本地组件 | 默认高频端口 | 常见冲突对象 | 推荐隔离端口段 | 关键安全绑定建议 |
|---|---|---|---|---|
| Clash Verge Rev / FlClash（混合端口） | `7890` 或 `7897` | 同系 Clash 衍生软件、残留僵尸 `mihomo` 进程 | `17890` | 仅监听 `127.0.0.1`，非必要不开 `0.0.0.0` |
| 外部控制面板 API（Controller） | `9090` 或 `9097` | Prometheus 监控服务、Cockpit、本地调试 API | `19090` | 必须设置随机 `secret` 密钥，禁止无鉴权暴露局域网 |
| v2rayN（SOCKS / HTTP 入站） | `10808` / `10809` | 其他 V2Ray/Xray GUI 客户端 | `10808` / `10809` | 与 Clash 体系天然错开，注意区分 SOCKS 与 HTTP 端口 |
| sing-box / Hiddify（混合入站） | `2080` 或 `12334` | 部分本地容器代理与老版 Nekoray | `12334` | 避免与 Mihomo 的 `7890` 重叠 |
| 本地代理 DNS 监听端口 | `53` 或 `1053` | 系统 `systemd-resolved`、SmartDNS、Docker DNS | `1053`（非 TUN 时） | Linux 桌面切勿在未停用 `systemd-resolved` 时硬抢 `53` 端口 |

### 2. 长时间运行后的连接表堆积与进程健康检查

连续待机休眠 7 天以上的笔记本电脑，常在合盖唤醒后出现「客户端图标还在、内存飙升或新网页全打不开」的现象。原因在于系统休眠切换网络接口后，旧的半开 TCP/UDP 会话与旧 DNS 映射未能即时回收。排查和预防只需三条习惯：

1. **检查内核连接数与内存占用**：在客户端的「连接（Connections）」面板里观察活跃连接总数；常规办公一般在数十到两百条以内，若发现某单个未知进程持续生成数千条失败重连（常见于后台云同步盘、P2P 下载器或失控脚本），点击「断开全部连接」并把该高并发本地程序加入直连分流规则，避免把单节点并发配额打满触发服务商风控断连。
2. **合盖休眠唤醒后的 5 秒重置法**：笔记本从家庭 Wi-Fi 带到咖啡厅或公司切换网络后，若发现首次打开网页卡住，直接在客户端托盘执行一次「重启内核（Restart Core）」而非整机重启，即可在 2 秒内重建干净的出站套接字与路由映射。
3. **单一主控原则**：同一台设备上可以安装两款客户端作为备份，但**只允许一个客户端注册开机自启与 TUN 系统服务**。卸载不需要的旧客户端前，务必先在旧软件内部依次点击「关闭系统代理 -> 关闭 TUN -> 卸载系统服务（Uninstall Service）」，否则残留的旧后台服务会在每次开机后继续静默抢占虚拟网卡与端口。

完成六层隔离后，您可以根据定位到的具体层级直接进入三大专项排障工程手册：[订阅导入或更新失败排查](/diagnosis/subscription-failed/)、[客户端无法启动与权限冲突排查](/diagnosis/client-startup/) 或 [节点连接超时与 DNS 链路排查](/diagnosis/connection-timeout/)；如果怀疑是客户端与套餐协议本身不兼容，也可以先运行 [代理接入兼容性检查器](/tools/access-check/) 核对匹配度。
