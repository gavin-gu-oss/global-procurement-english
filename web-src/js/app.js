"use strict";
let state = {
  epId: "EP01",
  script: BUILTIN_SCRIPTS["EP01"],
  lineIdx: 0,
  maxReachedLine: -1, // tracks words that have already appeared!
  isPlaying: false,
  loopOne: false,
  audioMode: "normal",
  subMode: "bilingual",
  liveFilterDomainOnly: false,
  usingRealVideo: false,
  quizAnswers: {},
  doneEps: JSON.parse(localStorage.getItem("gpe_done_eps_v12") || "[]"),
  seasonFilter: "ALL",
  timer: null
};

const realVideo = document.getElementById("realVideo");

const SPEAK_ICO = '<svg class="speak-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
function speakWord(word) {
  pausePlayback();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = "en-US";
    u.rate = 0.88;
    window.speechSynthesis.speak(u);
  }
}

function renderLiveVocabFeed() {
  const sc = state.script;
  const container = document.getElementById("liveWordList");
  if (!sc || !sc.dialogue) {
    container.innerHTML = `<div class="empty-state">点击左侧播放按钮或按空格键，词汇将随台词进度逐条浮现。</div>`;
    document.getElementById("liveCountBadge").textContent = "0";
    return;
  }

  const details = sc.vocab_details || {};
  const appeared = [];
  const seen = new Set();
  const latestWords = new Set();

  for (let i = 0; i <= Math.min(state.maxReachedLine, sc.dialogue.length - 1); i++) {
    const words = sc.dialogue[i].explained_words || [];
    for (const w of words) {
      if (details[w] && !seen.has(w)) {
        seen.add(w);
        appeared.push(w);
      }
      if (i === state.lineIdx) latestWords.add(w);
    }
  }

  const filtered = state.liveFilterDomainOnly
    ? appeared.filter(w => details[w]?.is_domain)
    : appeared;

  document.getElementById("liveCountBadge").textContent = String(appeared.length);

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">点击左侧视频「播放」开始学习。<br/>随着对白推进，已出现的词汇、商务词义、精讲与延伸搭配将实时显示在这里。</div>`;
    return;
  }

  // Show newest appeared words at top!
  const reversed = [...filtered].reverse();
  container.innerHTML = reversed.map(w => buildVocabCardHTML(w, details[w], latestWords.has(w))).join("");
}

function renderFullReviewAndQuizBase() {
  const sc = state.script;
  const qBox = document.getElementById("quizContainer");
  const vBox = document.getElementById("fullVocabReviewList");

  if (!sc || !sc.quiz) {
    qBox.innerHTML = `<div class="empty-state">本集小测试将在生成剧本后自动解锁。</div>`;
    vBox.innerHTML = "";
    return;
  }

  let correctCount = 0;
  qBox.innerHTML = sc.quiz.map((item, qIdx) => {
    const chosen = state.quizAnswers[qIdx];
    const answered = chosen !== undefined;
    if (answered && chosen === item.answer) correctCount++;
    const optsHtml = item.options.map((opt, oIdx) => {
      let cls = "quiz-opt";
      if (answered) {
        if (oIdx === item.answer) cls += " correct";
        else if (oIdx === chosen) cls += " wrong";
      }
      return `<button class="${cls}" onclick="answerQuiz(${qIdx}, ${oIdx})">${opt}</button>`;
    }).join("");
    return `
      <div class="quiz-card">
        <div class="quiz-q">${item.q}</div>
        <div class="quiz-opts">${optsHtml}</div>
        <div class="quiz-exp ${answered ? 'show' : ''}">解析：${item.explain}</div>
      </div>
    `;
  }).join("");

  document.getElementById("quizResultText").textContent = `当前得分：${correctCount} / ${sc.quiz.length}`;
  document.getElementById("quizScoreBadge").textContent = `${correctCount}/${sc.quiz.length}`;

  if (Object.keys(state.quizAnswers).length === sc.quiz.length && correctCount >= 4 && !state.doneEps.includes(state.epId)) {
    state.doneEps.push(state.epId);
    localStorage.setItem("gpe_done_eps_v12", JSON.stringify(state.doneEps));
    updateProgress();
    renderCatalog();
  }

  const details = sc.vocab_details || {};
  const keys = Object.keys(details).sort((a, b) => (details[b].is_domain ? 1 : 0) - (details[a].is_domain ? 1 : 0));
  vBox.innerHTML = keys.map(w => buildVocabCardHTML(w, details[w], false)).join("");
}

function renderStage() {
  const lines = state.script?.dialogue || [];
  const line = lines[state.lineIdx];
  const epMeta = EPISODES_CATALOG.find(e => e.id === state.epId) || EPISODES_CATALOG[0];

  document.getElementById("stageEpTag").textContent = `${state.epId} · ${lines.length ? `${state.lineIdx + 1}/${lines.length}` : "待生成"}`;
  const scrubber = document.getElementById("lineScrubber");
  scrubber.max = Math.max(0, lines.length - 1);
  scrubber.value = state.lineIdx;
  document.getElementById("scrubLabel").textContent = lines.length ? `${String(state.lineIdx + 1).padStart(2,'0')} / ${String(lines.length).padStart(2,'0')}` : "00 / 00";

  const overlay = document.getElementById("pauseOverlay");
  overlay.classList.toggle("show", !state.isPlaying);
  document.getElementById("pauseCircleText").textContent = state.maxReachedLine >= 0 ? "继续" : "播放";
  document.getElementById("btnPlay").textContent = state.isPlaying ? "暂停 (空格)" : "播放 (空格暂停)";

  if (!line) return;
  const sp = line.speaker || "Alex";
  const cMeta = CAST_META.find(c => c.name === sp) || CAST_META[0];
  const img = document.getElementById("stageImg");
  img.src = CHAR_IMAGES[sp] || CHAR_IMAGES["Alex"];
  // v4.7.4: per-portrait focus in the square window (Elena's source image has a caption strip at the top)
  img.style.objectPosition = ({ Elena: "center 75%" })[sp] || "";
  img.classList.toggle("playing", state.isPlaying);
  document.getElementById("stageSpeaker").textContent = `${sp} · ${cMeta.accent.split(" ")[0]}`;

  const subEn = document.getElementById("stageSubEn");
  const subZh = document.getElementById("stageSubZh");
  subEn.innerHTML = highlightText(line.en, epMeta.domain_words);
  subZh.textContent = line.zh;
  subEn.className = "sub-en" + (state.subMode === "blind" ? " sub-hidden" : "");
  subZh.className = "sub-zh" + (state.subMode !== "bilingual" ? " sub-hidden" : "");

  document.getElementById("roleplayBanner").classList.toggle("show", state.isPlaying && state.audioMode === "roleplay" && sp === "Alex");
  document.querySelectorAll(".line-item").forEach((el, i) => el.classList.toggle("active", i === state.lineIdx));
}

window.jumpToLine = function(idx, autoPlay) {
  state.lineIdx = idx;
  state.maxReachedLine = Math.max(state.maxReachedLine, idx);
  renderLiveVocabFeed();
  if (autoPlay) startPlayback();
  else renderStage();
};

function pausePlaybackBase() {
  state.isPlaying = false;
  if (state.timer) clearTimeout(state.timer);
  if (state.usingRealVideo) realVideo.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  renderStage();
}

function onEpisodeCompleted() {
  pausePlayback();
  state.maxReachedLine = (state.script?.dialogue?.length || 1) - 1;
  renderLiveVocabFeed();
  document.getElementById("completeHeading").textContent = `${state.epId} 播放完毕！立即完成全词复盘与 5 题实战小测试`;
  renderFullReviewAndQuiz();
  switchTab("review");
}

function startPlayback() {
  if (state.usingRealVideo) {
    state.isPlaying = true;
    realVideo.playbackRate = state.audioMode === "shadow" ? 0.8 : 1.0;
    realVideo.play();
    renderStage();
    return;
  }
  if (!state.script?.dialogue?.length) return;
  if (state.lineIdx >= state.script.dialogue.length - 1 && state.maxReachedLine >= state.script.dialogue.length - 1) {
    state.lineIdx = 0;
  }
  state.isPlaying = true;
  speakCurrentLine();
}

function togglePlayPause() {
  if (state.isPlaying) pausePlayback();
  else startPlayback();
}

function renderCatalogBase() {
  const seasons = ["ALL", ...new Set(EPISODES_CATALOG.map(e => e.season))];
  const sf = document.getElementById("seasonFilter");
  sf.innerHTML = seasons.map(s => `<button class="btn ${state.seasonFilter === s ? 'active' : ''}" data-s="${s}">${s === 'ALL' ? '全部 40 集' : s}</button>`).join("");
  sf.querySelectorAll("button").forEach(b => { b.onclick = () => { state.seasonFilter = b.dataset.s; renderCatalog(); }; });

  const grid = document.getElementById("epGrid");
  const filtered = state.seasonFilter === "ALL" ? EPISODES_CATALOG : EPISODES_CATALOG.filter(e => e.season === state.seasonFilter);
  grid.innerHTML = filtered.map(ep => {
    const isDone = state.doneEps.includes(ep.id);
    const hasScript = !!BUILTIN_SCRIPTS[ep.id];
    return `
      <div class="ep-card ${ep.id === state.epId ? 'current' : ''} ${isDone ? 'done' : ''}" onclick="selectEpisode('${ep.id}')">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--gold);font-weight:700;margin-bottom:4px;">
          <span>${ep.id}</span><span>${hasScript ? '完整可播+测试' : '50词已分配'}</span>
        </div>
        <div style="font-size:13px;font-weight:600;">${ep.theme}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:5px;">${ep.domain_words.slice(0,5).join(' · ')} ...</div>
      </div>
    `;
  }).join("");
}

async function selectEpisodeBase(eid) {
  pausePlayback();
  state.epId = eid;
  state.lineIdx = 0;
  state.maxReachedLine = -1;
  state.quizAnswers = {};
  state.script = BUILTIN_SCRIPTS[eid] || null;
  if (!state.script) {
    try {
      const r = await fetch(`../episodes/${eid}/${eid}_script.json`);
      if (r.ok) state.script = await r.json();
    } catch {}
  }
  switchTab("live");
  renderAll();
};

function renderCast() {
  document.getElementById("castGrid").innerHTML = CAST_META.map(c => `
    <div class="cast-card">
      <img src="${CHAR_IMAGES[c.name]}" alt="${c.name}" />
      <div class="cast-body">
        <div class="cast-name">${c.name}</div>
        <div class="cast-role">${c.role}</div>
        <div class="cast-accent">${c.accent}</div>
      </div>
    </div>
  `).join("");
}

function renderAll() {
  renderStage();
  renderLiveVocabFeed();
  renderFullReviewAndQuiz();
  renderScriptList();
  renderCatalog();
  updateProgress();
}

document.getElementById("stageViewport").onclick = togglePlayPause;

document.getElementById("btnPlay").onclick = togglePlayPause;

document.getElementById("btnPrev").onclick = () => {
  if (!state.script?.dialogue?.length) return;
  state.lineIdx = Math.max(0, state.lineIdx - 1);
  if (state.isPlaying) speakCurrentLine(); else renderStage();
};

document.getElementById("btnNext").onclick = () => {
  const len = state.script?.dialogue?.length || 1;
  state.lineIdx = Math.min(len - 1, state.lineIdx + 1);
  state.maxReachedLine = Math.max(state.maxReachedLine, state.lineIdx);
  renderLiveVocabFeed();
  if (state.isPlaying) speakCurrentLine(); else renderStage();
};

document.getElementById("lineScrubber").oninput = (e) => {
  state.lineIdx = parseInt(e.target.value, 10) || 0;
  state.maxReachedLine = Math.max(state.maxReachedLine, state.lineIdx);
  renderLiveVocabFeed();
  if (state.isPlaying) speakCurrentLine(); else renderStage();
};

document.getElementById("btnLoop").onclick = (e) => {
  state.loopOne = !state.loopOne;
  e.target.classList.toggle("active", state.loopOne);
};

document.getElementById("btnJumpReview").onclick = () => {
  pausePlayback();
  switchTab("review");
};

document.getElementById("btnResetQuiz").onclick = () => {
  state.quizAnswers = {};
  renderFullReviewAndQuiz();
};

document.getElementById("btnFilterAll").onclick = (e) => {
  state.liveFilterDomainOnly = false;
  e.target.classList.add("active");
  document.getElementById("btnFilterDomain").classList.remove("active");
  renderLiveVocabFeed();
};

document.getElementById("btnFilterDomain").onclick = (e) => {
  state.liveFilterDomainOnly = true;
  e.target.classList.add("active");
  document.getElementById("btnFilterAll").classList.remove("active");
  renderLiveVocabFeed();
};

document.getElementById("btnMarkDone").onclick = () => {
  if (state.doneEps.includes(state.epId)) state.doneEps = state.doneEps.filter(x => x !== state.epId);
  else state.doneEps.push(state.epId);
  localStorage.setItem("gpe_done_eps_v12", JSON.stringify(state.doneEps));
  updateProgress();
  renderCatalog();
};

document.querySelectorAll("#audioModeGroup .seg-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("#audioModeGroup .seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.audioMode = btn.dataset.audio;
    if (state.usingRealVideo) realVideo.playbackRate = state.audioMode === "shadow" ? 0.8 : 1.0;
    else if (state.isPlaying) speakCurrentLine();
    else renderStage();
  };
});

document.querySelectorAll("#subModeGroup .seg-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("#subModeGroup .seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.subMode = btn.dataset.sub;
    renderStage();
    renderScriptList();
  };
});

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.onclick = () => switchTab(btn.dataset.tab);
});

document.getElementById("mp4Upload").onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  pausePlayback();
  realVideo.src = URL.createObjectURL(file);
  realVideo.style.display = "block";
  document.getElementById("stageImg").style.display = "none";
  state.usingRealVideo = true;
  realVideo.ontimeupdate = () => {
    const lines = state.script?.dialogue || [];
    if (!lines.length || !realVideo.duration) return;
    const ratio = realVideo.currentTime / realVideo.duration;
    const idx = Math.min(lines.length - 1, Math.floor(ratio * lines.length));
    if (idx !== state.lineIdx) {
      state.lineIdx = idx;
      state.maxReachedLine = Math.max(state.maxReachedLine, idx);
      renderStage();
      renderLiveVocabFeed();
    }
  };
  realVideo.onended = onEpisodeCompleted;
  startPlayback();
};

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && e.target.tagName !== "INPUT" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    togglePlayPause();
  }
});

if ("speechSynthesis" in window) { window.speechSynthesis.onvoiceschanged = () => {}; }

const SCENARIO_MINDMAPS = [{"id": "cfo", "name": "CFO 预算审批与降本确权", "subtitle": "面向海外 CFO Sarah 的高频汇报逻辑：预算偏差解释 -> TCO/OPEX-CAPEX 权衡 -> 硬降本确权与现金流保护", "branches": [{"title": "1. 预算立项、滚动预测与偏差解释", "sub": "用财务语言先对齐基线，再讲业务动作", "terms": ["budget", "forecast", "variance", "accrual", "approval", "headcount"], "phrases": [{"en": "Let us review the quarterly spend forecast and explain the budget variance.", "zh": "我们先复核季度支出预测，并说明预算偏差原因。", "ep": "EP21"}, {"en": "We submitted the monthly accrual estimates before financial close.", "zh": "我们在财务关账前已提交月度费用预提估算。", "ep": "EP22"}, {"en": "Please confirm CFO approval before we issue the purchase order.", "zh": "在签发采购订单前，请确认 CFO 已审批放行。", "ep": "EP02"}]}, {"title": "2. TCO 全生命周期成本与 OPEX/CAPEX 权衡", "sub": "不只比单价，把隐性运维、税务与退出成本算进一张表", "terms": ["TCO", "OPEX", "CAPEX", "ROI", "EBITDA", "margin"], "phrases": [{"en": "A lower unit price hides a much higher three-year TCO.", "zh": "更低的单价背后隐藏着高得多的三年期总拥有成本。", "ep": "EP23"}, {"en": "Shifting this hardware CAPEX to flexible OPEX protects our EBITDA margin.", "zh": "把这笔硬件资本支出转为弹性运营支出，能更好保护我们的 EBITDA 利润率。", "ep": "EP24"}, {"en": "The business case delivers measurable ROI within nine months.", "zh": "该方案在九个月内即可兑现可量化的投资回报。", "ep": "EP25"}]}, {"title": "3. 财务硬降本确权与现金流保护", "sub": "区分硬降本与成本规避，延长账期守住海外现金流", "terms": ["savings", "cost", "cash flow", "payment terms", "discount", "audit"], "phrases": [{"en": "We will turn this cost around and deliver verified hard savings.", "zh": "我们会把这块成本彻底扭转下来，并交付经财务核验的硬降本。", "ep": "EP01"}, {"en": "Extending payment terms to Net 60 directly improves our cash flow.", "zh": "将付款账期拉长至 60 天可直接改善公司现金流。", "ep": "EP26"}, {"en": "Every exception has a clean audit trail for year-end review.", "zh": "每一笔例外审批都留有完整的审计追踪记录，供年底核查。", "ep": "EP29"}]}]}, {"id": "sourcing", "name": "全球寻源、RFP 招标与谈判博弈", "subtitle": "对抗欧美大厂 Marcus 与引入挑战者 Elena：立规矩 -> 跑 RFP -> 抛 Benchmark -> 锁让步", "branches": [{"title": "1. 拦截绕流程与建立公平招标规则", "sub": "守住采购程序正义，拒绝未经比价的单一来源锁定", "terms": ["procurement", "sourcing", "RFP", "RFQ", "tender", "governance"], "phrases": [{"en": "A quick RFQ is not enough. We must issue a full RFP.", "zh": "只走快速询价不够，我们必须发一份完整的正式招标书（RFP）。", "ep": "EP01"}, {"en": "Every bidder must follow the same rule book during this tender.", "zh": "本次招标期间，每一位投标方都必须遵守同一套规则手册。", "ep": "EP01"}, {"en": "Strong procurement governance protects us from single-source risk.", "zh": "严格的采购治理机制能让我们免受单一来源断供风险。", "ep": "EP11"}]}, {"title": "2. 引入挑战者供应商与市场对标砍价", "sub": "用 Elena 打破现有供应商傲慢，用 Benchmark 锚定底价", "terms": ["vendor", "benchmark", "leverage", "discount", "stakeholder", "scope"], "phrases": [{"en": "Our market benchmark shows your renewal quote is twenty percent above peers.", "zh": "我们的市场对标数据显示，你们的续约报价比同行高出 20%。", "ep": "EP14"}, {"en": "Bringing a challenger vendor into the shortlist restores our negotiating leverage.", "zh": "把挑战者供应商引入短名单，让我们重新拿回了谈判筹码。", "ep": "EP15"}, {"en": "Consolidating APAC and EU volume unlocks a deeper volume discount.", "zh": "合并亚太与欧洲用量能解锁更深的阶梯量折。", "ep": "EP16"}]}, {"title": "3. 评标定标与跨部门干系人对齐", "sub": "业务、IT、财务三方加权打分，杜绝拍脑袋定标", "terms": ["supplier", "compliance", "risk", "approval", "contract"], "phrases": [{"en": "Let us align all key stakeholders on the technical and commercial scoring weights.", "zh": "我们先和所有核心干系人对齐技术与商务评标权重。", "ep": "EP13"}, {"en": "We cannot award the contract until legal and security sign off.", "zh": "在法务与安全团队签字确认前，我们不能授标签约。", "ep": "EP18"}]}]}, {"id": "it_cloud", "name": "IT、云服务 FinOps 与安全合规", "subtitle": "联手 IT 架构师 Priya 管控 SaaS 续约涨价、云账单优化与跨境数据安全红线", "branches": [{"title": "1. SaaS 续约防涨价与席位优化", "sub": "提前 90 天介入续约，砍掉自动续约与僵尸账号", "terms": ["renewal", "headcount", "discount", "contract", "vendor"], "phrases": [{"en": "Remove the auto-renewal clause and cap annual uplift at three percent.", "zh": "删掉自动续约条款，并将年度续约涨幅封顶在 3%。", "ep": "EP31"}, {"en": "We must adjust software licenses to match our actual active headcount.", "zh": "我们必须按真实活跃人数调整软件授权席位。", "ep": "EP32"}]}, {"title": "2. 云资源 FinOps 降本与架构对齐", "sub": "用预留实例与用量承诺换折扣，拦截无序云账单", "terms": ["OPEX", "TCO", "forecast", "cost", "savings"], "phrases": [{"en": "Right-sizing idle cloud instances cuts monthly OPEX without hurting performance.", "zh": "缩容闲置云实例能在不影响性能的前提下直接压降月度运营支出。", "ep": "EP33"}, {"en": "Never commit to a three-year cloud spend floor without Priya's architecture review.", "zh": "未经 Priya 架构复核，绝不签三年期云最低消费承诺。", "ep": "EP34"}]}, {"title": "3. SLA 99.9% 承诺与数据安全审计", "sub": "把停机违约抵扣写进附件，严查 SOC2 与数据驻留", "terms": ["SLA", "audit", "compliance", "risk", "governance"], "phrases": [{"en": "Every SLA breach must trigger automatic service credits on the next invoice.", "zh": "每一次 SLA 违约都必须在下期账单自动触发服务费抵扣。", "ep": "EP35"}, {"en": "Show us your latest SOC2 audit report and regional data residency terms.", "zh": "请提供你们最新的 SOC2 审计报告及区域数据驻留条款。", "ep": "EP36"}]}]}, {"id": "contract_delivery", "name": "跨国合同红线、税务与亚太交付", "subtitle": "对接硬件交付总监 Kenji 与海外法务：锁交期 -> 控范围蔓延 -> 防跨境税汇坑点", "branches": [{"title": "1. 跨境税务 WHT 与多币种汇率风控", "sub": "报价含税口径与结算币种必须在签约前写死", "terms": ["tax", "FX", "payment terms", "margin", "cost"], "phrases": [{"en": "Clarify whether this quote includes VAT and cross-border withholding tax.", "zh": "请明确这份报价是否包含增值税及跨境预提所得税。", "ep": "EP27"}, {"en": "We need to lock in the FX rate or settle in USD to limit exposure.", "zh": "我们需要锁定汇率或采用美元结算，以控制汇率风险敞口。", "ep": "EP28"}]}, {"title": "2. 亚太硬件交期与交付升级机制", "sub": "与 Kenji 对齐备货缓冲、清关周期与延期违约责任", "terms": ["supplier", "risk", "SLA", "scope", "contract"], "phrases": [{"en": "If hardware delivery slips by two weeks, our regional launch is at risk.", "zh": "如果硬件交付延期两周，我们的区域上线计划就会面临风险。", "ep": "EP17"}, {"en": "Lock the buffer stock commitment and escalation path into the schedule.", "zh": "把安全库存承诺与异常升级机制正式写入交付排期附件。", "ep": "EP37"}]}, {"title": "3. 防范围蔓延（Scope Creep）与退出条款", "sub": "外包与实施项目严防中途加价与供应商锁定", "terms": ["scope", "leverage", "governance", "compliance", "savings"], "phrases": [{"en": "Any work outside the signed scope requires a formal written change order.", "zh": "任何超出已签工作范围的事项，都必须走正式书面变更单。", "ep": "EP38"}, {"en": "Include a clean exit clause and data handover plan before we sign.", "zh": "签约前必须写入清晰的退出条款与数据移交方案。", "ep": "EP39"}]}]}];

