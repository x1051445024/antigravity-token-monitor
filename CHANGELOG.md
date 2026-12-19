# 更新日志 (Changelog)

## v2.1.0 (2026-12-19)

### 新增
- **支持 Gemini Helium 模型识别与计费**（适配 Antigravity 2026-12-18 模型发布）：
  - 新增 `gemini-helium` 目录项与费率（输入 `$1.50` / 隐式缓存 `$0.075` / 输出 `$7.50` 每百万 Token），支持 `gemini-helium-high`、`gemini-helium-xhigh`、`Gemini Helium (High)` 与 `Orchestrator (Helium)` 变体。
- **支持 Gemini 3.1 Flash-Lite**：
  - 新增 `gemini-3.1-flash-lite` 独立费率（`$0.25 / $0.025 / $1.50`），并将匹配优先级置于通用 `flash-lite` 规则之前，避免误归类为 `Gemini 3.5 Flash-Lite`。
- **完整支持 Antigravity 内部 `MODEL_PLACEHOLDER_Mxxx` 占位模型 ID**：
  - 覆盖 Gemini 4 Neon（`m532–m535`、`m537`）、Hydrogen（`m525–m528`、`m530–m531`、`m578`、`m669`）、Carbon（`m670`、`m667`、`m427`、`m437–m438`、`m104`）、Argon（`m668`、`m681`、`m417–m419`、`m105`）、Gemini 3.8 Flash（`m318–m320`、`m322`、`m37`）、Flash-Lite（`m50`、`m198`）及 Claude Opus/Sonnet 5.5（`m400–m405`）。
  - 使用词边界正则 `hasPlaceholder()` 进行匹配，防止 `m50` 误命中 `m500` 或类似 `custom-room500` 的标识符。
- **零依赖单元测试**：新增 `sidecars/panel/pricing.test.mjs`，并配置 `npm test`。

### 改进（Antigravity v2.42.0 适配）
- 后端优先读取 `process.env.ANTIGRAVITY_APP_DATA_DIR` 定位 `brain` 日志目录，未设置时回退到 `~/.gemini/antigravity/brain`。
- 遍历 `brain` 目录时仅扫描子目录，避免非目录文件引发异常。
- 放宽 `<USER_SETTINGS_CHANGE>` 模型切换提取正则，兼容以 `If reporting` 或行尾结束的新版系统提示格式。
- 同步前端 `app.js` 兜底费率表与 `index.html`、`plugin.json`、`package.json` 版本号至 `v2.1.0`。

### 合规说明
- 插件保持**纯本地只读**运行：仅解析本地 `transcript.jsonl`，不触碰 OAuth 凭证、不启动本地反代、不修改 `app.asar` 或注入 CDP。

---

## v2.0.0

- 首次发布完整 Sidecar 面板：支持全局/单会话双视图、时间范围筛选、缓存命中率与每日柱状趋势图、按模型消耗分布、对话搜索排序、分期/阶梯参考费率以及增量解析缓存。
