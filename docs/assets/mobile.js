/* Mobile shell (iOS style): bottom tab bar with 5 groups, a segmented control for the
   sections inside each group, native dropdowns for multi-option switchers, and
   collapsible drawers for secondary controls so every primary task fits in the first screen. */
(function iosShell() {
  "use strict";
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

  // Large title under the nav bar (shown compactly on 今日/我的, hidden on action tabs)
  const topbar = document.querySelector(".topbar");
  const title = document.createElement("div");
  title.className = "ios-large-title";
  title.innerHTML = '<span id="iosTitle"></span><small id="iosSubtitle"></small>';
  topbar.insertAdjacentElement("afterend", title);

  // Segmented control for the sections of the current group
  const workspace = document.querySelector(".workspace");
  const seg = document.createElement("div");
  seg.className = "ios-seg";
  seg.id = "iosSeg";
  workspace.insertBefore(seg, workspace.firstChild);

  // Grouped list on the "我的" page: settings, backup, desktop link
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

  // Bottom tab bar
  const bar = document.createElement("nav");
  bar.className = "ios-tabbar";
  bar.setAttribute("role", "tablist");
  bar.innerHTML = GROUPS.map(g =>
    '<button type="button" class="ios-tab" role="tab" data-group="' + g.id + '">' + ICON[g.id] +
    '<span>' + g.label + '</span>' + (g.badgeFrom ? '<i class="ios-badge" id="iosBadge-' + g.id + '"></i>' : "") + '</button>'
  ).join("");
  document.body.appendChild(bar);

  /* ------------------------------------------------------------------------
     v4.7.1 Mobile First-Screen Ergonomics:
     1) SRS deck buttons -> 1-row native dropdown + compact stat pill;
        Anki export & full stats -> collapsible drawer below the flashcard.
     2) Player secondary options (speed/sub/commute/MP4) -> collapsible drawer
        with live summary inside .controls-box.
     3) Mindmap 6-button wall -> 1-row native dropdown next to toggle button.
     4) Speaking AI Roleplay box -> collapsible drawer below shadowing stage.
     ------------------------------------------------------------------------ */
  function setupMobileSrs() {
    const panel = document.querySelector("#tab-srs .panel-card");
    const scopeGroup = document.getElementById("srsScopeGroup");
    const statsBar = document.getElementById("srsStatsBar");
    const stage = panel && panel.querySelector(".srs-card-stage");
    const rateBar = document.getElementById("srsRateBar");
    if (!panel || !scopeGroup || !stage) return;

    // 1-row compact bar: dropdown + live due/total pill
    const barEl = document.createElement("div");
    barEl.className = "ios-compact-bar";
    barEl.innerHTML =
      '<select id="iosSrsScopeSelect" class="ios-select" aria-label="切换词卡卡组"></select>' +
      '<span id="iosSrsQuickStat" class="ios-quick-stat">词卡就绪</span>';
    panel.insertBefore(barEl, stage);

    const sel = barEl.querySelector("#iosSrsScopeSelect");
    const quickStat = barEl.querySelector("#iosSrsQuickStat");

    const syncOptions = () => {
      const btns = [...scopeGroup.querySelectorAll("button[data-srs-scope]")];
      if (!btns.length) return;
      if (sel.options.length !== btns.length) {
        sel.innerHTML = btns.map(b =>
          '<option value="' + b.dataset.srsScope + '">' + b.textContent.trim() + '</option>'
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

    // Collapsible drawer below the flashcard for stats & Anki CSV export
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

    // Mirror concise due/count stat into the 1-row bar
    if (statsBar) {
      const syncQuick = () => {
        const pills = [...statsBar.querySelectorAll(".srs-stat-pill")];
        const totalTxt = pills[0] ? (pills[0].querySelector("b")?.textContent || "").trim() : "";
        const dueTxt = pills[1] ? (pills[1].querySelector("b")?.textContent || "").trim() : "";
        if (totalTxt || dueTxt) {
          quickStat.textContent = "到期 " + (dueTxt || "0") + " · " + (totalTxt || "0") + "张";
        }
      };
      syncQuick();
      new MutationObserver(syncQuick).observe(statsBar, { childList: true, subtree: true, characterData: true });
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
      '<summary><span id="iosPlayerOptsSummary">倍速 · 字幕 · 通勤连播</span><span class="ios-fold-chev">▾</span></summary>' +
      '<div class="ios-fold-body"></div>';
    const body = fold.querySelector(".ios-fold-body");
    [audioGrp, subGrp, commuteBar, hintBar].forEach(el => { if (el) body.appendChild(el); });
    box.appendChild(fold);

    const summaryEl = fold.querySelector("#iosPlayerOptsSummary");
    const syncSummary = () => {
      const a = audioGrp.querySelector(".seg-btn.active")?.textContent.trim() || "1.0x";
      const s = subGrp?.querySelector(".seg-btn.active")?.textContent.trim() || "双语";
      const cBtn = document.getElementById("btnCommuteMode");
      const cOn = cBtn && cBtn.classList.contains("active");
      const cSeason = document.querySelector("#commuteSeasonGroup .commute-s-btn.active")?.dataset.season || "";
      summaryEl.textContent = a + " · " + s + (cOn ? (" · 通勤" + (cSeason || "开")) : " · 更多设置");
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
        '<option value="' + i + '"' + (b.classList.contains("active") ? " selected" : "") + '>' + b.textContent.trim() + '</option>'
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

  setupMobileSrs();
  setupMobilePlayerFold();
  setupMobileMindmapSelect();
  setupMobileSpeakingFold();

  function subtitle() {
    const p = document.getElementById("progressText");
    return p ? p.textContent : "";
  }

  function paintGroup(gid, tab) {
    const g = GROUPS.find(x => x.id === gid) || GROUPS[1];
    document.body.setAttribute("data-group", g.id);
    bar.querySelectorAll(".ios-tab").forEach(b => {
      const on = b.dataset.group === g.id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.getElementById("iosTitle").textContent = g.title;
    document.getElementById("iosSubtitle").textContent = subtitle();
    seg.classList.toggle("single", g.tabs.length < 2);
    seg.innerHTML = g.tabs.map(([t, label]) => {
      const src = document.querySelector('.tab-btn[data-tab="' + t + '"] .tab-badge');
      const badge = src && t !== "review" ? ' <span class="tab-badge">' + src.textContent + '</span>' : "";
      return '<button type="button" data-tab="' + t + '" class="' + (t === tab ? "on" : "") + '">' + label + badge + "</button>";
    }).join("");
  }

  // Wrap the app's switchTab so jumps made by the app (e.g. episode end -> review)
  // also move the bottom bar to the right group.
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
