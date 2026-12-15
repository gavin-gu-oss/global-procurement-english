# GitHub 上传与发布交接指南（v4.2.0 — 在线零导入真人语音版）

本仓库包（`global-procurement-english_repo_v4.2.0.zip`）已通过全仓 7 项发布门禁。推送前只需把 `App音频包_v4.0.0/` 中的 7 个 ZIP 解压到 `docs/audio/` 目录一并推送，GitHub Pages 上线后手机和电脑打开网址即可**零导入自动播放全站真人发音**（692 句对白 + 3,048 条单词/短语）。

## 1. 解压仓库并放入真人音频（约 43.3 MB，远低于 GitHub Pages 1 GB 上限）

```bash
unzip global-procurement-english_repo_v4.2.0.zip -d ~/软件开发/
cd ~/软件开发/global-procurement-english

# 创建静态音频目录（03_build_web_pack.py 构建时会自动保留 docs/audio/ 不删）
mkdir -p docs/audio/dialogue docs/audio/words

# 将 Google Drive「英语学习/App音频包_v4.0.0」中的 4 个对白包解压到 docs/audio/dialogue/
for z in "$AUDIO_DIR"/GP_Dialogue_Audio_EP*_v4.0.0.zip; do
  unzip -o -j "$z" "*.mp3" -d docs/audio/dialogue/
done

# 将 3 个单词短语包解压到 docs/audio/words/
for z in "$AUDIO_DIR"/GP_Word_Audio_Part*_v4.0.0.zip; do
  unzip -o -j "$z" "*.mp3" -d docs/audio/words/
done

# 核对条数：对白应为 692，单词应为 3048
ls docs/audio/dialogue/*.mp3 | wc -l
ls docs/audio/words/*.mp3 | wc -l
```

## 2. 跑构建与 7 项发布门禁

```bash
python3 scripts/03_build_web_pack.py
python3 scripts/00_verify_all.py
```
确认输出 `[PASS] ALL 7 QUALITY GATES PASSED`（0 ERROR, 0 WARN）。

## 3. 推送到 GitHub 并开启 GitHub Pages

```bash
git init -b main
git config user.name "Gavin Gu"
git config user.email "354140945+gavin-gu-oss@users.noreply.github.com"
git add .
git commit -m "release: v4.2.0 在线零导入全站真人语音 + 双主题光影 + 手机端防重叠"
git remote add origin https://github.com/gavin-gu-oss/global-procurement-english.git
git push -u origin main
```

开启 GitHub Pages（GitHub Actions 模式）：
- `HOME=~ SSL_CERT_FILE=/etc/ssl/cert.pem ~/.local/bin/gh api -X POST repos/gavin-gu-oss/global-procurement-english/pages -f build_type=workflow`

等待 `.github/workflows/deploy-pages.yml` 绿灯通过后，直接访问：
- 电脑版：`https://gavin-gu-oss.github.io/global-procurement-english/`
- 手机版：`https://gavin-gu-oss.github.io/global-procurement-english/m/`
