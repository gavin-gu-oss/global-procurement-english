# GitHub 推送指南（v4.7.2 · 桌面版 + 手机版全端 UI Motion Craft 升级）

本压缩包 `global-procurement-english_repo_v4.7.2.zip` 为增量代码包（不含 `docs/audio/` 二进制音频目录），覆盖解压到本机仓库会自动保留全部 692 句对白与 3,253 条单词真人 MP3。

## 一键更新并推送到 `main`（macOS 终端）

```bash
cd ~/global-procurement-english
unzip -o ~/Downloads/global-procurement-english_repo_v4.7.2.zip -d .
(cd tests && npm install --no-audit --no-fund)
python3 scripts/00_verify_all.py
git config user.name "Gavin Gu"
git config user.email "354140945+gavin-gu-oss@users.noreply.github.com"
git add -A
git commit -m "release: v4.7.2 (desktop + mobile UI Motion Craft physics upgrade)"
git push origin main
```
