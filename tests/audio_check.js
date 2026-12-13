const { JSDOM, VirtualConsole } = require("jsdom"); require("fake-indexeddb/auto");
const errors = []; const vc = new VirtualConsole(); vc.on("jsdomError", e => errors.push(String(e.message)));
const played = []; let ttsCount = 0;
JSDOM.fromURL(process.argv[2], { resources: "usable", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
 beforeParse(w) {
  w.fetch = (u, o) => fetch(new URL(u, w.location.href).href, o); w.indexedDB = indexedDB; w.speechSynthesis = { cancel() {}, getVoices() { return []; }, speak() { ttsCount++; } }; w.SpeechSynthesisUtterance = function () {};
  w.HTMLMediaElement.prototype.play = function () { played.push({ src: this.src, rate: this.playbackRate }); const el = this; setTimeout(() => el.onended && el.onended(), 10); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = function () {};
 } })
.then(dom => setTimeout(async () => {
  const w = dom.window, d = w.document, out = [];
  const ok = (n, c, x) => out.push(`${c ? "PASS" : "FAIL"} ${n}${x ? " — " + x : ""}`);
  ok("内置音频地址", !!w.eval("v3Builtin.base"), w.eval("v3Builtin.base"));
  ok("index.json 已读到 40 集", Object.keys(w.eval("v3Builtin.eps") || {}).length === 40);
  const fa = d.getElementById("v3FullAudio");
  ok("整集音频链接 3 个", fa && fa.querySelectorAll("a").length === 3, fa && [...fa.querySelectorAll("a")].map(a => a.getAttribute("href").split("/").pop()).join(" "));
  // check the urls actually exist on the server
  for (const a of fa.querySelectorAll("a")) { const r = await w.fetch(a.href, { method: "HEAD" }); ok("整集文件存在 " + a.href.split("/").pop(), r.ok, r.status); }
  const line = w.eval("state.script.dialogue[0]");
  w.v3SpeakLine(line, false, null);
  await new Promise(r => setTimeout(r, 50));
  ok("常速播放用 Gemini 片段", played.length && /audio\/gemini\/EP01\/EP01_L001\.mp3$/.test(played[0].src) && played[0].rate === 1, JSON.stringify(played[0]));
  w.v3SpeakLine(line, true, null);
  await new Promise(r => setTimeout(r, 50));
  ok("0.8x 跟读用同一片段放慢", played[1] && /EP01_L001\.mp3$/.test(played[1].src) && Math.abs(played[1].rate - 0.8) < 1e-6, JSON.stringify(played[1]));
  const r = await w.fetch(played[0].src, { method: "HEAD" }); ok("逐句文件存在", r.ok, r.status);
  ok("没有走浏览器朗读", ttsCount === 0, ttsCount);
  ok("脚本列表显示音频标记", d.querySelectorAll(".aud-dot").length > 0, d.querySelectorAll(".aud-dot").length);
  ok("无报错", errors.length === 0, errors.slice(0, 2).join(" | "));
  console.log(out.join("\n")); console.log(out.filter(x => x.startsWith("PASS")).length + "/" + out.length);
  process.exit(0);
}, 2500));
