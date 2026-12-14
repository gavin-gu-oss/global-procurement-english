# GitHub 推送指南（v4.7.1，含 v4.7.0 全部 6 项升级 + 手机版首屏直达优化）

本压缩包 `global-procurement-english_repo_v4.7.1.zip` 为增量代码包（不含体积较大的 `docs/audio/` 二进制音频目录），覆盖解压到本机仓库时会自动保留已有的 692 句对白与 3,253 条单词真人 MP3。

## 一键更新并推送到 `main`（macOS 终端）

```bash
# 1. 进入本机仓库目录（按你实际路径调整）
cd ~/global-procurement-english

# 2. 覆盖解压 v4.7.1 增量代码包（假设已从 Google 云盘下载到 ~/Downloads）
unzip -o ~/Downloads/global-procurement-english_repo_v4.7.1.zip -d .

# 3. 本地安装测试依赖并执行 8 项发布前质检门禁（含桌面 64 项 + 手机 31 项自动化测试）
(cd tests && npm install --no-audit --no-fund)
python3 scripts/00_verify_all.py

# 4. 确认提交身份为 GitHub 隐私邮箱后提交并推送
git config user.name "Gavin Gu"
git config user.email "354140945+gavin-gu-oss@users.noreply.github.com"
git add -A
git commit -m "release: v4.7.1 (v4.7.0 6-item upgrade + mobile first-screen ergonomics)"
git push origin main
```

推送后约 1–2 分钟，GitHub Actions 会自动执行全量 8 项质检门禁并部署上线：
- 电脑版：`https://gavin-gu-oss.github.io/global-procurement-english/`
- 手机版：`https://gavin-gu-oss.github.io/global-procurement-english/m/`