const SRS_STORAGE_KEY = "gpe_srs_v14";

let srsStore = JSON.parse(localStorage.getItem(SRS_STORAGE_KEY) || "{}");

let srsState = { scope: "ep", queue: [], idx: 0, flipped: false };

let dictState = { items: [], idx: 0, mode: "choice", answered: false, showZh: false, correct: 0, total: 0 };

let mmState = { activeMapId: "cfo", allCollapsed: false };

function saveSrsStore() {
  localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(srsStore));
}

function flipSrsCard() {
  srsState.flipped = !srsState.flipped;
  renderSrsView();
}

function renderDictationViewBase() {
  document.getElementById("dictHeaderTitle").textContent = `盲听连读挖空训练 · ${state.epId}（共 ${dictState.items.length} 句）`;
  document.getElementById("dictScorePill").innerHTML = `正确：<b>${dictState.correct} / ${dictState.total}</b>`;
  document.getElementById("btnDictModeToggle").textContent = dictState.mode === "choice" ? "切换为键盘拼写模式" : "切换为单手点选模式";

  const stage = document.getElementById("dictStage");
  if (!dictState.items.length) {
    stage.innerHTML = `<div class="empty-state">本集暂无可挖空台词。</div>`;
    return;
  }
  const item = dictState.items[dictState.idx];
  const clozeHtml = item.blanked.replace("______", `<span class="dict-blank">${dictState.answered ? item.exactForm : "______"}</span>`);
  const inputArea = dictState.mode === "choice"
    ? `<div class="dict-options">${item.options.map((opt, idx) => `<button class="dict-opt" id="dictOpt_${idx}" onclick="submitDictChoice('${opt.replace(/'/g, "\\'")}', ${idx})">${String.fromCharCode(65 + idx)}. ${opt}</button>`).join("")}</div>`
    : `<div class="dict-input-row"><input id="dictTextInput" class="dict-input" type="text" placeholder="听完原声后，输入空白处听到的英文词..." onkeydown="if(event.key==='Enter') submitDictText()" /><button class="btn primary" onclick="submitDictText()">提交核对</button></div>`;

  stage.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <span class="speaker-pill">${item.line.speaker} · 第 ${dictState.idx + 1} / ${dictState.items.length} 句</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="btn primary btn-speak-primary" onclick="speakDictationLine(1.0)">${SPEAK_ICO}<span>播放 1.0x 原声</span></button>
        <button class="btn" onclick="speakDictationLine(0.75)">0.75x 慢速拆连读</button>
        <button class="btn" onclick="dictState.showZh=!dictState.showZh;renderDictationView()">${dictState.showZh ? "隐藏中文" : "提示中文"}</button>
      </div>
    </div>
    <div class="dict-cloze">${clozeHtml}</div>
    ${dictState.showZh ? `<div class="txt-muted" style="margin-bottom:8px;">中文语境：${item.line.zh}</div>` : ''}
    ${inputArea}
    <div id="dictFeedbackBox"></div>
    <div style="display:flex;justify-content:space-between;margin-top:16px;">
      <button class="btn" onclick="stepDictation(-1)">上一句</button>
      <button class="btn emerald" onclick="stepDictation(1)">下一句盲听</button>
    </div>
  `;
}

function handleDictResultBase(isRight, userVal) {
  const item = dictState.items[dictState.idx];
  if (!dictState.answered) {
    dictState.answered = true;
    dictState.total += 1;
    if (isRight) dictState.correct += 1;
    else flagSrsMistake(item.target, state.epId);
  }
  document.getElementById("dictScorePill").innerHTML = `正确：<b>${dictState.correct} / ${dictState.total}</b>`;
  const fb = document.getElementById("dictFeedbackBox");
  const info = (state.script.vocab_details || {})[item.target] || {};
  fb.innerHTML = `
    <div class="dict-feedback ${isRight ? 'ok' : 'err'}">
      <b>${isRight ? "听辨准确！" : "略有偏差（已自动加入 SRS 错题本）"}</b> 正确答案：<b>${item.exactForm}</b>${info.zh ? " — " + info.zh : ""}<br>
      原句：${item.line.en}<br>
      翻译：${item.line.zh}
    </div>
  `;
}

function submitDictChoice(val, idx) {
  const item = dictState.items[dictState.idx];
  const isRight = val.toLowerCase() === item.exactForm.toLowerCase();
  const btn = document.getElementById("dictOpt_" + idx);
  if (btn) btn.classList.add(isRight ? "correct" : "wrong");
  handleDictResult(isRight, val);
}

function submitDictText() {
  const inp = document.getElementById("dictTextInput");
  if (!inp) return;
  const val = inp.value.trim();
  if (!val) return;
  const item = dictState.items[dictState.idx];
  const isRight = val.toLowerCase() === item.exactForm.toLowerCase() || val.toLowerCase() === item.target.toLowerCase();
  handleDictResult(isRight, val);
}

function stepDictation(delta) {
  if (!dictState.items.length) return;
  dictState.idx = (dictState.idx + delta + dictState.items.length) % dictState.items.length;
  dictState.answered = false;
  dictState.showZh = false;
  renderDictationView();
  speakDictationLine(1.0);
}

function v46EnsureMindMaps() {
  if (typeof V46_EXPANSION === "undefined") return;
  if (!SCENARIO_MINDMAPS.some(m => m.id === "soft_expressions") && Array.isArray(V46_EXPANSION.soft_expressions)) {
    const groups = {};
    for (const x of V46_EXPANSION.soft_expressions) {
      if (!groups[x.cat]) groups[x.cat] = [];
      groups[x.cat].push(x);
    }
    const subMap = {
      "会议控场与澄清": "跨国视频会开场、礼貌打断、拉回议程、澄清数据与收尾确认",
      "委婉拒绝与异议": "面对供应商或内部需求方，用制度与边界柔和说不、避免生硬对抗",
      "谈判施压与条件交换": "不动声色抛出底价、BAFO 截止、账期换折扣与二供筹码",
      "邮件推进与商务寒暄": "催进度、升级抄送、约会、致谢与地道跨国职场寒暄"
    };
    SCENARIO_MINDMAPS.push({
      id: "soft_expressions",
      name: "职场软表达 (150)",
      subtitle: "补齐跨国采购会议、拒绝、谈判与邮件高频润滑表达：逐条对照「生硬直说 → 委婉坚定版」并支持 100% 真人发音",
      branches: Object.entries(groups).map(([cat, arr]) => ({
        title: `${cat}（${arr.length} 条）`,
        sub: subMap[cat] || "",
        terms: [],
        phrases: arr.map(x => ({ en: x.polite, zh: x.zh, direct: x.direct, tone: x.tone || "", ep: "" }))
      }))
    });
  }
  if (!SCENARIO_MINDMAPS.some(m => m.id === "ops_terms") && Array.isArray(V46_EXPANSION.ops_terms)) {
    const groups = {};
    for (const x of V46_EXPANSION.ops_terms) {
      if (!groups[x.cat]) groups[x.cat] = [];
      groups[x.cat].push(x);
    }
    SCENARIO_MINDMAPS.push({
      id: "ops_terms",
      name: "品类运营术语 (55)",
      subtitle: "补齐间接采购日常高频的品类战略、支出分析、P2P 运营与跨境合同红线术语，点击即听真人美音",
      branches: Object.entries(groups).map(([cat, arr]) => ({
        title: `${cat}（${arr.length} 词）`,
        sub: "点击顶部蓝色术语筹码或下方「朗读」均可播放真人发音",
        terms: arr.map(x => x.en),
        phrases: arr.map(x => ({ en: x.en, zh: `${x.ipa ? x.ipa + " · " : ""}${x.zh}${x.exampleEn ? "｜例句：" + x.exampleEn : ""}`, ep: "" }))
      }))
    });
  }
}

function renderMindMapView() {
  v46EnsureMindMaps();
  const sel = document.getElementById("mmMapSelector");
  sel.innerHTML = SCENARIO_MINDMAPS.map(m =>
    `<button class="btn ${m.id === mmState.activeMapId ? 'active' : ''}" onclick="mmState.activeMapId='${m.id}';renderMindMapView()">${m.name}</button>`
  ).join("");

  const active = SCENARIO_MINDMAPS.find(m => m.id === mmState.activeMapId) || SCENARIO_MINDMAPS[0];
  const branchesHtml = active.branches.map((b, i) => `
    <div class="mm-branch ${mmState.allCollapsed ? 'collapsed' : ''}" id="mmBranch_${i}">
      <div class="mm-branch-head" onclick="document.getElementById('mmBranch_${i}').classList.toggle('collapsed')">
        <div>
          <div class="mm-branch-title">${b.title}</div>
          <div class="mm-branch-sub">${b.sub}</div>
        </div>
        <span style="font-size:12px;color:var(--gold);font-weight:700;">展开 / 收起</span>
      </div>
      <div class="mm-branch-body">
        <div class="mm-terms-row">
          ${b.terms.map(t => `<span class="mm-term-chip" onclick="speakWord('${t.replace(/'/g, "\\'")}')" title="点击朗读发音">${t}</span>`).join("")}
        </div>
        ${b.phrases.map(p => `
          <div class="mm-phrase-item">
            <div>
              ${p.direct ? `<div class="v46-direct-pill">直说：<s>${V3.esc(p.direct)}</s>${p.tone ? `<span class="v46-tone-tag">${V3.esc(p.tone)}</span>` : ""}</div>` : ""}
              <div class="mm-phrase-en">${V3.esc(p.en)}</div>
              <div class="mm-phrase-zh">${V3.esc(p.zh)}</div>
            </div>
            <div class="mm-phrase-actions">
              <button class="btn btn-speak" onclick="speakWord('${p.en.replace(/'/g, "\\'")}')">${SPEAK_ICO}<span>朗读</span></button>
              ${p.ep ? `<button class="btn primary" style="padding:5px 10px;font-size:11px;" onclick="jumpToEpisode('${p.ep}')">跳至 ${p.ep}</button>` : ""}
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `).join("");

  document.getElementById("mmContainer").innerHTML = `
    <div class="mm-root-banner">
      <div style="font-size:16px;font-weight:800;color:var(--gold);">${active.name}</div>
      <div class="txt-muted" style="margin-top:4px;">${active.subtitle}（点击蓝色术语或右侧「朗读」直接听真人发音，点「跳至 EP」直达对应实战剧情）</div>
    </div>
    <div class="mm-tree">${branchesHtml}</div>
  `;
}

function jumpToEpisode(epId) {
  if (typeof loadEpisode === "function") {
    loadEpisode(epId);
    switchTab("live");
  }
}

function toggleSrsDrawer(forceState) {
  const drawer = document.getElementById("srsDrawer");
  const btn = document.getElementById("btnToggleSrsDrawer");
  if (!drawer) return;
  const open = typeof forceState === "boolean" ? forceState : !drawer.classList.contains("open");
  drawer.classList.toggle("open", open);
  if (btn) btn.textContent = open ? "收起卡组与导出 ▴" : "切换卡组 / 导出 ▾";
}
window.toggleSrsDrawer = toggleSrsDrawer;

document.querySelectorAll("#srsScopeGroup button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#srsScopeGroup button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    srsState.scope = btn.dataset.srsScope;
    srsState.idx = 0;
    srsState.flipped = false;
    renderSrsView();
    toggleSrsDrawer(false);
  });
});

document.getElementById("srsCardBox").addEventListener("click", flipSrsCard);

document.getElementById("btnExportAnkiEp").addEventListener("click", () => exportAnkiCsv(false));

document.getElementById("btnExportAnkiAll").addEventListener("click", () => exportAnkiCsv(true));

document.getElementById("btnDictReset").addEventListener("click", () => {
  dictState = { items: buildDictationItems(), idx: 0, mode: dictState.mode, answered: false, showZh: false, correct: 0, total: 0 };
  renderDictationView();
});

document.getElementById("btnMmToggleAll").addEventListener("click", () => {
  mmState.allCollapsed = !mmState.allCollapsed;
  renderMindMapView();
});

let spkState = { idx: 0, isListening: false, transcript: "", scores: [], mediaRecorder: null, chunks: [], audioUrl: "" };

let ewState = { enabled: false, startTime: 0, lastWpm: 0 };

