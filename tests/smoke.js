const { JSDOM, VirtualConsole } = require("jsdom");
require("fake-indexeddb/auto");
const fs = require("fs");
const path = require("path");
const { webcrypto } = require("crypto");
const { TextEncoder, TextDecoder } = require("util");

const file = process.argv[2] || path.resolve(__dirname, "../web/index.html");
const html = fs.readFileSync(file, "utf8");
const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", e => errors.push("jsdomError: " + (e.stack || e.message).split("\n").slice(0, 3).join(" | ")));
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));

const fetchLog = [];
let mockFailTts = false;
const dom = new JSDOM(html, {
  url: "https://example.test/app.html",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(w) {
    w.indexedDB = indexedDB;
    Object.defineProperty(w, "crypto", { value: webcrypto, configurable: true });
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.MediaMetadata = function (meta) { Object.assign(this, meta); };
    w.navigator.mediaSession = {
      metadata: null,
      playbackState: "none",
      _handlers: {},
      setActionHandler(name, fn) { this._handlers[name] = fn; }
    };
    w.speechSynthesis = {
      cancel() {},
      getVoices() { return []; },
      speak(u) { w.__spoken = (w.__spoken || 0) + 1; setTimeout(() => u.onend && u.onend(), 1); }
    };
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.HTMLMediaElement.prototype.play = function () {
      w.__played = (w.__played || []);
      w.__played.push(this.src);
      const el = this;
      setTimeout(() => el.onended && el.onended(), 1);
      return Promise.resolve();
    };
    w.HTMLMediaElement.prototype.pause = function () {};
    w.URL.createObjectURL = () => "blob:fake/" + Math.random();
    w.URL.revokeObjectURL = () => {};
    w.alert = (m) => { w.__alerts = (w.__alerts || []); w.__alerts.push(m); };
    w.fetch = async (url, opt) => {
      fetchLog.push({ url: String(url), opt });
      if (mockFailTts && String(url).includes("-tts")) {
        return { ok: false, status: 503, text: async () => "TTS unavailable", json: async () => ({}) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: "EN: Let's look at the numbers.\nZH: 我们看看数字。" }] } }] }),
        text: async () => "{}"
      };
    };
  }
});

const w = dom.window, d = w.document;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const check = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);

