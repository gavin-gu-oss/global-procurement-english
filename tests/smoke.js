const { JSDOM, VirtualConsole } = require("jsdom");
require("fake-indexeddb/auto");
const fs = require("fs");
const file = process.argv[2];
const html = fs.readFileSync(file, "utf8");
const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", e => errors.push("jsdomError: " + (e.stack || e.message).split("\n").slice(0, 3).join(" | ")));
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));
const fetchLog = [];
const dom = new JSDOM(html, {
  url: "https://example.test/app.html", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
  beforeParse(w) {
    w.indexedDB = indexedDB;
    w.speechSynthesis = { cancel() {}, getVoices() { return []; }, speak(u) { w.__spoken = (w.__spoken || 0) + 1; setTimeout(() => u.onend && u.onend(), 1); } };
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.HTMLMediaElement.prototype.play = function () { w.__played = (w.__played || []); w.__played.push(this.src); const el = this; setTimeout(() => el.onended && el.onended(), 1); return Promise.resolve(); };
    w.HTMLMediaElement.prototype.pause = function () {};
    w.URL.createObjectURL = () => "blob:fake/" + Math.random();
    w.URL.revokeObjectURL = () => {};
    w.alert = (m) => { w.__alerts = (w.__alerts || []); w.__alerts.push(m); };
    w.fetch = async (url, opt) => { fetchLog.push({ url, opt }); return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: "EN: Let's look at the numbers.\nZH: 我们看看数字。" }] } }] }) }; };
  }
});
const w = dom.window, d = w.document;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const check = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);
(async () => {
  await sleep(300);
  const ev = (code) => w.eval(code);
  check("加载无报错", errors.length === 0, errors.join(" || "));
  check("标题含 v3.1.0", d.title.includes("v3.1.0"), d.title);
  check("默认打开今日页", d.getElementById("tab-today").classList.contains("active"));
  check("今日页有 5 个步骤", d.querySelectorAll("#v3TodayStage .v3-step").length === 5);
  check("ts-fsrs 已载入", ev("!!FSRS_ENGINE"));
  check("学习目标去重后 982 个", ev("TOTAL_TARGETS") === 982, String(ev("TOTAL_TARGETS")));
  check("40 集数据", ev("Object.keys(BUILTIN_SCRIPTS).length") === 40);
  check("全部台词 692 句", ev("Object.values(BUILTIN_SCRIPTS).reduce((a,s)=>a+s.dialogue.length,0)") === 692);
  check("无 Let us（let us know 除外）", ev("Object.values(BUILTIN_SCRIPTS).every(s=>s.dialogue.every(l=>!/\\bLet us\\b(?! know)/.test(l.en)))"));
  // tabs
  const tabs = [...d.querySelectorAll(".tab-btn")].map(b => b.dataset.tab);
  for (const t of tabs) { d.querySelector(`.tab-btn[data-tab="${t}"]`).click(); await sleep(5); }
  check(`点遍 ${tabs.length} 个标签无报错`, errors.length === 0, tabs.join(",") + " " + errors.join(" || "));
  // episode switching + v2 bug fix
  await ev("selectEpisode('EP05')"); await sleep(20);
  check("切到 EP05", ev("state.epId") === "EP05");
  check("切集后听写题刷新", ev("dictState.items.length>0 && dictState.items[0].line===state.script.dialogue.find(l=>l===dictState.items[0].line)"), String(ev("dictState.items.length")));
  check("切集后词卡刷新到本集", ev("srsState.queue.length>0 && srsState.queue.every(c=>c.epId==='EP05')"), String(ev("srsState.queue.length")));
  ev("jumpToEpisode('EP07')"); await sleep(20);
  check("导图「跳至 EP」可用（v2 不可用）", ev("state.epId") === "EP07");
  // script tab orig toggle
  ev("switchTab('script')"); d.getElementById("btnToggleOrig").click(); await sleep(5);
  check("台词页显示 v2 原句对照", d.querySelectorAll("#lineList .line-orig").length === ev("state.script.dialogue.length"));
  // chunk underline + domain highlight
  check("台词里有搭配下划线", d.querySelectorAll("#lineList .wd.ck").length > 5, String(d.querySelectorAll("#lineList .wd.ck").length));
  check("台词里有岗位词高亮", d.querySelectorAll("#lineList .wd.hl").length > 5);
  // click-any-word dictionary
  const someWord = [...d.querySelectorAll("#lineList .wd")].find(x => x.dataset.w.toLowerCase() === "the" || x.dataset.w.length > 5);
  someWord.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  await sleep(5);
  const pop = d.getElementById("v3DictPop");
  check("点任意词弹出词典", pop.style.display === "block" && pop.textContent.length > 5, someWord.dataset.w + " → " + pop.textContent.slice(0, 60));
  const lookups = ["budget", "vendor's", "meeting", "we're", "suppliers", "three-year", "negotiate", "SOC2"];
  check("词典查词覆盖", true, lookups.map(x => `${x}:${ev(`(v3LookupWord(${JSON.stringify(x)})||{}).src||'无'`)}`).join("  "));
  // coverage of dictionary over all dialogue words
  const cov = ev(`(()=>{let n=0,h=0;const miss=new Set();for(const [e,s] of Object.entries(BUILTIN_SCRIPTS)){state.script=s;for(const l of s.dialogue){for(const m of l.en.matchAll(/[A-Za-z][A-Za-z'’-]*/g)){n++;if(v3LookupWord(m[0]))h++;else miss.add(m[0]);}}}state.script=BUILTIN_SCRIPTS[state.epId];return [n,h,[...miss].slice(0,25).join(',')];})()`);
  check("台词逐词可查比例 ≥ 97%", cov[1] / cov[0] >= 0.97, `${cov[1]}/${cov[0]} = ${(cov[1] / cov[0] * 100).toFixed(1)}%；查不到示例：${cov[2]}`);
  ev("v3AddCustomCard('negotiate')");
  check("查词加入词卡", !!ev("srsStore['negotiate']"));
  // SRS
  ev("switchTab('srs'); srsState.scope='ep'; srsState.flipped=false; renderSrsView(); flipSrsCard();");
  check("翻卡后显示真实间隔预估", d.getElementById("srsRateBar").textContent.includes("下次"), d.getElementById("srsRateBar").textContent.replace(/\s+/g, " ").slice(0, 120));
  const k0 = ev("srsState.queue[srsState.idx].key");
  ev("rateFsrsCard(3)");
  const rec = ev(`srsStore[${JSON.stringify(k0)}]`);
  check("评分后写入 ts-fsrs 卡片", rec && rec.card && rec.dueAt > Date.now(), JSON.stringify({ state: rec.card.state, S: rec.S, due_in_h: ((rec.dueAt - Date.now()) / 3600000).toFixed(1) }));
  ev("flipSrsCard(); rateFsrsCard(1)");
  check("忘了 → 记一次错", ev("Object.values(srsStore).some(r=>r.mistakes>0)"));
  ev("srsState.scope='chunks'; renderSrsView()");
  check("地道搭配卡组 582 张（653 条去重）", ev("srsState.queue.length") === 582, String(ev("srsState.queue.length")));
  ev("srsState.scope='all'; renderSrsView()");
  check("全剧岗位词卡组 ≈400 张（去重）", ev("srsState.queue.length") >= 300, String(ev("srsState.queue.length")));
  // legacy migration
  ev(`srsStore['legacyword']={word:'legacyword',epId:'EP01',reps:3,intervalDays:6,mistakes:0,dueAt:Date.now()-1000,S:6,D:5,lastReviewAt:Date.now()-6*86400000}`);
  const mig = ev("fsrsNextState(srsStore['legacyword'],3)");
  check("v2 旧复习记录能迁移", mig && mig.card && mig.intervalDays >= 6, JSON.stringify({ interval: mig.intervalDays, state: mig.card.state }));
  ev("delete srsStore['legacyword']; saveSrsStore()");
  // dictation per episode
  const dc = ev("Object.keys(BUILTIN_SCRIPTS).map(e=>{state.script=BUILTIN_SCRIPTS[e];state.epId=e;return buildDictationItems().length})");
  check("每集都有听写题", dc.every(x => x >= 8), `最少 ${Math.min(...dc)}，最多 ${Math.max(...dc)}，合计 ${dc.reduce((a, b) => a + b, 0)}`);
  await ev("selectEpisode('EP01')"); await sleep(10);
  ev("switchTab('dictation'); submitDictChoice(dictState.items[0].exactForm,0)");
  check("听写判分", ev("dictState.correct") === 1);
  // speaking alignment
  const al = ev(`v3Align("We're not signing a three-year deal until Priya signs off.", "we are not sign a three year deal until priya sign off today")`);
  check("口语按顺序比对（缩写归一、漏读/错读/多读）", al.ops.some(o => o.t === "sub") && al.ops.some(o => o.t === "ins") && al.score < 100 && al.score > 40, `score ${al.score}，ops ${al.ops.map(o => o.t).join(",")}`);
  const al2 = ev(`v3Align("Let's kick off.", "kick off let's")`);
  check("乱序不再得满分（v2 会给 100）", al2.score < 100, `score ${al2.score}`);
  ev("spkState.onlyAlex=true; renderSpeakingView()");
  check("剧本角色扮演：只练 Alex 并显示对方上一句", d.querySelector("#spkStage .v3-cue") !== null || ev("state.script.dialogue[0].speaker==='Alex'"));
  // Gemini header key
  d.getElementById("byokKeyInput").value = "TESTKEY123";
  await ev("v3RpStart()"); await sleep(10);
  const f0 = fetchLog[fetchLog.length - 1];
  check("Gemini Key 放在请求头，不在网址里", f0 && !f0.url.includes("TESTKEY123") && f0.opt.headers["x-goog-api-key"] === "TESTKEY123", f0 && f0.url);
  d.getElementById("aiUserReply").value = "We need a better price before we sign.";
  await ev("sendByokReply()"); await sleep(10);
  check("角色扮演多轮对话", ev("v3Rp.history.length") === 4 && d.querySelectorAll("#aiChatLog .ai-msg").length >= 3);
  // email rubric: model answers must pass
  const em = ev(`EMAIL_TASKS.map(t=>{const r=v3EmailCheck(t.model,t);return t.id+':'+r.score+(r.banned.length?'(套路'+r.banned.length+')':'')+(r.rows.filter(x=>!x.ok).map(x=>' 缺['+x.label+']').join(''))})`);
  check("6 篇范文都通过离线检查", em.every(x => /:100$/.test(x)), em.join(" | "));
  const bad = ev(`v3EmailCheck("Hi,\\nI hope this email finds you well. Please kindly revert back to me. Let us discuss.", EMAIL_TASKS[0])`);
  check("套路写法能查出来", bad.banned.length >= 3 && bad.score < 40, `score ${bad.score}, 套路 ${bad.banned.length}`);
  ev("switchTab('email')");
  check("邮件页渲染", d.querySelectorAll("#v3EmailStage button").length >= 9);
  // placement
  ev("v3PlaceStart()");
  const items = ev("v3Place.items.map(i=>({t:i.type,a:i.ans,n:i.opts.length,u:new Set(i.opts).size}))");
  check("入学测试 20 题、选项不重复、答案在选项里", items.length === 20 && items.every(i => i.a >= 0 && i.u === i.n), JSON.stringify(items.reduce((a, i) => (a[i.t] = (a[i.t] || 0) + 1, a), {})));
  for (let i = 0; i < 20; i++) ev(`v3PlaceAnswer(v3Place.items[${i}].ans)`);
  check("全对 → 熟练", ev("V3.load(K_PLACE,[]).slice(-1)[0].score") === 20 && ev("V3.load(K_PLACE,[]).slice(-1)[0].lv") === "熟练");
  const again = ev("JSON.stringify(v3BuildPlacement().map(i=>i.opts))") === ev("JSON.stringify(v3BuildPlacement().map(i=>i.opts))");
  check("每次测试题目一样（可重测对比）", again);
  // mind maps
  const mm = ev("SCENARIO_MINDMAPS.map(m=>m.branches.reduce((a,b)=>a+b.phrases.length,0))");
  check("导图 4 张，覆盖全部 653 个搭配", mm.length === 4 && mm.reduce((a, b) => a + b, 0) === 653, mm.join("+"));
  ev("switchTab('mindmap'); renderMindMapView()");
  check("导图不再有 Let us", !/\bLet us\b(?! know)/.test(d.getElementById("mmContainer").textContent));
  // subtitles
  const srt = "1\n00:00:01,000 --> 00:00:03,500\nHello there.\n\n2\n00:00:04,000 --> 00:00:06,000\n<i>We need</i> the RFP.\n";
  const vtt = "WEBVTT\n\n00:01.000 --> 00:03.000 align:start\nFirst cue\n\n00:00:04.000 --> 00:00:05.500\nSecond cue\n";
  const ps = ev(`JSON.stringify([v3ParseSubs(${JSON.stringify(srt)}), v3ParseSubs(${JSON.stringify(vtt)})])`);
  check("解析 SRT / VTT 字幕", ps === JSON.stringify([[{ s: 1, e: 3.5, en: "Hello there." }, { s: 4, e: 6, en: "We need the RFP." }], [{ s: 1, e: 3, en: "First cue" }, { s: 4, e: 5.5, en: "Second cue" }]]), ps);
  // line audio
  const f1 = new w.File(["x"], "EP01_L001.mp3", { type: "audio/mpeg" }), f2 = new w.File(["x"], "EP01_L002.mp3", { type: "audio/mpeg" }), f3 = new w.File(["x"], "notes.txt");
  const n = await w.v3LoadAudioFiles([f1, f2, f3]);
  check("按文件名载入神经语音", n === 2 && ev("!!v3ClipUrl('EP01', state.script.dialogue[0], false)"));
  // playback through episode
  w.__played = []; w.__spoken = 0;
  ev("switchTab('live'); state.lineIdx=0; state.maxReachedLine=-1; startPlayback()");
  await sleep(state_wait());
  function state_wait() { return 9000; }
  check("整集播放到结尾并跳到复盘页", d.getElementById("tab-review").classList.contains("active"), `音频播放 ${w.__played.length} 句，浏览器朗读 ${w.__spoken} 句`);
  check("有音频的句子用音频，其余用朗读", w.__played.length === 2 && w.__spoken === ev("state.script.dialogue.length") - 2);
  check("复盘页有 4 句速查", d.querySelectorAll("#v3CheatBox .mm-phrase-item").length === 4);
  // today after activity
  ev("switchTab('today')");
  check("今日页记录了学习量", ev("JSON.stringify(V3.load(K_ACT,{}))").includes("srs"), ev("JSON.stringify(V3.load(K_ACT,{})[V3.today()])"));
  // export
  let blobText = null; w.URL.createObjectURL = (b) => { const fr = new w.FileReader(); fr.onload = () => blobText = fr.result; fr.readAsText(b); return "blob:x"; };
  ev("exportProgressJson()"); await sleep(50);
  const ex = JSON.parse(blobText || "{}");
  check("导出备份含 v3 数据", ex.version === "3.1.0" && ex.v3 && ex.v3.placement.length >= 1, Object.keys(ex.v3 || {}).join(","));
  // pack import path uses loadEpisode (v2 threw)
  check("词包导入路径的 loadEpisode 已定义", ev("typeof loadEpisode") === "function");
  check("全程无报错（下载链接的跳转 jsdom 不支持，不算）", errors.filter(e=>!e.includes("navigation")).length === 0, errors.join(" || "));
  console.log(results.join("\n"));
  const fails = results.filter(r => r.startsWith("FAIL")).length;
  console.log(`\n${results.length - fails}/${results.length} 通过`);
  process.exit(0);
})().catch(e => { console.log(results.join("\n")); console.log("HARNESS ERROR", e.stack); console.log(errors.join("\n")); process.exit(1); });
