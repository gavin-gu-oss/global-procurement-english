const { JSDOM, VirtualConsole } = require("jsdom");
require("fake-indexeddb/auto");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const errors = []; const vc = new VirtualConsole();
vc.on("jsdomError", e => errors.push(String(e.message)));
const dom = new JSDOM(html, { url: "https://example.test/m/", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
  beforeParse(w) { w.indexedDB = indexedDB; w.speechSynthesis = { cancel() {}, getVoices() { return []; }, speak() {} }; w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {}; w.scrollTo = () => {}; } });
const w = dom.window, d = w.document; let n = 0, ok = 0;
const check = (name, cond, info = "") => { n++; if (cond) ok++; console.log((cond ? "PASS " : "FAIL ") + name + (info ? " — " + info : "")); };
setTimeout(() => {
  const tabs = [...d.querySelectorAll(".ios-tab")];
  check("底部 5 个标签", tabs.length === 5, tabs.map(t => t.textContent.trim()).join("/"));
  check("body 带 ios 样式", d.body.classList.contains("ios"));
  const all = new Set(); d.querySelectorAll(".tab-btn").forEach(b => all.add(b.dataset.tab));
  const covered = new Set();
  for (const t of tabs) { t.click(); const ids = [...d.querySelectorAll("#iosSeg button")].map(b => b.dataset.tab);
      for (const id of ids) { covered.add(id); d.querySelector('#iosSeg button[data-tab="' + id + '"]').click();
        const p = d.getElementById("tab-" + id); check("分段切到 " + id, p.classList.contains("active") && d.querySelector('#iosSeg button.on').dataset.tab === id); } }
  check("13 个功能页全都能从底部标签进去", [...all].every(t => covered.has(t)), [...all].filter(t => !covered.has(t)).join(","));
  tabs[2].click();
  check("非学习页隐藏播放器", d.body.getAttribute("data-group") === "review");
  w.switchTab("review");
  check("App 自己跳到复盘页时底栏跟着切到「学习」", d.body.getAttribute("data-group") === "learn" && d.querySelector(".ios-tab.on").dataset.group === "learn");
  check("大标题跟着变", d.getElementById("iosTitle").textContent === "剧集学习");
  check("「我的」里有打开电脑版", !!d.querySelector('.ios-list a[href="../"]') || !!d.querySelector('.ios-list a[href="index.html"]'));
  d.getElementById("iosOpenSettings").click();
  check("「我的」里能打开设置", d.getElementById("syncModal").classList.contains("open"));
  check("复习角标同步", d.getElementById("iosBadge-review") !== null);
  check("无报错", errors.length === 0, errors.slice(0, 3).join(" | "));
  console.log(`\n${ok}/${n} 通过`); process.exit(0);
}, 1500);
