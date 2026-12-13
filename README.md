# Global Procurement English（v3.2.0）

给全球间接采购经理用的职场英语 App：40 集短剧（692 句），学 400 个岗位词和 582 个地道搭配；剧情精听、点词查义、FSRS 词卡、盲听听写、逐词对齐的跟读打分、AI 角色扮演、邮件写作、入学测试、今日计划。没有后台，所有学习数据只存在你自己设备的浏览器里。

## 三种打开方式

| 方式 | 地址 / 文件 | 说明 |
|---|---|---|
| 电脑版（在线） | https://gavin-gu-oss.github.io/global-procurement-english/ | 浏览器直接打开 |
| 手机版（在线） | https://gavin-gu-oss.github.io/global-procurement-english/m/ | iPhone 用 Safari 打开 → 分享 → 添加到主屏幕，就像 App 一样全屏打开，第一次打开后离线也能用 |
| 离线单文件 | `web/index.html`（电脑）、`web/mobile.html`（手机布局） | 双击即用，不需要网络 |

电脑版和手机版在同一网址下，同一台设备上进度共用。换设备时用「设置 · 音频 · 备份」导出、导入备份。

## 仓库结构（四层）

| 层 | 目录 | 内容 |
|---|---|---|
| L1 内容 | `episodes/EPxx/EPxx_script.json` | 40 集剧本、讲解、搭配、速查、小测试（唯一数据源） |
| L2 生产 | `config/pipeline_config.json`、`scripts/01b…`、`scripts/02…`、`scripts/04…`、`scripts/05…`、`scripts/tts_engines.py` | 角色与场景设定、关键帧、视频、逐句语音、整集通勤 MP3 |
| L3 网页 | `web-src/` → `scripts/03_build_web_pack.py` → `web/`、`docs/` | 源码在 `web-src/`；`web/` 和 `docs/` 是生成的，不要手改 |
| L4 质量与发布 | `scripts/00_verify_all.py`、`scripts/lint_scripts.py`、`.github/workflows/deploy-pages.yml`、`tests/` | 推到 main 后自动构建 → 7 项门禁 → 发布 Pages；门禁不过就不发布 |

## 常用命令

```bash
python3 scripts/03_build_web_pack.py      # 改了 web-src/ 或 episodes/ 之后重新生成网页
python3 scripts/00_verify_all.py          # 推送前跑门禁（需要 node）
python3 scripts/lint_scripts.py EP05      # 只检查某几集剧本
```

## 内置 Gemini 语音（v3.2.0）

在线版（电脑版和手机版）打开就用 Gemini 生成的真人感语音，6 个角色各用固定音色：Alex=Charon、Sarah=Kore、Priya=Zephyr、Marcus=Puck、Kenji=Orus（带日系商务英语风格）、Elena=Aoede（带爱尔兰口音风格）。

- 逐句：`docs/audio/gemini/EPxx/EPxx_L001.mp3`，共 692 段。点一句播一句；「0.8x 跟读」用同一段放慢（音高不变）；「Alex 消音」照旧把 Alex 的句子留给你说。加载失败或断网时自动改用浏览器朗读。
- 整集：播放器下方「本集整集音频」有 3 个链接，常速、0.8 倍速、对练版（Alex 的台词换成提示音和 1.3 倍长的留白）。文件在 `docs/audio/gemini/full/`。
- 来源：Gemini 交付的 40 个整集 WAV（24 kHz 单声道，句间正好 1 秒静音）。`config/gemini_audio_manifest.json` 记下每句的准确长度（取自 Gemini 的逐句文件），`python3 scripts/06_import_gemini_audio.py --src <整集 WAV 文件夹>` 按它逐个采样点切开、转 MP3，切错一个采样点就报错停下。
- 离线单文件 `web/index.html` 旁边没有音频文件夹，仍用浏览器朗读；也可以在设置里「选音频文件夹」载入本地音频，本地的优先播放。

## 通勤磨耳：整集 MP3（锁屏连播）

```bash
pip install "kokoro>=0.9.4"               # 开源朗读引擎，离线、免 Key（Apache-2.0）
brew install ffmpeg espeak-ng             # macOS；ffmpeg 拼接编码，espeak-ng 帮 Kokoro 读生词
python3 scripts/05_build_episode_audio.py                  # 40 集 × 常速 / 0.8x 跟读 / Alex 消音对练
python3 scripts/05_build_episode_audio.py --engine edge    # 想保留澳洲、新加坡、爱尔兰口音时用（联网，非官方接口）
```

生成在 `commute_audio/常速`、`commute_audio/跟读`、`commute_audio/对练`。每个文件带集数播报、封面、曲目号 1–40，用 AirDrop 传到 iPhone 的「文件」或加进「音乐」即可锁屏连续播放。中断后重跑会接着做。

逐句 MP3（网页里点一句播一句）：`python3 scripts/04_build_line_audio.py`，然后在 App 里「设置 · 音频 · 备份 → 选音频文件夹」。

## 隐私与 Key

- Gemini、Azure 的 Key 只保存在你这台设备的浏览器里，请求时放在请求头，不进网址。
- 门禁会扫描全仓库，发现 Key 形状的字符串或网址带 Key 就不让发布。
- 在仓库根目录放一个 `.public_denylist`（一行一个词，例如公司名），门禁也会拦截；这个文件已写进 `.gitignore`，不会被提交。

## 手机实测清单（5 分钟）

1. iPhone Safari 打开手机版链接，底部 5 个标签逐个点一遍，看有没有挤压、遮挡。
2. 「学习」→ 播放一集，锁屏再解锁，看是否停在原处；点台词里的单词，看查词卡片是否从底部出来。
3. 「口语」→ 跟读，点录音，允许麦克风，读一句，看是否出分数（需要 HTTPS，Pages 链接满足）。
4. 「学习」→ 播放 EP01，听是不是真人感语音（不是机器腔）；切「0.8x 跟读」再听一句；点播放器下方「对练版」看整集能否播放、能否锁屏继续听。
5. 分享 → 添加到主屏幕，从主屏幕图标打开，开飞行模式再打开一次，看能否离线使用。

## 许可证

第三方组件见 `THIRD_PARTY_LICENSES.md`。变更记录见 `CHANGELOG.md`。
