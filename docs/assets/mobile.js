/* Mobile shell (v4.7.2 iOS style + UI Motion Craft):
   - Concentric geometry + tabular numerals + rolling odometer reels
   - Analytical & interactive spring physics (pointer / landing / panel presets)
   - Spring-gliding segmented control thumb & tactile pointer compression
   - Layered opacity crossfades (zero 50%-snap) & physical restraint
   - Spring bottom sheet with pointer drag-to-dismiss
   - Deterministic window.uiMotion.renderAt(t) & out-of-order scrub self-test */
(function iosShell() {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Studio Spring Physics Engine (Analytical + Interactive)
     ------------------------------------------------------------------------ */
  const REDUCED_MOTION = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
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
    // Pointer tracking / press: tight, lag-free, critically damped (zeta ~ 1.0)
    pointer: { stiffness: 420, damping: 41, mass: 1 },
    // Landing / buttons / segmented thumb / odometer: crisp subtle overshoot (zeta ~ 0.69)
    landing: { stiffness: 300, damping: 24, mass: 1 },
    // Tab & segmented switch: crisp, restrained, near-zero overshoot (zeta ~ 0.95)
    tab: { stiffness: 360, damping: 36, mass: 1 },
    // Large panels / drawers / bottom sheet: soft weight, zero bounce (zeta ~ 0.97)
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

  function animateAnalytical(durationSec, preset, onFrame, onDone) {
    if (REDUCED_MOTION) {
      onFrame(1);
      if (onDone) onDone();
      return { cancel() {} };
    }
    let rafId = 0;
    let alive = true;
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
    return {
      cancel() {
        alive = false;
        CAF(rafId);
      }
    };
  }

  // Live stateful spring runner (with dt <= 0.033s clamping) for interruptible interactions
  function createSpringTracker(initial, preset, onUpdate) {
    let val = initial, vel = 0, target = initial;
    let rafId = 0, lastT = 0, running = false;
    const p = typeof preset === "string" ? PRESETS[preset] : preset;

    const tick = (now) => {
      if (!running) return;
      const dt = Math.min(0.033, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;
      const force = -p.stiffness * (val - target) - p.damping * vel;
      const acc = force / (p.mass || 1);
      vel += acc * dt;
      val += vel * dt;
      if (Math.abs(target - val) < 0.001 && Math.abs(vel) < 0.001) {
        val = target;
        vel = 0;
        running = false;
        onUpdate(val);
        return;
      }
      onUpdate(val);
      rafId = RAF(tick);
    };

    return {
      setTarget(next, snap) {
        target = next;
        if (snap || REDUCED_MOTION) {
          CAF(rafId);
          running = false;
          val = next;
          vel = 0;
          onUpdate(val);
          return;
        }
        if (!running) {
          running = true;
          lastT = NOW();
          rafId = RAF(tick);
        }
      },
      get() { return val; },
      stop() {
        running = false;
        CAF(rafId);
      }
    };
  }

  // Deterministic pure-math timeline evaluation for 60/120fps showcase export & scrubbing audit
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

  window.uiMotion = {
    version: "4.7.2",
    presets: PRESETS,
    springProgress,
    duration: DEMO_DURATION,
    renderAt,
    scrubSelfTest
  };

  /* ------------------------------------------------------------------------
     2. Layered Opacity Crossfade & Rolling Odometer Helpers
     ------------------------------------------------------------------------ */
  function crossfadeText(targetEl, ghostEl, nextText) {
    if (!targetEl) return;
    const prevText = targetEl.textContent;
    if (prevText === nextText) return;
    targetEl.textContent = nextText;
    if (!ghostEl || !prevText || REDUCED_MOTION) return;

    if (targetEl._xfadeAnim) targetEl._xfadeAnim.cancel();
    ghostEl.textContent = prevText;
    ghostEl.style.display = "";
    targetEl._xfadeAnim = animateAnalytical(0.26, PRESETS.panel, (p) => {
      const clamped = Math.max(0, Math.min(1, p));
      ghostEl.style.opacity = String(1 - clamped);
      ghostEl.style.transform = "translate3d(0," + (-3 * clamped).toFixed(2) + "px,0)";
      targetEl.style.opacity = String(clamped);
      targetEl.style.transform = "translate3d(0," + (3 * (1 - clamped)).toFixed(2) + "px,0)";
    }, () => {
      ghostEl.textContent = "";
      ghostEl.style.opacity = "0";
      ghostEl.style.transform = "";
      targetEl.style.opacity = "";
      targetEl.style.transform = "";
    });
  }

  function renderOdometerDigits(container, numStr) {
    const chars = String(numStr).split("");
    if (container._odoLast === numStr) return;
    const prevChars = (container._odoLast || "").split("");
    container._odoLast = numStr;

    const existingCols = container.querySelectorAll(".ios-odo-col");
    if (existingCols.length !== chars.length) {
      container.innerHTML = chars.map(ch => {
        if (!/^\d$/.test(ch)) return '<span class="ios-odo-sep">' + ch + "</span>";
        const d = parseInt(ch, 10);
        return '<span class="ios-odo-col" data-digit="' + d + '"><span class="ios-odo-reel" style="transform:translate3d(0,-' + (d * 10) + '%,0)">' +
          "<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>" +
          "</span></span>";
      }).join("");
      return;
    }

    let colIdx = 0;
    chars.forEach((ch, i) => {
      if (!/^\d$/.test(ch)) return;
      const col = existingCols[colIdx++];
      if (!col) return;
      const reel = col.querySelector(".ios-odo-reel");
      const targetD = parseInt(ch, 10);
      const fromD = /^\d$/.test(prevChars[i] || "") ? parseInt(prevChars[i], 10) : parseInt(col.dataset.digit || "0", 10);
      col.dataset.digit = String(targetD);
      if (!reel || fromD === targetD) return;
      if (reel._odoAnim) reel._odoAnim.cancel();
      reel._odoAnim = animateAnalytical(0.45, PRESETS.landing, (p) => {
        const cur = fromD + (targetD - fromD) * p;
        reel.style.transform = "translate3d(0,-" + (cur * 10).toFixed(3) + "%,0)";
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Shell Structure (v4.7.1 Ergonomics Preserved 100%)
     ------------------------------------------------------------------------ */
  const ICON = {
    today: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M3.5 9.5h17M8 2.8v3.4M16 2.8v3.4"/><circle cx="12" cy="15" r="2"/></svg>',
    learn: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3.5"/><path d="M10 9.2v5.6l4.8-2.8z"/></svg>',
    review: '<svg viewBox="0 0 24 24"><rect x="4" y="6" width="13" height="15" rx="2.5"/><path d="M8 3h10.5A2.5 2.5 0 0 1 21 5.5V17"/><path d="M7.5 12.5l2.2 2.2 4-4.2"/></svg>',
    speak: '<svg viewBox="0 0 24 24"><rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.7M8.5 21.2h7"/></svg>',
    me: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="4"/><path d="M4.2 20.5c1.2-3.8 4.2-5.6 7.8-5.6s6.6 1.8 7.8 5.6"/></svg>'
  };
  const GROUPS = [
    { id: "today", label: "今日", title: "今日", tabs: [["today", "今日计划与进度"]] },
    { id: "learn", label: "学习", title: "剧集学习", tabs: [["live", "词汇"], ["script", "台词"], ["review", "复盘测验"], ["episodes", "40 集"]] },
    { id: "review", label: "复习", title: "复习", tabs: [["srs", "词卡"], ["dictation", "听写"], ["mindmap", "导图"]], badgeFrom: "srsDueBadge" },
    { id: "speak", label: "口语", title: "口语与写作", tabs: [["speaking", "跟读对话"], ["shadowing", "真实素材"], ["email", "邮件"]] },
    { id: "me", label: "我的", title: "我的", tabs: [["placement", "入学测试"], ["cast", "6 位主角"]] }
  ];
  const tabToGroup = {};
  GROUPS.forEach(g => g.tabs.forEach(([t]) => { tabToGroup[t] = g.id; }));
  const LS_KEY = "gpe_ios_last_tabs";
  let last = {};
  try { last = JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch (e) { last = {}; }

  document.body.classList.add("ios");

  // Large title under the nav bar with sibling ghost layer for layered crossfade
  const topbar = document.querySelector(".topbar");
  const title = document.createElement("div");
  title.className = "ios-large-title";
  title.innerHTML =
    '<span class="ios-xfade"><span class="ios-xfade-ghost ios-title-ghost" id="iosTitleGhost" aria-hidden="true"></span><span id="iosTitle"></span></span>' +
    '<small id="iosSubtitle"></small>';
  topbar.insertAdjacentElement("afterend", title);

  // Segmented control with spring-gliding thumb
  const workspace = document.querySelector(".workspace");
  const seg = document.createElement("div");
  seg.className = "ios-seg";
  seg.id = "iosSeg";
  workspace.insertBefore(seg, workspace.firstChild);

  let segThumbEl = null;
  let segCurrentX = 0;
  let segCurrentW = 0;
  let segThumbAnim = null;

  function ensureSegThumb() {
    segThumbEl = seg.querySelector(".ios-seg-thumb");
    if (!segThumbEl) {
      segThumbEl = document.createElement("div");
      segThumbEl.className = "ios-seg-thumb";
      segThumbEl.setAttribute("aria-hidden", "true");
      seg.insertBefore(segThumbEl, seg.firstChild);
    }
    return segThumbEl;
  }

  function syncSegThumb(animate) {
    const activeBtn = seg.querySelector("button.on");
    if (!activeBtn) return;
    const x = activeBtn.offsetLeft;
    const w = activeBtn.offsetWidth;
    if (!w) return; // JSDOM or hidden element: graceful CSS fallback
    const thumb = ensureSegThumb();
    seg.classList.add("has-thumb");
    if (segThumbAnim) segThumbAnim.cancel();

    if (!animate || !segCurrentW || REDUCED_MOTION) {
      segCurrentX = x;
      segCurrentW = w;
      thumb.style.width = w + "px";
      thumb.style.transform = "translate3d(" + x + "px,0,0)";
      return;
    }

    const fromX = segCurrentX;
    const fromW = segCurrentW;
    segThumbAnim = animateAnalytical(0.24, PRESETS.tab, (p) => {
      segCurrentX = fromX + (x - fromX) * p;
      segCurrentW = Math.max(24, fromW + (w - fromW) * p);
      thumb.style.width = segCurrentW.toFixed(2) + "px";
      thumb.style.transform = "translate3d(" + segCurrentX.toFixed(2) + "px,0,0)";
    });
  }

  window.addEventListener("resize", () => syncSegThumb(false));

  // Grouped list on the "我的" page
  const list = document.createElement("div");
  list.className = "ios-list";
  const desktopHref = document.body.getAttribute("data-desktop-href") || "";
  list.innerHTML =
    '<button type="button" id="iosOpenSettings">设置 · 音频 · 备份 · AI<span class="chev">›</span></button>' +
    '<button type="button" id="iosJumpReview">完播复盘与小测试<span class="chev">›</span></button>' +
    (desktopHref ? '<a href="' + desktopHref + '">打开电脑版<span class="chev">›</span></a>' : "") +
    '<div class="ios-hint">学习进度、词卡和缓存的音频都存在这台手机的浏览器里。换手机或清理浏览器前，先在「设置」里导出备份。在 Safari 里点「分享 → 添加到主屏幕」，就能像 App 一样全屏打开。</div>';
  workspace.insertBefore(list, seg);
  list.querySelector("#iosOpenSettings").addEventListener("click", () => document.getElementById("btnOpenSyncModal").click());
  list.querySelector("#iosJumpReview").addEventListener("click", () => document.getElementById("btnJumpReview").click());

  // Bottom tab bar with physical spring indicator dot
  const bar = document.createElement("nav");
  bar.className = "ios-tabbar";
  bar.setAttribute("role", "tablist");
  bar.innerHTML = GROUPS.map(g =>
    '<button type="button" class="ios-tab" role="tab" data-group="' + g.id + '">' + ICON[g.id] +
    '<span>' + g.label + '</span>' +
    (g.badgeFrom ? '<i class="ios-badge" id="iosBadge-' + g.id + '"></i>' : "") +
    '<span class="ios-tab-dot" aria-hidden="true"></span></button>'
  ).join("");
  document.body.appendChild(bar);

  /* ------------------------------------------------------------------------
     4. Mobile First-Screen Ergonomics + Odometer & Crossfade Upgrades
     ------------------------------------------------------------------------ */
  function setupMobileSrs() {
    const panel = document.querySelector("#tab-srs .panel-card");
    const scopeGroup = document.getElementById("srsScopeGroup");
    const statsBar = document.getElementById("srsStatsBar");
    const stage = panel && panel.querySelector(".srs-card-stage");
    const rateBar = document.getElementById("srsRateBar");
    if (!panel || !scopeGroup || !stage) return;

    const barEl = document.createElement("div");
    barEl.className = "ios-compact-bar";
    barEl.innerHTML =
      '<select id="iosSrsScopeSelect" class="ios-select" aria-label="切换词卡卡组"></select>' +
      '<span id="iosSrsQuickStat" class="ios-quick-stat"><span>到期 </span><span class="ios-odo" id="iosOdoDue">0</span><span> · </span><span class="ios-odo" id="iosOdoTotal">0</span><span>张</span></span>';
    panel.insertBefore(barEl, stage);

    const sel = barEl.querySelector("#iosSrsScopeSelect");
    const odoDue = barEl.querySelector("#iosOdoDue");
    const odoTotal = barEl.querySelector("#iosOdoTotal");

    const syncOptions = () => {
      const btns = [...scopeGroup.querySelectorAll("button[data-srs-scope]")];
      if (!btns.length) return;
      if (sel.options.length !== btns.length) {
        sel.innerHTML = btns.map(b =>
          '<option value="' + b.dataset.srsScope + '">' + b.textContent.trim() + "</option>"
        ).join("");
      }
      const active = btns.find(b => b.classList.contains("active")) || btns[0];
      if (active) sel.value = active.dataset.srsScope;
    };
    syncOptions();

    sel.addEventListener("change", () => {
      const targetBtn = scopeGroup.querySelector('button[data-srs-scope="' + sel.value + '"]');
      if (targetBtn) targetBtn.click();
    });
    new MutationObserver(syncOptions).observe(scopeGroup, {
      attributes: true, attributeFilter: ["class"], subtree: true, childList: true
    });

    const fold = document.createElement("details");
    fold.className = "ios-fold";
    fold.id = "iosSrsMoreFold";
    fold.innerHTML =
      '<summary><span>统计详情与 Anki 导出</span><span class="ios-fold-chev">▾</span></summary>' +
      '<div class="ios-fold-body"></div>';
    const body = fold.querySelector(".ios-fold-body");
    if (statsBar) body.appendChild(statsBar);
    const ankiEp = document.getElementById("btnExportAnkiEp");
    const ankiAll = document.getElementById("btnExportAnkiAll");
    if (ankiEp || ankiAll) {
      const ankiRow = document.createElement("div");
      ankiRow.className = "ios-anki-row";
      if (ankiEp) ankiRow.appendChild(ankiEp);
      if (ankiAll) ankiRow.appendChild(ankiAll);
      body.appendChild(ankiRow);
    }
    if (rateBar && rateBar.parentNode === panel) {
      rateBar.insertAdjacentElement("afterend", fold);
    } else {
      panel.appendChild(fold);
    }

    if (statsBar) {
      const syncQuick = () => {
        const pills = [...statsBar.querySelectorAll(".srs-stat-pill")];
        const totalTxt = (pills[0] ? (pills[0].querySelector("b")?.textContent || "") : "").replace(/[^\d]/g, "") || "0";
        const dueTxt = (pills[1] ? (pills[1].querySelector("b")?.textContent || "") : "").replace(/[^\d]/g, "") || "0";
        renderOdometerDigits(odoDue, dueTxt);
        renderOdometerDigits(odoTotal, totalTxt);
      };
      syncQuick();
      new MutationObserver(syncQuick).observe(statsBar, { childList: true, subtree: true, characterData: true });
    }

    // SRS Flashcard physical settle impulse on flip / card change
    const cardBox = document.getElementById("srsCardBox");
    if (cardBox) {
      let cardAnim = null;
      new MutationObserver(() => {
        if (REDUCED_MOTION) return;
        if (cardAnim) cardAnim.cancel();
        cardAnim = animateAnalytical(0.36, PRESETS.landing, (p) => {
          const s = 0.972 + 0.028 * p;
          const rx = 5 * (1 - p);
          const op = Math.min(1, 0.55 + 0.45 * p);
          cardBox.style.transform = "scale(" + s.toFixed(4) + ") rotateX(" + rx.toFixed(2) + "deg)";
          cardBox.style.opacity = String(op.toFixed(3));
        }, () => {
          cardBox.style.transform = "";
          cardBox.style.opacity = "";
        });
      }).observe(cardBox, { childList: true });
    }
  }

  function setupMobilePlayerFold() {
    const box = document.querySelector(".player-card .controls-box");
    const audioGrp = document.getElementById("audioModeGroup");
    const subGrp = document.getElementById("subModeGroup");
    const commuteBar = document.getElementById("commuteBar");
    const hintBar = box && box.querySelector(".hint-bar");
    if (!box || !audioGrp) return;

    const fold = document.createElement("details");
    fold.className = "ios-fold ios-player-fold";
    fold.id = "iosPlayerOptsFold";
    fold.innerHTML =
      '<summary><span class="ios-xfade"><span class="ios-xfade-ghost" id="iosPlayerOptsGhost" aria-hidden="true"></span><span id="iosPlayerOptsSummary">倍速 · 字幕 · 通勤连播</span></span><span class="ios-fold-chev">▾</span></summary>' +
      '<div class="ios-fold-body"></div>';
    const body = fold.querySelector(".ios-fold-body");
    [audioGrp, subGrp, commuteBar, hintBar].forEach(el => { if (el) body.appendChild(el); });
    box.appendChild(fold);

    const summaryEl = fold.querySelector("#iosPlayerOptsSummary");
    const ghostEl = fold.querySelector("#iosPlayerOptsGhost");
    const syncSummary = () => {
      const a = audioGrp.querySelector(".seg-btn.active")?.textContent.trim() || "1.0x";
      const s = subGrp?.querySelector(".seg-btn.active")?.textContent.trim() || "双语";
      const cBtn = document.getElementById("btnCommuteMode");
      const cOn = cBtn && cBtn.classList.contains("active");
      const cSeason = document.querySelector("#commuteSeasonGroup .commute-s-btn.active")?.dataset.season || "";
      const next = a + " · " + s + (cOn ? (" · 通勤" + (cSeason || "开")) : " · 更多设置");
      crossfadeText(summaryEl, ghostEl, next);
    };
    syncSummary();
    new MutationObserver(syncSummary).observe(body, {
      attributes: true, attributeFilter: ["class"], subtree: true, characterData: true, childList: true
    });
  }

  function setupMobileMindmapSelect() {
    const toolbar = document.querySelector("#tab-mindmap .mm-toolbar");
    const mmSel = document.getElementById("mmMapSelector");
    if (!toolbar || !mmSel) return;

    const sel = document.createElement("select");
    sel.id = "iosMmSelect";
    sel.className = "ios-select";
    sel.setAttribute("aria-label", "切换场景语块导图");
    toolbar.insertBefore(sel, mmSel);

    const syncMm = () => {
      const btns = [...mmSel.querySelectorAll("button")];
      if (!btns.length) return;
      sel.innerHTML = btns.map((b, i) =>
        '<option value="' + i + '"' + (b.classList.contains("active") ? " selected" : "") + ">" + b.textContent.trim() + "</option>"
      ).join("");
    };
    syncMm();
    sel.addEventListener("change", () => {
      const btns = [...mmSel.querySelectorAll("button")];
      const idx = parseInt(sel.value, 10);
      if (btns[idx]) btns[idx].click();
    });
    new MutationObserver(syncMm).observe(mmSel, { childList: true, subtree: true, attributes: true });
  }

  function setupMobileSpeakingFold() {
    const rpBox = document.querySelector("#tab-speaking .ai-byok-box");
    if (!rpBox || !rpBox.parentNode) return;
    const fold = document.createElement("details");
    fold.className = "ios-fold ios-rp-fold";
    fold.id = "iosAiRpFold";
    fold.innerHTML =
      '<summary><span>AI 语音角色扮演（点此展开对话）</span><span class="ios-fold-chev">▾</span></summary>' +
      '<div class="ios-fold-body"></div>';
    rpBox.parentNode.insertBefore(fold, rpBox);
    fold.querySelector(".ios-fold-body").appendChild(rpBox);
    const startBtn = document.getElementById("btnStartAiDrill");
    if (startBtn) startBtn.addEventListener("click", () => { fold.open = true; });
  }

  /* ------------------------------------------------------------------------
     5. Tactile Press Springs, Dictation Feedback, Fold Physics & Bottom Sheet
     ------------------------------------------------------------------------ */
  function setupTactilePressSprings() {
    const PRESS_SELECTOR = ".btn, .srs-rate-btn, .dict-opt, .bento-quick-btn, .ios-tab, .ios-list button, .ios-list a, .srs-card";
    const activeSprings = new WeakMap();

    function getSpring(el) {
      let sp = activeSprings.get(el);
      if (!sp) {
        sp = createSpringTracker(1, PRESETS.pointer, (v) => {
          el.style.transform = Math.abs(v - 1) < 0.001 ? "" : "scale(" + v.toFixed(4) + ")";
        });
        activeSprings.set(el, sp);
      }
      return sp;
    }

    document.addEventListener("pointerdown", (e) => {
      if (REDUCED_MOTION) return;
      const el = e.target.closest(PRESS_SELECTOR);
      if (!el || el.disabled) return;
      const isTab = el.classList.contains("ios-tab") || el.classList.contains("tab-btn");
      getSpring(el).setTarget(isTab ? 0.986 : 0.976);
      const release = () => {
        getSpring(el).setTarget(1);
        window.removeEventListener("pointerup", release);
        window.removeEventListener("pointercancel", release);
      };
      window.addEventListener("pointerup", release, { once: true });
      window.addEventListener("pointercancel", release, { once: true });
    }, { passive: true });
  }

  function setupDictationPhysics() {
    const stage = document.getElementById("dictStage");
    if (!stage) return;
    new MutationObserver((muts) => {
      if (REDUCED_MOTION) return;
      muts.forEach(m => {
        if (m.type !== "attributes" || m.attributeName !== "class") return;
        const el = m.target;
        if (!el.classList || !el.classList.contains("dict-opt")) return;
        if (el.classList.contains("ok")) {
          animateAnalytical(0.32, PRESETS.landing, (p) => {
            const s = 0.96 + 0.04 * p;
            el.style.transform = "scale(" + s.toFixed(4) + ")";
          }, () => { el.style.transform = ""; });
        } else if (el.classList.contains("err")) {
          // Restrained damped horizontal micro-recoil (never cartoonish bounce)
          animateAnalytical(0.28, PRESETS.panel, (p) => {
            const x = Math.sin(p * Math.PI * 3) * (1 - p) * 4.5;
            el.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
          }, () => { el.style.transform = ""; });
        }
      });
    }).observe(stage, { attributes: true, attributeFilter: ["class"], subtree: true });
  }

  function setupFoldSpringPhysics() {
    document.querySelectorAll("details.ios-fold").forEach(fold => {
      fold.addEventListener("toggle", () => {
        if (REDUCED_MOTION) return;
        const body = fold.querySelector(".ios-fold-body");
        if (!body || !fold.open) return;
        animateAnalytical(0.32, PRESETS.panel, (p) => {
          const c = Math.max(0, Math.min(1, p));
          body.style.opacity = String(c.toFixed(3));
          body.style.transform = "translate3d(0," + (-6 * (1 - c)).toFixed(2) + "px,0)";
        }, () => {
          body.style.opacity = "";
          body.style.transform = "";
        });
      });
    });
  }

  function setupBottomSheetPhysics() {
    const modal = document.getElementById("syncModal");
    const panel = modal && modal.querySelector(".modal-panel");
    if (!modal || !panel) return;

    if (!panel.querySelector(".ios-sheet-handle-wrap")) {
      const wrap = document.createElement("div");
      wrap.className = "ios-sheet-handle-wrap";
      wrap.innerHTML = '<div class="ios-sheet-handle"></div>';
      panel.insertBefore(wrap, panel.firstChild);

      let startY = 0, dy = 0, dragging = false;
      const sheetSpring = createSpringTracker(0, PRESETS.panel, (y) => {
        panel.style.transform = y <= 0.5 ? "" : "translate3d(0," + y.toFixed(1) + "px,0)";
      });

      wrap.addEventListener("pointerdown", (e) => {
        dragging = true;
        startY = e.clientY;
        dy = 0;
        sheetSpring.stop();
        if (wrap.setPointerCapture) {
          try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });
      wrap.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        dy = Math.max(0, e.clientY - startY);
        panel.style.transform = "translate3d(0," + dy.toFixed(1) + "px,0)";
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        if (dy > 90 && typeof window.closeSyncModal === "function") {
          panel.style.transform = "";
          window.closeSyncModal();
        } else {
          sheetSpring.setTarget(0);
        }
      };
      wrap.addEventListener("pointerup", endDrag);
      wrap.addEventListener("pointercancel", endDrag);
    }

    let sheetAnim = null;
    new MutationObserver(() => {
      if (REDUCED_MOTION || !modal.classList.contains("open")) return;
      if (sheetAnim) sheetAnim.cancel();
      sheetAnim = animateAnalytical(0.42, PRESETS.panel, (p) => {
        const y = 100 * (1 - Math.max(0, Math.min(1, p)));
        panel.style.transform = y < 0.2 ? "" : "translate3d(0," + y.toFixed(2) + "%,0)";
      }, () => { panel.style.transform = ""; });
    }).observe(modal, { attributes: true, attributeFilter: ["class"] });
  }

  setupMobileSrs();
  setupMobilePlayerFold();
  setupMobileMindmapSelect();
  setupMobileSpeakingFold();
  setupTactilePressSprings();
  setupDictationPhysics();
  setupFoldSpringPhysics();
  setupBottomSheetPhysics();

  function subtitle() {
    const p = document.getElementById("progressText");
    return p ? p.textContent : "";
  }

  let prevGroupId = null;

  function paintGroup(gid, tab) {
    const g = GROUPS.find(x => x.id === gid) || GROUPS[1];
    const groupChanged = prevGroupId !== g.id;
    prevGroupId = g.id;

    document.body.setAttribute("data-group", g.id);
    bar.querySelectorAll(".ios-tab").forEach(b => {
      const on = b.dataset.group === g.id;
      const wasOn = b.classList.contains("on");
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      if (on && !wasOn && !REDUCED_MOTION) {
        const svg = b.querySelector("svg");
        if (svg) {
          animateAnalytical(0.20, PRESETS.tab, (p) => {
            const wave = Math.sin(Math.min(1, p) * Math.PI);
            const lift = -1.0 * wave;
            const sc = 1 + 0.03 * wave;
            svg.style.transform = "translate3d(0," + lift.toFixed(2) + "px,0) scale(" + sc.toFixed(4) + ")";
          }, () => { svg.style.transform = ""; });
        }
      }
    });

    const titleEl = document.getElementById("iosTitle");
    const titleGhost = document.getElementById("iosTitleGhost");
    crossfadeText(titleEl, titleGhost, g.title);
    document.getElementById("iosSubtitle").textContent = subtitle();

    seg.classList.toggle("single", g.tabs.length < 2);
    if (groupChanged || !seg.querySelector("button")) {
      segCurrentW = 0;
      seg.classList.remove("has-thumb");
      seg.innerHTML = '<div class="ios-seg-thumb" aria-hidden="true"></div>' + g.tabs.map(([t, label]) => {
        const src = document.querySelector('.tab-btn[data-tab="' + t + '"] .tab-badge');
        const badge = src && t !== "review" ? ' <span class="tab-badge">' + src.textContent + "</span>" : "";
        return '<button type="button" data-tab="' + t + '" class="' + (t === tab ? "on" : "") + '">' + label + badge + "</button>";
      }).join("");
      RAF(() => syncSegThumb(false));
    } else {
      seg.querySelectorAll("button[data-tab]").forEach(b => {
        b.classList.toggle("on", b.dataset.tab === tab);
      });
      syncSegThumb(true);
    }

    // Restrained panel settle (4px micro-settle, zero translateY(20px) AI slop)
    const activePanel = document.getElementById("tab-" + tab);
    if (activePanel && !REDUCED_MOTION) {
      if (activePanel._panelAnim) activePanel._panelAnim.cancel();
      activePanel._panelAnim = animateAnalytical(0.16, PRESETS.tab, (p) => {
        const c = Math.max(0, Math.min(1, p));
        activePanel.style.opacity = String((0.78 + 0.22 * c).toFixed(3));
        activePanel.style.transform = "translate3d(0," + (1.5 * (1 - c)).toFixed(2) + "px,0)";
      }, () => {
        activePanel.style.opacity = "";
        activePanel.style.transform = "";
      });
    }
  }

  // Wrap the app's switchTab so jumps made by the app also move the bottom bar
  const baseSwitch = window.switchTab;
  window.switchTab = function iosSwitchTab(tab) {
    baseSwitch(tab);
    const gid = tabToGroup[tab] || "learn";
    last[gid] = tab;
    try { localStorage.setItem(LS_KEY, JSON.stringify(last)); } catch (e) { /* private mode */ }
    paintGroup(gid, tab);
  };

  function openGroup(gid) {
    const g = GROUPS.find(x => x.id === gid);
    const tab = (last[gid] && g.tabs.some(([t]) => t === last[gid])) ? last[gid] : g.tabs[0][0];
    window.switchTab(tab);
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  bar.addEventListener("click", e => {
    const b = e.target.closest(".ios-tab");
    if (b) openGroup(b.dataset.group);
  });
  seg.addEventListener("click", e => {
    const b = e.target.closest("button[data-tab]");
    if (b) window.switchTab(b.dataset.tab);
  });

  // Mirror the "due cards" badge onto the 复习 tab
  GROUPS.filter(g => g.badgeFrom).forEach(g => {
    const src = document.getElementById(g.badgeFrom);
    const dst = document.getElementById("iosBadge-" + g.id);
    if (!src || !dst) return;
    const sync = () => {
      const n = parseInt(src.textContent, 10) || 0;
      dst.textContent = n > 99 ? "99+" : String(n);
      dst.setAttribute("data-zero", n ? "0" : "1");
    };
    sync();
    new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true });
  });
  const prog = document.getElementById("progressText");
  if (prog) new MutationObserver(() => { document.getElementById("iosSubtitle").textContent = subtitle(); })
    .observe(prog, { childList: true, characterData: true, subtree: true });

  // Start on 今日 the first time, then wherever the learner left off
  const activeBtn = document.querySelector(".tab-btn.active");
  const startTab = last.__current || (activeBtn ? activeBtn.dataset.tab : "today");
  window.switchTab(tabToGroup[startTab] ? startTab : "today");
  window.addEventListener("pagehide", () => {
    const a = document.querySelector(".tab-btn.active");
    if (a) { last.__current = a.dataset.tab; try { localStorage.setItem(LS_KEY, JSON.stringify(last)); } catch (e) { /* ignore */ } }
  });
})();