function renderDictationView() {
  if (!ewState.enabled) {
    renderDictationViewBase();
    const btn = document.getElementById("btnDictModeToggle");
    if (btn) btn.textContent = dictState.mode === "choice" ? "切至单词拼写" : "切至整句听打 (Earthworm)";
    return;
  }
  const sc = state.script;
  const lines = (sc && sc.dialogue) ? sc.dialogue : [];
  document.getElementById("dictHeaderTitle").textContent = `整句听打肌肉记忆 (Earthworm 模式) · ${state.epId}（共 ${lines.length} 句）`;
  document.getElementById("dictScorePill").innerHTML = `速度：<b>${ewState.lastWpm || "--"} WPM</b> · 正确：<b>${dictState.correct}/${dictState.total}</b>`;
  document.getElementById("btnDictModeToggle").textContent = "切回单手挖空模式";

  const stage = document.getElementById("dictStage");
  if (!lines.length) { stage.innerHTML = `<div class="empty-state">本集暂无台词。</div>`; return; }
  const line = lines[dictState.idx % lines.length];
  const targetWords = line.en.replace(/[^A-Za-z0-9'\s-]/g, "").trim().split(/\s+/);
  const slotsHtml = targetWords.map((w, i) => `<span class="ew-slot" id="ewSlot_${i}">${"_".repeat(Math.max(3, w.length))}</span>`).join("");

  stage.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <span class="speaker-pill">${line.speaker} · 第 ${(dictState.idx % lines.length) + 1} / ${lines.length} 句</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="btn primary btn-speak-primary" onclick="speakEwLine(1.0)">${SPEAK_ICO}<span>播放 1.0x 原声</span></button>
        <button class="btn" onclick="speakEwLine(0.75)">0.75x 慢速</button>
        <button class="btn" onclick="dictState.showZh=!dictState.showZh;renderDictationView()">${dictState.showZh ? "隐藏中文" : "提示中文"}</button>
      </div>
    </div>
    <div class="ew-slots">${slotsHtml}</div>
    ${dictState.showZh ? `<div class="txt-muted" style="margin-bottom:8px;">中文提示：${line.zh}</div>` : ''}
    <div class="dict-input-row">
      <input id="ewInput" class="dict-input" type="text" placeholder="听原声后完整敲出整句英文，按 Enter 实时逐词校验..." oninput="onEwInput(this.value)" onkeydown="if(event.key==='Enter') submitEwSentence()" />
      <button class="btn primary" onclick="submitEwSentence()">校验整句</button>
    </div>
    <div id="dictFeedbackBox"></div>
    <div style="display:flex;justify-content:space-between;margin-top:16px;">
      <button class="btn" onclick="dictState.idx=(dictState.idx-1+lines.length)%lines.length;ewState.startTime=0;renderDictationView();speakEwLine(1.0)">上一句</button>
      <button class="btn emerald" onclick="dictState.idx=(dictState.idx+1)%lines.length;ewState.startTime=0;renderDictationView();speakEwLine(1.0)">下一句听打</button>
    </div>
  `;
}

function onEwInput(val) {
  if (!ewState.startTime && val.trim().length > 0) ewState.startTime = Date.now();
  const lines = state.script.dialogue || [];
  const line = lines[dictState.idx % lines.length];
  const targetWords = line.en.replace(/[^A-Za-z0-9'\s-]/g, "").trim().split(/\s+/);
  const typedWords = val.replace(/[^A-Za-z0-9'\s-]/g, "").trim().split(/\s+/).filter(Boolean);
  targetWords.forEach((tw, i) => {
    const el = document.getElementById("ewSlot_" + i);
    if (!el) return;
    if (i < typedWords.length) {
      el.textContent = typedWords[i];
      el.classList.toggle("done", typedWords[i].toLowerCase() === tw.toLowerCase());
      el.classList.toggle("err", typedWords[i].toLowerCase() !== tw.toLowerCase());
    } else {
      el.textContent = "_".repeat(Math.max(3, tw.length));
      el.classList.remove("done", "err");
    }
  });
}

function submitEwSentenceBase() {
  const inp = document.getElementById("ewInput");
  if (!inp || !inp.value.trim()) return;
  const lines = state.script.dialogue || [];
  const line = lines[dictState.idx % lines.length];
  const targetWords = line.en.replace(/[^A-Za-z0-9'\s-]/g, "").trim().split(/\s+/);
  const typedSet = new Set(inp.value.toLowerCase().replace(/[^a-z0-9'\s-]/g, "").split(/\s+/).filter(Boolean));
  let matched = 0;
  const diffHtml = targetWords.map(w => {
    const ok = typedSet.has(w.toLowerCase());
    if (ok) matched++;
    else if (w.length >= 4) flagSrsMistake(w, state.epId);
    return `<span class="${ok ? 'diff-ok' : 'diff-miss'}">${w}</span>`;
  }).join(" ");
  const acc = Math.round((matched / Math.max(1, targetWords.length)) * 100);
  const elapsedMin = Math.max(0.05, (Date.now() - (ewState.startTime || Date.now() - 5000)) / 60000);
  ewState.lastWpm = Math.min(160, Math.round(targetWords.length / elapsedMin));
  dictState.total += 1;
  if (acc >= 85) dictState.correct += 1;
  document.getElementById("dictScorePill").innerHTML = `速度：<b>${ewState.lastWpm} WPM</b> · 正确：<b>${dictState.correct}/${dictState.total}</b>`;
  document.getElementById("dictFeedbackBox").innerHTML = `
    <div class="dict-feedback ${acc >= 85 ? 'ok' : 'err'}">
      <b>整句听打准确度：${acc}%（${ewState.lastWpm} WPM）</b><br>
      逐词对比：${diffHtml}<br>
      中文：${line.zh}
    </div>
  `;
}

document.getElementById("btnDictModeToggle").addEventListener("click", () => {
  if (!ewState.enabled && dictState.mode === "choice") {
    dictState.mode = "type";
  } else if (!ewState.enabled && dictState.mode === "type") {
    ewState.enabled = true;
    ewState.startTime = 0;
  } else {
    ewState.enabled = false;
    dictState.mode = "choice";
  }
  renderDictationView();
});

let activeRecognition = null;

const BYOK_KEY_STORAGE = "gpe_gemini_byok_v15";

const savedKey = localStorage.getItem(BYOK_KEY_STORAGE) || "";

if (savedKey) document.getElementById("byokKeyInput").value = savedKey;

function appendAiMsg(role, htmlText) {
  const log = document.getElementById("aiChatLog");
  const div = document.createElement("div");
  div.className = "ai-msg " + role;
  div.innerHTML = htmlText;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

function openSyncModal() { document.getElementById("syncModal").classList.add("open"); }

function closeSyncModal() { document.getElementById("syncModal").classList.remove("open"); }

document.getElementById("btnOpenSyncModal").addEventListener("click", openSyncModal);

document.getElementById("importProgressInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (Array.isArray(obj.doneEps)) {
        state.doneEps = obj.doneEps;
        localStorage.setItem("gpe_done_eps_v12", JSON.stringify(state.doneEps));
      }
      if (obj.srsStore && typeof obj.srsStore === "object") {
        srsStore = obj.srsStore;
        saveSrsStore();
      }
      updateProgress(); renderSrsView(); updateSrsDueBadge();
      alert("跨设备学习进度与 SRS 复习队列已成功恢复！");
      closeSyncModal();
    } catch (err) {
      alert("备份文件格式不正确：" + err.message);
    }
  };
  reader.readAsText(file);
});

document.getElementById("importPackInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const arr = JSON.parse(reader.result);
      const list = Array.isArray(arr) ? arr : (arr.episodes || []);
      if (!list.length || !list[0].episode_id || !list[0].dialogue) throw new Error("缺少 episode_id 或 dialogue 字段");
      for (const ep of list) {
        BUILTIN_SCRIPTS[ep.episode_id] = ep;
      }
      document.getElementById("packStatusText").textContent = `已加载外部词包：${file.name}（${list.length} 集）`;
      loadEpisode(list[0].episode_id);
      alert(`成功加载 ${list.length} 集自定义行业词包！已切换至 ${list[0].episode_id}。`);
      closeSyncModal();
    } catch (err) {
      alert("行业词包解析失败：" + err.message);
    }
  };
  reader.readAsText(file);
});

function switchTabBase(tabName) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === "tab-" + tabName));
}

function switchTab(t) { switchTabBase(t); const ws = document.querySelector(".workspace"); if (ws) ws.scrollTop = 0; if (t === "today") v3RenderToday(); if (t === "placement") v3RenderPlacement(); if (t === "email") v3RenderEmail(); }

const APP_VERSION = "{{VERSION}}";

const V3 = {
  store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  load(k, d) { try { const x = localStorage.getItem(k); return x ? JSON.parse(x) : d; } catch (e) { return d; } },
  esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  jsq(s) { return String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'"); },
  today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; },
  dayKey(t) { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; },
  rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; },
  shuffle(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r ? r() : Math.random()) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
};

const K_ACT = "gpe_v3_activity", K_TARGET = "gpe_v3_target_date", K_PLACE = "gpe_v3_placement", K_EMAIL = "gpe_v3_email_drafts", K_SPKHIST = "gpe_v3_spk_hist";

const TOTAL_DOMAIN = new Set(EPISODES_CATALOG.flatMap(e => e.domain_words.map(w => w.toLowerCase()))).size;

const TOTAL_CHUNK_ENTRIES = Object.values(BUILTIN_SCRIPTS).reduce((a, s) => a + (s.chunks || []).length, 0);

function computeTotalTargets() {
  const baseSet = new Set(Object.values(BUILTIN_SCRIPTS).flatMap(s => Object.keys(s.vocab_details || {}).map(k => k.toLowerCase())));
  const softCount = (typeof V46_EXPANSION !== "undefined" && Array.isArray(V46_EXPANSION.soft_expressions))
    ? new Set(V46_EXPANSION.soft_expressions.map(x => "soft:" + x.id)).size : 0;
  const opsCount = (typeof V46_EXPANSION !== "undefined" && Array.isArray(V46_EXPANSION.ops_terms))
    ? new Set(V46_EXPANSION.ops_terms.map(x => "ops:" + x.id)).size : 0;
  return baseSet.size + softCount + opsCount;
}
window.computeTotalTargets = computeTotalTargets;
const TOTAL_TARGETS = computeTotalTargets();

function v3Log(type, n) {
  const act = V3.load(K_ACT, {});
  const d = V3.today();
  act[d] = act[d] || {};
  act[d][type] = (act[d][type] || 0) + (n || 1);
  V3.store(K_ACT, act);
  if (typeof v3RenderToday === "function" && document.getElementById("tab-today")?.classList.contains("active")) v3RenderToday();
}

function v3LineFor(en) {
  const lines = state.script?.dialogue || [];
  return lines.find(l => l.en === en) || null;
}

function v3DomRe(w) {
  const parts = w.split(/[-\s]+/).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`(?<![A-Za-z0-9])${parts.join("[-\\s]?")}(?:s|es|ed|d|ing|ies)?(?![A-Za-z0-9])`, "gi");
}

function v3Decorate(en, domainWords, line) {
  const marks = new Array(en.length).fill(0); // 1 domain, 2 chunk
  const chunkTitle = new Array(en.length).fill("");
  for (const w of (domainWords || [])) {
    if (!w) continue;
    const re = v3DomRe(w); let m;
    while ((m = re.exec(en))) { for (let i = m.index; i < m.index + m[0].length; i++) marks[i] |= 1; }
  }
  if (line && state.script) {
    const vd = state.script.vocab_details || {};
    for (const c of (line.chunks_in_line || [])) {
      const info = vd[c]; if (!info || !info.surface) continue;
      const at = en.indexOf(info.surface);
      if (at >= 0) for (let i = at; i < at + info.surface.length; i++) { marks[i] |= 2; chunkTitle[i] = `${c}：${info.zh}`; }
    }
  }
  let out = ""; const re = /[A-Za-z0-9][A-Za-z0-9'’&.-]*[A-Za-z0-9]|[A-Za-z0-9]/g; let last = 0, m;
  while ((m = re.exec(en))) {
    const s = m.index, e = s + m[0].length;
    out += V3.esc(en.slice(last, s));
    let cls = "wd"; const mk = marks[s] | marks[e - 1];
    if (mk & 1) cls += " hl"; if (mk & 2) cls += " ck";
    const tt = chunkTitle[s] ? ` title="${V3.esc(chunkTitle[s])}"` : "";
    out += `<span class="${cls}" data-w="${V3.esc(m[0])}"${tt}>${V3.esc(m[0])}</span>`;
    last = e;
  }
  return out + V3.esc(en.slice(last));
}

function highlightText(en, domainWords) { return v3Decorate(en, domainWords, v3LineFor(en)); }

function v3LookupWord(raw) {
  let w = raw.replace(/[’]/g, "'").replace(/\.$/, "");
  const vd = state.script?.vocab_details || {};
  const lower = w.toLowerCase();
  for (const k of Object.keys(vd)) {
    if (!vd[k].is_domain) continue;
    const kn = k.toLowerCase().replace(/[-\s]/g, "");
    const wn = lower.replace(/[-\s]/g, "").replace(/'s$/, "");
    if (wn === kn || wn === kn + "s" || wn === kn + "es" || wn === kn + "ed" || wn === kn + "ing") return { key: k, ipa: vd[k].ipa, zh: vd[k].zh, explain: vd[k].explain, src: "本集岗位核心词" };
  }
  const tries = [lower, lower.replace(/'s$/, ""), lower.replace(/'(re|ve|ll|d|m)$/, ""), lower.replace(/n't$/, "")];
  if (lower.includes("-")) tries.push(...lower.split("-"));
  for (const t of tries) {
    const hit = (typeof MINI_DICT === "object") ? MINI_DICT[t] : null;
    if (hit) return { key: t, ipa: hit[0] ? `/${hit[0]}/` : "", zh: hit[1], explain: hit[2] ? `原形：${hit[2]}` : "", src: "ECDICT 词典" };
  }
  return null;
}

function v3ShowLookup(word, el) {
  const pop = document.getElementById("v3DictPop");
  const r = v3LookupWord(word);
  const rect = el.getBoundingClientRect();
  pop.innerHTML = r
    ? `<div class="dp-head"><b>${V3.esc(r.key)}</b> <span class="dp-ipa">${V3.esc(r.ipa || "")}</span></div><div class="dp-zh">${V3.esc(r.zh)}</div>${r.explain ? `<div class="dp-ex">${V3.esc(r.explain)}</div>` : ""}<div class="dp-src">${r.src}</div>
       <div class="dp-act"><button class="btn btn-speak" onclick="speakWord('${V3.jsq(r.key)}')">${SPEAK_ICO}<span>朗读</span></button><button class="btn emerald" onclick="v3AddCustomCard('${V3.jsq(r.key)}')">加入词卡</button></div>`
    : `<div class="dp-head"><b>${V3.esc(word)}</b></div><div class="dp-zh">内置词典没有收这个词</div><div class="dp-act"><button class="btn btn-speak" onclick="speakWord('${V3.jsq(word)}')">${SPEAK_ICO}<span>朗读</span></button></div>`;
  pop.style.display = "block";
  const top = Math.min(window.innerHeight - 170, rect.bottom + 6), left = Math.min(window.innerWidth - 290, Math.max(6, rect.left - 20));
  pop.style.top = top + "px"; pop.style.left = left + "px";
}

document.addEventListener("click", (e) => {
  const t = e.target.closest && e.target.closest(".wd");
  const pop = document.getElementById("v3DictPop");
  if (t) { e.stopPropagation(); e.preventDefault(); pausePlayback(); v3ShowLookup(t.dataset.w, t); return; }
  if (pop && !e.target.closest("#v3DictPop")) pop.style.display = "none";
}, true);

function buildVocabCardHTML(word, info, isLatest) {
  if (!info) return "";
  const isDom = !!info.is_domain;
  const exts = (info.extensions || []).map(x => `<span class="we-ext-chip">${V3.esc(x)}</span>`).join("");
  let example = "";
  if (info.is_chunk && state.script) {
    const l = (state.script.dialogue || []).find(x => x.line_id === info.line_id);
    if (l) example = `<div class="we-example">${V3.esc(l.speaker)}：${V3.esc(l.en)}<br><span>${V3.esc(l.zh)}</span></div>`;
  }
  return `
    <div class="word-explain-card ${isLatest ? "latest" : ""}">
      <div class="we-top">
        <div class="we-head">
          <span class="we-word ${isDom ? "" : "general"}">${V3.esc(word)}</span>
          <span class="we-ipa">${V3.esc(info.ipa || "")} ${isDom ? V3.esc(info.pos || "") : ""}</span>
          <span class="we-tag ${isDom ? "" : "general"}">${isDom ? "岗位核心词" : V3.esc(info.pos || "地道搭配")}</span>
        </div>
        <button class="btn btn-speak" onclick="speakWord('${V3.jsq(info.surface || word)}')">${SPEAK_ICO}<span>朗读</span></button>
      </div>
      <div class="we-zh">${V3.esc(info.zh)}</div>
      <div class="we-explain">${V3.esc(info.explain)}</div>
      ${example}
      ${exts ? `<div class="we-ext-box"><span class="we-ext-label">${isDom ? "地道延伸:" : "也可以说:"}</span>${exts}</div>` : ""}
    </div>`;
}

function v3MasteredCount() {
  return Object.values(srsStore).filter(r => (r.card && (r.card.state === 2)) || (!r.card && (r.intervalDays || 0) >= 4)).length;
}

function updateProgress() {
  const count = state.doneEps.length;
  const mastered = v3MasteredCount();
  document.getElementById("progressText").textContent = `${count}/40 集 · 进入长期复习 ${mastered}/${TOTAL_TARGETS} 个学习目标`;
  document.getElementById("progressBar").style.width = `${Math.max(2, (count / 40) * 100)}%`;
  const btn = document.getElementById("btnMarkDone");
  const isDone = state.doneEps.includes(state.epId);
  btn.textContent = isDone ? "已打卡掌握 (点击取消)" : "打卡：本集已掌握";
  btn.classList.toggle("active", isDone);
}

function renderCatalog() {
  renderCatalogBase();
  const grid = document.getElementById("epGrid");
  const filtered = state.seasonFilter === "ALL" ? EPISODES_CATALOG : EPISODES_CATALOG.filter(e => e.season === state.seasonFilter);
  grid.innerHTML = filtered.map(ep => {
    const sc = BUILTIN_SCRIPTS[ep.id];
    const isDone = state.doneEps.includes(ep.id);
    return `
      <div class="ep-card ${ep.id === state.epId ? "current" : ""} ${isDone ? "done" : ""}" onclick="selectEpisode('${ep.id}')">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--gold);font-weight:700;margin-bottom:4px;">
          <span>${ep.id}${isDone ? " ✓" : ""}</span><span>${sc ? `${sc.dialogue.length} 句 · 10 词 · ${(sc.chunks || []).length} 搭配` : "外部词包"}</span>
        </div>
        <div style="font-size:13px;font-weight:600;">${V3.esc(sc?.title_zh || ep.theme)}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:5px;">${ep.domain_words.slice(0, 5).map(V3.esc).join(" · ")} ...</div>
      </div>`;
  }).join("");
}

let v3ShowOrig = false;

function renderScriptList() {
  const epMeta = EPISODES_CATALOG.find(e => e.id === state.epId) || EPISODES_CATALOG[0];
  const sc = state.script;
  document.getElementById("epTitle").textContent = `${epMeta.id}｜${sc?.title_zh || epMeta.theme}`;
  const list = document.getElementById("lineList");
  const tbtn = document.getElementById("btnToggleOrig");
  if (tbtn) tbtn.textContent = v3ShowOrig ? "隐藏 v2 原句" : "对照 v2 原句";
  if (!sc?.dialogue?.length) { list.innerHTML = `<div class="empty-state">本集没有台词数据。</div>`; return; }
  list.innerHTML = sc.dialogue.map((line, idx) => `
    <div class="line-item ${idx === state.lineIdx ? "active" : ""}" onclick="jumpToLine(${idx}, true)">
      <div>
        <div class="line-speaker ${line.speaker === "Alex" ? "alex" : ""}">${line.speaker} · #${idx + 1}${v3HasAudio(state.epId, line) ? ' <span class="aud-dot" title="已有神经语音">●</span>' : ""}</div>
        <div class="line-en">${v3Decorate(line.en, epMeta.domain_words, line)}</div>
        <div class="line-zh" style="display:${state.subMode === "bilingual" ? "block" : "none"}">${V3.esc(line.zh)}</div>
        ${v3ShowOrig && line.en_orig ? `<div class="line-orig">v2：${V3.esc(line.en_orig)}</div>${line.note_zh ? `<div class="line-note">改动说明：${V3.esc(line.note_zh)}</div>` : ""}` : ""}
      </div>
    </div>`).join("");
}

function renderFullReviewAndQuiz() {
  renderFullReviewAndQuizBase();
  const box = document.getElementById("v3CheatBox");
  if (!box) return;
  const cs = state.script?.cheatsheet_phrases || [];
  box.innerHTML = cs.length ? cs.map(c => `<div class="mm-phrase-item"><div><div class="mm-phrase-en">${V3.esc(c.en)}</div><div class="mm-phrase-zh">${V3.esc(c.zh)} · <span class="txt-accent">${V3.esc(c.scenario || "")}</span></div></div><div class="mm-phrase-actions"><button class="btn btn-speak" onclick="speakWord('${V3.jsq(c.en)}')">${SPEAK_ICO}<span>朗读</span></button></div></div>`).join("") : `<div class="empty-state">本集无速查句。</div>`;
}

window.answerQuiz = function (qIdx, oIdx) {
  const first = state.quizAnswers[qIdx] === undefined;
  state.quizAnswers[qIdx] = oIdx;
  if (first) { v3Log("quiz"); if (state.script?.quiz?.[qIdx]?.answer === oIdx) v3Log("quiz_ok"); }
  renderFullReviewAndQuiz();
};

const FSRS_ENGINE = (typeof FSRS === "object" && FSRS.fsrs)
  ? FSRS.fsrs(FSRS.generatorParameters({ enable_fuzz: true, request_retention: 0.9, maximum_interval: 365 }))
  : null;

function v3ReviveCard(c) {
  if (!c) return null;
  const card = { ...c };
  card.due = new Date(c.due);
  if (c.last_review) card.last_review = new Date(c.last_review);
  return card;
}

function v3CardFromLegacy(rec) {
  // migrate v2 hand-made records: keep due date, map stability roughly; ts-fsrs re-learns from the next review
  if (!FSRS_ENGINE) return null;
  const now = new Date();
  const card = FSRS.createEmptyCard(now);
  if (rec && (rec.reps || rec.intervalDays)) {
    card.state = FSRS.State.Review;
    card.stability = Math.max(0.5, rec.S || rec.intervalDays || 1);
    card.difficulty = Math.min(10, Math.max(1, rec.D || 5));
    card.reps = rec.reps || 1;
    card.lapses = rec.mistakes || 0;
    card.due = new Date(rec.dueAt || now.getTime());
    card.last_review = new Date(rec.lastReviewAt || (now.getTime() - 86400000));
    card.scheduled_days = Math.max(1, rec.intervalDays || 1);
  }
  return card;
}

function v3GetCard(key) {
  const rec = srsStore[key];
  if (rec && rec.card) return v3ReviveCard(rec.card);
  if (rec) return v3CardFromLegacy(rec);
  return FSRS_ENGINE ? FSRS.createEmptyCard(new Date()) : null;
}

function v3PackRecord(prevRec, word, epId, card, mistakeDelta) {
  const now = Date.now();
  const due = new Date(card.due).getTime();
  return {
    ...(prevRec || {}),
    word, epId,
    card: JSON.parse(JSON.stringify(card)),
    S: Number((card.stability || 0).toFixed(2)),
    D: Number((card.difficulty || 0).toFixed(2)),
    reps: card.reps,
    mistakes: Math.max(0, ((prevRec && prevRec.mistakes) || 0) + mistakeDelta),
    intervalDays: Math.max(0, Math.round((due - now) / 86400000)),
    dueAt: due,
    lastReviewAt: now
  };
}

function v3FmtInterval(ms) {
  const m = ms / 60000;
  if (m < 60) return `${Math.max(1, Math.round(m))} 分钟`;
  if (m < 1440) return `${Math.round(m / 60)} 小时`;
  const d = m / 1440;
  if (d < 31) return `${Math.round(d)} 天`;
  if (d < 365) return `${(d / 30).toFixed(1)} 个月`;
  return `${(d / 365).toFixed(1)} 年`;
}

function fsrsNextState(prev, rating) {
  if (!FSRS_ENGINE) return { reps: 1, mistakes: 0, intervalDays: 1, dueAt: Date.now() + 86400000, lastReviewAt: Date.now() };
  const card = prev && prev.card ? v3ReviveCard(prev.card) : (prev ? v3CardFromLegacy(prev) : FSRS.createEmptyCard(new Date()));
  const res = FSRS_ENGINE.next(card, new Date(), rating);
  return v3PackRecord(prev, prev?.word, prev?.epId, res.card, rating === 1 ? 1 : (rating >= 3 ? -99 : 0));
}

function rateFsrsCard(rating) {
  const c = srsState.queue[srsState.idx];
  if (!c) return;
  const prev = srsStore[c.key] || { word: c.word, epId: c.epId };
  srsStore[c.key] = { ...fsrsNextState({ ...prev, word: c.word, epId: c.epId }, rating), word: c.word, epId: c.epId, isChunk: !!c.isChunk };
  saveSrsStore();
  v3Log("srs");
  srsState.flipped = false;
  srsState.idx = (srsState.idx + 1) % Math.max(1, srsState.queue.length);
  renderSrsView(); updateProgress();
}

function rateSrsCard(level) { rateFsrsCard(level === 0 ? 1 : level === 1 ? 2 : 3); }

function flagSrsMistake(word, epId) {
  if (!word) return;
  const k = word.toLowerCase();
  const prev = srsStore[k] || { word, epId: epId || state.epId };
  if (FSRS_ENGINE) {
    const res = FSRS_ENGINE.next(v3GetCard(k), new Date(), FSRS.Rating.Again);
    srsStore[k] = { ...v3PackRecord(prev, word, epId || state.epId, res.card, 1), dueAt: Date.now() };
  } else {
    srsStore[k] = { ...prev, word, epId: epId || state.epId, dueAt: Date.now(), mistakes: (prev.mistakes || 0) + 1, intervalDays: 0 };
  }
  saveSrsStore(); updateSrsDueBadge();
}

function v3IsDue(rec, now) { return rec && rec.dueAt && rec.dueAt <= now; }

function updateSrsDueBadge() {
  const now = Date.now();
  const dueCount = Object.values(srsStore).filter(r => v3IsDue(r, now)).length;
  const badge = document.getElementById("srsDueBadge");
  if (badge) badge.textContent = dueCount > 0 ? String(dueCount) : "0";
}

const ANCHOR_WORDS = ["vendor","supplier","budget","cost","savings","contract","risk","audit","approval","SLA","compliance","procurement","TCO","governance","benchmark","margin","leverage","discount","payment terms","renewal","OPEX","CAPEX","ROI","cash flow","forecast","variance","accrual","EBITDA","headcount","tax","FX","RFP","scope","stakeholder"];

function collectSrsDeck(scope) {
  const cards = []; const seen = new Set();
  if ((scope === "soft" || scope === "mistakes") && typeof V46_EXPANSION !== "undefined" && Array.isArray(V46_EXPANSION.soft_expressions)) {
    for (const x of V46_EXPANSION.soft_expressions) {
      const key = "soft:" + x.id;
      if (seen.has(key)) continue; seen.add(key);
      cards.push({ key, word: x.polite, surface: x.polite, epId: x.cat, pos: x.tone || "职场软表达", ipa: "", zh: x.zh, direct: x.direct, isSoft: true, explain: "避免直说（偏生硬）：" + x.direct, extensions: [x.cat], exampleEn: "", exampleZh: "", isChunk: true, isAnchor: false });
    }
    if (scope === "soft") {
      const now = Date.now();
      const rank = c => { const r = srsStore[c.key]; if (!r) return 1; if (v3IsDue(r, now)) return 0; return 2; };
      cards.sort((a, b) => rank(a) - rank(b) || ((srsStore[a.key]?.dueAt || 0) - (srsStore[b.key]?.dueAt || 0)));
      return cards;
    }
  }
  if ((scope === "ops" || scope === "mistakes") && typeof V46_EXPANSION !== "undefined" && Array.isArray(V46_EXPANSION.ops_terms)) {
    for (const x of V46_EXPANSION.ops_terms) {
      const key = "ops:" + x.id;
      if (seen.has(key)) continue; seen.add(key);
      cards.push({ key, word: x.en, surface: x.en, epId: x.cat, pos: "品类运营术语", ipa: x.ipa || "", zh: x.zh, isOps: true, explain: x.zh, extensions: [x.cat], exampleEn: x.exampleEn || "", exampleZh: x.exampleZh || "", isChunk: false, isAnchor: false });
    }
    if (scope === "ops") {
      const now = Date.now();
      const rank = c => { const r = srsStore[c.key]; if (!r) return 1; if (v3IsDue(r, now)) return 0; return 2; };
      cards.sort((a, b) => rank(a) - rank(b) || ((srsStore[a.key]?.dueAt || 0) - (srsStore[b.key]?.dueAt || 0)));
      return cards;
    }
  }
  const eps = (scope === "ep") ? [state.epId] : Object.keys(BUILTIN_SCRIPTS).sort();
  for (const eid of eps) {
    const sc = BUILTIN_SCRIPTS[eid];
    if (!sc || !sc.vocab_details) continue;
    for (const [w, info] of Object.entries(sc.vocab_details)) {
      const isChunk = !!info.is_chunk;
      if (scope === "anchors" && !(info.is_domain && ANCHOR_WORDS.includes(w))) continue;
      if (scope === "all" && !info.is_domain) continue;
      if (scope === "chunks" && !isChunk) continue;
      const key = w.toLowerCase();
      if (seen.has(key)) continue; seen.add(key);
      let exEn = "", exZh = "";
      if (isChunk) {
        const l = (sc.dialogue || []).find(x => x.line_id === info.line_id);
        if (l) { exEn = l.en; exZh = l.zh; }
      } else {
        for (const l of (sc.dialogue || [])) {
          if ((l.domain_words_in_line || l.explained_words || []).includes(w)) { exEn = l.en; exZh = l.zh; break; }
        }
      }
      cards.push({ key, word: w, epId: eid, ipa: info.ipa || "", pos: info.pos || (info.is_domain ? "岗位核心词" : "地道搭配"),
        zh: info.zh || "", explain: info.explain || "", extensions: info.extensions || [], exampleEn: exEn, exampleZh: exZh,
        surface: info.surface || w, isChunk, isAnchor: ANCHOR_WORDS.includes(w) });
    }
  }
  for (const [k, rec] of Object.entries(srsStore)) { // custom cards added via dictionary popup
    if (!rec.custom || seen.has(k)) continue;
    if (scope === "ep" && rec.epId !== state.epId) continue;
    if (scope === "chunks" || scope === "anchors" || scope === "all") continue;
    seen.add(k);
    cards.push({ key: k, word: rec.word, epId: rec.epId, ipa: rec.ipa || "", pos: "查词加入", zh: rec.zh || "", explain: rec.explain || "", extensions: [], exampleEn: rec.exampleEn || "", exampleZh: rec.exampleZh || "", surface: rec.word, isChunk: false, isAnchor: false });
  }
  const now = Date.now();
  if (scope === "mistakes") return cards.filter(c => { const r = srsStore[c.key]; return r && ((r.mistakes || 0) > 0 || v3IsDue(r, now)); })
    .sort((a, b) => (srsStore[a.key].dueAt || 0) - (srsStore[b.key].dueAt || 0));
  const rank = c => { const r = srsStore[c.key]; if (!r) return 1; if (v3IsDue(r, now)) return 0; return 2; };
  cards.sort((a, b) => rank(a) - rank(b) || ((srsStore[a.key]?.dueAt || 0) - (srsStore[b.key]?.dueAt || 0)));
  return cards;
}

window.v3AddCustomCard = function (word) {
  const r = v3LookupWord(word) || { key: word, zh: "", ipa: "", explain: "" };
  const k = r.key.toLowerCase();
  const l = state.script?.dialogue?.[state.lineIdx];
  if (!srsStore[k]) srsStore[k] = { word: r.key, epId: state.epId, custom: true, zh: r.zh, ipa: r.ipa, explain: r.explain, exampleEn: l?.en || "", exampleZh: l?.zh || "", dueAt: Date.now(), reps: 0, mistakes: 0 };
  saveSrsStore(); updateSrsDueBadge();
  document.getElementById("v3DictPop").style.display = "none";
  v3Toast(`已加入词卡：${r.key}`);
};

function v3Toast(msg) {
  const t = document.getElementById("v3Toast"); if (!t) return;
  t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
}

function v3Mask(text, target) {
  if (!text) return "";
  if (text.includes(target)) return V3.esc(text).replace(V3.esc(target), "<u>______</u>");
  const re = v3DomRe(target);
  return V3.esc(text.replace(re, "\u0000")).replace(/\u0000/g, "<u>______</u>");
}

function renderSrsView() {
  srsState.queue = collectSrsDeck(srsState.scope);
  if (srsState.idx >= srsState.queue.length) srsState.idx = 0;
  const now = Date.now();
  const recs = Object.values(srsStore);
  const due = recs.filter(r => v3IsDue(r, now)).length;
  const mastered = v3MasteredCount();
  const withCard = recs.filter(r => r.card);
  const avgS = withCard.length ? (withCard.reduce((a, r) => a + (r.card.stability || 0), 0) / withCard.length).toFixed(1) : "--";
  document.getElementById("srsStatsBar").innerHTML = `
    <span class="srs-stat-pill">当前卡组：<b>${srsState.queue.length}</b> 张</span>
    <span class="srs-stat-pill">今日到期：<b>${due}</b></span>
    <span class="srs-stat-pill">进入长期复习：<b>${mastered}</b> / ${TOTAL_TARGETS}</span>
    <span class="srs-stat-pill" title="算法：ts-fsrs 6.0.1（MIT），目标记忆保持率 90%">FSRS-6 平均稳定度：<b>${avgS} 天</b></span>`;
  const deckNames = { ep: "本集词卡", anchors: "CFO/采购高频锚点", all: "全剧 400 岗位词", chunks: "地道搭配", soft: "职场软表达", ops: "品类运营术语", mistakes: "错题与待复习" };
  const deckEl = document.getElementById("srsCurrentDeckLabel");
  const metaEl = document.getElementById("srsCompactMeta");
  if (deckEl) deckEl.textContent = deckNames[srsState.scope] || "当前词卡";
  if (metaEl) metaEl.textContent = `今日到期 ${due} · 共 ${srsState.queue.length} 张`;
  const box = document.getElementById("srsCardBox"), rateBar = document.getElementById("srsRateBar");
  if (!srsState.queue.length) { box.innerHTML = `<div class="empty-state">这个卡组暂时没有卡片。可以切到「本集词卡」或「地道搭配」开始。</div>`; rateBar.style.display = "none"; return; }
  const c = srsState.queue[srsState.idx];
  const rec = srsStore[c.key];
  const stName = ["新卡", "学习中", "复习中", "重新学习"];
  const statusTag = !rec ? "新卡" : `${stName[rec.card?.state ?? 1] || "复习中"}${(rec.mistakes || 0) > 0 ? ` · 错 ${rec.mistakes} 次` : ""}${v3IsDue(rec, now) ? " · 已到期" : ` · ${v3FmtInterval(rec.dueAt - now)}后到期`}`;
  const target = c.isChunk ? c.surface : c.word;
  if (!srsState.flipped) {
    box.innerHTML = `
      <div class="srs-card-meta"><span>${c.epId} · ${V3.esc(c.pos)} · ${statusTag}</span><span>${srsState.idx + 1} / ${srsState.queue.length}</span></div>
      <div>
        <div class="srs-front-zh">${V3.esc(c.zh)}</div>
        ${c.isSoft && c.direct ? `<div class="v46-srs-direct"><span class="v46-direct-label">避免直说</span><span class="v46-direct-txt">${V3.esc(c.direct)}</span></div>` : ""}
        ${c.exampleEn ? `<div class="srs-front-hint">语境：${v3Mask(c.exampleEn, target)}<br><span class="txt-muted">${V3.esc(c.exampleZh)}</span></div>` : ""}
        <div class="txt-muted" style="margin-top:8px;">${c.isSoft ? "先在心里组织一句更委婉、专业且坚定的表达，再翻卡。" : "先在心里说出英文，再翻卡。"}</div>
      </div>
      <div style="display:flex;justify-content:center;gap:10px;margin-top:16px;">
        <button class="btn primary" onclick="event.stopPropagation();flipSrsCard()">翻卡看答案</button>
      </div>`;
    rateBar.style.display = "none";
  } else {
    const exts = (c.extensions || []).map(x => `<span class="we-ext-chip">${V3.esc(x)}</span>`).join("");
    box.innerHTML = `
      <div class="srs-card-meta"><span>${c.epId} · ${V3.esc(c.pos)} · ${statusTag}</span>
        <button class="btn btn-speak" onclick="event.stopPropagation();speakWord('${V3.jsq(target)}')">${SPEAK_ICO}<span>朗读</span></button></div>
      <div>
        <div class="srs-back-word ${c.isSoft ? 'v46-soft-word' : ''}">${V3.esc(target)}</div>
        <div class="srs-back-ipa">${c.ipa ? `${V3.esc(c.ipa)} · ` : ""}${V3.esc(c.zh)}</div>
        <div class="srs-back-explain">
          <div>${V3.esc(c.explain)}</div>
          ${c.exampleEn ? `<div class="txt-accent" style="margin-top:8px;">原剧例句：${V3.esc(c.exampleEn)}</div><div class="txt-muted">${V3.esc(c.exampleZh)}</div>` : ""}
          ${exts ? `<div class="we-ext-box" style="margin-top:8px;"><span class="we-ext-label">${c.isChunk ? "也可以说" : "延伸搭配"}:</span>${exts}</div>` : ""}
        </div>
      </div>`;
    // interval preview from the real scheduler
    if (FSRS_ENGINE) {
      const pv = FSRS_ENGINE.repeat(v3GetCard(c.key), new Date());
      const lab = [null, ["忘了", "Again"], ["模糊", "Hard"], ["记得", "Good"], ["秒懂", "Easy"]];
      const cls = [null, "forgot", "hard", "easy", "easy"];
      rateBar.innerHTML = [1, 2, 3, 4].map(g => `<button class="srs-rate-btn ${g === 4 ? 'easy-blue' : cls[g]}" onclick="rateFsrsCard(${g})">${lab[g][0]} (${lab[g][1]})<span class="srs-rate-sub">下次：${v3FmtInterval(new Date(pv[g].card.due).getTime() - now)}后</span></button>`).join("");
    }
    rateBar.style.display = "grid";
  }
  updateSrsDueBadge();
}

document.addEventListener("keydown", (e) => {
  if (!document.getElementById("tab-srs").classList.contains("active")) return;
  if (/input|textarea|select/i.test(e.target.tagName)) return;
  if (["1", "2", "3", "4"].includes(e.key) && srsState.flipped) { e.preventDefault(); e.stopImmediatePropagation(); rateFsrsCard(Number(e.key)); }
  else if (e.key === "Enter") { e.preventDefault(); flipSrsCard(); }
}, true);

function exportAnkiCsv(allEpisodes) {
  const deck = [...collectSrsDeck(allEpisodes ? "all" : "ep"), ...(allEpisodes ? collectSrsDeck("chunks") : [])];
  const escCsv = s => '"' + String(s || "").replace(/"/g, '""') + '"';
  const rows = [["Front", "Back", "Tags"]];
  for (const c of deck) {
    const t = c.isChunk ? c.surface : c.word;
    rows.push([`${c.zh}${c.exampleZh ? "｜" + c.exampleZh : ""}`, `${t} ${c.ipa} — ${c.explain}${c.exampleEn ? "｜例句：" + c.exampleEn : ""}${c.extensions.length ? "｜" + c.extensions.join(" / ") : ""}`, `GlobalProcurement ${c.epId} ${c.isChunk ? "Chunk" : "DomainTerm"}`]);
  }
  const blob = new Blob(["﻿" + rows.map(r => r.map(escCsv).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = allEpisodes ? "Global_Procurement_v3_All_Cards.csv" : `Global_Procurement_v3_${state.epId}_Cards.csv`;
  document.body.appendChild(a); a.click(); a.remove();
}

const K_AUDIO_BASE = "gpe_v3_audio_base";

const v3Audio = { urls: {}, el: new Audio(), db: null, count: 0, gen: 0 };

/* v4.7.5: one voice at a time. Every new playback (or a pause) bumps v3Audio.gen,
   so callbacks from an older clip or utterance (play() promise rejected with AbortError
   when the src changes, cancelled speech firing onerror, etc.) are ignored instead of
   starting the computer voice for the previous line. */
function v3IsAbortErr(err) { return !!err && (err.name === "AbortError" || /abort|interrupt/i.test(String(err.message || ""))); }
function v3StopOtherAudio() {
  if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  if (typeof window.v4StopWordAudio === "function") window.v4StopWordAudio();
}

function v3IdbOpen() {
  return new Promise((res) => {
    if (!("indexedDB" in window)) return res(null);
    const r = indexedDB.open("gpe_v3_audio", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("clips");
    r.onsuccess = () => res(r.result); r.onerror = () => res(null);
  });
}

function v3ClipKey(epId, line, slow) {
  const n = String(line.line_id || "").match(/(\d+)$/);
  const num = n ? n[1].padStart(3, "0") : "000";
  return `${epId}_L${num}${slow ? "_slow" : ""}`;
}

function v3HasAudio(epId, line) { return !!(line && (v3Audio.urls[v3ClipKey(epId, line)] || localStorage.getItem(K_AUDIO_BASE))); }

function v3ClipUrl(epId, line, slow) {
  const k = v3ClipKey(epId, line, slow);
  if (v3Audio.urls[k]) return v3Audio.urls[k];
  if (slow && v3Audio.urls[v3ClipKey(epId, line, false)]) return null; // slow clip missing: caller slows normal clip
  const base = localStorage.getItem(K_AUDIO_BASE);
  if (base) return `${base.replace(/\/$/, "")}/${epId}/${k}.mp3`;
  return null;
}

async function v3LoadAudioFiles(fileList) {
  const files = [...fileList].filter(f => /^EP\d{2}_L\d{3}(_slow)?\.(mp3|m4a|ogg|wav)$/i.test(f.name));
  if (!v3Audio.db) v3Audio.db = await v3IdbOpen();
  let n = 0;
  for (const f of files) {
    const k = f.name.replace(/\.[a-z0-9]+$/i, "");
    v3Audio.urls[k] = URL.createObjectURL(f); n++;
    if (v3Audio.db) { try { v3Audio.db.transaction("clips", "readwrite").objectStore("clips").put(f, k); } catch (e) {} }
  }
  v3Audio.count = Object.keys(v3Audio.urls).length;
  v3RenderAudioStatus();
  renderScriptList();
  return n;
}

async function v3RestoreAudio() {
  v3Audio.db = await v3IdbOpen();
  if (!v3Audio.db) return;
  const st = v3Audio.db.transaction("clips", "readonly").objectStore("clips");
  const req = st.openCursor();
  req.onsuccess = () => {
    const cur = req.result;
    if (cur) { v3Audio.urls[cur.key] = URL.createObjectURL(cur.value); cur.continue(); }
    else { v3Audio.count = Object.keys(v3Audio.urls).length; v3RenderAudioStatus(); if (v3Audio.count) renderScriptList(); }
  };
}

async function v3ClearAudio() {
  Object.values(v3Audio.urls).forEach(u => URL.revokeObjectURL(u));
  v3Audio.urls = {}; v3Audio.count = 0;
  if (v3Audio.db) v3Audio.db.transaction("clips", "readwrite").objectStore("clips").clear();
  v3RenderAudioStatus(); renderScriptList();
}

function v3RenderAudioStatus() {
  const el = document.getElementById("v3AudioStatus"); if (!el) return;
  const base = localStorage.getItem(K_AUDIO_BASE);
  const eps = new Set(Object.keys(v3Audio.urls).map(k => k.slice(0, 4)));
  el.innerHTML = v3Audio.count ? `已载入 <b>${v3Audio.count}</b> 段神经语音（覆盖 ${eps.size} 集），没有音频的句子自动用浏览器朗读。`
    : base ? `按地址加载：${V3.esc(base)}/EPxx/EPxx_L001.mp3` : `还没有载入神经语音，目前用浏览器自带朗读（音色因设备而异）。`;
}

function v3PlayClip(epId, line, slow, onEnd) {
  let url = v3ClipUrl(epId, line, slow), rate = 1;
  if (!url && slow) { url = v3ClipUrl(epId, line, false); rate = 0.8; }
  if (!url) return false;
  const a = v3Audio.el;
  const g = ++v3Audio.gen; const live = () => g === v3Audio.gen;
  a.onended = null; a.onerror = null; a.pause();
  v3StopOtherAudio();
  a.src = url; a.playbackRate = rate;
  let done = false; const fin = () => { if (done || !live()) return; done = true; onEnd && onEnd(); };
  const fallback = () => { if (done || !live()) return; done = true; v3SpeakTts(line, slow ? 0.78 : 0.96, onEnd); };
  a.onended = fin;
  a.onerror = fallback; // the MP3 really failed to load: only then use the computer voice
  const p = a.play();
  if (p && p.catch) p.catch((err) => {
    if (done || !live() || v3IsAbortErr(err)) return; // superseded by a newer line / paused: stay silent
    if (err && err.name === "NotAllowedError") { done = true; pausePlayback(); return; } // autoplay blocked: wait for the next tap
    fallback();
  });
  return true;
}

function v3SpeakTts(line, rate, onEnd) {
  if (!("speechSynthesis" in window)) { setTimeout(() => onEnd && onEnd(), 2500); return; }
  window.speechSynthesis.cancel();
  const g = ++v3Audio.gen; let ttsDone = false;
  const ttsFin = () => { if (ttsDone || g !== v3Audio.gen) return; ttsDone = true; onEnd && onEnd(); };
  const utt = new SpeechSynthesisUtterance(line.en);
  const cMeta = CAST_META.find(c => c.name === line.speaker) || CAST_META[0];
  utt.lang = cMeta.lang;
  const voices = window.speechSynthesis.getVoices();
  const v = voices.find(x => x.lang === cMeta.lang) || voices.find(x => x.lang.startsWith("en"));
  if (v) utt.voice = v;
  utt.rate = rate;
  utt.onend = ttsFin; utt.onerror = ttsFin;
  window.speechSynthesis.speak(utt);
}

function v3SpeakLine(line, slow, onEnd) {
  if (!v3PlayClip(state.epId, line, slow, onEnd)) v3SpeakTts(line, slow ? 0.78 : 0.96, onEnd);
}

function pausePlayback() { v3Audio.gen++; try { v3Audio.el.pause(); v3Audio.el.onended = null; v3Audio.el.onerror = null; } catch (e) {} if (typeof window.v4StopWordAudio === "function") window.v4StopWordAudio(); pausePlaybackBase(); }

function speakCurrentLine() {
  const lines = state.script?.dialogue || [];
  if (!lines.length || !state.isPlaying) { pausePlayback(); return; }
  state.maxReachedLine = Math.max(state.maxReachedLine, state.lineIdx);
  renderStage(); renderLiveVocabFeed();
  const line = lines[state.lineIdx];
  const advance = () => {
    if (!state.isPlaying) return;
    if (!state.loopOne) {
      if (state.lineIdx < lines.length - 1) state.lineIdx += 1;
      else { v3Log("episode_play"); onEpisodeCompleted(); return; }
    }
    state.timer = setTimeout(speakCurrentLine, state.audioMode === "shadow" ? 1500 : 380);
  };
  if (state.audioMode === "roleplay" && line.speaker === "Alex") {
    state.timer = setTimeout(advance, Math.max(2400, line.en.split(/\s+/).length * 420));
    return;
  }
  v3SpeakLine(line, state.audioMode === "shadow", advance);
}

function speakDictationLine(rate) {
  const item = dictState.items[dictState.idx]; if (!item) return;
  pausePlayback(); v3SpeakLine(item.line, rate < 1, null);
}

function speakEwLine(rate) {
  const lines = state.script?.dialogue || [];
  const line = lines[dictState.idx % Math.max(1, lines.length)]; if (!line) return;
  pausePlayback(); v3SpeakLine(line, rate < 1, null);
}

function buildDictationItems() {
  const sc = state.script; if (!sc?.dialogue) return [];
  const vd = sc.vocab_details || {};
  const domainPool = Object.keys(vd).filter(k => vd[k].is_domain);
  const chunkPool = Object.keys(vd).filter(k => vd[k].is_chunk).map(k => vd[k].surface).filter(Boolean);
  const r = V3.rng(sc.episode_id.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const items = [];
  for (const line of sc.dialogue) {
    let target = null, exactForm = null, blanked = null, pool = domainPool;
    for (const w of (line.domain_words_in_line || [])) {
      const m = line.en.match(new RegExp(v3DomRe(w).source, "i"));
      if (m) { target = w; exactForm = m[0]; blanked = line.en.replace(m[0], "______"); break; }
    }
    if (!target) {
      for (const c of (line.chunks_in_line || [])) {
        const s = vd[c]?.surface;
        if (s && line.en.includes(s) && s.split(/\s+/).length <= 4) { target = c; exactForm = s; blanked = line.en.replace(s, "______"); pool = chunkPool.filter(x => x.split(/\s+/).length <= 4); break; }
      }
    }
    if (!target) continue;
    const distract = V3.shuffle(pool.filter(x => x.toLowerCase() !== exactForm.toLowerCase() && x.toLowerCase() !== target.toLowerCase()), r).slice(0, 3);
    items.push({ line, target, exactForm, blanked, options: V3.shuffle([exactForm, ...distract], r) });
  }
  return items;
}

function handleDictResult(isRight, userVal) { const first = !dictState.answered; handleDictResultBase(isRight, userVal); if (first) v3Log("dictation"); }

function submitEwSentence() { submitEwSentenceBase(); v3Log("dictation"); }

const V3_CONTRACT = { "i'm": "i am", "we're": "we are", "you're": "you are", "they're": "they are", "it's": "it is", "that's": "that is", "there's": "there is",
  "what's": "what is", "let's": "let us", "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "cannot", "won't": "will not", "isn't": "is not",
  "aren't": "are not", "wasn't": "was not", "weren't": "were not", "haven't": "have not", "hasn't": "has not", "shouldn't": "should not", "wouldn't": "would not",
  "couldn't": "could not", "we've": "we have", "i've": "i have", "you've": "you have", "we'll": "we will", "i'll": "i will", "you'll": "you will", "it'll": "it will",
  "we'd": "we would", "i'd": "i would", "you'd": "you would", "here's": "here is", "who's": "who is", "he's": "he is", "she's": "she is" };

const V3_NUM = { "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten" };

function v3Norm(text) {
  return text.toLowerCase().replace(/[’]/g, "'").replace(/%/g, " percent").replace(/[^a-z0-9'\s-]/g, " ").replace(/-/g, " ")
    .split(/\s+/).filter(Boolean).flatMap(w => (V3_CONTRACT[w] || V3_NUM[w] || w).split(" "));
}

function v3Align(refText, hypText) {
  const ref = v3Norm(refText), hyp = v3Norm(hypText);
  const n = ref.length, m = hyp.length;
  const d = Array.from({ length: n + 1 }, (_, i) => { const row = new Array(m + 1).fill(0); row[0] = i; return row; });
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (ref[i - 1] === hyp[j - 1] ? 0 : 1));
  const ops = []; let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (ref[i - 1] === hyp[j - 1] ? 0 : 1)) { ops.unshift(ref[i - 1] === hyp[j - 1] ? { t: "ok", r: ref[i - 1] } : { t: "sub", r: ref[i - 1], h: hyp[j - 1] }); i--; j--; }
    else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { ops.unshift({ t: "del", r: ref[i - 1] }); i--; }
    else { ops.unshift({ t: "ins", h: hyp[j - 1] }); j--; }
  }
  const ok = ops.filter(o => o.t === "ok").length;
  const wer = n ? (d[n][m] / n) : 1;
  return { ops, ok, n, score: Math.max(0, Math.round((1 - Math.min(1, wer)) * 100)) };
}

function v3AlignHtml(al) {
  return al.ops.map(o => o.t === "ok" ? `<span class="diff-ok">${V3.esc(o.r)}</span>`
    : o.t === "sub" ? `<span class="diff-sub" title="你说成了：${V3.esc(o.h)}">${V3.esc(o.r)}<sup>${V3.esc(o.h)}</sup></span>`
    : o.t === "del" ? `<span class="diff-miss" title="漏读">${V3.esc(o.r)}</span>`
    : `<span class="diff-ins" title="多读">+${V3.esc(o.h)}</span>`).join(" ");
}

spkState.blob = null;

spkState.azure = null;

spkState.azureBusy = false;

spkState.align = null;

const K_AZURE = "gpe_azure_speech_v3";

function renderSpeakingView() {
  const lines = state.script?.dialogue || [];
  const onlyAlex = !!spkState.onlyAlex;
  const pool = onlyAlex ? lines.map((l, i) => [l, i]).filter(x => x[0].speaker === "Alex") : lines.map((l, i) => [l, i]);
  document.getElementById("spkHeaderTitle").textContent = `开口跟读 · ${state.epId}（${onlyAlex ? "只练 Alex 的台词" : "全部台词"} ${pool.length} 句）`;
  const avg = spkState.scores.length ? Math.round(spkState.scores.reduce((a, b) => a + b, 0) / spkState.scores.length) : "--";
  document.getElementById("spkAvgPill").textContent = `本轮识别对齐均分：${avg}`;
  const stage = document.getElementById("spkStage");
  if (!pool.length) { stage.innerHTML = `<div class="empty-state">本集暂无台词。</div>`; return; }
  const [line, li] = pool[spkState.idx % pool.length];
  const prev = li > 0 ? lines[li - 1] : null;
  let diff = "";
  if (spkState.transcript && spkState.align) {
    const al = spkState.align;
    diff = `<div class="diff-box">
      <div class="txt-muted" style="margin-bottom:6px;">识别对齐分 <b class="${al.score >= 80 ? 'txt-emerald' : 'txt-amber'}">${al.score}</b>（按顺序逐词比对，${al.ok}/${al.n} 词对上；这是语音识别结果，不是发音评测）</div>
      <div class="txt-muted" style="margin-bottom:6px;">识别到："${V3.esc(spkState.transcript)}"</div>
      <div>${v3AlignHtml(al)}</div>
      <div class="diff-legend"><span class="diff-ok">对</span> <span class="diff-sub">说错<sup>实际</sup></span> <span class="diff-miss">漏读</span> <span class="diff-ins">+多读</span></div></div>`;
  }
  let az = "";
  if (spkState.azureBusy) az = `<div class="diff-box">正在请微软发音评测打分…</div>`;
  else if (spkState.azure) {
    const a = spkState.azure;
    if (a.error) az = `<div class="diff-box" style="border-color:rgba(244,63,94,.5)">发音评测没成功：${V3.esc(a.error)}</div>`;
    else az = `<div class="diff-box"><div style="font-weight:700;color:var(--gold);margin-bottom:6px;">微软发音评测（你自己的 Azure Key）</div>
      <div class="az-grid">${[["总分", a.pron], ["准确度", a.acc], ["流利度", a.flu], ["完整度", a.comp], ["韵律", a.pros]].map(x => `<div><b>${x[1] == null ? "--" : Math.round(x[1])}</b><span>${x[0]}</span></div>`).join("")}</div>
      <div style="margin-top:6px;">${(a.words || []).map(w => `<span class="${w.err && w.err !== "None" ? "diff-miss" : (w.acc < 60 ? "diff-sub" : "diff-ok")}" title="${V3.esc(w.err || "")} 准确度 ${Math.round(w.acc || 0)}">${V3.esc(w.w)}<sup>${Math.round(w.acc || 0)}</sup></span>`).join(" ")}</div></div>`;
  }
  const hasAz = !!V3.load(K_AZURE, null)?.key;
  stage.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <span class="speaker-pill">${line.speaker} · 第 ${(spkState.idx % pool.length) + 1} / ${pool.length} 句</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <label class="v3-check"><input type="checkbox" ${onlyAlex ? "checked" : ""} onchange="spkState.onlyAlex=this.checked;spkState.idx=0;v3SpkReset();renderSpeakingView()"> 只练 Alex（剧本角色扮演）</label>
        <button class="btn btn-speak" onclick="v3SpeakLine(v3SpkLine(),false,null)">${SPEAK_ICO}<span>听示范</span></button>
        <button class="btn" onclick="v3SpeakLine(v3SpkLine(),true,null)">${SPEAK_ICO}<span>慢速示范</span></button>
      </div>
    </div>
    ${onlyAlex && prev ? `<div class="v3-cue">${V3.esc(prev.speaker)} 说：${V3.esc(prev.en)} <button class="btn btn-speak" style="padding:3px 9px;min-height:24px;font-size:11px;" onclick="v3SpeakLine(state.script.dialogue[${li - 1}],false,null)">${SPEAK_ICO}<span>听上句</span></button><br><span>轮到你（Alex）接话：</span></div>` : ""}
    <div class="spk-target-en">${v3Decorate(line.en, (line.domain_words_in_line || []), line)}</div>
    <div class="spk-target-zh">${V3.esc(line.zh)}</div>
    <div class="spk-controls">
      <button class="btn primary ${spkState.isListening ? "rec-active" : ""}" onclick="toggleSpeechEval()">${spkState.isListening ? "正在听… 点击停止" : "开始跟读"}</button>
      ${spkState.audioUrl ? `<audio controls src="${spkState.audioUrl}" style="height:34px;max-width:240px;"></audio>` : ""}
      ${spkState.blob ? `<button class="btn ${hasAz ? "emerald" : ""}" onclick="v3AzureAssess()" title="${hasAz ? "" : "需要你自己的 Azure 语音 Key，在下方设置"}">发音评测${hasAz ? "" : "（未设置 Key）"}</button>` : ""}
    </div>
    ${diff}${az}
    <div style="display:flex;justify-content:space-between;margin-top:16px;">
      <button class="btn" onclick="spkState.idx=(spkState.idx-1+${pool.length})%${pool.length};v3SpkReset();renderSpeakingView()">上一句</button>
      <button class="btn emerald" onclick="spkState.idx=(spkState.idx+1)%${pool.length};v3SpkReset();renderSpeakingView()">下一句</button>
    </div>`;
}

function v3SpkLine() {
  const lines = state.script?.dialogue || [];
  const pool = spkState.onlyAlex ? lines.filter(l => l.speaker === "Alex") : lines;
  return pool[spkState.idx % Math.max(1, pool.length)];
}

function v3SpkReset() { spkState.transcript = ""; spkState.audioUrl = ""; spkState.blob = null; spkState.azure = null; spkState.align = null; }

function toggleSpeechEval() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (spkState.isListening) {
    try { activeRecognition && activeRecognition.stop(); } catch (e) {}
    if (spkState.mediaRecorder && spkState.mediaRecorder.state === "recording") spkState.mediaRecorder.stop();
    spkState.isListening = false; renderSpeakingView(); return;
  }
  pausePlayback(); v3SpkReset(); spkState.isListening = true; renderSpeakingView();
  const line = v3SpkLine();
  if (navigator.mediaDevices?.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      spkState.chunks = [];
      const mr = new MediaRecorder(stream); spkState.mediaRecorder = mr;
      mr.ondataavailable = e => { if (e.data.size > 0) spkState.chunks.push(e.data); };
      mr.onstop = () => {
        spkState.blob = new Blob(spkState.chunks, { type: mr.mimeType || "audio/webm" });
        spkState.audioUrl = URL.createObjectURL(spkState.blob);
        stream.getTracks().forEach(t => t.stop()); renderSpeakingView();
      };
      mr.start();
      if (!SpeechRec) setTimeout(() => { if (mr.state === "recording") { mr.stop(); spkState.isListening = false; } }, Math.max(4000, line.en.split(/\s+/).length * 600));
    }).catch(() => {});
  }
  if (!SpeechRec) { v3Toast("这个浏览器没有语音识别，只录音；可以用 Azure 发音评测打分"); return; }
  const rec = new SpeechRec(); activeRecognition = rec;
  rec.lang = "en-US"; rec.interimResults = false; rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    const text = e.results[0][0].transcript;
    spkState.transcript = text;
    spkState.align = v3Align(line.en, text);
    spkState.scores.push(spkState.align.score);
    spkState.align.ops.filter(o => o.t !== "ok" && o.r && o.r.length >= 4).forEach(o => {
      const dw = (line.domain_words_in_line || []).find(w => w.toLowerCase().split(/[-\s]/).includes(o.r));
      if (dw) flagSrsMistake(dw, state.epId);
    });
    const hist = V3.load(K_SPKHIST, []); hist.push({ t: Date.now(), ep: state.epId, line: line.line_id, s: spkState.align.score }); V3.store(K_SPKHIST, hist.slice(-2000));
    v3Log("speaking");
  };
  rec.onerror = () => { spkState.isListening = false; renderSpeakingView(); };
  rec.onend = () => { spkState.isListening = false; if (spkState.mediaRecorder?.state === "recording") spkState.mediaRecorder.stop(); renderSpeakingView(); };
  rec.start();
}

