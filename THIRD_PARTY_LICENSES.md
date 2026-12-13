# 第三方开源组件与许可证（v3.1.0）

核对日期：2026-12-13。来源：各项目在 GitHub、npm、PyPI 上的官方页面和发布包里的 LICENSE 文件。

## 一、并进网页 App 的（会随网页一起发布）
| 项目 | 版本 | 许可证 | 用在哪里 | 署名方式 |
|---|---|---|---|---|
| ts-fsrs（open-spaced-repetition/ts-fsrs） | 6.0.1 | MIT | 间隔复习调度（FSRS-6） | `web-src/js/ts-fsrs.umd.js` 文件开头保留完整 MIT 文本；本文件附全文 |
| ECDICT（skywind3000/ECDICT） | GitHub 仓库 ecdict.csv | MIT（Copyright (c) 2025 Linwei） | 离线点词词典，只截取台词里出现的 2,036 个词 | `web-src/js/dict_email.js` 开头保留完整 MIT 文本；本文件附全文 |
| NGSL 1.2（New General Service List） | 1.2 | CC BY-SA 4.0（按 v2.0.0 词包元数据的记载） | 早期 2000 词表的通用词来源，现存于 `episodes_catalog.json` 的 general_words | 在此署名；若再分发这份词表，按 CC BY-SA 4.0 同样方式共享 |

## 二、只在你自己电脑上作为工具运行、不进网页的
| 项目 | 版本 | 许可证 | 用法 |
|---|---|---|---|
| Kokoro（hexgrad/kokoro）及 Kokoro-82M 模型权重 | 0.9.4 | Apache-2.0 | `scripts/04`、`scripts/05` 的默认朗读引擎，离线运行，不需要 Key。生成的 MP3 不受其许可证约束。 |
| misaki（hexgrad/misaki，Kokoro 的英文注音） | 0.9.4 | Apache-2.0 | Kokoro 自动安装。 |
| phonemizer-fork、espeakng-loader、espeak-ng | — | GPL-3.0 | misaki 遇到生词时调用的本地注音工具。只作为独立程序在你电脑上运行，代码没有复制进本仓库或网页，所以不影响本项目的许可证。 |
| edge-tts（rany2/edge-tts） | 7.x | LGPL-3.0-only AND MIT | 可选引擎（`--engine edge`），保留澳洲/新加坡/爱尔兰口音。它调用的微软 Edge 在线朗读不是正式开放接口，微软可能随时调整或封禁，使用条款以微软为准。 |
| FFmpeg | 你本机安装的版本 | LGPL-2.1+（部分编码器 GPL） | 拼接、响度统一、编码 MP3、写入封面和曲目信息。作为外部程序调用。 |
| Pillow | 你本机安装的版本 | MIT-CMU（HPND） | `scripts/make_icons.py` 画主屏幕图标，只运行一次。 |
| Inter 字体 | — | SIL OFL 1.1 | 图标上的 “GP English” 字样（已转成 PNG 图片，不随网页分发字体文件）。 |
| acorn（acornjs/acorn） | 8.x | MIT | `tools_dev/refactor_v31.js` 一次性重构 v3.0.0 代码时用，不进网页。 |

## 三、看过但没有用的
| 项目 | 许可证 | 为什么没用 |
|---|---|---|
| piper-tts（OHF-Voice/piper1-gpl） | GPL-3.0-or-later | 新版已改为 GPL，作为默认引擎会让分发脚本的许可证变复杂；Kokoro 音质也更好 |
| kokoro-onnx | 发布包未写明许可证 | 许可证不清楚，不用 |
| microsoft-cognitiveservices-speech-sdk | MIT | 体积大；发音评分直接调 Azure REST 接口即可 |

## 四、只借鉴思路、没有合并代码的（著佐权许可证，单列）
| 项目 | 许可证 | 借鉴了什么 | 为什么不合并 |
|---|---|---|---|
| Enjoy（zuodaotech/everyone-can-use-english） | GPL-3.0 | 逐句跟读、录音对比的流程 | GPL-3.0 要求整个合并作品按 GPL 开源 |
| Qwerty Learner（RealKai42/qwerty-learner） | GPL-3.0 | 听写和打字练习节奏 | 同上 |
| Earthworm（cuixueshe/earthworm） | AGPL-3.0 | 连词成句、句子拆分练习 | AGPL 连网络服务都要开源 |
| Anki（ankitects/anki） | AGPL-3.0（部分组件其他许可） | 复习界面交互、导出 Anki CSV 的格式 | 只用了公开的 CSV 导入格式，没有用它的代码 |

## 附：MIT 许可全文（ts-fsrs）
MIT License

Copyright (c) 2026 Open Spaced Repetition

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## 附：MIT 许可全文（ECDICT）
MIT License

Copyright (c) 2025 Linwei

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
