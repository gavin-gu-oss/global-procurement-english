# Global Procurement English（v3.1.0）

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
4. 「我的」→ 设置 → 选音频文件夹，导入几句 MP3，退出 Safari 再进，看音频是否还在。
5. 分享 → 添加到主屏幕，从主屏幕图标打开，开飞行模式再打开一次，看能否离线使用。

## 许可证

第三方组件见 `THIRD_PARTY_LICENSES.md`。变更记录见 `CHANGELOG.md`。
