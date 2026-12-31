# RegisterHub · 在线交互演示站 (Live Studio UI Demo · v1.9.0)

> **纯前端零后端静态演示站（对齐开源版 `v1.9.0`）**，1:1 复刻 [RegisterHub](https://github.com/waw666waw666/RegisterHub) 开源社区版 **Studio 工作台界面**（6 套配色主题含摩卡柔紫、深浅双色、手机竖屏与 PWA 适配、折叠侧栏、`⌘K` 全局命令面板与实时流式 Markdown AI 对话）。  
> 所有 API 与 SSE 流式响应均由浏览器内置 `demo-studio-mock.js` 模拟，不连接真实后端、不发起外部自动化注册请求。

## 包含的可交互体验

- **总览仪表盘**：14 日动态趋势、KPI 实时联动（含近 7 日 LLM Token 消耗与缓存省流卡片）、账号资产类型分布与成号实时汇聚流
- **Token 消耗**：独立单屏可视化用量看板（24h / 7日 / 30日 / 全部）、按日/按时切换、输入/缓存/输出分层趋势图、近 12 周活跃热力图、按模型/渠道/会话多维排行、公开参考价省流测算与 CSV / JSON 一键导出
- **AI 对话（31 工具）**：完整展示社区版 31 项 AI 工具（含 `pre_research` 三库预研、新增 `search_github_repos` 公开仓库只读检索与写时 `reuse_hints` 复用提示）、会话权限模式切换（`standard` / `full_access` + 三按钮审批与改向意见）、全局总览 SSE 状态同步、多会话管理（置顶 / 归档 / 标签搜索 / 分支分叉 / 回溯重编 / 按会话隔离草稿与空会话自动清理）、AI 对话与 `/btw` 支线队列/插队/附件与多模态识图体验、手机端单手底栏（融合渠道/模型面板与缓存监控胶囊）、回合大纲导览、实时流式 Markdown 渲染与 `.md` 导出
- **内置邮箱池与代理池**：内置 Outlook / iCloud / IMAP 邮箱池与实时提码，代理池原生集成 **ELEproxy**（推荐 #1）与 **zhizhuip**（推荐 #2）动态住宅网关预设、静态代理与 API 提取源及 IP 纯净度打分
- **素材库（ResourceVault）**：验证服务配置、外部接口多 Key 轮换池与批量导入/启停删、跨站主页链接池（支持同站防重与试抽一条）、常用资料与浏览器端真实 RFC 6238 离线 2FA/TOTP 实时算码
- **站点任务 (单线程)**：6 套虚拟示例适配器一览、参数覆盖、外接 CDP 浏览器防误关语义、逐行流式 SSE 终端、失败黑匣子 SVG 截图预览
- **账号资产**：API Key 仓库 + 账号台账双页签，明文/脱敏切换、模拟测活、One-API 渠道生成与 CSV / JSON / TXT / Bitwarden 真实下载导出
- **IP 纯净度**：出口住宅属性与风控打分（单 IP 与批量检测）
- **站点工坊**：完整预览 6 套 RFC 2606 虚拟示例适配器源码、真实离线 HAR 协议提取与脚手架生成
- **视窗标定**：6 套跨分辨率无溢出布局（1 / 2 / 4×2 / 6×2）平滑形变画布与防切割缩放滑块
- **实用工具箱**：多国高熵身份与地址生成、真实 RFC 6238 TOTP 动态口令、四合一扩展资质包（税号 / 手机 / 证件 / 硬件指纹）
- **AI 引擎 / 服务监控 / 系统设置**：6 套配色皮肤实时切换、OpenAI / Responses / Anthropic / Google Gemini 原生 REST 四协议工作台配置（含原生模型探测、思考分档实测与连通遥测）、环境自检探针与单邮箱 IMAP 设置

## 一键部署方式（零构建步骤）

本仓库根目录即为最终静态产物，无需 Node.js 构建：

1. **GitHub Pages**：推送至 GitHub 仓库 `registerhub-demo` ➔ `Settings` ➔ `Pages` ➔ `Deploy from a branch` ➔ `main` / `/ (root)` ➔ 访问 `https://<你的用户名>.github.io/registerhub-demo/`。
2. **Cloudflare Pages / Vercel**：导入仓库，Build command 留空，Output directory 填 `.`，10 秒上线（国内访问更快）。
3. **本地预览**：
   ```bash
   python -m http.server 8080
   # 浏览器打开 http://127.0.0.1:8080
   ```

## 本地真实运行 RegisterHub

如需驱动本机 Chrome / Playwright / OpenCV / 代理与真实大模型，请访问主开源仓库：  
**[https://github.com/waw666waw666/RegisterHub](https://github.com/waw666waw666/RegisterHub)**