async function v3ToWav16k(blob) {
  const buf = await blob.arrayBuffer();
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const dec = await ctx.decodeAudioData(buf); ctx.close && ctx.close();
  const len = Math.ceil(dec.duration * 16000);
  const off = new OfflineAudioContext(1, len, 16000);
  const src = off.createBufferSource(); src.buffer = dec; src.connect(off.destination); src.start();
  const out = await off.startRendering();
  const pcm = out.getChannelData(0);
  const ab = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(ab);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) { const s = Math.max(-1, Math.min(1, pcm[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return new Blob([ab], { type: "audio/wav" });
}

async function v3AzureAssessBlob(blob, refText) {
  const cfg = V3.load(K_AZURE, null);
  if (!cfg?.key || !cfg?.region) throw new Error("还没有设置 Azure 语音 Key 和区域");
  const wav = await v3ToWav16k(blob);
  const pa = btoa(unescape(encodeURIComponent(JSON.stringify({ ReferenceText: refText, GradingSystem: "HundredMark", Granularity: "Phoneme", Dimension: "Comprehensive", EnableMiscue: "True", EnableProsodyAssessment: "True" }))));
  const url = `https://${encodeURIComponent(cfg.region)}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`;
  const r = await fetch(url, { method: "POST", headers: { "Ocp-Apim-Subscription-Key": cfg.key, "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000", "Accept": "application/json", "Pronunciation-Assessment": pa }, body: wav });
  if (!r.ok) throw new Error(`Azure 返回 ${r.status}`);
  const j = await r.json();
  const nb = j.NBest?.[0];
  if (!nb) throw new Error(j.RecognitionStatus || "没有识别结果");
  const g = (o, k) => o?.[k] ?? o?.PronunciationAssessment?.[k];
  return { pron: g(nb, "PronScore"), acc: g(nb, "AccuracyScore"), flu: g(nb, "FluencyScore"), comp: g(nb, "CompletenessScore"), pros: g(nb, "ProsodyScore"),
    words: (nb.Words || []).map(w => ({ w: w.Word, acc: g(w, "AccuracyScore"), err: g(w, "ErrorType") })) };
}

window.v3AzureAssess = async function () {
  if (!V3.load(K_AZURE, null)?.key) { v3Toast("先在下方「AI 与评测设置」填你自己的 Azure 语音 Key 和区域"); document.getElementById("v3AzKey")?.focus(); return; }
  spkState.azureBusy = true; renderSpeakingView();
  try { spkState.azure = await v3AzureAssessBlob(spkState.blob, v3SpkLine().en); }
  catch (e) { spkState.azure = { error: e.message }; }
  spkState.azureBusy = false; renderSpeakingView();
};

const K_GEM_MODEL = "gpe_gemini_model_v3";

function v3GemKey() { return (document.getElementById("byokKeyInput")?.value || localStorage.getItem(BYOK_KEY_STORAGE) || "").trim(); }

async function v3Gemini(contents, systemText) {
  const key = v3GemKey();
  if (!key) throw new Error("还没有填你自己的 Gemini API Key（在「设置」里）");
  const model = (localStorage.getItem(K_GEM_MODEL) || "gemini-2.5-flash").trim();
  const body = { contents };
  if (systemText) body.system_instruction = { parts: [{ text: systemText }] };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body) });
  if (!r.ok) { let m = ""; try { m = (await r.json()).error?.message || ""; } catch (e) {} throw new Error(`Gemini 返回 ${r.status} ${m}`.trim()); }
  const j = await r.json();
  return (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
}

function callGeminiByok(promptText) { return v3Gemini([{ role: "user", parts: [{ text: promptText }] }]); }

const v3Rp = { persona: "Sarah", history: [], listening: false, rec: null };

const V3_PERSONAS = {
  Sarah: "Sarah, the overseas CFO (British English). Direct, numbers-driven, cares about budget, cash flow, audit trail and verified savings.",
  Marcus: "Marcus, enterprise sales director at a large SaaS vendor (Australian English). Charming but pushes renewals, upsells and price uplifts; resists discounts.",
  Priya: "Priya, the internal IT architect and compliance adviser (Singapore English). Precise about security, data residency, SLAs and architecture fit.",
  Kenji: "Kenji, APAC hardware and cloud delivery director at a supplier. Calm and polite, but delivery dates slip; negotiates buffers and escalation.",
  Elena: "Elena, a European outsourcing challenger vendor bidding in an RFP (Irish English). Sharp, offers alternatives, tests the buyer's fairness and scope."
};

function v3RpSystem() {
  const sc = state.script;
  const chunks = (sc.chunks || []).slice(0, 18).map(c => c.surface).join("; ");
  return `You are role-playing ${V3_PERSONAS[v3Rp.persona]}
The learner plays Alex, a Global Procurement Manager. Scene: ${sc.title_en} — ${sc.summary_zh}
Key terms in play: ${(sc.vocab_meta?.domain_words || []).join(", ")}. Useful phrases the learner is practising: ${chunks}.
Rules: stay in character; speak natural spoken business English, B2 level, 1-3 sentences and at most 45 words per turn; push back realistically so Alex must negotiate or explain; never switch to teaching mode during the role-play.
Output format, exactly two lines:
EN: <your spoken line>
ZH: <a short Chinese translation>`;
}

function v3RpAppend(role, html) { appendAiMsg(role, html); }

function v3RpSpeak(text) {
  if (!("speechSynthesis" in window)) return;
  const meta = CAST_META.find(c => c.name === v3Rp.persona) || CAST_META[0];
  v3SpeakTts({ en: text, speaker: meta.name }, 0.96, null);
}

function v3RpParse(txt) {
  const en = (txt.match(/EN:\s*(.+)/i) || [])[1] || txt.split("\n")[0];
  const zh = (txt.match(/ZH:\s*(.+)/i) || [])[1] || "";
  return { en: en.trim(), zh: zh.trim() };
}

window.v3RpStart = async function () {
  v3Rp.persona = document.getElementById("v3RpPersona").value;
  v3Rp.history = [{ role: "user", parts: [{ text: "Start the meeting with your opening line to Alex." }] }];
  document.getElementById("aiChatLog").innerHTML = "";
  v3RpAppend("bot", `<b>${v3Rp.persona}:</b> 正在开场…`);
  try {
    const txt = await v3Gemini(v3Rp.history, v3RpSystem());
    v3Rp.history.push({ role: "model", parts: [{ text: txt }] });
    const p = v3RpParse(txt);
    document.getElementById("aiChatLog").lastChild.innerHTML = `<b>${v3Rp.persona}:</b> ${V3.esc(p.en)}<br><span class="ai-zh">${V3.esc(p.zh)}</span>`;
    v3RpSpeak(p.en);
  } catch (e) { v3RpAppend("bot", `<b>没连上：</b>${V3.esc(e.message)}`); }
};

async function sendByokReply() {
  const inp = document.getElementById("aiUserReply");
  const text = inp.value.trim(); if (!text) return;
  if (!v3Rp.history.length) { v3Toast("先点「开始角色扮演」"); return; }
  inp.value = "";
  v3RpAppend("user", `<b>Alex（你）:</b> ${V3.esc(text)}`);
  v3Rp.history.push({ role: "user", parts: [{ text }] });
  v3Log("roleplay");
  try {
    const txt = await v3Gemini(v3Rp.history, v3RpSystem());
    v3Rp.history.push({ role: "model", parts: [{ text: txt }] });
    const p = v3RpParse(txt);
    v3RpAppend("bot", `<b>${v3Rp.persona}:</b> ${V3.esc(p.en)}<br><span class="ai-zh">${V3.esc(p.zh)}</span>`);
    v3RpSpeak(p.en);
  } catch (e) { v3RpAppend("bot", `<b>没连上：</b>${V3.esc(e.message)}`); }
}

window.v3RpMic = function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { v3Toast("这个浏览器没有语音识别，请直接打字"); return; }
  if (v3Rp.listening && v3Rp.rec) { v3Rp.rec.stop(); return; }
  const r = new SR(); v3Rp.rec = r; r.lang = "en-US"; r.interimResults = true;
  const inp = document.getElementById("aiUserReply"); const btn = document.getElementById("v3RpMicBtn");
  r.onresult = e => { inp.value = [...e.results].map(x => x[0].transcript).join(" "); };
  r.onend = () => { v3Rp.listening = false; btn.textContent = "说话输入"; btn.classList.remove("rec-active"); if (inp.value.trim() && document.getElementById("v3RpAutoSend").checked) sendByokReply(); };
  r.onerror = () => { v3Rp.listening = false; btn.textContent = "说话输入"; btn.classList.remove("rec-active"); };
  v3Rp.listening = true; btn.textContent = "正在听… 点击结束"; btn.classList.add("rec-active"); window.speechSynthesis && window.speechSynthesis.cancel(); r.start();
};

