/* Mobile shell (iOS style): bottom tab bar with 5 groups, a segmented control for the
   sections inside each group, and a large title. It reuses every panel and every
   function of the desktop app; nothing is removed, only re-arranged. */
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

  // Large title under the nav bar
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
