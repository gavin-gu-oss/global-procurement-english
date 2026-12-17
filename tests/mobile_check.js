const { JSDOM, VirtualConsole } = require("jsdom");
require("fake-indexeddb/auto");
const fs = require("fs");
const path = require("path");
const { webcrypto } = require("crypto");
const { TextEncoder, TextDecoder } = require("util");

const file = process.argv[2] || path.resolve(__dirname, "../web/mobile.html");
const html = fs.readFileSync(file, "utf8");
const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", e => errors.push(String(e.message)));

const dom = new JSDOM(html, {
  url: "https://example.test/m/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(w) {
    w.indexedDB = indexedDB;
    Object.defineProperty(w, "crypto", { value: webcrypto, configurable: true });
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.MediaMetadata = function (meta) { Object.assign(this, meta); };
    w.navigator.mediaSession = { metadata: null, playbackState: "none", setActionHandler() {} };
    w.speechSynthesis = { cancel() {}, getVoices() { return []; }, speak() {} };
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.HTMLMediaElement.prototype.play = () => Promise.resolve();
    w.HTMLMediaElement.prototype.pause = () => {};
    w.scrollTo = () => {};
  }
});

const w = dom.window, d = w.document;
let n = 0, ok = 0;
const check = (name, cond, info = "") => {
  n++;
  if (cond) ok++;
  console.log((cond ? "PASS " : "FAIL ") + name + (info ? " — " + info : ""));
};

setTimeout(() => {
  const tabs = [...d.querySelectorAll(".ios-tab")];
  check("底部 5 个标签", tabs.length === 5, tabs.map(t => t.textContent.trim()).join("/"));
  check("body 带 ios 样式", d.body.classList.contains("ios"));
  check("手机版标题含 v4.7.5", d.title.includes("v4.7.5"), d.title);

  const mCss = [...d.querySelectorAll("style")].map(x => x.textContent).join("\n");
  check("手机端人物窗口为正方形（最大 280px）", /body\.ios \.stage-viewport\s*\{[^}]*width:\s*min\(100%,\s*280px\)[^}]*aspect-ratio:\s*1\s*\/\s*1/.test(mCss));
  const all = new Set();
  d.querySelectorAll(".tab-btn").forEach(b => all.add(b.dataset.tab));
  const covered = new Set();
  for (const t of tabs) {
    t.click();
    const ids = [...d.querySelectorAll("#iosSeg button")].map(b => b.dataset.tab);
    for (const id of ids) {
      covered.add(id);
      d.querySelector('#iosSeg button[data-tab="' + id + '"]').click();
      const p = d.getElementById("tab-" + id);
      check("分段切到 " + id, p.classList.contains("active") && d.querySelector("#iosSeg button.on").dataset.tab === id);
    }
  }
  check("13 个功能页全都能从底部标签进去", [...all].every(t => covered.has(t)), [...all].filter(t => !covered.has(t)).join(","));
  tabs[2].click();
  check("非学习页隐藏播放器", d.body.getAttribute("data-group") === "review");
  w.switchTab("review");
  check("App 自己跳到复盘页时底栏跟着切到「学习」", d.body.getAttribute("data-group") === "learn" && d.querySelector(".ios-tab.on").dataset.group === "learn");
  check("大标题跟着变", d.getElementById("iosTitle").textContent === "剧集学习");
  check("「我的」里有打开电脑版", !!d.querySelector('.ios-list a[href="../"]') || !!d.querySelector('.ios-list a[href="index.html"]'));
  d.getElementById("iosOpenSettings").click();
  check("「我的」里能打开设置", d.getElementById("syncModal").classList.contains("open"));
  check("手机端设置含加密口令、邮件默认不同步开关与正式语音模型", !!d.getElementById("v4GistPassphrase") && d.getElementById("v4GistSyncEmail")?.checked === false && w.V4_AI_CONFIG?.ttsModel === "gemini-3.8-flash-lite-tts");
  check("手机端学习目标自动计入软表达与品类术语（1187）", w.eval("TOTAL_TARGETS") === 1187, String(w.eval("TOTAL_TARGETS")));
  check("手机端含通勤连播按钮与四季切换", !!d.getElementById("btnCommuteMode") && d.querySelectorAll("#commuteSeasonGroup .commute-s-btn").length === 4);
  check("手机端同样启用「每句只播一个声音」保护", w.eval("typeof v3IsAbortErr") === "function" && w.eval("typeof window.v4StopWordAudio") === "function" && w.eval("typeof v3Audio.gen") === "number");
  check("复习角标同步", d.getElementById("iosBadge-review") !== null);
  check("手机端词卡下拉选框与底部折叠统计/Anki", !!d.getElementById("iosSrsScopeSelect") && d.getElementById("iosSrsScopeSelect").options.length >= 7 && !!d.getElementById("iosSrsMoreFold"));
  check("手机端播放器倍速/字幕/通勤收纳折叠", !!d.getElementById("iosPlayerOptsFold") && !!d.getElementById("iosPlayerOptsSummary"));
  check("手机端导图下拉选框与 AI 角色扮演折叠", !!d.getElementById("iosMmSelect") && !!d.getElementById("iosAiRpFold"));
  tabs[3].click();
  check("手机端口语页隐藏剧集播放器（首屏直达跟读）", d.body.getAttribute("data-group") === "speak");
  check("手机端 UI Motion Craft 引擎已挂载（含 pointer/landing/panel 弹簧预设）", !!w.uiMotion && w.uiMotion.version === "4.7.5" && !!w.uiMotion.presets.pointer && !!w.uiMotion.presets.landing && !!w.uiMotion.presets.panel);
  const scrub = w.uiMotion && w.uiMotion.scrubSelfTest ? w.uiMotion.scrubSelfTest() : { ok: false };
  check("手机端 renderAt(t) 乱序拖拽确定性校验通过（t=3.2->0.4->3.2 一致）", scrub.ok === true);
  check("手机端分段弹簧滑块、词卡滚动数字槽、标题双层淡入层与抽屉拖拽手柄齐全", !!d.querySelector(".ios-seg-thumb") && !!d.getElementById("iosOdoDue") && !!d.getElementById("iosOdoTotal") && !!d.getElementById("iosTitleGhost") && !!d.querySelector(".ios-sheet-handle"));
  check("无报错", errors.length === 0, errors.slice(0, 3).join(" | "));
  console.log(`\n${ok}/${n} 通过`);
  process.exit(ok === n ? 0 : 1);
}, 1500);