window.v3RpDebrief = async function () {
  const turns = v3Rp.history.filter((h, i) => i > 0).map(h => `${h.role === "model" ? v3Rp.persona : "Alex"}: ${h.role === "model" ? v3RpParse(h.parts[0].text).en : h.parts[0].text}`).join("\n");
  if (!turns.includes("Alex:")) { v3Toast("你还没说话，先练几轮"); return; }
  v3RpAppend("bot", "<b>教练：</b>正在复盘…");
  try {
    const txt = await v3Gemini([{ role: "user", parts: [{ text: `Here is a role-play transcript between ${v3Rp.persona} and Alex (a Chinese Global Procurement Manager practising business English):\n${turns}\n\n用中文复盘 Alex 的表现：\n1) 四项各打 0-10 分：表达清楚、商务语气、谈判/专业逻辑、语法用词，并给总分；\n2) 挑 Alex 说得最需要改的 3 句，每句给出原句、问题、更地道的说法（英文，口语化，不超过 25 词）；\n3) 列出 Alex 本可以用上的 3 个地道说法（从本集练习短语里挑）。\n简洁，不要客套。` }] }]);
    document.getElementById("aiChatLog").lastChild.innerHTML = `<b>教练复盘：</b><br>${V3.esc(txt).replace(/\n/g, "<br>")}`;
  } catch (e) { document.getElementById("aiChatLog").lastChild.innerHTML = `<b>没连上：</b>${V3.esc(e.message)}`; }
};

