# 任务卡：Gemini 语音单句重录与整集音频同步（v4.7.0）

- **适用项目**：Global Procurement English（全球采购经理职场英语学习 App）
- **生成日期**：2026-12-14
- **审核结论**：经对比 GitHub 仓库 `docs/audio/dialogue/` 与 Google 云盘 `英语学习/Gemini语音/输出_音频/` 的基频（F0）与时长，**仓库中的 4 句 MP3 与云盘最新 WAV 完全一致**，确认音色错误源头在云盘原始录音阶段，需使用锁定的角色音色单独重录这 4 句，再同步替换单句 MP3 并重合成对应 4 集的整集通勤 MP3（常速、0.8 倍速跟读、Alex 消音对练）。

---

## 一、音色一致性核查证据（仓库 MP3 vs 云盘最新 WAV）

| 集数与句号 | 角色 | 锁定音色与口音 | 该角色同集正常基频（中位数） | 仓库 MP3 实测 F0 / 时长 | 云盘 WAV 实测 F0 / 时长 | 判定 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **EP24 第 8 句** (`EP24_L008`) | Elena（女） | `Aoede` (`en-GB`) | 186.0 Hz（173.9–248.1 Hz） | 112.7 Hz / 3.855s | 112.7 Hz / 3.890s | **确认错录（男声）· 必重录** |
| **EP20 第 14 句** (`EP20_L014`) | Marcus（男） | `Puck` (`en-AU`) | 122.1 Hz（100.6–139.1 Hz） | 222.2 Hz / 1.494s | 225.4 Hz / 1.430s | **确认错录（女声）· 必重录** |
| **EP31 第 14 句** (`EP31_L014`) | Sarah（女） | `Kore` (`en-GB`) | 173.9 Hz（134.5–183.9 Hz） | 106.0 Hz / 2.485s | 106.3 Hz / 2.400s | **确认错录（男声）· 必重录** |
| **EP05 第 2 句** (`EP05_L002`) | Alex（男） | `Charon` (`en-US`) | 107.7 Hz（95.2–123.1 Hz） | 146.8 Hz / 2.467s | 150.2 Hz / 2.370s | **音高明显偏高（+40 Hz，接近女声 Sarah 158 Hz）· 建议一并重录** |

---

## 二、单句重录任务清单（共 4 句）

- **推荐模型**：`gemini-3.8-flash-lite-tts`（或 `gemini-3.8-flash-tts`，均为正式 GA 模型；切勿再使用已停用的 `gemini-2.5-flash-preview-tts`）。
- **单句模式要求**：逐句独立生成（**不要**使用多说话人自动切分，避免模型再次串音色），严格绑定 `prebuiltVoiceConfig.voiceName`。

| 序号 | 输出文件名（WAV / MP3） | 角色 | 锁定 `voiceName` | 口音与语气提示 | 原文台词（逐字一致） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `EP24_L08_Elena.wav` → `EP24_L008.mp3` | Elena | **Aoede** | `en-GB` 成熟自信英式女声，商务谈判施压语气 | `Sarah, I designed this offer myself, to replace your current provider.` |
| 2 | `EP20_L14_Marcus.wav` → `EP20_L014.mp3` | Marcus | **Puck** | `en-AU` 干脆利落澳式男声，听完论据后务实让步 | `Alright. You've made your point.` |
| 3 | `EP31_L14_Sarah.wav` → `EP31_L014.mp3` | Sarah | **Kore** | `en-GB` 沉稳专业英式女声，CFO 认可对方观点 | `Fair enough. That's hard to argue with.` |
| 4 | `EP05_L02_Alex.wav` → `EP05_L002.mp3` | Alex | **Charon** | `en-US` 低沉稳重美式男声，项目跟进发问语气 | `What happened? Power test fail again?` |

### 参考调用参数（REST `v1beta` `generateContent`）

```json
{
  "contents": [
    {
      "parts": [
        {
          "text": "Read aloud in a calm, confident British female executive voice: Sarah, I designed this offer myself, to replace your current provider."
        }
      ]
    }
  ],
  "generationConfig": {
    "responseModalities": ["AUDIO"],
    "speechConfig": {
      "voiceConfig": {
        "prebuiltVoiceConfig": {
          "voiceName": "Aoede"
        }
      }
    }
  }
}
```

> 其余 3 句仅替换 `voiceName`（`Puck` / `Kore` / `Charon`）、口音语气提示和英文原文即可。

---

## 三、重录后回填仓库与同步整集 MP3（常速 / 0.8 倍速 / 对练版）

完成以上 4 句重录并将 WAV 转为单声道 MP3（44.1kHz, 96k, -16 LUFS）后，按以下 3 步同步：

### 第 1 步：转码并替换单句对白 MP3

```bash
# 假设新录的 4 个 WAV 放在 ~/Downloads/redo_v47/
cd ~/global-procurement-english

for pair in \
  "EP24_L08_Elena.wav:EP24_L008.mp3" \
  "EP20_L14_Marcus.wav:EP20_L014.mp3" \
  "EP31_L14_Sarah.wav:EP31_L014.mp3" \
  "EP05_L02_Alex.wav:EP05_L002.mp3"; do
  src="${pair%%:*}"
  dst="${pair##*:}"
  ffmpeg -y -i "$HOME/Downloads/redo_v47/$src" \
    -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -ac 1 -c:a libmp3lame -b:a 96k \
    "docs/audio/dialogue/$dst"
done
```

### 第 2 步：同步重建对应 4 集的整集通勤 MP3（常速 / 0.8x 跟读 / Alex 消音对练）

v4.7.0 已为 `scripts/05_build_episode_audio.py` 新增 `--from-dialogue` 与 `--force` 参数，直接复用 `docs/audio/dialogue/` 中的 Gemini 真人单句音频拼接整集，无需再调用 Kokoro/Edge：

```bash
python3 scripts/05_build_episode_audio.py \
  --from-dialogue docs/audio/dialogue \
  --eps EP24 EP20 EP31 EP05 \
  --modes 常速 跟读 对练 \
  --force
```

输出位于 `commute_audio/常速/`、`commute_audio/跟读/`、`commute_audio/对练/`，可直接同步回 Google 云盘并 AirDrop 至 iPhone。

### 第 3 步：抽检 F0 并推送 GitHub

```bash
# 确认 4 句性别音高恢复正常后提交推送
git add docs/audio/dialogue/EP24_L008.mp3 docs/audio/dialogue/EP20_L014.mp3 \
        docs/audio/dialogue/EP31_L014.mp3 docs/audio/dialogue/EP05_L002.mp3
git commit -m "fix(audio): replace 4 mismatched dialogue lines with locked Gemini voices"
git push origin main
```