(async () => {
  await sleep(350);
  const ev = (code) => w.eval(code);
  const appVer = ev("APP_VERSION");

  check("加载无报错", errors.length === 0, errors.join(" || "));
  check("标题含当前版本号 v4.7.5", d.title.includes("v" + appVer) && appVer === "4.7.5", d.title);
  check("桌面端 UI Motion Craft 引擎已挂载（pointer/landing/panel）", !!w.uiMotion && w.uiMotion.version === "4.7.5" && !!w.uiMotion.presets.landing);
  check("桌面端 renderAt(t) 乱序拖拽确定性校验通过", !!(w.uiMotion && w.uiMotion.scrubSelfTest().ok));
  const cssText = [...d.querySelectorAll("style")].map(x => x.textContent).join("\n");
  check("人物窗口为正方形（aspect-ratio 1:1，桌面端按屏高收缩）", /\.stage-viewport\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1/.test(cssText) && /body:not\(\.ios\) \.stage-viewport\s*\{[^}]*calc\(100vh - 380px\)[^}]*aspect-ratio:\s*1\s*\/\s*1/.test(cssText));
  check("默认打开今日页", d.getElementById("tab-today").classList.contains("active"));
  check("今日页有 5 个步骤", d.querySelectorAll("#v3TodayStage .v3-step").length === 5);
  check("ts-fsrs 已载入", ev("!!FSRS_ENGINE"));

  // Dynamic learning targets (Item 6: 982 base + 150 soft + 55 ops = 1187, computed dynamically)
  const expectedTargets = ev(`
    new Set(Object.values(BUILTIN_SCRIPTS).flatMap(s => Object.keys(s.vocab_details || {}).map(k => k.toLowerCase()))).size +
    new Set((V46_EXPANSION.soft_expressions || []).map(x => "soft:" + x.id)).size +
    new Set((V46_EXPANSION.ops_terms || []).map(x => "ops:" + x.id)).size
  `);
  check("学习目标动态自动计算（含 150 软表达 + 55 品类术语）", ev("TOTAL_TARGETS") === expectedTargets && expectedTargets === 1187, String(ev("TOTAL_TARGETS")));
  check("40 集数据", ev("Object.keys(BUILTIN_SCRIPTS).length") === 40);
  check("全部台词 692 句", ev("Object.values(BUILTIN_SCRIPTS).reduce((a,s)=>a+s.dialogue.length,0)") === 692);
  check("无 Let us（let us know 除外）", ev("Object.values(BUILTIN_SCRIPTS).every(s=>s.dialogue.every(l=>!/\\bLet us\\b(?! know)/.test(l.en)))"));

  // Tabs
  const tabs = [...d.querySelectorAll(".tab-btn")].map(b => b.dataset.tab);
  for (const t of tabs) { d.querySelector(`.tab-btn[data-tab="${t}"]`).click(); await sleep(5); }
  check(`点遍 ${tabs.length} 个标签无报错`, errors.length === 0, tabs.join(",") + " " + errors.join(" || "));

  // Episode switching + v2 bug fix
  await ev("selectEpisode('EP05')"); await sleep(20);
  check("切到 EP05", ev("state.epId") === "EP05");
  check("切集后听写题刷新", ev("dictState.items.length>0 && dictState.items[0].line===state.script.dialogue.find(l=>l===dictState.items[0].line)"), String(ev("dictState.items.length")));
  check("切集后词卡刷新到本集", ev("srsState.queue.length>0 && srsState.queue.every(c=>c.epId==='EP05')"), String(ev("srsState.queue.length")));
  ev("jumpToEpisode('EP07')"); await sleep(20);
  check("导图「跳至 EP」可用", ev("state.epId") === "EP07");

  // Script tab orig toggle
  ev("switchTab('script')"); d.getElementById("btnToggleOrig").click(); await sleep(5);
  check("台词页显示 v2 原句对照", d.querySelectorAll("#lineList .line-orig").length === ev("state.script.dialogue.length"));
  check("台词里有搭配下划线", d.querySelectorAll("#lineList .wd.ck").length > 5, String(d.querySelectorAll("#lineList .wd.ck").length));
  check("台词里有岗位词高亮", d.querySelectorAll("#lineList .wd.hl").length > 5);

  // Click-any-word dictionary
  const someWord = [...d.querySelectorAll("#lineList .wd")].find(x => x.dataset.w.toLowerCase() === "the" || x.dataset.w.length > 5);
  someWord.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  await sleep(5);
  const pop = d.getElementById("v3DictPop");
  check("点任意词弹出词典", pop.style.display === "block" && pop.textContent.length > 5, someWord.dataset.w + " → " + pop.textContent.slice(0, 60));
  const cov = ev(`(()=>{let n=0,h=0;const miss=new Set();for(const [e,s] of Object.entries(BUILTIN_SCRIPTS)){state.script=s;for(const l of s.dialogue){for(const m of l.en.matchAll(/[A-Za-z][A-Za-z'’-]*/g)){n++;if(v3LookupWord(m[0]))h++;else miss.add(m[0]);}}}state.script=BUILTIN_SCRIPTS[state.epId];return [n,h,[...miss].slice(0,15).join(',')];})()`);
  check("台词逐词可查比例 ≥ 97%", cov[1] / cov[0] >= 0.97, `${cov[1]}/${cov[0]} = ${(cov[1] / cov[0] * 100).toFixed(1)}%`);
  ev("v3AddCustomCard('negotiate')");
  check("查词加入词卡", !!ev("srsStore['negotiate']"));

  // SRS including v4.6 soft expressions (150) & ops terms (55)
  ev("switchTab('srs'); srsState.scope='ep'; srsState.flipped=false; renderSrsView(); flipSrsCard();");
  check("翻卡后显示真实间隔预估", d.getElementById("srsRateBar").textContent.includes("下次"));
  const k0 = ev("srsState.queue[srsState.idx].key");
  ev("rateFsrsCard(3)");
  const rec = ev(`srsStore[${JSON.stringify(k0)}]`);
  check("评分后写入 ts-fsrs 卡片", rec && rec.card && rec.dueAt > Date.now());
  ev("flipSrsCard(); rateFsrsCard(1)");
  check("忘了 → 记一次错", ev("Object.values(srsStore).some(r=>r.mistakes>0)"));
  ev("srsState.scope='chunks'; renderSrsView()");
  check("地道搭配卡组 582 张", ev("srsState.queue.length") === 582, String(ev("srsState.queue.length")));
  ev("srsState.scope='all'; renderSrsView()");
  check("全剧岗位词卡组 ≈400 张", ev("srsState.queue.length") >= 300, String(ev("srsState.queue.length")));
  ev("srsState.scope='soft'; renderSrsView()");
  check("职场软表达卡组 150 张", ev("srsState.queue.length") === 150, String(ev("srsState.queue.length")));
  ev("srsState.scope='ops'; renderSrsView()");
  check("品类运营术语卡组 55 张", ev("srsState.queue.length") === 55, String(ev("srsState.queue.length")));

  // Legacy SRS migration
  ev(`srsStore['legacyword']={word:'legacyword',epId:'EP01',reps:3,intervalDays:6,mistakes:0,dueAt:Date.now()-1000,S:6,D:5,lastReviewAt:Date.now()-6*86400000}`);
  const mig = ev("fsrsNextState(srsStore['legacyword'],3)");
  check("v2 旧复习记录能迁移", mig && mig.card && mig.intervalDays >= 6);
  ev("delete srsStore['legacyword']; saveSrsStore()");

  // Dictation
  const dc = ev("Object.keys(BUILTIN_SCRIPTS).map(e=>{state.script=BUILTIN_SCRIPTS[e];state.epId=e;return buildDictationItems().length})");
  check("每集都有听写题", dc.every(x => x >= 8), `最少 ${Math.min(...dc)}，最多 ${Math.max(...dc)}，合计 ${dc.reduce((a, b) => a + b, 0)}`);
  await ev("selectEpisode('EP01')"); await sleep(10);
  ev("switchTab('dictation'); submitDictChoice(dictState.items[0].exactForm,0)");
  check("听写判分", ev("dictState.correct") === 1);

  // Speaking alignment
  const al = ev(`v3Align("We're not signing a three-year deal until Priya signs off.", "we are not sign a three year deal until priya sign off today")`);
  check("口语按顺序比对", al.ops.some(o => o.t === "sub") && al.ops.some(o => o.t === "ins") && al.score < 100 && al.score > 40, `score ${al.score}`);
  const al2 = ev(`v3Align("Let's kick off.", "kick off let's")`);
  check("乱序不再得满分", al2.score < 100, `score ${al2.score}`);
  ev("spkState.onlyAlex=true; renderSpeakingView()");
  check("剧本角色扮演：只练 Alex", d.querySelector("#spkStage .v3-cue") !== null || ev("state.script.dialogue[0].speaker==='Alex'"));

  // Item 1: Gemini AI RP + Centralized GA TTS Config + Automatic Fallback Notice
  check("AI 语音模型集中配置且使用正式模型（非 preview）", ev("V4_AI_CONFIG.ttsModel") === "gemini-3.8-flash-lite-tts" && !ev("V4_AI_CONFIG.ttsModel").includes("preview"), ev("V4_AI_CONFIG.ttsModel"));
  d.getElementById("byokKeyInput").value = "TESTKEY123";
  await ev("v3RpStart()"); await sleep(15);
  const f0 = fetchLog.find(x => x.url.includes("gemini-2.5-flash"));
  check("Gemini Key 放在请求头，不在网址里", f0 && !f0.url.includes("TESTKEY123") && f0.opt.headers["x-goog-api-key"] === "TESTKEY123", f0 && f0.url);
  d.getElementById("aiUserReply").value = "We need a better price before we sign.";
  await ev("sendByokReply()"); await sleep(15);
  check("角色扮演多轮对话", ev("v3Rp.history.length") === 4 && d.querySelectorAll("#aiChatLog .ai-msg").length >= 3);

  // Simulate TTS failure -> must hit configured GA TTS model, fall back to speechSynthesis, and render 1-line notice
  mockFailTts = true;
  w.__spoken = 0;
  await w.v3RpSpeak("Let's review the unit price.");
  await sleep(15);
  const ttsReq = fetchLog.find(x => x.url.includes("gemini-3.8-flash-lite-tts:generateContent"));
  const noticeEl = d.querySelector("#aiChatLog .rp-voice-notice");
  check("AI 语音调用正式模型并在失败时自动退回浏览器语音+一行提示", !!ttsReq && w.__spoken >= 1 && !!noticeEl && noticeEl.textContent.includes("已自动切换浏览器语音"), noticeEl ? noticeEl.textContent : "missing notice");
  mockFailTts = false;

  // Email rubric
  const em = ev(`EMAIL_TASKS.map(t=>{const r=v3EmailCheck(t.model,t);return t.id+':'+r.score})`);
  check("6 篇范文都通过离线检查", em.every(x => /:100$/.test(x)), em.join(" | "));
  const bad = ev(`v3EmailCheck("Hi,\\nI hope this email finds you well. Please kindly revert back to me. Let us discuss.", EMAIL_TASKS[0])`);
  check("套路写法能查出来", bad.banned.length >= 3 && bad.score < 40);
  ev("switchTab('email')");
  check("邮件页渲染", d.querySelectorAll("#v3EmailStage button").length >= 9);

  // Placement
  ev("v3PlaceStart()");
  const items = ev("v3Place.items.map(i=>({t:i.type,a:i.ans,n:i.opts.length,u:new Set(i.opts).size}))");
  check("入学测试 20 题、选项不重复", items.length === 20 && items.every(i => i.a >= 0 && i.u === i.n));
  for (let i = 0; i < 20; i++) ev(`v3PlaceAnswer(v3Place.items[${i}].ans)`);
  check("全对 → 熟练", ev("V3.load(K_PLACE,[]).slice(-1)[0].score") === 20 && ev("V3.load(K_PLACE,[]).slice(-1)[0].lv") === "熟练");
  const again = ev("JSON.stringify(v3BuildPlacement().map(i=>i.opts))") === ev("JSON.stringify(v3BuildPlacement().map(i=>i.opts))");
  check("每次测试题目一样", again);

  // Mind maps (4 original + soft_expressions + ops_terms = 6 tabs, 653 + 150 + 55 = 858 entries)
  ev("switchTab('mindmap'); renderMindMapView()");
  const mm = ev("SCENARIO_MINDMAPS.map(m=>m.branches.reduce((a,b)=>a+b.phrases.length,0))");
  check("导图 6 张（含 4 场景 653 + 150 软表达 + 55 品类术语 = 858）", mm.length === 6 && mm.reduce((a, b) => a + b, 0) === 858, mm.join("+"));
  check("导图不再有 Let us", !/\bLet us\b(?! know)/.test(d.getElementById("mmContainer").textContent));

  // Subtitles
  const srt = "1\n00:00:01,000 --> 00:00:03,500\nHello there.\n\n2\n00:00:04,000 --> 00:00:06,000\n<i>We need</i> the RFP.\n";
  const vtt = "WEBVTT\n\n00:01.000 --> 00:03.000 align:start\nFirst cue\n\n00:00:04.000 --> 00:00:05.500\nSecond cue\n";
  const ps = ev(`JSON.stringify([v3ParseSubs(${JSON.stringify(srt)}), v3ParseSubs(${JSON.stringify(vtt)})])`);
  check("解析 SRT / VTT 字幕", ps === JSON.stringify([[{ s: 1, e: 3.5, en: "Hello there." }, { s: 4, e: 6, en: "We need the RFP." }], [{ s: 1, e: 3, en: "First cue" }, { s: 4, e: 5.5, en: "Second cue" }]]));

  // Real-voice audio engine (v4.x)
  check("真人单词语音索引含 v4.6 扩容至 w_3253（≥3,240 唯一音频）", ev(`new Set(Object.values(V4_WORD_INDEX)).size >= 3240 && Object.values(V4_WORD_INDEX).includes("w_3253")`), String(ev("new Set(Object.values(V4_WORD_INDEX)).size")));
  check("真人对白语音索引覆盖全剧台词（≥680 去重句）", ev("v4EnsureSentenceIndex().size") >= 680, String(ev("v4EnsureSentenceIndex().size")));
  const f1 = new w.File(["x"], "EP01_L001.mp3", { type: "audio/mpeg" }), f2 = new w.File(["x"], "EP01_L002.mp3", { type: "audio/mpeg" }), f3 = new w.File(["x"], "notes.txt");
  const n = await w.v3LoadAudioFiles([f1, f2, f3]);
  check("按文件名载入真人语音", n === 2 && ev("!!v3ClipUrl('EP01', state.script.dialogue[0], false)"));

  // Playback through episode (online mode uses real-voice MP3 for all 15 lines)
  w.__played = []; w.__spoken = 0;
  ev("switchTab('live'); state.lineIdx=0; state.maxReachedLine=-1; startPlayback()");
  await sleep(9000);
  check("整集播放到结尾并跳到复盘页", d.getElementById("tab-review").classList.contains("active"), `真人音频 ${w.__played.length} 句`);
  check("在线模式整集全部走真人音频播放", w.__played.length === ev("state.script.dialogue.length") && w.__spoken === 0, `${w.__played.length}/${ev("state.script.dialogue.length")}`);
  check("复盘页有 4 句速查", d.querySelectorAll("#v3CheatBox .mm-phrase-item").length === 4);

  // Commute Season Loop & MediaSession (v4.5)
  const btnCommute = d.getElementById("btnCommuteMode");
  const sBtns = d.querySelectorAll("#commuteSeasonGroup .commute-s-btn");
  check("通勤连播开关与 S1-S4 按钮存在", !!btnCommute && sBtns.length === 4);
  btnCommute.click();
  await sleep(20);
  check("开启通勤连播更新状态与锁屏 MediaSession", w.localStorage.getItem("gpe_commute_mode") === "1" && !!w.navigator.mediaSession.metadata && !!w.navigator.mediaSession._handlers.nexttrack);
  btnCommute.click(); // restore off
  ev("pausePlayback()");

  // Item 4: Encrypted Gist Sync (Web Crypto AES-GCM + Email Drafts Opt-In Default OFF)
  const emailCb = d.getElementById("v4GistSyncEmail");
  const passInput = d.getElementById("v4GistPassphrase");
  check("云同步加密口令框存在且邮件草稿同步默认关闭", !!passInput && !!emailCb && emailCb.checked === false);
  ev(`V3.store(K_EMAIL, { rfq: "Confidential supplier quote draft" })`);
  const payloadDefault = w.v4BuildGistPayload();
  const payloadWithEmail = w.v4BuildGistPayload(true);
  check("默认同步载荷不包含邮件草稿，开启开关后才包含", !("emailDrafts" in payloadDefault.v3) && payloadWithEmail.v3.emailDrafts.rfq === "Confidential supplier quote draft");
  const env = await w.v4Crypto.encryptPayload(payloadDefault, "MyStrongPass#2026");
  check("Web Crypto AES-GCM 加密封装正确且不含明文", w.v4Crypto.isEncryptedEnvelope(env) && !JSON.stringify(env).includes("EP01") && env.alg === "AES-GCM");
  const dec = await w.v4Crypto.decryptPayload(env, "MyStrongPass#2026");
  check("正确口令可完整解密", dec && dec.version === appVer && Array.isArray(dec.doneEps));
  let wrongFailed = false;
  try { await w.v4Crypto.decryptPayload(env, "WrongPass!"); } catch (e) { wrongFailed = true; }
  check("错误口令拒绝解密", wrongFailed);

  // Item 3: Service Worker Range / Audio Bypass Check
  const swPath = path.resolve(__dirname, "../docs/sw.js");
  const swSrc = fs.existsSync(swPath) ? fs.readFileSync(swPath, "utf8") : "";
  check("Service Worker 对 Range 请求与音频目录走网络直连（防 iPhone 206 故障）", swSrc.includes('req.headers.has("range")') && swSrc.includes("AUDIO_RE") && !swSrc.includes("if (r.ok)"));

  // v4.7.5: one voice per line. A play() that is aborted because the next line started
  // must not start the computer voice for the old line.
  {
    const realPlay = w.HTMLMediaElement.prototype.play;
    let calls = 0;
    w.HTMLMediaElement.prototype.play = function () {
      calls++;
      const el = this;
      if (calls === 1) return new Promise((_, rej) => setTimeout(() => { const e = new Error("The play() request was interrupted by a new load request."); e.name = "AbortError"; rej(e); }, 5));
      setTimeout(() => el.onended && el.onended(), 15);
      return Promise.resolve();
    };
    w.__spoken = 0; w.__ends = [];
    ev("pausePlayback(); const L = state.script.dialogue; v3PlayClip(state.epId, L[0], false, () => __ends.push('A')); v3PlayClip(state.epId, L[1], false, () => __ends.push('B'));");
    await sleep(60);
    check("换句时被打断的上一句不会再冒出电脑音（每句只一个声音）", w.__spoken === 0 && w.__ends.join(",") === "B", `spoken=${w.__spoken} ends=${w.__ends.join(",")}`);
    w.HTMLMediaElement.prototype.play = function () { const e = new Error("no source"); e.name = "NotSupportedError"; return Promise.reject(e); };
    w.__spoken = 0; w.__ends = [];
    ev("v3PlayClip(state.epId, state.script.dialogue[2], false, () => __ends.push('C'));");
    await sleep(40);
    check("真人音频加载失败时才回退电脑音，且只读一次", w.__spoken === 1 && w.__ends.join(",") === "C", `spoken=${w.__spoken} ends=${w.__ends.join(",")}`);
    w.HTMLMediaElement.prototype.play = function () { return new Promise((_, rej) => setTimeout(() => { const e = new Error("aborted"); e.name = "AbortError"; rej(e); }, 5)); };
    w.__spoken = 0;
    ev("speakWord('negotiate'); speakWord('supplier');");
    await sleep(40);
    check("连点两个词朗读不会叠出电脑音", w.__spoken === 0, `spoken=${w.__spoken}`);
    w.HTMLMediaElement.prototype.play = realPlay;
    ev("pausePlayback()");
  }

  // Today after activity
  ev("switchTab('today')");
  check("今日页记录了学习量", ev("JSON.stringify(V3.load(K_ACT,{}))").includes("srs"));

  // Export
  let blobText = null;
  w.URL.createObjectURL = (b) => { const fr = new w.FileReader(); fr.onload = () => blobText = fr.result; fr.readAsText(b); return "blob:x"; };
  ev("exportProgressJson()"); await sleep(50);
  const ex = JSON.parse(blobText || "{}");
  check("导出备份含当前版本与 v3 数据", ex.version === appVer && ex.v3 && ex.v3.placement.length >= 1, ex.version);

  check("词包导入路径的 loadEpisode 已定义", ev("typeof loadEpisode") === "function");
  check("全程无报错（忽略 jsdom 导航未实现提示）", errors.filter(e => !e.includes("navigation")).length === 0, errors.join(" || "));

  console.log(results.join("\n"));
  const fails = results.filter(r => r.startsWith("FAIL")).length;
  console.log(`\n${results.length - fails}/${results.length} 通过`);
  process.exit(fails > 0 ? 1 : 0);
})().catch(e => {
  console.log(results.join("\n"));
  console.log("HARNESS ERROR", e.stack);
  console.log(errors.join("\n"));
  process.exit(1);
});