const V3_EMAIL_BANNED = [
  [/\bhope (this|the) (e-?mail|message) finds you well\b/i, "“hope this email finds you well” 太套路，直接说事"],
  [/\bplease kindly\b/i, "please kindly 叠用，留 please 即可"],
  [/\bdo the needful\b/i, "do the needful 是印式英语，外企母语者觉得别扭"],
  [/\brevert (back )?to (me|you|us)\b/i, "revert 在英美不是“回复”的意思，用 get back to"],
  [/\bplease find (the )?attached herewith\b/i, "herewith 多余，用 I've attached …"],
  [/\blet us\b(?! know)/i, "口语邮件用 let's，let us 显得生硬"],
  [/\bas per\b/i, "as per 偏老派公文，用 as discussed / according to"],
  [/\b(kindly )?(acknowledge|confirm) (the )?receipt\b/i, "acknowledge receipt 很旧，用 Could you confirm you've received it?"],
  [/!{2,}/, "连用感叹号不专业"]
];

const v3Email = { idx: 0, showModel: false, result: null, ai: "" };

function v3EmailTask() { return EMAIL_TASKS[v3Email.idx]; }

function v3EmailCheck(text, task) {
  const words = (text.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  const rows = task.rubric.map(r => {
    let ok;
    if (r.words) ok = words >= r.words[0] && words <= r.words[1];
    else if (r.not) ok = !new RegExp(r.not, r.flags || "i").test(text);
    else ok = new RegExp(r.re, r.flags || "i").test(text);
    return { label: r.label + (r.words ? `（现在 ${words} 词）` : ""), ok };
  });
  const banned = V3_EMAIL_BANNED.filter(b => b[0].test(text)).map(b => b[1]);
  const score = Math.round(rows.filter(r => r.ok).length / rows.length * 100) - banned.length * 5;
  return { rows, banned, words, score: Math.max(0, score) };
}

function v3RenderEmail() {
  const host = document.getElementById("v3EmailStage"); if (!host || typeof EMAIL_TASKS === "undefined") return;
  const t = v3EmailTask();
  const drafts = V3.load(K_EMAIL, {});
  const res = v3Email.result;
  host.innerHTML = `
    <div class="v3-row">${EMAIL_TASKS.map((x, i) => `<button class="btn ${i === v3Email.idx ? "active" : ""}" onclick="v3Email.idx=${i};v3Email.result=null;v3Email.ai='';v3Email.showModel=false;v3RenderEmail()">${V3.esc(x.title)}${drafts[x.id]?.best != null ? ` · ${drafts[x.id].best}` : ""}</button>`).join("")}</div>
    <div class="v3-card"><div class="v3-h">任务（${V3.esc(t.season)}）</div><div>${V3.esc(t.brief_zh)}</div>
      <div class="txt-muted" style="margin-top:8px;">可以用上的说法：${t.phrases.map(p => `<span class="we-ext-chip">${V3.esc(p)}</span>`).join("")}</div></div>
    <textarea id="v3EmailText" class="v3-textarea" placeholder="Subject: ...&#10;&#10;Hi ...," oninput="v3EmailSave(this.value)">${V3.esc(drafts[t.id]?.text || "")}</textarea>
    <div class="v3-row">
      <button class="btn primary" onclick="v3EmailRun()">离线检查</button>
      <button class="btn emerald" onclick="v3EmailAi()">AI 批改（Gemini，你自己的 Key）</button>
      <button class="btn" onclick="v3Email.showModel=!v3Email.showModel;v3RenderEmail()">${v3Email.showModel ? "收起范文" : "看范文"}</button>
    </div>
    ${res ? `<div class="v3-card"><div class="v3-h">离线检查：${res.score} 分 · ${res.words} 词</div>
      ${res.rows.map(r => `<div class="${r.ok ? "v3-ok" : "v3-bad"}">${r.ok ? "✓" : "✗"} ${V3.esc(r.label)}</div>`).join("")}
      ${res.banned.length ? `<div class="txt-danger" style="margin-top:6px;">不地道的写法：${res.banned.map(V3.esc).join("；")}</div>` : `<div class="v3-ok" style="margin-top:6px;">没有发现常见的中式/套路写法</div>`}
      <div class="txt-muted" style="margin-top:6px;">离线检查只看结构和关键要素，不判断语法；语法和语气用 AI 批改。</div></div>` : ""}
    ${v3Email.ai ? `<div class="v3-card"><div class="v3-h">AI 批改</div><div>${V3.esc(v3Email.ai).replace(/\n/g, "<br>")}</div></div>` : ""}
    ${v3Email.showModel ? `<div class="v3-card"><div class="v3-h">范文（一种写法，不是唯一答案）</div><pre class="v3-pre">${V3.esc(t.model)}</pre></div>` : ""}`;
}

window.v3EmailSave = function (txt) { const d = V3.load(K_EMAIL, {}); const t = v3EmailTask(); d[t.id] = { ...(d[t.id] || {}), text: txt, t: Date.now() }; V3.store(K_EMAIL, d); };

window.v3EmailRun = function () {
  const txt = document.getElementById("v3EmailText").value; const t = v3EmailTask();
  v3Email.result = v3EmailCheck(txt, t);
  const d = V3.load(K_EMAIL, {}); d[t.id] = { ...(d[t.id] || {}), text: txt, best: Math.max(d[t.id]?.best || 0, v3Email.result.score) }; V3.store(K_EMAIL, d);
  v3Log("email"); v3RenderEmail();
};

window.v3EmailAi = async function () {
  const txt = document.getElementById("v3EmailText").value.trim(); const t = v3EmailTask();
  if (!txt) { v3Toast("先写邮件"); return; }
  v3Email.ai = "正在批改…"; v3RenderEmail();
  try {
    v3Email.ai = await v3Gemini([{ role: "user", parts: [{ text: `任务要求（中文）：${t.brief_zh}\n\n学员（中国的全球采购经理）写的英文邮件：\n${txt}\n\n请用中文批改：\n1) 总分 0-10，并分别给：任务要点是否齐全、语气是否得体、语法用词；\n2) 逐条指出问题（引用原句 → 改法）；\n3) 给出一版修改后的完整邮件（英文，保留他的意思和信息，不要编造新的数字或承诺，母语者商务口吻，简洁）。` }] }]);
    v3Log("email");
  } catch (e) { v3Email.ai = "没连上：" + e.message; }
  v3RenderEmail();
};

const v3Place = { items: [], idx: 0, answers: [], running: false };

function v3BuildPlacement() {
  const r = V3.rng(20261213);
  const eps = Object.keys(BUILTIN_SCRIPTS).filter(k => /^EP\d{2}$/.test(k)).sort();
  const allDomain = [], allChunks = [];
  for (const e of eps) for (const [k, v] of Object.entries(BUILTIN_SCRIPTS[e].vocab_details || {})) {
    if (v.is_domain) allDomain.push({ k, v, e }); else if (v.is_chunk && v.surface.split(" ").length <= 5) allChunks.push({ k, v, e });
  }
  const items = [];
  const pickEps = (n, off) => Array.from({ length: n }, (_, i) => eps[Math.min(eps.length - 1, Math.floor(off + i * eps.length / n))]);
  for (const e of pickEps(8, 2)) { // domain words, 2 per season
    const cand = allDomain.filter(x => x.e === e); const t = cand[Math.floor(r() * cand.length)];
    const ds = V3.shuffle(allDomain.filter(x => x.k !== t.k && x.v.zh !== t.v.zh), r).slice(0, 3).map(x => x.k);
    const opts = V3.shuffle([t.k, ...ds], r);
    items.push({ type: "词汇", q: `“${t.v.zh}” 的英文是？`, opts, ans: opts.indexOf(t.k), ep: e });
  }
  for (const e of pickEps(6, 4)) { // chunks
    const cand = allChunks.filter(x => x.e === e); const t = cand[Math.floor(r() * cand.length)];
    const ds = V3.shuffle(allChunks.filter(x => x.v.surface !== t.v.surface && x.v.function !== t.v.function), r).slice(0, 3).map(x => x.v.surface);
    const opts = V3.shuffle([t.v.surface, ...ds], r);
    items.push({ type: "地道说法", q: `开会/谈判时想表达“${t.v.zh}”（${t.v.function}），最地道的是？`, opts, ans: opts.indexOf(t.v.surface), ep: e });
  }
  for (const e of pickEps(4, 6)) { // listening
    const ls = BUILTIN_SCRIPTS[e].dialogue.filter(l => l.en.split(" ").length >= 9);
    const t = ls[Math.floor(r() * ls.length)];
    const ds = V3.shuffle(ls.filter(l => l !== t), r).slice(0, 3).map(l => l.en);
    const opts = V3.shuffle([t.en, ...ds], r);
    items.push({ type: "听力", q: "听一句，选出你听到的原句", audio: t, opts, ans: opts.indexOf(t.en), ep: e });
  }
  for (const e of [eps[14], eps[33]]) { // context questions from episode quizzes
    const qz = BUILTIN_SCRIPTS[e].quiz[0];
    items.push({ type: "语境判断", q: qz.q, opts: qz.options.map(o => o.replace(/^[A-D]\.\s*/, "")), ans: qz.answer, ep: e, explain: qz.explain });
  }
  return items;
}

function v3PlaceLevel(score, byType) {
  if (score <= 7) return { lv: "起步", start: "EP01", plan: "从第 1 季开始，每天 1 集，先把岗位核心词和开会说法打牢。" };
  if (score <= 12) return { lv: "基础", start: "EP06", plan: "第 1 季前 5 集快速过一遍词卡，从 EP06 正常学；听力弱就多做盲听。" };
  if (score <= 16) return { lv: "进阶", start: "EP11", plan: "从第 2 季（寻源与谈判）开始；前面的词用 FSRS 词卡补，不用逐集看。" };
  return { lv: "熟练", start: "EP21", plan: "从第 3 季（财务与合同）开始，重点放在跟读、角色扮演和邮件写作。" };
}

function v3RenderPlacement() {
  const host = document.getElementById("v3PlaceStage"); if (!host) return;
  const hist = V3.load(K_PLACE, []);
  if (!v3Place.running) {
    const last = hist[hist.length - 1];
    host.innerHTML = `<div class="v3-card"><div class="v3-h">入学测试：20 题，约 6 分钟</div>
      <div>8 题岗位词汇、6 题地道说法、4 题听力、2 题语境判断。题目固定，方便以后重测对比。做完给出级别和建议起点。</div>
      <div class="v3-row" style="margin-top:10px;"><button class="btn primary" onclick="v3PlaceStart()">开始测试</button></div></div>
      ${last ? `<div class="v3-card"><div class="v3-h">上次结果（${new Date(last.t).toLocaleDateString()}）：${last.score}/20 · ${last.lv}</div>
        <div>${V3.esc(last.plan)}</div><div class="v3-row" style="margin-top:8px;"><button class="btn emerald" onclick="selectEpisode('${last.start}')">从 ${last.start} 开始</button></div>
        <div class="txt-muted" style="margin-top:6px;">历次：${hist.map(h => `${new Date(h.t).toLocaleDateString()} ${h.score}/20`).join(" · ")}</div></div>` : ""}`;
    return;
  }
  if (v3Place.idx >= v3Place.items.length) {
    const score = v3Place.answers.filter((a, i) => a === v3Place.items[i].ans).length;
    const byType = {};
    v3Place.items.forEach((it, i) => { byType[it.type] = byType[it.type] || [0, 0]; byType[it.type][1]++; if (v3Place.answers[i] === it.ans) byType[it.type][0]++; });
    const lv = v3PlaceLevel(score, byType);
    hist.push({ t: Date.now(), score, byType, ...lv }); V3.store(K_PLACE, hist);
    v3Place.running = false; v3Log("placement");
    host.innerHTML = `<div class="v3-card"><div class="v3-h">结果：${score}/20 · ${lv.lv}</div>
      <div class="v3-kpis">${Object.entries(byType).map(([k, v]) => `<div class="v3-kpi"><b>${v[0]}/${v[1]}</b><span>${k}</span></div>`).join("")}</div>
      <div style="margin-top:8px;">${V3.esc(lv.plan)}</div>
      <div class="v3-row" style="margin-top:10px;"><button class="btn primary" onclick="selectEpisode('${lv.start}')">从 ${lv.start} 开始</button><button class="btn" onclick="v3RenderPlacement()">返回</button></div></div>
      <div class="v3-card"><div class="v3-h">逐题核对</div>${v3Place.items.map((it, i) => `<div class="${v3Place.answers[i] === it.ans ? "v3-ok" : "v3-bad"}">${i + 1}. [${it.type}] ${V3.esc(it.audio ? it.audio.en : it.q)} → ${V3.esc(it.opts[it.ans])}${it.explain ? `<div class="txt-muted">${V3.esc(it.explain)}</div>` : ""}</div>`).join("")}</div>`;
    return;
  }
  const it = v3Place.items[v3Place.idx];
  host.innerHTML = `<div class="v3-card"><div class="srs-card-meta"><span>${it.type}</span><span>${v3Place.idx + 1} / ${v3Place.items.length}</span></div>
    <div class="v3-q">${V3.esc(it.q)}</div>
    ${it.audio ? `<div class="v3-row"><button class="btn primary btn-speak-primary" onclick="v4PlayPlaceAudio(${v3Place.idx})">${SPEAK_ICO}<span>播放（可重复听）</span></button></div>` : ""}
    <div class="dict-options">${it.opts.map((o, i) => `<button class="dict-opt" onclick="v3PlaceAnswer(${i})">${String.fromCharCode(65 + i)}. ${V3.esc(o)}</button>`).join("")}</div></div>`;
  if (it.audio) setTimeout(() => { if (!v3Place.running || v3Place.items[v3Place.idx] !== it) return; const ep = state.epId; state.epId = it.ep; v3SpeakLine(it.audio, false, null); state.epId = ep; }, 300);
}

window.v3PlaceStart = function () { v3Place.items = v3BuildPlacement(); v3Place.idx = 0; v3Place.answers = []; v3Place.running = true; v3RenderPlacement(); };

window.v3PlaceAnswer = function (i) { v3Place.answers[v3Place.idx] = i; v3Place.idx++; v3RenderPlacement(); };

function v3DayPlan(dayAct, dueNow, isToday) {
  const a = dayAct || {};
  return [
    { k: "srs", name: "复习到期词卡", goal: "到期卡清零，或至少复习 20 张", done: (a.srs || 0) >= 20 || (isToday && dueNow === 0 && (a.srs || 0) > 0), cnt: `${a.srs || 0} 张` },
    { k: "ep", name: "学 1 集新内容", goal: "完整播放一集或打卡一集", done: (a.episode_play || 0) + (a.done || 0) >= 1, cnt: `${(a.episode_play || 0) + (a.done || 0)} 集` },
    { k: "spk", name: "跟读 5 句", goal: "开口跟读并打分 5 句", done: (a.speaking || 0) >= 5, cnt: `${a.speaking || 0} 句` },
    { k: "dict", name: "听写 5 句", goal: "盲听挖空或整句听打 5 句", done: (a.dictation || 0) >= 5, cnt: `${a.dictation || 0} 句` },
    { k: "email", name: "写 1 封邮件", goal: "写完并做一次离线检查（或 AI 批改）", done: (a.email || 0) >= 1, cnt: `${a.email || 0} 次` }
  ];
}

function v3Streak(act) {
  let s = 0; const d = new Date();
  const todayOk = v3DayPlan(act[V3.today()], 1, false).filter(x => x.done).length >= 3;
  if (!todayOk) d.setDate(d.getDate() - 1);
  for (;;) {
    const k = V3.dayKey(d);
    if (v3DayPlan(act[k], 1, false).filter(x => x.done).length >= 3) { s++; d.setDate(d.getDate() - 1); } else break;
  }
  return s;
}

function v3NextEpisode() { return EPISODES_CATALOG.map(e => e.id).find(id => !state.doneEps.includes(id)) || "EP40"; }

function v3RenderToday() {
  const host = document.getElementById("v3TodayStage"); if (!host) return;
  const act = V3.load(K_ACT, {}); const now = Date.now();
  const due = Object.values(srsStore).filter(r => v3IsDue(r, now)).length;
  const plan = v3DayPlan(act[V3.today()], due, true);
  const doneN = plan.filter(x => x.done).length;
  const streak = v3Streak(act);
  const hist = V3.load(K_SPKHIST, []).slice(-50);
  const spkAvg = hist.length ? Math.round(hist.reduce((a, h) => a + h.s, 0) / hist.length) : "--";
  const mastered = v3MasteredCount();
  const wkMin = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return (act[V3.dayKey(d)] || {}).min || 0; }).reduce((a, b) => a + b, 0);
  const qAll = Object.values(act).reduce((a, x) => [a[0] + (x.quiz_ok || 0), a[1] + (x.quiz || 0)], [0, 0]);
  const quizPct = qAll[1] ? Math.round(qAll[0] / qAll[1] * 100) + "%" : "--";
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = V3.dayKey(d); const a = act[k] || {}; return { k, n: a.min || 0, a, plan: v3DayPlan(a, 1, false).filter(x => x.done).length }; });
  const max = Math.max(10, ...days.map(d => d.n));
  const W = 520, H = 120, bw = W / 14;
  const svg = `<svg viewBox="0 0 ${W} ${H + 22}" class="v3-chart">${days.map((d, i) => { const h = Math.round(d.n / max * H); return `<g><title>${d.k}：学习 ${d.n} 分钟；词卡 ${d.a.srs || 0}、听写 ${d.a.dictation || 0}、跟读 ${d.a.speaking || 0}、邮件 ${d.a.email || 0}、测验 ${d.a.quiz_ok || 0}/${d.a.quiz || 0}；每日任务 ${d.plan}/5</title><rect x="${i * bw + 4}" y="${H - h}" width="${bw - 8}" height="${Math.max(1, h)}" rx="3" fill="${d.plan >= 3 ? "#16A34A" : "#2563EB"}" opacity="${d.n ? 0.9 : 0.18}"/><text x="${i * bw + bw / 2}" y="${H + 16}" text-anchor="middle" font-size="10" fill="#8F959E">${d.k.slice(5)}</text></g>`; }).join("")}</svg>`;
  const seasons = [...new Set(EPISODES_CATALOG.map(e => e.season))];
  const seasonRows = seasons.map(s => { const ids = EPISODES_CATALOG.filter(e => e.season === s).map(e => e.id); const d = ids.filter(x => state.doneEps.includes(x)).length; return `<div class="v3-srow"><span>${V3.esc(s)}</span><div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${Math.max(2, d / ids.length * 100)}%"></div></div><b>${d}/${ids.length}</b></div>`; }).join("");
  // projection: episodes done per day over the active span
  const doneDays = Object.entries(act).filter(([k, a]) => a.done).map(([k]) => k).sort();
  const target = localStorage.getItem(K_TARGET) || "";
  let proj = "完成 2 集以上后，这里会按你的实际速度估算完成日期。";
  if (state.doneEps.length >= 2 && doneDays.length) {
    const spanDays = Math.max(7, (now - new Date(doneDays[0]).getTime()) / 86400000);
    const rate = state.doneEps.length / spanDays; const left = 40 - state.doneEps.length;
    const fin = new Date(now + (left / Math.max(rate, 0.01)) * 86400000);
    proj = left <= 0 ? "40 集已全部完成。" : `按目前速度（每周约 ${(rate * 7).toFixed(1)} 集），预计 ${fin.toLocaleDateString()} 学完。${target ? (fin <= new Date(target) ? " 能赶上目标日期。" : ` 比目标晚约 ${Math.ceil((fin - new Date(target)) / 86400000)} 天，需要每周 ${(left / Math.max(1, (new Date(target) - now) / 86400000) * 7).toFixed(1)} 集。`) : ""}`;
  }
  const next = v3NextEpisode();
  const go = { srs: "switchTab('srs')", ep: `selectEpisode('${next}')`, spk: "switchTab('speaking')", dict: "switchTab('dictation')", email: "switchTab('email')" };
  const todayStr = new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" });
  const pctEp = Math.round(state.doneEps.length / 40 * 100);
  const pctWord = Math.round(mastered / Math.max(1, TOTAL_TARGETS) * 100);
  const calloutTag = doneN >= 3 ? "已达标" : "进行中";
  const calloutTitle = doneN >= 3 ? "今日达标，保持节奏" : `今日完成 ${doneN}/5 项，再做 ${3 - doneN} 项达标`;
  const calloutSub = `当前推荐继续 ${next} · 到期词卡 ${due} 张 · 连续达标 ${streak} 天`;
  host.innerHTML = `
    <div class="bento-outer">
      <div class="bento-top-grid">
        <div class="bento-hero-col">
          <div class="bento-date-line">${todayStr} · 今日学习状态</div>
          <div class="bento-callout">
            <div class="bento-callout-head">
              <span class="bento-pill-tag">${calloutTag}</span>
              <div class="bento-callout-title">${calloutTitle}</div>
            </div>
            <div class="bento-callout-sub">${calloutSub}</div>
          </div>
          <div class="bento-quick-grid">
            <div class="bento-quick-tile">
              <div class="bento-quick-head"><i class="dot-blue"></i>下一集新内容</div>
              <div class="bento-quick-val">${next}</div>
              <button class="bento-quick-link" onclick="selectEpisode('${next}');switchTab('live');">进入剧场学习 →</button>
            </div>
            <div class="bento-quick-tile">
              <div class="bento-quick-head"><i class="dot-violet"></i>待复习词卡</div>
              <div class="bento-quick-val">${due} 张</div>
              <button class="bento-quick-link" onclick="switchTab('srs');">开始 FSRS 复习 →</button>
            </div>
          </div>
        </div>
        <div class="bento-kpi-grid">
          <div class="bento-tile">
            <div class="bento-tile-label">剧集打卡进度</div>
            <div class="bento-tile-num">${pctEp}%</div>
            <div class="bento-ratio-bar"><div class="bento-ratio-a" style="width:${Math.max(4, pctEp)}%"></div></div>
            <div class="bento-tile-sub">已完成 ${state.doneEps.length} / 40 集</div>
          </div>
          <div class="bento-tile">
            <div class="bento-tile-label">长期记忆词条</div>
            <div class="bento-tile-num">${mastered}</div>
            <div class="bento-ratio-bar"><div class="bento-ratio-b" style="width:${Math.max(4, pctWord)}%"></div></div>
            <div class="bento-tile-sub">总词库 ${TOTAL_TARGETS} 条 (${pctWord}%)</div>
          </div>
          <div class="bento-tile">
            <div class="bento-tile-label">最近 7 天学习</div>
            <div class="bento-tile-num">${wkMin} <small style="font-size:13px;font-weight:500;color:var(--muted);">分钟</small></div>
            <div class="bento-tile-sub">连续达标 ${streak} 天 · 测验 ${quizPct}</div>
          </div>
          <div class="bento-tile">
            <div class="bento-tile-label">开口跟读均分</div>
            <div class="bento-tile-num">${spkAvg}</div>
            <div class="bento-tile-sub">最近 50 句语音对齐统计</div>
          </div>
        </div>
      </div>
    </div>
    <div class="v3-card"><div class="v3-h">今日 20 分钟执行清单（完成 ${doneN}/5，做到 3 项即达标）</div>
      ${plan.map(p => `<div class="v3-step ${p.done ? "ok" : ""}"><span class="v3-dot">${p.done ? "✓" : "○"}</span><div><b>${p.name}</b>${p.k === "ep" ? `：${next}` : ""}<div class="v3-sub">${p.goal} · 今天 ${p.cnt}</div></div><button class="btn ${p.done ? "" : "primary"}" onclick="${go[p.k]}">${p.done ? "再练" : "去做"}</button></div>`).join("")}
    </div>
    <div class="v3-card"><div class="v3-h">最近 14 天学习分钟（绿色 = 当天达标，蓝色 = 进行中）</div>${svg}</div>
    <div class="v3-card"><div class="v3-h">四季剧集进度</div>${seasonRows}</div>
    <div class="v3-card"><div class="v3-h">完课目标日期</div>
      <div class="v3-row"><input type="date" class="dict-input" style="max-width:180px" value="${target}" onchange="localStorage.setItem('${K_TARGET}',this.value);v3RenderToday()"><span>${V3.esc(proj)}</span></div></div>
    <div class="v3-row"><button class="btn" onclick="switchTab('placement')">入学测试 / 重测</button><button class="btn" onclick="openSyncModal()">设置 · 音频 · 备份</button></div>`;
}

