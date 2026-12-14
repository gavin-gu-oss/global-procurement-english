# Global Procurement English v4.7.3 GitHub 上传说明

- **版本号**：v4.7.3
- **更新时间**：2026-12-15
- **更新人**：Gavin Gu
- **更新原因**：优化桌面端三栏滚动稳定性，清理词卡与各标签页冗余控件，统一朗读按钮视觉交互，并对齐双端「剧集」导航顺序与命名。
- **仓库**：`gavin-gu-oss/global-procurement-english`
- **线上地址**：
  - 电脑版：https://gavin-gu-oss.github.io/global-procurement-english/
  - 手机版：https://gavin-gu-oss.github.io/global-procurement-english/m/

## 更新内容（本次变更摘要）
1. 桌面端三栏定屏（100vh）：左两栏固定在一屏内，仅最右主工作区上下滚动，剧场低频项收进「更多设置」折叠栏。
2. 词卡页去噪：7 个卡组、Anki CSV 导出与 FSRS-6 统计收进顶部抽屉，词卡与 4 个评分键首屏居中呈现。
3. 全桌面端隐藏 8 个页面重复的子标签切换栏，跟读页可选 AI 角色扮演默认折叠。
4. 朗读按钮圆角/尺寸/悬停/按压手感与全站按钮统一，补齐「慢速示范」喇叭图标。
5. 双端「剧集学习」导航将「40 集」改为「剧集」并移至「词汇」上方。

## 质检门禁
- `python3 scripts/00_verify_all.py`：**ALL 8 QUALITY GATES PASSED**（桌面 66/66，手机 34/34，lint 0 ERROR / 0 WARN）
