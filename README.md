# Global Procurement English（v4.7.5）

面向全球间接采购经理的零后端职场英语学习引擎：40 集跨国采购实战微短剧（692 句真人多角色对白）、400 个岗位核心词 + 582 个地道商务搭配 + 3,048 条真人发音词库，覆盖剧情精听、点词查义、FSRS 4 档记忆词卡、盲听听写、逐词对齐跟读打分、BYOK Gemini AI 角色扮演、商务邮件写作与思维导图。所有学习进度仅保存在本机浏览器中。

## v4.7.x 更新要点（v4.6.0 → v4.7.5）

- **v4.7.0**：AI 角色扮演语音换成正式版模型并可在设置里改；iPhone Safari 音频拖动修复；Gist 云同步本地加密，邮件草稿默认不同步。
- **v4.7.1**：手机版首屏减重（词卡、听写、口语一屏直达）；4 句音色错配台词重录，并重建对应 4 集整集 MP3。
- **v4.7.2**：桌面版与手机版统一圆角、等宽数字与弹簧动效。
- **v4.7.3**：桌面端三栏滚动稳定，词卡页与各标签页去掉重复控件，双端「剧集」导航顺序对齐。
- **v4.7.4**：剧集学习页的人物窗口改成正方形，电脑版和手机版人物头像完整可见。
- **v4.7.5**：修复语音重叠：换句、暂停或连点朗读时不再同时出现真人音和电脑音；真人音频优先，只有音频加载失败才用电脑音。

详细记录见 `CHANGELOG.md`；上传与发布说明、重录任务卡在 `notes/`。

## 三种打开方式

| 方式 | 地址 / 文件 | 说明 |
|---|---|---|
| 电脑版（在线） | `https://gavin-gu-oss.github.io/global-procurement-english/` | 推上 GitHub 并开启 Pages 后直接访问 |
| 手机版（在线） | `https://gavin-gu-oss.github.io/global-procurement-english/m/` | iPhone Safari 打开 → 分享 → 添加到主屏幕，首次访问后支持离线 |
| 离线单文件 | `web/index.html`（电脑版）、`web/mobile.html`（手机版） | 双击即可离线运行，无需后端或网络 |

## v4.6.0 核心升级（在线版零导入，打开即真人发音）

1. **全站真人配音体系（彻底告别系统电脑音）**
   - **692 句剧集对白**：Gemini TTS 六角色固定音色（Alex / Sarah / Priya / Marcus / Kenji / Elena），兼容 `EP01_L001.mp3` 与 `EP01_L01_Sarah.wav` 双格式。
   - **3,048 条单词与短语真人发音**：覆盖离线词典、核心词、词块搭配、思维导图术语与例句全部 5 个发声入口，索引内嵌于 `web-src/js/v4_engine.js`。
   - **内置零依赖纯 JS ZIP 导入引擎**：在「设置 · 音频 · 备份」中可直接全选导入 `.zip` 音频包，自动解压写入浏览器 IndexedDB 持久化缓存，离线永久可用。
   - **AI 角色扮演真人语音**：填入个人 Gemini API Key 后，动态 AI 回复自动走 `gemini-2.5-flash-preview-tts` 真人发声。
2. **极简浅色决策台风格（Swiss Editorial Light，支持一键切换暗夜模式）**
   - 全新低饱和护眼视觉体系、磨砂玻璃容器、双层极光光影、弹性微交互与播放态柔光环，顶部一键切换深浅色。
3. **手机端防重叠深度重构**
   - 修复 iPhone 窄屏顶部标签遮挡、舞台字幕与角标/暂停键重叠、播放控制栏挤压等问题，底部导航适配安全区留白。

## 仓库结构（四层解耦）

| 层 | 目录 | 说明 |
|---|---|---|
| L1 内容数据 | `episodes/EP01..EP40/EPxx_script.json` | 40 集 692 句剧本、讲解、词块、测试（唯一数据源） |
| L2 媒体流水线 | `config/pipeline_config.json`、`scripts/01b..05*.py` | 角色与场景设定、音视频合成脚本 |
| L3 前端源码与构建 | `web-src/` → `scripts/03_build_web_pack.py` → `web/`、`docs/` | `web-src/` 为源码；`web/` 与 `docs/` 由脚本自动生成，勿手改 |
| L4 质检门禁与发布 | `scripts/00_verify_all.py`、`scripts/lint_scripts.py`、`.github/workflows/deploy-pages.yml`、`tests/` | 推送 `main` 后自动构建 → 7 项门禁校验 → 发布 GitHub Pages |

## 常用命令

```bash
python3 scripts/03_build_web_pack.py   # 修改 web-src/ 或 episodes/ 后重新构建双端与 Pages
python3 scripts/00_verify_all.py       # 推送前执行 7 项发布门禁（需 Python 3.11+ 与 Node.js 20+）
python3 scripts/lint_scripts.py EP05   # 检查单集剧本格式
```

## 音频包导入说明（配套离线包）

大体积真人音频包不直接提交进 Git 源码树（推荐作为 GitHub Release 附件或存于 Google Drive `App音频包_v4.6.0`）：
- **剧集对白包（4 个分包，共 692 句）**：`GP_Dialogue_Audio_EP01-10_v4.6.0.zip` .. `EP31-40`
- **单词短语包（3 个分包，共 3,048 条）**：`GP_Word_Audio_Part1_v4.6.0.zip` .. `Part3`
- **通勤磨耳 MP3**：`通勤磨耳_1.0x_v4.6.0/`（40 集）与 `通勤跟读_0.8x_v4.6.0/`（40 集）

在 App 顶部点击「导入音频包（ZIP / 文件夹）」，一次性全选上述 7 个 ZIP 即可完成全站离线真人配音导入。

## 隐私与安全

- API Key 仅保存在本机浏览器 `localStorage`，仅通过请求头发送，绝不写入 URL 或代码仓库。
- `00_verify_all.py` 内置全仓密钥与敏感词扫描门禁，拦截任何疑似 Key 泄露。

## 许可证与变更记录

- 第三方开源许可见 `THIRD_PARTY_LICENSES.md`
- 完整版本演进与更新留痕见 `CHANGELOG.md`
- GitHub 上传与发布交接步骤见 `notes/GITHUB_UPLOAD_GUIDE_v4.7.3.md`