let v3LastInteract = Date.now();

["click", "keydown", "input", "touchstart"].forEach(t => document.addEventListener(t, () => { v3LastInteract = Date.now(); }, true));

setInterval(() => {
  if (document.visibilityState !== "visible") return;
  if (Date.now() - v3LastInteract < 120000 || state.isPlaying || !v3Audio.el.paused) v3Log("min");
}, 60000);

document.getElementById("btnMarkDone").addEventListener("click", () => { if (state.doneEps.includes(state.epId)) v3Log("done"); renderCatalog(); });

const v3Sh = { cues: [], idx: -1, loop: false, rate: 1, url: "", spk: {} };

function v3ParseSubs(text) {
  const toSec = t => { const m = t.trim().replace(",", ".").match(/(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)/); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) : 0; };
  const blocks = text.replace(/\r/g, "").replace(/^WEBVTT[^\n]*\n/, "").split(/\n\s*\n/);
  const cues = [];
  for (const b of blocks) {
    const lines = b.split("\n").filter(Boolean);
    const ti = lines.findIndex(l => l.includes("-->")); if (ti < 0) continue;
    const [s, e] = lines[ti].split("-->").map(x => x.trim().split(" ")[0]);
    const txt = lines.slice(ti + 1).join(" ").replace(/<[^>]+>/g, "").replace(/\{[^}]+\}/g, "").trim();
    if (txt) cues.push({ s: toSec(s), e: toSec(e), en: txt });
  }
  return cues;
}

function v3ShMedia() { return document.getElementById("v3ShMedia"); }

function v3RenderShadow() {
  const host = document.getElementById("v3ShList"); if (!host) return;
  document.getElementById("v3ShInfo").textContent = v3Sh.cues.length ? `${v3Sh.cues.length} 句字幕 · 点一句只播这一句` : "先选一个视频或音频，再选它的英文字幕（.srt 或 .vtt）。文件只在你的浏览器里打开，不会上传。";
  host.innerHTML = v3Sh.cues.map((c, i) => `<div class="line-item ${i === v3Sh.idx ? "active" : ""}" onclick="v3ShPlay(${i})">
    <div style="flex:1"><div class="line-speaker">#${i + 1} · ${c.s.toFixed(1)}s–${c.e.toFixed(1)}s ${v3Sh.spk[i] != null ? `· 跟读 ${v3Sh.spk[i]}` : ""}</div><div class="line-en">${v3Decorate(c.en, [], null)}</div>
    ${v3Sh.align && v3Sh.alignIdx === i ? `<div class="diff-box">${v3AlignHtml(v3Sh.align)}</div>` : ""}</div>
    <button class="btn" style="align-self:center" onclick="event.stopPropagation();v3ShRecord(${i})">${v3Sh.recIdx === i ? "正在听…" : "跟读打分"}</button></div>`).join("");
}

window.v3ShPlay = function (i) {
  const m = v3ShMedia(); if (!m.src) { v3Toast("先选视频或音频"); return; }
  pausePlayback(); v3Sh.idx = i; const c = v3Sh.cues[i];
  m.currentTime = c.s; m.playbackRate = v3Sh.rate; m.play(); v3RenderShadow();
};

function v3ShTick() {
  const m = v3ShMedia(); const c = v3Sh.cues[v3Sh.idx]; if (!c || m.paused) return;
  if (m.currentTime >= c.e) { if (v3Sh.loop) m.currentTime = c.s; else m.pause(); }
}

window.v3ShRecord = function (i) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { v3Toast("这个浏览器没有语音识别"); return; }
  v3ShMedia().pause(); v3Sh.recIdx = i; v3RenderShadow();
  const r = new SR(); r.lang = "en-US";
  r.onresult = e => { const al = v3Align(v3Sh.cues[i].en, e.results[0][0].transcript); v3Sh.align = al; v3Sh.alignIdx = i; v3Sh.spk[i] = al.score; v3Log("speaking"); };
  r.onend = () => { v3Sh.recIdx = -1; v3RenderShadow(); };
  r.onerror = () => { v3Sh.recIdx = -1; v3RenderShadow(); };
  r.start();
};

(function v3RebuildMindMaps() {
  const groups = [
    { id: "meeting", name: "会议沟通", subtitle: "开场、控场、澄清、提问、表达观点：每条都是新剧本里的原句", fns: ["开场寒暄", "控场推进", "澄清确认", "提问摸底", "表达观点"] },
    { id: "negotiation", name: "谈判博弈", subtitle: "让步、拒绝、施压、条件交换：跟供应商和内部干系人讨价还价", fns: ["同意让步", "异议拒绝", "施压谈判", "条件交换"] },
    { id: "risk_report", name: "风险、汇报与跟进", subtitle: "提示风险、向 CFO 汇报、会后跟进收尾", fns: ["风险提示", "汇报总结", "跟进收尾"] },
    { id: "collocation", name: "专业搭配（按季）", subtitle: "采购、财务、合同、IT 场景里的固定搭配", fns: ["专业搭配"], bySeason: true }
  ];
  const all = [];
  for (const [eid, sc] of Object.entries(BUILTIN_SCRIPTS)) {
    const season = (EPISODES_CATALOG.find(e => e.id === eid) || {}).season || "";
    for (const c of (sc.chunks || [])) {
      const l = (sc.dialogue || []).find(x => x.line_id === c.line_id);
      all.push({ ...c, ep: eid, season, en: l ? l.en : c.surface, zh: l ? l.zh : c.zh, dw: l ? (l.domain_words_in_line || []) : [] });
    }
  }
  const mk = (title, sub, list) => {
    const freq = {}; list.forEach(x => x.dw.forEach(w => freq[w] = (freq[w] || 0) + 1));
    return { title, sub: `${sub} · ${list.length} 条`, terms: Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]),
      phrases: list.sort((a, b) => a.ep.localeCompare(b.ep)).map(x => ({ en: x.en, zh: `【${x.surface}】${x.zh}`, ep: x.ep })) };
  };
  const maps = groups.map(g => ({ id: g.id, name: g.name, subtitle: g.subtitle,
    branches: g.bySeason
      ? [...new Set(EPISODES_CATALOG.map(e => e.season))].map((s, i) => mk(`${i + 1}. ${s}`, "专业搭配", all.filter(x => x.function === "专业搭配" && x.season === s)))
      : g.fns.map((f, i) => mk(`${i + 1}. ${f}`, f, all.filter(x => x.function === f))) }));
  SCENARIO_MINDMAPS.splice(0, SCENARIO_MINDMAPS.length, ...maps);
  mmState.activeMapId = "meeting"; mmState.allCollapsed = true;
})();

window.selectEpisode = async function (eid) {
  await selectEpisodeBase(eid);
  srsState.idx = 0; srsState.flipped = false;
  dictState = { items: buildDictationItems(), idx: 0, mode: dictState.mode, answered: false, showZh: false, correct: 0, total: 0 };
  spkState.idx = 0; v3SpkReset();
  renderSrsView(); renderDictationView(); renderSpeakingView();
  document.getElementById("lineScrubber").max = Math.max(0, (state.script?.dialogue?.length || 1) - 1);
};

window.loadEpisode = function (eid) { return window.selectEpisode(eid); };

function exportProgressJson() {
  const payload = { version: APP_VERSION, exportedAt: new Date().toISOString(), doneEps: state.doneEps, srsStore,
    v3: { activity: V3.load(K_ACT, {}), placement: V3.load(K_PLACE, []), emailDrafts: V3.load(K_EMAIL, {}), speakingHistory: V3.load(K_SPKHIST, []), targetDate: localStorage.getItem(K_TARGET) || "" } };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
  a.download = `gpe_v3_progress_${V3.today()}.json`; document.body.appendChild(a); a.click(); a.remove();
}

document.getElementById("importProgressInput").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => {
    try {
      const o = JSON.parse(t);
      if (o.v3) { V3.store(K_ACT, o.v3.activity || {}); V3.store(K_PLACE, o.v3.placement || []); V3.store(K_EMAIL, o.v3.emailDrafts || {}); V3.store(K_SPKHIST, o.v3.speakingHistory || []); if (o.v3.targetDate) localStorage.setItem(K_TARGET, o.v3.targetDate); }
      v3RenderToday(); renderSrsView(); updateProgress();
    } catch (err) {}
  });
});

function v3InitSettings() {
  const gm = document.getElementById("v3GemModel"); if (gm) gm.value = localStorage.getItem(K_GEM_MODEL) || "gemini-2.5-flash";
  const ttsEl = document.getElementById("v4GemTtsModel");
  if (ttsEl) {
    const defTts = (typeof V4_AI_CONFIG !== "undefined" && V4_AI_CONFIG.ttsModel) || "gemini-3.8-flash-lite-tts";
    const ttsKey = (typeof V4_AI_CONFIG !== "undefined" && V4_AI_CONFIG.ttsModelStorageKey) || "gpe_gemini_tts_model_v47";
    ttsEl.value = localStorage.getItem(ttsKey) || defTts;
  }
  const az = V3.load(K_AZURE, {}) || {};
  if (document.getElementById("v3AzKey")) { document.getElementById("v3AzKey").value = az.key || ""; document.getElementById("v3AzRegion").value = az.region || ""; }
  if (document.getElementById("v3AudioBase")) document.getElementById("v3AudioBase").value = localStorage.getItem(K_AUDIO_BASE) || "";
  v3RenderAudioStatus();
}

window.v3SaveSettings = function () {
  localStorage.setItem(BYOK_KEY_STORAGE, document.getElementById("byokKeyInput").value.trim());
  localStorage.setItem(K_GEM_MODEL, document.getElementById("v3GemModel").value.trim() || "gemini-2.5-flash");
  const ttsEl = document.getElementById("v4GemTtsModel");
  if (ttsEl) {
    const defTts = (typeof V4_AI_CONFIG !== "undefined" && V4_AI_CONFIG.ttsModel) || "gemini-3.8-flash-lite-tts";
    const ttsKey = (typeof V4_AI_CONFIG !== "undefined" && V4_AI_CONFIG.ttsModelStorageKey) || "gpe_gemini_tts_model_v47";
    localStorage.setItem(ttsKey, ttsEl.value.trim() || defTts);
  }
  V3.store(K_AZURE, { key: document.getElementById("v3AzKey").value.trim(), region: document.getElementById("v3AzRegion").value.trim() });
  const base = document.getElementById("v3AudioBase").value.trim();
  if (base) localStorage.setItem(K_AUDIO_BASE, base); else localStorage.removeItem(K_AUDIO_BASE);
  v3RenderAudioStatus(); renderSpeakingView(); v3Toast("设置已保存在这台设备的浏览器里");
};

// ---- one-time start-up (was spread over v2 and v3) ----
renderCast();
renderAll();
dictState.items = buildDictationItems();
renderSrsView();
renderDictationView();
renderMindMapView();
updateSrsDueBadge();
renderSpeakingView();
renderSrsView();

(function v3Init() {
  // strip v2 listeners from the old drill button and wire the new role-play
  document.getElementById("btnStartAiDrill").addEventListener("click", () => v3RpStart());
  document.getElementById("btnSaveByok")?.addEventListener("click", () => v3SaveSettings());
  const sh = v3ShMedia();
  if (sh) sh.addEventListener("timeupdate", v3ShTick);
  document.getElementById("v3ShMediaInput")?.addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; if (v3Sh.url) URL.revokeObjectURL(v3Sh.url); v3Sh.url = URL.createObjectURL(f); sh.src = v3Sh.url; v3RenderShadow(); });
  document.getElementById("v3ShSubInput")?.addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { v3Sh.cues = v3ParseSubs(t); v3Sh.idx = -1; v3RenderShadow(); }); });
  document.getElementById("v3AudioFiles")?.addEventListener("change", async e => { const n = await v3LoadAudioFiles(e.target.files); v3Toast(`载入 ${n} 段音频`); });
  document.getElementById("v3AudioDir")?.addEventListener("change", async e => { const n = await v3LoadAudioFiles(e.target.files); v3Toast(`载入 ${n} 段音频`); });
  document.getElementById("btnToggleOrig")?.addEventListener("click", () => { v3ShowOrig = !v3ShowOrig; renderScriptList(); });
  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.tab === "today") v3RenderToday();
    if (b.dataset.tab === "placement") v3RenderPlacement();
    if (b.dataset.tab === "email") v3RenderEmail();
    if (b.dataset.tab === "srs") renderSrsView();
  }));
  v3InitSettings(); v3RestoreAudio();
  dictState = { items: buildDictationItems(), idx: 0, mode: "choice", answered: false, showZh: false, correct: 0, total: 0 };
  renderAll(); renderSrsView(); renderDictationView(); renderSpeakingView(); renderMindMapView(); v3RenderEmail(); v3RenderPlacement(); v3RenderShadow();
  switchTab("today");
})();


/* === v4.7.2 UI Motion Craft Engine (Desktop + Shared) === */
(function initDesktopMotionCraft() {
  "use strict";
  const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const RAF = typeof window.requestAnimationFrame === "function"
    ? window.requestAnimationFrame.bind(window)
    : function (cb) { return setTimeout(() => cb(Date.now()), 16); };
  const CAF = typeof window.cancelAnimationFrame === "function"
    ? window.cancelAnimationFrame.bind(window)
    : clearTimeout;
  const NOW = () => (window.performance && typeof window.performance.now === "function"
    ? window.performance.now()
    : Date.now());

  const PRESETS = {
    pointer: { stiffness: 420, damping: 41, mass: 1 },
    landing: { stiffness: 300, damping: 24, mass: 1 },
    tab: { stiffness: 360, damping: 36, mass: 1 },
    panel: { stiffness: 180, damping: 26, mass: 1 }
  };

  function springProgress(dt, preset) {
    if (dt <= 0) return 0;
    const p = typeof preset === "string" ? (PRESETS[preset] || PRESETS.landing) : (preset || PRESETS.landing);
    const k = p.stiffness, c = p.damping, m = p.mass || 1;
    const w0 = Math.sqrt(k / m);
    const zeta = c / (2 * Math.sqrt(k * m));
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w0 * dt) * (Math.cos(wd * dt) + (zeta * w0 / wd) * Math.sin(wd * dt));
    }
    if (Math.abs(zeta - 1) < 1e-4) {
      return 1 - Math.exp(-w0 * dt) * (1 + w0 * dt);
    }
    const sq = Math.sqrt(zeta * zeta - 1);
    const s1 = -w0 * (zeta - sq);
    const s2 = -w0 * (zeta + sq);
    return 1 - (s2 * Math.exp(s1 * dt) - s1 * Math.exp(s2 * dt)) / (s2 - s1);
  }

  function animateSpring(durationSec, preset, onFrame, onDone) {
    if (REDUCED) {
      onFrame(1);
      if (onDone) onDone();
      return { cancel() {} };
    }
    let rafId = 0, alive = true;
    const t0 = NOW();
    const step = (now) => {
      if (!alive) return;
      const dt = Math.max(0, (now - t0) / 1000);
      const p = dt >= durationSec ? 1 : springProgress(dt, preset);
      onFrame(p);
      if (dt < durationSec) {
        rafId = RAF(step);
      } else {
        alive = false;
        if (onDone) onDone();
      }
    };
    rafId = RAF(step);
    return { cancel() { alive = false; CAF(rafId); } };
  }

  const DEMO_DURATION = 4.0;
  function renderAt(tRaw) {
    const t = Math.max(0, Math.min(DEMO_DURATION, Number(tRaw) || 0));
    const segP = springProgress(Math.max(0, t - 0.2), PRESETS.landing);
    const odoP = springProgress(Math.max(0, t - 0.6), PRESETS.landing);
    const xfadeDt = Math.max(0, Math.min(0.28, t - 1.4));
    const xfadeP = xfadeDt / 0.28;
    const pressIn = t >= 1.2 && t < 1.38 ? springProgress(t - 1.2, PRESETS.pointer) : 0;
    const pressOut = t >= 1.38 ? springProgress(t - 1.38, PRESETS.landing) : 0;
    const pressScale = t < 1.2 ? 1 : (t < 1.38 ? 1 - 0.032 * pressIn : 0.968 + 0.032 * pressOut);
    const sheetP = springProgress(Math.max(0, t - 2.2), PRESETS.panel);
    return {
      t: Number(t.toFixed(4)),
      segThumbX: Number((100 * segP).toFixed(4)),
      segThumbW: Number((84 + 12 * segP).toFixed(4)),
      odometerDigit: Number((7 * odoP).toFixed(4)),
      crossfadeOutOpacity: Number((1 - xfadeP).toFixed(4)),
      crossfadeInOpacity: Number(xfadeP.toFixed(4)),
      pressScale: Number(pressScale.toFixed(4)),
      sheetTranslateY: Number((100 * (1 - sheetP)).toFixed(4))
    };
  }

  function scrubSelfTest() {
    const frameA = renderAt(3.2);
    const frameB = renderAt(0.4);
    const frameC = renderAt(3.2);
    const ok = JSON.stringify(frameA) === JSON.stringify(frameC) &&
      JSON.stringify(frameA) !== JSON.stringify(frameB);
    return { ok, frameA, frameB, frameC };
  }

  if (!window.uiMotion) {
    window.uiMotion = {
      version: "4.7.5",
      presets: PRESETS,
      springProgress,
      duration: DEMO_DURATION,
      renderAt,
      scrubSelfTest
    };
  }

  // Desktop-only interactive bindings (mobile.js owns mobile interactions when body.ios is active)
  const isMobile = () => document.body.classList.contains("ios");

  document.addEventListener("pointerdown", (e) => {
    if (REDUCED || isMobile()) return;
    const el = e.target.closest(".btn, .tab-btn, .srs-rate-btn, .dict-opt, .bento-quick-btn, .srs-card");
    if (!el || el.disabled) return;
    if (el._deskPress) el._deskPress.cancel();
    const isTab = el.classList.contains("tab-btn");
    const drop = isTab ? 0.012 : 0.020;
    const relPreset = isTab ? PRESETS.tab : PRESETS.landing;
    const relDur = isTab ? 0.18 : 0.24;
    el._deskPress = animateSpring(0.12, PRESETS.pointer, (p) => {
      el.style.transform = "scale(" + (1 - drop * Math.min(1, p)).toFixed(4) + ")";
    });
    const up = () => {
      if (el._deskPress) el._deskPress.cancel();
      el._deskPress = animateSpring(relDur, relPreset, (p) => {
        el.style.transform = "scale(" + ((1 - drop) + drop * p).toFixed(4) + ")";
      }, () => { el.style.transform = ""; });
    };
    window.addEventListener("pointerup", up, { once: true });
    window.addEventListener("pointercancel", up, { once: true });
  }, { passive: true });

  const srsBox = document.getElementById("srsCardBox");
  if (srsBox) {
    let srsAnim = null;
    new MutationObserver(() => {
      if (REDUCED || isMobile()) return;
      if (srsAnim) srsAnim.cancel();
      srsAnim = animateSpring(0.34, PRESETS.landing, (p) => {
        const s = 0.978 + 0.022 * p;
        const rx = 4 * (1 - p);
        const op = Math.min(1, 0.6 + 0.4 * p);
        srsBox.style.transform = "scale(" + s.toFixed(4) + ") rotateX(" + rx.toFixed(2) + "deg)";
        srsBox.style.opacity = String(op.toFixed(3));
      }, () => { srsBox.style.transform = ""; srsBox.style.opacity = ""; });
    }).observe(srsBox, { childList: true });
  }

  const dictStage = document.getElementById("dictStage");
  if (dictStage) {
    new MutationObserver((muts) => {
      if (REDUCED || isMobile()) return;
      muts.forEach(m => {
        if (m.type !== "attributes" || m.attributeName !== "class") return;
        const el = m.target;
        if (!el.classList || !el.classList.contains("dict-opt")) return;
        if (el.classList.contains("ok")) {
          animateSpring(0.3, PRESETS.landing, (p) => {
            el.style.transform = "scale(" + (0.97 + 0.03 * p).toFixed(4) + ")";
          }, () => { el.style.transform = ""; });
        } else if (el.classList.contains("err")) {
          animateSpring(0.28, PRESETS.panel, (p) => {
            const x = Math.sin(p * Math.PI * 3) * (1 - p) * 4;
            el.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
          }, () => { el.style.transform = ""; });
        }
      });
    }).observe(dictStage, { attributes: true, attributeFilter: ["class"], subtree: true });
  }

  const modal = document.getElementById("syncModal");
  const modalPanel = modal && modal.querySelector(".modal-panel");
  if (modal && modalPanel) {
    let mAnim = null;
    new MutationObserver(() => {
      if (REDUCED || isMobile() || !modal.classList.contains("open")) return;
      if (mAnim) mAnim.cancel();
      mAnim = animateSpring(0.36, PRESETS.panel, (p) => {
        const c = Math.max(0, Math.min(1, p));
        modalPanel.style.opacity = String((0.4 + 0.6 * c).toFixed(3));
        modalPanel.style.transform = "translate3d(0," + (10 * (1 - c)).toFixed(2) + "px,0) scale(" + (0.985 + 0.015 * c).toFixed(4) + ")";
      }, () => { modalPanel.style.opacity = ""; modalPanel.style.transform = ""; });
    }).observe(modal, { attributes: true, attributeFilter: ["class"] });
  }
})();
