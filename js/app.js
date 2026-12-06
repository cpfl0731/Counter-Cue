(function () {
  const D = window.OOS_DATA;
  const illustration = window.COUNTER_CUE_ICONS?.illustration || (() => icon("comment"));
  const Store = window.OOS_STORE;
  const Account = window.COUNTER_CUE_ACCOUNT;
  const NICKNAME_LIMIT = 20;
  const accountForm = { uid: null, draft: null, busy: "", error: "", nicknameError: "" };
  const Speech = window.OOS_SPEECH;
  const Practice = window.OOS_PRACTICE;


  const appEl = document.getElementById("app");
  const CUSTOM_SITUATION_LIMIT = 100;
  const GOOGLE_MARK = `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
    <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62Z"/>
    <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.85.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18Z"/>
    <path fill="#FBBC05" d="M3.96 10.71A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.04l3-2.33Z"/>
    <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.45 1.35l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.96l3 2.33A5.41 5.41 0 0 1 9 3.58Z"/>
  </svg>`;
  const BRAND_WORDMARK = '<b class="brand-initial">C</b>ounter <b class="brand-initial">C</b>ue';
  const SUPPORT_STORAGE_NOTE = "제출한 내용은 이 기기에 저장돼요.";
  const SUPPORT_SAVE_ERROR = "저장하지 못했어요. 다시 시도해 주세요.";
  const SUPPORT_SUBMITTED = "제출 완료";
  const BRAND_TAGLINE = "지금은 보고, 다음엔 내가 말하는 응대 영어";

  const icons = {
    back: '<path d="m12 5-7 7 7 7M5 12h15"/>',
    switchAccount: '<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',
    logout: '<path d="M10 4H5v16h5m-1-8h12m-4-4 4 4-4 4"/>',
    pencil: '<path d="m14 6 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a20 20 0 0 0 18 0m-9 1v3"/>',
    star: '<path d="m12 3 2.8 5.7 6.3.9-4.5 4.5 1 6.2-5.6-3-5.6 3 1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    trash: '<path d="M4 7h16M10 7V4h4v3M7 7l1 13h8l1-13m-6 3v6m2-6v6"/>',
    bookmark: '<path d="M6 4h12v16l-6-4-6 4z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    gear: '<path d="M10 3h4l.6 2.5 1.7.9 2.4-.7 2 3.4-1.8 1.8v2.2l1.8 1.8-2 3.4-2.4-.7-1.7.9L14 21h-4l-.6-2.5-1.7-.9-2.4.7-2-3.4 1.8-1.8v-2.2L3.3 9.1l2-3.4 2.4.7 1.7-.9L10 3Z"/><circle cx="12" cy="12" r="3"/>',
    home: '<path d="m3 10 9-7 9 7v2h-2v8h-5v-5h-4v5H5v-8H3z" fill="currentColor" stroke="none"/>',
    comment: '<path d="M20 11a8 8 0 0 1-8 8 10 10 0 0 1-3.5-.6L4 20l1.3-4A8 8 0 1 1 20 11Z"/><path d="M9 11h.1m3 0h.1m3 0h.1"/>',
    speaker: '<path d="M4 9h4l4-4v14l-4-4H4z" fill="currentColor"/><path d="M16 8a6 6 0 0 1 0 8m2.5-10.5a9 9 0 0 1 0 13"/>',
    mic: '<rect x="9" y="2.5" width="6" height="12.5" rx="3" fill="currentColor"/><path d="M5.5 10v2a6.5 6.5 0 0 0 13 0v-2M12 18.5v3m-3.5 0h7"/>',
    expand: '<path d="M8 4H4v4m12-4h4v4m0 8v4h-4M4 16v4h4"/>',
    ear: '<path d="M7 10a5 5 0 0 1 10 0c0 2.5-2.4 3.7-3.3 5.4-.8 1.5-.7 4.6-3.7 4.6a3 3 0 0 1-3-3m1.8-6.4a2.7 2.7 0 1 1 4 2.4"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrowDown: '<path d="M12 4v15m-5-5 5 5 5-5"/>',
    wand: '<path d="m4 19 13-13a2 2 0 0 1 3 3L7 22a2 2 0 0 1-3-3ZM14 9l3 3M6 3v6M3 6h6m11 8v5m-2.5-2.5h5M14 2v4m-2-2h4"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
    more: '<path d="M5 12h.1m6.9 0h.1m6.9 0h.1" stroke-width="3"/>',
    play: '<path d="M7 4.5a1 1 0 0 1 1.5-.8l11 7.5a1 1 0 0 1 0 1.6l-11 7.5a1 1 0 0 1-1.5-.8z" fill="currentColor" stroke="none"/>',
  };

  function icon(name) {
    return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  }

  const state = {
    tab: "work",
    view: "home", // home | flow | guest-advice | entry | onboarding | account | inquiry | report | favorite-situations | favorite-situation | guest-practice-history | guest-practice-all
    situationId: null,
    nodeId: null,
    history: [],
    slots: {},
    flowIndustry: null,
    guestOpen: false,
    readAloudAttempt: null,
    guestAdvice: null,
    modal: null, // confirm dialogs
    industryPopup: false, // center popup for industry
    phraseFilter: null, // industry id; null → current work industry
    practiceSession: null,
    practiceDraft: "",
    practiceLaunch: null,
    practiceBusy: false,
    practiceError: "",
    practiceReview: null,
    practiceVoiceDraft: null,
    practiceMode: null, // null | 'text' | 'voice'
    practiceIndustry: null, // industry id after mode pick
    practiceQuickPick: false, // short text/voice sheet from favorite detail
    practiceReturn: null, // 'phrases' | null — where to go after exit
    listening: false,
    listenHandle: null,
    fromPhrases: false,
    flowReturn: null,
    favoriteReturn: null,
    favoriteSituation: null,
    guestPracticeIndustry: null,
    custom: null,
    report: null,
    voiceExpanded: false,
  };

  const tabLocations = new Map();
  const tabLocationFields = ["view", "situationId", "nodeId", "history", "slots", "flowIndustry", "fromPhrases", "flowReturn"];
  const defaultTabLocation = Object.fromEntries(tabLocationFields.map((key) => [key, state[key]]));
  let toastTimer = null;
  let historyUndoTimer = null;
  const historyUndoRecords = [];
  let practiceListenAttempt = null;
  const revealedTranslations = new WeakSet();
  const swipeTipsSeenThisSession = new Set();
  let activeSwipeTip = null;

  // Smooth confirm: overlay without wiping the page (avoids flicker)
  function showConfirm(opts) {
    hideConfirm();
    const back = document.createElement("div");
    back.id = "oos-confirm";
    back.className = "popup-back popup-smooth";
    back.setAttribute("role", "presentation");
    back.innerHTML = `<div class="popup-card popup-card-confirm" role="dialog" aria-modal="true">
      <h3 class="popup-title">${esc(opts.title || "삭제할까요?")}</h3>
      <p class="popup-sub">${esc(opts.body || "")}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-secondary" data-confirm="no">취소</button>
        <button type="button" class="btn btn-danger" data-confirm="yes">${esc(opts.okLabel || "삭제")}</button>
      </div>
    </div>`;
    const cancel = () => {
      hideConfirm();
      if (opts.onCancel) opts.onCancel();
    };
    back.addEventListener("click", (e) => {
      if (e.target === back) cancel();
    });
    back.querySelector('[data-confirm="no"]').addEventListener("click", cancel);
    back.querySelector('[data-confirm="yes"]').addEventListener("click", () => {
      hideConfirm();
      if (opts.onOk) opts.onOk();
    });
    document.body.appendChild(back);
    requestAnimationFrame(() => back.classList.add("is-visible"));
  }

  function hideConfirm() {
    const el = document.getElementById("oos-confirm");
    if (el) el.remove();
  }

  function hideIndustryPopup() {
    state.industryPopup = false;
    const el = document.getElementById("oos-industry-popup");
    if (el) el.remove();
  }

  function showIndustryPopup() {
    hideIndustryPopup();
    state.industryPopup = true;
    const current = industryId();
    const back = document.createElement("div");
    back.id = "oos-industry-popup";
    back.className = "popup-back";
    back.setAttribute("role", "presentation");
    back.innerHTML = `<div class="popup-card popup-card-compact" role="dialog" aria-modal="true" aria-label="업종 변경">
      <div class="popup-industry-grid">
        ${D.INDUSTRIES.map(
          (i) =>
            `<button type="button" class="popup-tile ${current === i.id ? "is-current" : ""}" data-industry="${i.id}">
              <span class="ico" aria-hidden="true">${illustration(i.icon)}</span>
              <span class="label">${i.label}</span>
            </button>`
        ).join("")}
      </div>
    </div>`;
    back.addEventListener("click", (e) => {
      if (e.target === back) hideIndustryPopup();
    });
    back.querySelectorAll("[data-industry]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectIndustry(btn.getAttribute("data-industry"));
      });
    });
    document.body.appendChild(back);
  }

  function hideQuickPractice() {
    state.practiceQuickPick = false;
    const el = document.getElementById("oos-quick-practice");
    if (el) el.remove();
  }

  function showQuickPractice(trigger) {
    const current = currentPhrase();
    if (!current || !state.fromPhrases || state.practiceLaunch) return;
    openPracticeModePicker(trigger, current.sit, {
      title: "이 상황 연습하기",
      industryId: state.flowIndustry || industryId(),
      returnTo: "phrases",
    });
  }

  function showGuestPractice(trigger, seed, returnTo) {
    if (!seed || state.practiceLaunch) return;
    openPracticeModePicker(trigger, { id: seed.situationId, title: D.guestPracticeTitle(seed) }, {
      title: "이 상황 연습하기",
      industryId: seed.industryId,
      guestPractice: seed,
      returnTo,
    });
  }

  function openPracticeModePicker(trigger, situation, options) {
    const industry = D.getIndustry(options.industryId);
    const optionLabel = options.guestPractice ? D.guestPracticeOptionsLabel(options.guestPractice) : "";
    const summary = [industry?.label, situation.title, optionLabel].filter(Boolean).join(" · ");

    hideQuickPractice();
    state.practiceQuickPick = true;
    const back = document.createElement("div");
    back.id = "oos-quick-practice";
    back.className = "popup-back";
    back.setAttribute("role", "presentation");
    back.innerHTML = `<div class="popup-card popup-card-confirm" role="dialog" aria-modal="true" aria-labelledby="quick-practice-title">
      <h2 class="popup-title" id="quick-practice-title">${esc(options.title)}</h2>
      <p class="popup-sub">${esc(summary)}</p>
      <div class="btn-row quick-practice-modes">
        <button type="button" class="btn quick-practice-text" data-qp="text"><span lang="en">Text</span><small>글로 답하기</small></button>
        <button type="button" class="btn quick-practice-voice" data-qp="voice"><span lang="en">Voice</span><small>말로 답하기</small></button>
      </div>
      <button type="button" class="quick-practice-close" data-qp-close>닫기</button>
    </div>`;
    function close() {
      hideQuickPractice();
      trigger?.focus();
    }
    back.addEventListener("click", (event) => {
      if (event.target === back) close();
    });
    back.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });
    back.querySelector("[data-qp-close]").addEventListener("click", close);
    back.querySelectorAll("[data-qp]").forEach((button) => {
      button.addEventListener("click", () => {
        close();
        launchPractice(situation.id, { ...options, mode: button.getAttribute("data-qp") });
      });
    });
    document.body.appendChild(back);
    back.querySelector("[data-qp]").focus();
  }

  /** Toast without full re-render (avoids page remount flicker) */
  function toast(msg) {
    let el = document.getElementById("oos-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "oos-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = String(msg == null ? "" : msg);
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el && el.parentNode) el.remove();
    }, 2200);
  }

  function dismissHistoryUndo() {
    clearTimeout(historyUndoTimer);
    historyUndoRecords.length = 0;
    document.getElementById("oos-history-undo")?.remove();
  }

  function scheduleHistoryUndoDismissal() {
    clearTimeout(historyUndoTimer);
    historyUndoTimer = setTimeout(dismissHistoryUndo, 6000);
  }

  function showHistoryUndo(deletion, keyboard) {
    historyUndoRecords.push(deletion);
    let bar = document.getElementById("oos-history-undo");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "oos-history-undo";
      bar.className = "toast history-undo";
      bar.innerHTML = `<span role="status"></span><button type="button">실행 취소</button>`;
      const undo = bar.querySelector("button");
      undo.addEventListener("click", () => {
        try {
          Store.restoreSwipeEntries(historyUndoRecords);
        } catch {
          toast("삭제를 취소하지 못했어요. 다시 눌러 주세요.");
          return;
        }
        const restoreFocus = document.activeElement === undo;
        dismissHistoryUndo();
        if (state.tab === "practice" && !state.custom && !state.practiceSession && !state.practiceMode) {
          render();
        } else if (state.tab === "phrases" || (state.view === "guest-advice" && !state.listening)) {
          render();
        }
        if (restoreFocus) appEl.querySelector(".page-title")?.focus({ preventScroll: true });
        toast("삭제를 취소했어요.");
      });
      undo.addEventListener("focus", () => clearTimeout(historyUndoTimer));
      undo.addEventListener("blur", () => {
        if (historyUndoRecords.length) scheduleHistoryUndoDismissal();
      });
      document.body.appendChild(bar);
    }
    const count = historyUndoRecords.length;
    const message = {
      favorites: "즐겨찾기에서 삭제했어요.",
      guestPractice: "저장한 상황을 삭제했어요.",
      recentGuestPractice: "최근 응대에서 삭제했어요.",
    }[deletion.collection];
    bar.querySelector("[role=status]").textContent = count > 1 ? `항목 ${count}개를 삭제했어요.` : message;
    scheduleHistoryUndoDismissal();
    if (keyboard) bar.querySelector("button").focus({ preventScroll: true });
  }

  function industryId() {
    return Store.getIndustryId();
  }

  function pageScroll(top) {
    const page = document.scrollingElement;
    if (!page) return 0;
    if (top != null) page.scrollTop = top;
    return page.scrollTop;
  }

  function rememberTabLocation() {
    const location = Object.fromEntries(tabLocationFields.map((key) => [key, state[key]]));
    const log = document.getElementById("chat-log");
    location.chatScroll = log && log.scrollHeight - log.clientHeight - log.scrollTop > 4 ? log.scrollTop : null;
    location.scrollTop = pageScroll();
    location.requestsOpen = !!appEl.querySelector(".guest-advice-more")?.open;
    location.recentPhrasesOpen = !!appEl.querySelector(".favorite-recent")?.open;
    tabLocations.set(state.tab, location);
  }

  function restoreTabLocation(tab) {
    const location = tabLocations.get(tab);
    Object.assign(state, defaultTabLocation, location);
    state.tab = tab;
    render();
    const requests = appEl.querySelector(".guest-advice-more");
    if (requests) requests.open = !!location?.requestsOpen;
    const recent = appEl.querySelector(".favorite-recent");
    if (recent) recent.open = !!location?.recentPhrasesOpen;
    const log = document.getElementById("chat-log");
    if (log && location?.chatScroll != null) log.scrollTop = location.chatScroll;
    pageScroll(location?.scrollTop ?? 0);
  }

  function switchTab(tab) {
    if (tab === state.tab) return;
    rememberTabLocation();
    state.practiceLaunch = null;
    hideIndustryPopup();
    hideQuickPractice();
    hideConfirm();
    Speech.stop();
    stopListen({ keepVoiceDraft: true });
    restoreTabLocation(tab);
  }

  function goOnboarding() {
    state.view = "onboarding";
    state.tab = "work";
    state.favoriteSituation = null;
    hideIndustryPopup();
    hideQuickPractice();
    hideConfirm();
    render();
  }

  function selectIndustry(id) {
    const isOnboarding = state.view === "onboarding";
    Store.setIndustryId(id);
    state.view = "home";
    state.tab = "work";
    hideIndustryPopup();
    state.phraseFilter = id;
    state.guestAdvice = null;
    state.flowReturn = null;
    state.favoriteSituation = null;
    tabLocations.delete("phrases");
    if (!isOnboarding) {
      const label = D.getIndustry(id).label;
      const lastSyllable = label.at(-1);
      const finalConsonant = (lastSyllable.charCodeAt(0) - 0xac00) % 28;
      // A vowel or ㄹ (final consonant index 8) takes 로.
      const particle = /[가-힣]/.test(lastSyllable) && finalConsonant !== 0 && finalConsonant !== 8 ? "으로" : "로";
      toast(`${label}${particle} 변경했어요`);
    }
    render();
  }

  function openSituation(id, opts) {
    const sit = D.getSituation(id);
    if (!sit) return;
    opts = opts || {};
    stopListen({ keepVoiceDraft: true });
    state.flowReturn = opts.fromAdvice ? {
      scrollTop: pageScroll(),
      requestsOpen: !!appEl.querySelector(".guest-advice-more")?.open,
      replyIndex: opts.replyIndex,
    } : null;
    if (state.tab === "work" && !state.flowReturn) state.guestAdvice = null;
    state.situationId = id;
    state.nodeId = opts.nodeId && sit.nodes[opts.nodeId] ? opts.nodeId : sit.start;
    state.history = [];
    state.slots = {};
    state.flowIndustry = opts.industryId || industryId();
    state.view = "flow";
    state.guestOpen = false;
    state.fromPhrases = !!opts.fromPhrases;
    hideQuickPractice();
    trackRecent();
    render();
    pageScroll(0);
  }

  function goNode(nextId) {
    if (nextId === "__back__") {
      goBack();
      return;
    }
    if (!state.situationId) return;
    const sit = D.getSituation(state.situationId);
    if (!sit.nodes[nextId]) {
      toast("다음 단계 데이터가 없습니다.");
      return;
    }
    stopListen({ keepVoiceDraft: true });
    state.history.push(state.nodeId);
    state.nodeId = nextId;
    trackRecent();
    render();
    pageScroll(0);
  }

  function goBack() {
    if (state.history.length) {
      stopListen({ keepVoiceDraft: true });
      state.nodeId = state.history.pop();
      trackRecent();
      render();
      pageScroll(0);
      return;
    }
    if (state.flowReturn) {
      const { scrollTop, requestsOpen, replyIndex } = state.flowReturn;
      leaveFlow("guest-advice");
      const requests = appEl.querySelector(".guest-advice-more");
      if (requests) requests.open = requestsOpen;
      pageScroll(scrollTop);
      appEl.querySelector(`[data-action="open-guest-advice"][data-reply-index="${replyIndex}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (state.fromPhrases) {
      const location = state.favoriteReturn;
      leaveFlow(state.favoriteSituation ? "favorite-situation" : "home");
      const recent = appEl.querySelector(".favorite-recent");
      if (recent) recent.open = !!location?.recentOpen;
      pageScroll(location?.scrollTop ?? 0);
      return;
    }
    goHomeFlow();
  }

  function leaveFlow(view) {
    hideQuickPractice();
    state.view = view;
    state.situationId = null;
    state.nodeId = null;
    state.history = [];
    state.flowReturn = null;
    state.fromPhrases = false;
    state.guestOpen = false;
    Speech.stop();
    stopListen({ keepVoiceDraft: true });
    render();
  }

  function goHomeFlow() {
    if (state.tab !== "work") switchTab("work");
    state.guestAdvice = null;
    leaveFlow("home");
    pageScroll(0);
  }

  function currentPhrase() {
    const sit = D.getSituation(state.situationId);
    if (!sit) return null;
    const node = sit.nodes[state.nodeId];
    if (!node) return null;
    const match = state.guestAdvice?.replies?.[Number(state.flowReturn?.replyIndex)];
    const phrase = match?.options?.topping && match.situationId === sit.id && match.nodeId === state.nodeId
      ? match
      : D.getNodePhrase(node, state.flowIndustry || industryId(), state.slots);
    return { sit, node, phrase };
  }

  function trackRecent() {
    if (state.fromPhrases) return;
    const cur = currentPhrase();
    if (!cur || !cur.phrase.en) return;
    Store.addRecent({
      situationId: cur.sit.id,
      nodeId: state.nodeId,
      en: cur.phrase.en,
      ko: cur.phrase.ko,
      industryId: state.flowIndustry || industryId(),
      title: cur.sit.title,
    });
  }

  function openSos() {
    const current = state.view === "flow" ? D.getSituation(state.situationId) : null;
    if (current?.nodes.sos) {
      if (state.nodeId !== "sos") goNode("sos");
      return;
    }
    const fallback = D.getSituation("common-clarify");
    if (!fallback) return;
    openSituation(fallback.id, { nodeId: "sos" });
    if (state.nodeId === "sos") state.history = [fallback.start];
  }

  function openGuestAdvice() {
    state.view = "guest-advice";
    pageScroll(0);
    listenToGuest();
  }

  function publishGuestAdvice(transcript, error) {
    state.listenHandle = null;
    state.listening = false;
    const text = String(transcript || "").trim();
    if (text) {
      const industry = industryId();
      const replies = D.findGuestReplies(text, industry);
      const needsClarification = !replies.length;
      if (needsClarification) {
        const situation = D.getSituation("common-clarify");
        replies.push({ ...D.FALLBACK.clarify, situationId: situation.id, nodeId: situation.start, title: situation.title });
      }
      for (const reply of replies) reply.practice = D.guestPracticeSeed(industry, reply);
      const combined = D.combineGuestRequests(industry, replies);
      if (!needsClarification) {
        // Combined recommendations replay as a single situation. Store only validated practice seeds.
        const entries = replies.filter((reply) => !combined?.parts.includes(reply)).map((reply) => reply.practice);
        if (combined) entries.unshift(combined.practice);
        try {
          Store.rememberRecentGuestPractice(entries);
        } catch {
          // The live replies are still usable when the device cannot store a history entry.
        }
      }
      state.guestAdvice = { transcript: text, replies, combined, error, needsClarification };
    } else {
      state.guestAdvice = { error: error || "손님 말을 인식하지 못했어요. 다시 받아 주세요." };
    }
    render();
    pageScroll(0);
    appEl.querySelector(".guest-advice-recognized")?.focus({ preventScroll: true });
  }

  function editGuestTranscript() {
    const current = state.guestAdvice;
    if (!current?.listening || current.editing || current.finishing) return;
    current.editing = true;
    current.editBase = current.transcript || "";
    render();
    setTimeout(() => {
      const field = document.getElementById("guest-transcript-edit");
      if (!field || state.guestAdvice !== current) return;
      field.focus({ preventScroll: true });
      const end = field.value.length;
      try { field.setSelectionRange(end, end); } catch { /* Some mobile browsers reject a selection before focus settles. */ }
      field.closest(".guest-advice-editing")?.scrollIntoView({ block: "nearest" });
    }, 0);
    state.listenHandle?.stop();
  }

  function listenToGuest() {
    if (state.tab !== "work" || state.view !== "guest-advice") return;
    const current = state.guestAdvice;
    if (current?.editing) {
      const transcript = document.getElementById("guest-transcript-edit")?.value ?? current.transcript;
      const handle = state.listenHandle;
      state.listenHandle = null;
      publishGuestAdvice(transcript);
      handle?.stop();
      return;
    }
    if (current?.listening) {
      if (current.finishing) return;
      current.finishing = true;
      render();
      const live = document.getElementById("guest-live-text");
      if (live) live.scrollTop = live.scrollHeight;
      state.listenHandle?.stop();
      return;
    }
    if (!Speech.listenSupported()) {
      state.guestAdvice = { error: "이 브라우저에서는 음성 인식을 사용할 수 없어요." };
      render();
      return;
    }
    stopListen({ keepVoiceDraft: true });
    Speech.stop();
    const attempt = { listening: true, transcript: "" };
    state.guestAdvice = attempt;
    state.listening = true;
    render();

    function finish(error) {
      if (state.guestAdvice !== attempt) return;
      state.listenHandle = null;
      state.listening = false;
      attempt.listening = false;
      attempt.finishing = false;
      if (attempt.editing) {
        const field = document.getElementById("guest-transcript-edit");
        if (field) attempt.transcript = field.value;
        return;
      }
      publishGuestAdvice(attempt.transcript, error);
    }
    const handle = Speech.listen({
      continuous: true,
      onResult(text) {
        if (state.guestAdvice !== attempt) return;
        if (attempt.editing) {
          const field = document.getElementById("guest-transcript-edit");
          if (field && field.value === attempt.editBase) {
            attempt.transcript = text;
            attempt.editBase = text;
            field.value = text;
          }
          return;
        }
        attempt.transcript = text;
        const live = document.getElementById("guest-live-text");
        if (!live) return;
        const follow = live.scrollHeight - live.clientHeight - live.scrollTop < 12;
        live.textContent = text || "손님이 말하면 여기에 표시돼요.";
        if (follow) live.scrollTop = live.scrollHeight;
      },
      onError: finish,
      onEnd: () => finish(),
    });
    if (state.guestAdvice === attempt) state.listenHandle = handle;
  }

  function openGuest() {
    const cur = currentPhrase();
    if (!cur) return;
    if (cur.phrase.rawIncomplete || /\{\{\w+\}\}/.test(cur.phrase.en)) {
      toast("값이 비어 있는 문장은 손님에게 보여주지 않습니다.");
      return;
    }
    stopListen({ keepVoiceDraft: true });
    state.guestOpen = true;
    render();
    appEl.querySelector(".guest-close")?.focus({ preventScroll: true });
  }

  function closeGuest() {
    state.guestOpen = false;
    render();
    appEl.querySelector('[data-action="guest"]')?.focus({ preventScroll: true });
  }

  function speakPhrase() {
    const cur = currentPhrase();
    if (!cur) return;
    if (cur.phrase.rawIncomplete || /\{\{\w+\}\}/.test(cur.phrase.en)) {
      toast("값이 채워지지 않은 문장은 재생하지 않습니다.");
      return;
    }
    Speech.speak(cur.phrase.en, (err) => toast(err));
  }

  function readAloudNumber(digits) {
    const small = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
      "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
    const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
    const n = Number(digits);
    if (n < 20) return small[n];
    if (n < 100) {
      return [tens[Math.floor(n / 10)], n % 10 ? small[n % 10] : ""].filter(Boolean).join(" ");
    }
    return [small[Math.floor(n / 100)], "hundred", n % 100 ? readAloudNumber(n % 100) : ""].filter(Boolean).join(" ");
  }

  function normalizeReadAloud(text) {
    const contractions = { m: "am", re: "are", ve: "have", ll: "will", d: "would" };
    return String(text || "")
      .normalize("NFKD")
      .toLowerCase()
      .replace(/\p{M}/gu, "")
      .replace(/[\u2018\u2019\u02bc]/g, "'")
      .replace(/(\d)\s*\+\s*(\d)/g, "$1 plus $2")
      .replace(/\b\d{1,3}\b/g, readAloudNumber)
      .replace(/\b(i|you|he|she|we|they|it)'(m|re|ve|ll|d)\b/g, (_, subject, ending) => subject + " " + contractions[ending])
      .replace(/\b(it|that|here|there|what|who)'s\b/g, "$1 is")
      .replace(/\b(?:im|i'm)\b/g, "i am")
      .replace(/\byoure\b/g, "you are")
      .replace(/\bive\b/g, "i have")
      .replace(/\bthats\b/g, "that is")
      .replace(/\blet's\b/g, "let us")
      .replace(/\b(?:can'?t|cannot)\b/g, "can not")
      .replace(/\bwon'?t\b/g, "will not")
      .replace(/\b(do|does|did|is|are|was|were|have|has|had|could|would|should|must)n'?t\b/g, "$1 not")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function matchesReadAloud(transcript, phrase) {
    const spoken = normalizeReadAloud(transcript);
    if (!spoken) return false;
    const readings = phrase.includes("/") ? [phrase, phrase.replace(/\//g, " or "), phrase.replace(/\//g, " slash ")] : [phrase];
    return readings.some((reading) => normalizeReadAloud(reading) === spoken);
  }

  function startReadAloud() {
    const cur = currentPhrase();
    if (!cur || !cur.phrase.en || cur.phrase.rawIncomplete) {
      toast("먼저 표현의 빈칸을 채워 주세요.");
      return;
    }
    if (state.listening) {
      stopListen();
      render();
      return;
    }
    if (!Speech.listenSupported()) {
      toast("이 브라우저에서는 음성 인식을 사용할 수 없어요.");
      return;
    }

    const attempt = {};
    state.readAloudAttempt = attempt;
    state.listening = true;
    Speech.stop();
    render();

    function finish(transcript, error) {
      if (state.readAloudAttempt !== attempt || !state.listening) return;
      state.readAloudAttempt = null;
      state.listening = false;
      state.listenHandle = null;
      if (matchesReadAloud(transcript, cur.phrase.en)) {
        toast("Good! 잘 따라 했어요.");
      } else if (String(transcript || "").trim()) {
        toast("다시 한 번 말해 보세요.");
      } else if (error) {
        toast(error);
      }
      render();
    }

    const handle = Speech.listen({
      onResult: (text) => finish(text, "인식된 말이 없어요. 다시 시도해 주세요."),
      onError: (error) => finish("", error),
      onEnd: () => finish("", ""),
    });
    if (state.readAloudAttempt === attempt) state.listenHandle = handle;
  }

  function toggleFav() {
    const cur = currentPhrase();
    if (!cur) return;
    const item = {
      situationId: cur.sit.id,
      nodeId: state.nodeId,
      en: cur.phrase.en,
      ko: cur.phrase.ko,
      industryId: state.flowIndustry || industryId(),
      title: cur.sit.title,
    };
    const on = Store.toggleFavorite(item);
    toast(on ? "즐겨찾기에 넣었어요" : "즐겨찾기에서 뺐어요");
    render();
  }

  async function launchPractice(situationId, opts) {
    if (state.practiceLaunch) return;
    const request = { tab: state.tab, view: state.view, situationId: state.situationId };
    state.practiceLaunch = request;
    if (state.tab === "practice") render();

    let result;
    try {
      result = await Practice.startFromSituation(situationId, opts.industryId, opts.mode, opts.guestPractice);
    } catch (error) {
      result = { ok: false, message: friendlyAiError(error, "연습을 시작할 수 없습니다.") };
    }
    if (state.practiceLaunch !== request) return;
    state.practiceLaunch = null;
    if (state.tab !== request.tab || state.view !== request.view || state.situationId !== request.situationId) return;
    if (!result.ok) render();
    beginPracticeSession(result, opts);
  }

  function beginPracticeSession(res, opts) {
    opts = opts || {};
    if (!res || !res.ok) {
      toast((res && res.message) || "연습을 시작할 수 없습니다.");
      return;
    }
    if (state.tab !== "practice") rememberTabLocation();
    stopListen();
    Speech.stop();
    state.custom = null;
    state.practiceSession = res;
    state.practiceReview = null;
    state.practiceDraft = "";
    state.practiceBusy = false;
    state.practiceError = "";
    hideQuickPractice();
    state.tab = "practice";
    state.view = "home";
    state.fromPhrases = false;
    state.guestOpen = false;
    state.practiceReturn = opts.returnTo || null;
    if (opts.mode) state.practiceMode = opts.mode;
    if (opts.industryId) state.practiceIndustry = opts.industryId;
    render();
    pageScroll(0);
    if (res.inputMode === "voice" && !res.needsAi) {
      setTimeout(() => {
        if (state.practiceSession === res && !state.listening) playGuestLine();
      }, 350);
    }
  }

  function stopListen({ keepVoiceDraft = state.tab !== "practice" } = {}) {
    practiceListenAttempt = null;
    if (!keepVoiceDraft) state.practiceVoiceDraft = null;
    state.readAloudAttempt = null;
    if (state.tab === "work" && state.guestAdvice?.listening) state.guestAdvice = null;
    if (state.listenHandle) {
      state.listenHandle.stop();
      state.listenHandle = null;
    }
    state.listening = false;
  }

  function practiceReviewFor(owner) {
    return state.practiceReview?.owner === owner ? state.practiceReview : null;
  }

  function practiceMessages(owner) {
    const review = practiceReviewFor(owner);
    return review ? [...owner.messages, review.message] : owner.messages;
  }

  function renderPracticeUpdate() {
    if (state.tab === "practice") render();
  }

  function finishPracticeTurn(owner, { message, commitTurn, apply, pause }) {
    const accept = (endEarly = false) => {
      state.practiceReview = null;
      if (!endEarly && commitTurn && !commitTurn()) {
        render();
        return;
      }
      apply(endEarly);
    };
    if (pause || (message?.feedback?.suggest && !practiceReviewFor(owner))) {
      state.practiceReview = { owner, message, accept, pause };
      renderPracticeUpdate();
      if (state.tab === "practice") appEl.querySelector(".practice-review")?.scrollIntoView({ block: "nearest" });
      return;
    }
    accept();
  }

  function offerPracticePause(owner, message, next) {
    return !next.done && !next.reasksMissed && message?.feedback?.level === "good" &&
      !owner.messages.some((entry) => entry.role === "staff");
  }

  async function submitPracticeAnswer(text) {
    const session = state.practiceSession;
    const answer = String(text || "").trim();
    if (!session || session.needsAi || session.done || state.practiceBusy || !answer) return;
    stopListen();
    state.practiceDraft = answer;
    state.practiceError = "";
    state.practiceBusy = true;
    render();

    let next;
    try {
      next = session.engine === "ai"
        ? await Practice.submitAnswerAI(session, answer, { deferTurn: true })
        : Practice.submitAnswer(session, answer);
    } catch (error) {
      if (state.practiceSession === session) {
        state.practiceError = friendlyAiError(error, "손님의 답을 받지 못했어요. 다시 보내 주세요.");
        if (session.inputMode === "voice") state.practiceVoiceDraft = { owner: session, transcript: answer };
      }
    }
    if (state.practiceSession !== session) return;
    state.practiceBusy = false;
    if (!next) {
      renderPracticeUpdate();
      return;
    }
    const { commitTurn, ...nextSession } = next;
    const isVoice = next.inputMode === "voice";
    state.practiceDraft = "";
    const message = next.messages[session.messages.length];
    finishPracticeTurn(session, {
      message,
      commitTurn,
      pause: offerPracticePause(session, message, next),
      apply(endEarly) {
        state.practiceSession = endEarly
          ? { ...session, messages: [...session.messages, message], done: true }
          : nextSession;
        state.practiceDraft = "";
        state.practiceError = "";
        renderPracticeUpdate();
        scrollToPracticeCheckResult(nextSession.messages);
        if (!endEarly && isVoice && (!next.done || next.engine === "ai")) playGuestLine();
      },
    });
  }

  function scrollToPracticeCheckResult(messages) {
    if (state.tab === "practice" && messages.at(-1)?.role === "check-result") {
      Array.from(appEl.querySelectorAll(".practice-check-result")).at(-1)?.scrollIntoView({ block: "center" });
    }
  }

  function playGuestLine() {
    if (state.tab !== "practice") return;
    const session = state.practiceSession;
    const guest = session && session.messages.slice().reverse().find((message) => message.role === "guest");
    if (guest) Speech.speak(guest.text, (err) => toast(err));
  }

  function startVoiceAnswer() {
    const session = state.practiceSession;
    if (!session || session.done || state.practiceBusy) return;
    startPracticeListening(session);
  }

  function startPracticeListening(owner) {
    if (state.listening) {
      stopListen();
      render();
      return;
    }
    if (!Speech.listenSupported()) {
      toast("음성 인식을 쓸 수 없습니다. Chrome/Edge에서 시도하거나 텍스트 연습을 이용해 주세요.");
      return;
    }
    Speech.stop();
    state.practiceVoiceDraft = null;
    if (owner === state.custom) {
      owner.draft = "";
      owner.error = "";
    } else {
      state.practiceDraft = "";
      state.practiceError = "";
    }
    const attempt = {};
    practiceListenAttempt = attempt;
    state.listening = true;
    render();
    function finish() {
      if (practiceListenAttempt !== attempt) return false;
      practiceListenAttempt = null;
      state.listening = false;
      state.listenHandle = null;
      return true;
    }
    const handle = Speech.listen({
      onResult(text) {
        if (!finish()) return;
        const transcript = String(text || "").trim();
        if (transcript) {
          state.practiceVoiceDraft = { owner, transcript };
        } else toast("인식된 말이 없어요. 다시 말해 주세요.");
        render();
        appEl.querySelector('[data-action="send-voice-draft"]')?.focus();
      },
      onError(msg) {
        if (!finish()) return;
        toast(msg);
        render();
      },
      onEnd() {
        if (finish()) render();
      },
    });
    if (practiceListenAttempt === attempt) state.listenHandle = handle;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** Soft line breaks for long English without ugly mid-word cuts */
  function formatEn(text) {
    return esc(text);
  }

  function navHtml() {
    if (
      state.view === "entry" ||
      state.view === "onboarding" ||
      state.guestOpen ||
      state.view === "account" ||
      state.view === "inquiry" ||
      state.view === "direct-inquiry" ||
      state.view === "report"
    )
      return "";
    const items = [
      { id: "work", label: "응대", icon: "workTab" },
      { id: "phrases", label: "즐겨찾기", icon: "favoritesTab" },
      { id: "practice", label: "연습", icon: "practiceTab" },
      { id: "settings", label: "설정", icon: "settingsTab" },
    ];
    return (
      `<nav class="bottom-nav" aria-label="하단 메뉴">` +
      items
        .map(
          (it) =>
            `<button type="button" class="nav-item ${state.tab === it.id ? "active" : ""}" data-tab="${it.id}" ${state.tab === it.id ? 'aria-current="page"' : ""}>
          <span class="nav-icon" aria-hidden="true">${illustration(it.icon)}</span>
          <span>${it.label}</span>
        </button>`
        )
        .join("") +
      `</nav>`
    );
  }

  function modalHtml() {
    if (!state.modal) return "";
    const m = state.modal;
    return `<div class="modal-back" data-action="modal-cancel">
      <div class="modal" role="dialog" aria-modal="true" onclick="event.stopPropagation()">
        <h3>${esc(m.title)}</h3>
        <p>${esc(m.body)}</p>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" data-action="modal-cancel">취소</button>
          <button type="button" class="btn btn-danger" data-action="modal-ok">${esc(m.okLabel || "확인")}</button>
        </div>
      </div>
    </div>`;
  }

  function launchBrandHtml() {
    return `
      ${cueMascotHtml("launch-cue", 112)}
      <div class="launch-brand">
        <h1 class="brand-name" lang="en">${BRAND_WORDMARK}</h1>
        <p class="brand-tag">${BRAND_TAGLINE}</p>
      </div>`;
  }

  function renderFirstEntry() {
    return `<main class="entry-screen is-intro" aria-label="Counter Cue 시작하기">
      <div class="entry-brand">${launchBrandHtml()}</div>
      <div class="entry-actions" inert>
        <button type="button" class="btn google-signin entry-google" data-action="entry-google" disabled>
          ${GOOGLE_MARK}
          <span>Google로 시작하기</span>
        </button>
        <button type="button" class="entry-guest" data-action="entry-guest">게스트로 시작하기</button>
        <p class="entry-status" role="status"></p>
        <button type="button" class="account-retry entry-retry" data-action="account-retry" hidden>다시 연결</button>
      </div>
    </main>`;
  }

  function rememberEntryCompletion(completed) {
    try {
      Store.setEntryCompleted(completed);
    } catch {
      toast("시작 화면 설정을 이 기기에 저장하지 못했어요.");
    }
  }

  function continueFromEntry() {
    if (state.view !== "entry") return;
    rememberEntryCompletion(true);

    if (industryId() && !Store.read().chooseIndustryAgain) {
      state.view = "home";
      render();
    } else {
      goOnboarding();
      document.getElementById("onboarding-title")?.focus({ preventScroll: true });
    }
    pageScroll(0);
  }

  function refreshEntryScreen() {
    const entry = appEl.querySelector(".entry-screen");
    if (!entry) return;
    const busy = accountForm.busy;
    const google = entry.querySelector(".entry-google");
    google.disabled = Account.status !== "ready" || Boolean(busy);
    const googleLabel = Account.user ? "Google 계정으로 계속하기" : "Google로 시작하기";
    google.querySelector("span").textContent = busy === "login" ? "로그인 중…" : googleLabel;
    entry.querySelector(".entry-guest").disabled = busy === "logout";
    entry.querySelector(".entry-retry").hidden = Account.status !== "offline";

    const status = accountForm.error || {
      loading: "Google 로그인을 준비하고 있어요.",
      offline: "Google 로그인 연결을 불러오지 못했어요.",
      unconfigured: "업데이트 예정",
    }[Account.status] || "";
    const statusEl = entry.querySelector(".entry-status");
    if (statusEl.textContent !== status) statusEl.textContent = status;
  }

  function showLaunchIntro(firstVisit = false) {
    const duration = firstVisit ? 3200 : 2000;
    if (state.view === "entry") {
      render();
      if (firstVisit) appEl.querySelector(".entry-screen").classList.add("first-welcome");
      Account.connect();
      refreshEntryScreen();
      window.setTimeout(() => {
        const entry = appEl.querySelector(".entry-screen");
        if (!entry) return;
        entry.classList.remove("is-intro");
        entry.querySelector(".entry-actions").inert = false;
        refreshEntryScreen();
      }, duration);
      return;
    }

    const intro = document.createElement("div");
    intro.className = "launch-intro";
    intro.innerHTML = launchBrandHtml();
    appEl.before(intro);
    appEl.inert = true;
    render();

    const fadeDuration = 280;
    intro.style.setProperty("--launch-fade-duration", fadeDuration + "ms");
    window.setTimeout(() => {
      intro.classList.add("is-leaving");
      window.setTimeout(() => {
        intro.remove();
        appEl.inert = false;
      }, fadeDuration);
    }, duration - fadeDuration);
  }

  function renderOnboarding() {
    return `<div class="page onboarding-hero">
      <h1 class="page-title" id="onboarding-title" tabindex="-1">근무 업종을 선택하세요</h1>
      <div class="industry-grid">
        ${D.INDUSTRIES.map(
          (i) =>
            `<button type="button" class="industry-btn" data-industry="${i.id}">
              <span class="ico" aria-hidden="true">${illustration(i.icon)}</span>
              <span>${i.label}</span>
            </button>`
        ).join("")}
      </div>
    </div>`;
  }

  function situationSectionHtml(title, situations, renderButton) {
    if (!situations.length) return "";
    return `<p class="section-label">${esc(title)}</p>
      <div class="situation-list">${situations.map(renderButton).join("")}</div>`;
  }

  function renderWorkHome() {
    const ind = D.getIndustry(industryId());
    const { common, specific } = D.situationsForIndustry(industryId());

    function sitBtn(s) {
      return `<button type="button" class="situation-btn" data-situation="${s.id}">
        <span class="ico" aria-hidden="true">${illustration(s.icon)}</span>
        <span class="label">${esc(s.title)}</span>
        <span class="chev" aria-hidden="true">${icon("chevron")}</span>
      </button>`;
    }

    return `<div class="page tab-home work-home">
      <div class="work-header">
        <div class="work-header-text">
          <h1 class="page-title">응대 영어</h1>
          <p class="page-sub tight">지금 어떤 상황인가요?</p>
        </div>
        <button type="button" class="industry-chip" data-action="open-industry-popup" aria-label="업종 변경">
          ${ind ? illustration(ind.icon) : ""}<span>${ind ? esc(ind.label) : "업종"} · 변경</span>
        </button>
      </div>

      <button type="button" class="situation-btn guest-advice-entry" data-action="start-guest-advice" aria-labelledby="guest-advice-entry-title" aria-describedby="guest-advice-entry-note">
        <span class="ico" aria-hidden="true">${illustration("microphone")}</span>
        <span class="guest-advice-entry-copy">
          <span class="label" id="guest-advice-entry-title">손님 말로 답변 찾기</span>
          <span id="guest-advice-entry-note">손님에게 먼저 동의를 받아 주세요.</span>
        </span>
        ${icon("chevron")}
      </button>

      ${situationSectionHtml("공통 응대", common, sitBtn)}
      ${situationSectionHtml(ind ? ind.label + " 전용" : "업종 전용", specific, sitBtn)}
    </div>`;
  }


  function guestAdviceReply(button) {
    const index = button.getAttribute("data-reply-index");
    return index === "combined" ? state.guestAdvice?.combined : state.guestAdvice?.replies?.[Number(index)];
  }

  function guestAdviceSaveLabel(saved) {
    return saved ? icon("check") + " 저장됨" : icon("bookmark") + " 이 상황 저장하기";
  }

  function saveGuestAdvice(button) {
    if (button.getAttribute("aria-disabled") === "true" || state.guestAdvice?.needsClarification) return;
    const seed = guestAdviceReply(button)?.practice;
    if (!seed) return;
    try {
      Store.saveGuestPractice([seed]);
      button.setAttribute("aria-disabled", "true");
      button.innerHTML = guestAdviceSaveLabel(true);
      toast("연습의 ‘응대에서 만난 상황’에 저장했어요.");
    } catch {
      toast("상황을 저장하지 못했어요. 다시 시도해 주세요.");
    }
  }

  function guestAdviceCard(reply, index, savedKeys, needsClarification) {
    const requests = reply.parts || [reply];
    const canSave = !needsClarification && Boolean(reply.practice);
    const saved = canSave && savedKeys.has(Store.guestPracticeKey(reply.practice));
    return `<article class="guest-advice-answer ${index === "combined" ? "guest-advice-combined" : ""}">
      <p class="guest-advice-en" lang="en">${formatEn(reply.en)}</p>
      ${needsClarification
        ? `<p class="guest-advice-request">요청을 특정하기 어려워요. 이렇게 다시 물어보세요.</p>`
        : `<p class="guest-advice-request">${requests.map((request) => esc(D.guestRequestLabel(request))).join(" · ")}</p>`}
      <p class="guest-advice-meaning">${esc(reply.ko)}</p>
      <div class="guest-advice-actions">
        <button type="button" class="phrase-listen" data-action="speak-guest-advice" data-reply-index="${index}">${icon("speaker")} 발음 듣기</button>
        ${canSave ? `<button type="button" class="btn guest-advice-save" data-action="save-guest-advice" data-reply-index="${index}" aria-disabled="${saved}">${guestAdviceSaveLabel(saved)}</button>` : ""}
        ${reply.nodeId && !needsClarification ? `<button type="button" class="back-link" data-action="open-guest-advice" data-reply-index="${index}">상황 카드 보기 ${icon("chevron")}</button>` : ""}
      </div>
    </article>`;
  }

  function renderGuestAdvice() {
    const advice = state.guestAdvice;
    const listening = Boolean(advice?.listening);
    const replies = advice?.replies || [];
    const combined = advice?.combined;
    const savedKeys = new Set(replies.length ? Store.read().guestPractice.map(Store.guestPracticeKey) : []);
    let cards = "";
    let parts = "";
    replies.forEach((reply, index) => {
      const card = guestAdviceCard(reply, index, savedKeys, advice?.needsClarification);
      if (combined?.parts.includes(reply)) parts += card;
      else cards += card;
    });
    if (combined) {
      cards = guestAdviceCard(combined, "combined", savedKeys) + cards + `<details class="guest-advice-more">
        <summary>요청별 답변 보기 ${icon("down")}</summary>
        <div>${parts}</div>
      </details>`;
    }
    const finishing = Boolean(advice?.finishing);
    const editing = Boolean(advice?.editing);
    const capturing = listening && !editing;
    const label = finishing ? "답변 찾는 중…" : capturing ? "듣기 끝내고 답변 보기" : editing ? "답변 보기" : advice?.transcript ? "다시 듣고 답변 찾기" : "듣기 시작";
    const transcriptCard = !capturing && !editing && advice?.transcript ? `<section class="guest-advice-transcript guest-advice-recognized" tabindex="-1" aria-labelledby="guest-recognized-heading">
        <h2 id="guest-recognized-heading">손님이 한 말</h2>
        <p lang="en" tabindex="0">${formatEn(advice.transcript)}</p>
      </section>` : "";
    const editorCard = editing ? `<section class="guest-advice-transcript guest-advice-editing" aria-labelledby="guest-recognized-heading">
        <h2 id="guest-recognized-heading">손님이 한 말</h2>
        <label class="visually-hidden" for="guest-transcript-edit">손님이 한 말 수정</label>
        <textarea id="guest-transcript-edit" lang="en" rows="3" enterkeyhint="done" autocapitalize="sentences" spellcheck="true" placeholder="들은 대로 고쳐 적으세요">${esc(advice.transcript || "")}</textarea>
        <p class="guest-advice-edit-hint">잘못 인식된 단어를 고친 뒤 답변 보기를 누르세요.</p>
      </section>` : "";
    return `<div class="page guest-advice">
      <button type="button" class="back-link" data-action="flow-home">${icon("back")} 이전</button>
      <h1 class="visually-hidden">손님 말로 답변 찾기</h1>
      ${transcriptCard}
      ${cards ? `<section class="guest-advice-replies" aria-labelledby="guest-replies-heading">
        <h2 id="guest-replies-heading">추천 답변</h2>
        ${cards}
      </section>` : ""}
      ${capturing ? `<section class="guest-advice-transcript guest-advice-capture" data-action="edit-guest-transcript" tabindex="0" role="button" aria-labelledby="guest-live-heading" aria-describedby="guest-edit-hint">
        <div class="guest-advice-capture-head">
          <h2 id="guest-live-heading">손님이 한 말</h2>
          <span class="guest-advice-status" role="status">${finishing ? "답변 찾는 중" : '<span class="guest-advice-recording-dot" aria-hidden="true"></span> 듣는 중'}</span>
        </div>
        <p id="guest-live-text" aria-live="polite">${advice.transcript ? formatEn(advice.transcript) : "손님이 말하면 여기에 표시돼요."}</p>
        <p id="guest-edit-hint" class="guest-advice-edit-hint">${icon("pencil")} 눌러서 고치기</p>
      </section>` : editorCard}
      ${!listening && !editing && !cards && !advice?.error ? '<p class="guest-advice-note">손님에게 먼저 동의를 받아 주세요.</p>' : ""}
      ${advice?.error ? `<p class="guest-advice-error" role="alert">${esc(advice.error)}</p>` : ""}
      <button type="button" class="btn ${cards ? "btn-secondary" : "btn-primary"} guest-advice-mic" data-action="listen-guest-advice" ${finishing ? "disabled" : ""}>${icon(capturing ? "stop" : editing ? "check" : "mic")} ${label}</button>
      ${!listening && (cards || advice?.error) ? `<button type="button" class="back-link guest-advice-browse" data-action="flow-home">답변 카드 직접 고르기 ${icon("chevron")}</button>` : ""}
    </div>`;
  }

  function renderFlow() {
    const cur = currentPhrase();
    if (!cur) return `<div class="page"><p>상황을 찾을 수 없습니다.</p></div>`;
    const { sit, node, phrase } = cur;
    const favOn = Store.isFavorite({ situationId: sit.id, nodeId: state.nodeId, en: phrase.en });
    const steps = new Set();
    let nextStep = sit.start;
    while (sit.nodes[nextStep] && !steps.has(nextStep) && !["clarify", "sos", "manager"].includes(nextStep)) {
      steps.add(nextStep);
      const currentStep = sit.nodes[nextStep];
      nextStep = (currentStep.checkResults || currentStep.choices)?.find((choice) => choice.next && !["clarify", "sos", "manager", "__back__"].includes(choice.next))?.next;
    }
    const step = Array.from(steps).indexOf(state.nodeId) + 1;
    const isLastExpression = node.endStatus === "done";
    const hasCheckResults = Boolean(node.checkResults?.length);
    const endNotice = node.endLabel || node.endStatus;
    const showEndNotice = node.endStatus && !isLastExpression && !hasCheckResults &&
      !(node.hint && endNotice === "추가 확인 필요");
    const category = sit.title.split("·")[0].trim();
    const alternate = state.nodeId === "clarify" ? "sos" : "clarify";
    const canCheckManager = !!sit.nodes.manager && state.nodeId !== "manager" && node.endStatus !== "need_check";

    const slots = node.slots?.length
      ? `<div class="input-block">${node.slots.map((slot) => `
          <label for="slot-${esc(slot.key)}">${esc(slot.label)}</label>
          <input id="slot-${esc(slot.key)}" type="text" data-slot="${esc(slot.key)}" value="${esc(state.slots[slot.key] || "")}" placeholder="확인한 값 입력"${slot.help ? ` aria-describedby="slot-help-${esc(slot.key)}"` : ""} />
          ${slot.help ? `<p class="hint-box" id="slot-help-${esc(slot.key)}">${esc(slot.help)}</p>` : ""}
        `).join("")}</div>`
      : "";

    const readAloudButton = `<button type="button" class="flow-repeat" data-action="read-aloud" aria-pressed="${state.listening}">
        ${icon("mic")}
        <span>${state.listening ? "듣고 있어요…" : "따라 말해 보기"}</span>
      </button>`;
    const replyChoices = D.guestReplyChoices(sit, state.nodeId, state.history);
    const guestChoices = replyChoices.length ? `
        <p class="flow-choice-title">손님이 이렇게 답하면 ${icon("arrowDown")}</p>
        <div class="choice-list">
          ${replyChoices.map((choice) => `
            <button type="button" class="choice-btn" data-choice="${esc(choice.next)}">
              <span class="flow-choice-copy">
                <span class="choice-meaning">${esc(choice.meaning)}</span>
                ${choice.enExample && !choice.enExample.startsWith("(") ? `<span class="choice-en">"${formatEn(choice.enExample)}"</span>` : ""}
              </span>
              ${icon("chevron")}
            </button>`).join("")}
          ${sit.nodes[alternate] ? `
            <button type="button" class="choice-btn choice-other" data-action="flow-alternate" data-flow-alt="${alternate}">
              <span class="flow-choice-copy">
                <span class="choice-meaning">손님이 아무 말도 하지 않아요</span>
                <span class="choice-en">다른 표현 보기</span>
              </span>
              ${icon("chevron")}
            </button>` : ""}
        </div>` : "";

    return `<div class="page flow-page"${state.guestOpen ? " inert" : ""}>
      <div class="flow-toolbar">
        <button type="button" class="back-link" data-action="flow-back">${icon("back")} 이전</button>
        <button type="button" class="flow-home-button" data-action="flow-home" aria-label="응대 홈">${icon("home")}</button>
        ${canCheckManager ? `<button type="button" class="flow-manager" data-action="goto-manager">${icon("comment")} 담당자 확인</button>` : ""}
      </div>
      <div class="phrase-card">
        <div class="phrase-context">${esc(category)}${isLastExpression ? (" · " + icon("check") + " 마지막 표현") : step ? ` · ${step}/${steps.size}` : ""}</div>
        <p class="phrase-en">${formatEn(phrase.en)}</p>
        <p class="phrase-ko">${esc(phrase.ko)}</p>
        <div class="phrase-card-actions">
          <button type="button" class="phrase-listen" data-action="speak">${icon("speaker")} 발음 듣기</button>
          <button type="button" class="phrase-save ${favOn ? "is-saved" : ""}" data-action="fav" aria-label="즐겨찾기" aria-pressed="${favOn}">${icon("star")}</button>
        </div>
      </div>
      ${state.fromPhrases ? `<button type="button" class="btn btn-primary flow-practice" data-action="open-quick-practice" aria-haspopup="dialog">
        ${icon("target")} 이 상황 연습하기
      </button>` : guestChoices}
      ${node.hint ? `<div class="hint-box">${esc(node.hint)}</div>` : ""}
      ${slots}
      ${showEndNotice ? `<div class="hint-box" role="status">${esc(endNotice)}</div>` : ""}
      ${hasCheckResults ? `
        <section class="flow-check-results" aria-labelledby="flow-check-title">
          <h2 class="flow-choice-title" id="flow-check-title">확인 결과에 따라 ${icon("arrowDown")}</h2>
          <div class="choice-list">
            ${node.checkResults.map((result, i) => `
              <button type="button" class="choice-btn" data-action="flow-check-result" data-check-result="${i}">
                <span class="choice-meaning">${esc(result.meaning)}</span>
                ${icon("chevron")}
              </button>`).join("")}
          </div>
        </section>` : ""}
      ${state.fromPhrases ? readAloudButton : ""}
      <button type="button" class="flow-show" data-action="guest">${icon("expand")} 손님에게 크게 보여주기</button>
      ${state.fromPhrases ? guestChoices : readAloudButton}
      <div class="flow-footer">
        ${reportButton("card", phrase.en, phrase.ko)}
        ${!state.fromPhrases ? `<button type="button" class="sos-btn flow-sos" data-action="sos">${icon("ear")} 못 알아들었어요</button>` : ""}
      </div>
    </div>`;
  }

  function renderGuest() {
    const cur = currentPhrase();
    if (!cur) return "";
    return `<div class="guest-overlay" role="dialog" aria-modal="true" aria-label="손님용 화면">
      <div class="guest-body">
        <p class="guest-en" lang="en">${formatEn(cur.phrase.en)}</p>
        <button type="button" class="guest-close" data-action="guest-close">닫기</button>
      </div>
    </div>`;
  }

  function swipeItemHtml(item, compact = false) {
    return `<div class="swipe-row" data-swipe-collection="favorites" data-swipe-key="${esc(Store.phraseKey(item))}">
      <div class="swipe-delete-bg" aria-hidden="true">${icon("trash")}</div>
      <div class="swipe-front">
        <button type="button" class="list-item favorite-entry${compact ? " favorite-entry-compact" : ""}" data-open-phrase="${esc(item.situationId)}" data-node="${esc(item.nodeId || "")}" data-phrase-industry="${esc(item.industryId || "")}" aria-keyshortcuts="Delete">
          <span class="favorite-copy">
            <span class="en">${formatEn(item.en)}</span>
            <span class="ko">${esc(item.ko)}</span>
          </span>
          ${icon("chevron")}
        </button>
      </div>
    </div>`;
  }

  function groupFavoritesBySituation(favs) {
    const tones = ["mint", "peach", "blue"];
    const groups = new Map();
    for (const fav of favs) {
      const key = fav.situationId || fav.title || "etc";
      if (!groups.has(key)) {
        const situation = D.getSituation(fav.situationId);
        groups.set(key, {
          key,
          title: situation?.title || fav.title || "기타",
          icon: situation?.icon || "",
          tone: tones[groups.size % tones.length],
          items: [],
        });
      }
      groups.get(key).items.push(fav);
    }
    return [...groups.values()];
  }

  function showFavoritesView(view, situation = null) {
    state.view = view;
    state.favoriteSituation = situation;
    render();
    appEl.querySelector(".favorites-page .page-title")?.focus();
  }

  function favoriteSituationIcon(group) {
    return `<span class="favorite-situation-icon" aria-hidden="true">${group.icon ? illustration(group.icon) : icon("star")}</span>`;
  }

  function cueMascotHtml(className, size, label = "") {
    const accessibility = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
    const scale = "scale(.1171875)";
    const ink = "#15150f";
    const yellow = "#ffe500";
    const wing = `<g class="cue-wing"><g transform="${scale}">
      <path d="M270 510C232 544 210 527 200 520C174 480 130 482 107 517C70 576 95 713 156 762C187 789 219 786 241 758C279 709 315 602 292 532Q285 509 270 510Z"
        fill="#60bb6a" stroke="${ink}" stroke-width="32" stroke-linejoin="round"/>
    </g></g>`;
    return `<svg class="${className}" viewBox="0 0 120 120" width="${size}" height="${size}" ${accessibility} focusable="false">
      <g class="cue-flight">
        <g transform="${scale} translate(0 -8)" fill="#ff9f1c">
          <path d="M422 878H451V934H474Q500 934 500 959Q500 984 474 984H370Q343 984 343 959Q343 934 370 934H422Z"/>
          <path d="M573 878H602V934H655Q681 934 681 959Q681 984 655 984H550Q524 984 524 959Q524 934 550 934H573Z"/>
        </g>
        <g class="cue-body">
          ${wing}
          <g transform="translate(119 0) scale(-1 1)">${wing}</g>
          <g transform="${scale}">
            <g fill="${yellow}" stroke="${ink}" stroke-width="29" stroke-linejoin="round">
              <path d="M401 292C354 232 350 123 377 78Q384 65 399 78Q475 127 503 270Z"/>
              <path d="M515 275Q535 147 619 78Q634 64 644 82C671 151 662 236 621 293Z"/>
              <path d="M504 275C678 275 821 419 821 584C821 757 683 894 504 894C327 894 187 758 187 584C187 416 326 275 504 275Z"/>
            </g>
            <g fill="#ff9f1c"><ellipse cx="296" cy="599" rx="58" ry="55"/><ellipse cx="712" cy="599" rx="58" ry="55"/></g>
            <g fill="${ink}"><ellipse cx="390" cy="498" rx="47" ry="48"/><ellipse cx="620" cy="498" rx="47" ry="48"/></g>
            <g fill="white"><circle cx="405" cy="480" r="17"/><circle cx="635" cy="480" r="17"/></g>
            <g class="cue-blink" opacity="0">
              <g fill="${yellow}"><ellipse cx="390" cy="498" rx="50" ry="51"/><ellipse cx="620" cy="498" rx="50" ry="51"/></g>
              <path d="M359 499Q390 527 421 499M589 499Q620 527 651 499" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round"/>
            </g>
            <path d="M418 585Q451 547 501 548Q556 548 586 585Q599 602 586 612L513 666Q502 674 491 666L418 612Q404 602 418 585Z" fill="#f38600"/>
            <path d="M413 598L501 621L592 598Q594 607 586 612L513 666Q502 674 491 666L418 612Q411 606 413 598Z" fill="#d66600"/>
            <path d="M418 585Q451 547 501 548Q556 548 586 585Q599 602 586 612L513 666Q502 674 491 666L418 612Q404 602 418 585Z" fill="none" stroke="${ink}" stroke-width="16"/>
            <path d="M288 403Q498 302 711 401Q738 414 723 432Q708 456 659 444Q505 383 353 444Q311 456 287 435Q269 417 288 403Z" fill="#df192f" stroke="${ink}" stroke-width="23"/>
          </g>
        </g>
      </g>
    </svg>`;
  }

  const favoriteCueMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const favoriteCueOrders = [
    ["flap", "blink", "tilt"],
    ["flap", "tilt", "blink"],
    ["blink", "flap", "tilt"],
    ["blink", "tilt", "flap"],
    ["tilt", "flap", "blink"],
    ["tilt", "blink", "flap"],
  ];
  const favoriteCueDurations = { flap: 2760, blink: 456, tilt: 1560 };
  const favoriteCuePauses = [4560, 6474];
  const favoriteCueCycle = 25000;
  let favoriteCueTimer;

  function startFavoriteCue() {
    clearTimeout(favoriteCueTimer);
    const cue = appEl.querySelector(".favorite-cue");
    if (!cue) return;
    cue.classList.remove("is-playing");
    if (!favoriteCueMotion.matches) return;

    let order = favoriteCueOrders[0];

    function playCycle() {
      let delay = 840;
      order.forEach((gesture, index) => {
        const duration = favoriteCueDurations[gesture];
        cue.style.setProperty(`--cue-${gesture}-delay`, `${delay}ms`);
        cue.style.setProperty(`--cue-${gesture}-duration`, `${duration}ms`);
        delay += duration + (favoriteCuePauses[index] ?? 0);
      });
      cue.classList.add("is-playing");

      favoriteCueTimer = setTimeout(() => {
        if (!cue.isConnected || !favoriteCueMotion.matches) return;
        const previousGesture = order[order.length - 1];
        const nextOrders = favoriteCueOrders.filter((candidate) => candidate !== order && candidate[0] !== previousGesture);
        order = nextOrders[Math.floor(Math.random() * nextOrders.length)];
        cue.classList.remove("is-playing");
        // Apply the reset before replaying the one-shot CSS animations.
        void cue.getBoundingClientRect();
        playCycle();
      }, favoriteCueCycle);
    }

    playCycle();
  }

  function favoriteEmptyHtml() {
    return `<div class="favorite-empty">
      ${cueMascotHtml("favorite-cue", 52)}
      <p>다시 보고 싶은 표현에 별표를 눌러 보세요.</p>
    </div>`;
  }

  function renderFavoriteSituations(groups) {
    return `<div class="page favorites-page">
      <button type="button" class="back-link" data-action="favorites-back">${icon("back")} 즐겨찾기</button>
      <h1 class="page-title favorite-all-title" tabindex="-1">${illustration("favoritesTab")} <span>즐겨찾기 전체 보기</span></h1>
      <div class="favorite-situation-list">
        ${groups.length ? groups.map((group) => `
          <button type="button" class="list-item favorite-situation-row" data-favorite-tone="${group.tone}" data-action="open-favorite-situation" data-favorite-situation="${esc(group.key)}">
            ${favoriteSituationIcon(group)}
            <span>${esc(group.title)}</span>
            <span class="favorite-situation-count">${group.items.length}개</span>
            ${icon("chevron")}
          </button>`).join("") : favoriteEmptyHtml()}
      </div>
    </div>`;
  }

  function renderFavoriteSituation(group) {
    return `<div class="page favorites-page">
      <button type="button" class="back-link" data-action="open-favorites">${icon("back")} 즐겨찾기 전체 보기</button>
      <div class="favorite-situation-header" data-favorite-tone="${group.tone}">
        ${favoriteSituationIcon(group)}
        <h1 class="page-title" tabindex="-1">${esc(group.title)}</h1>
        <span class="favorite-situation-count">${group.items.length}개</span>
      </div>
      <div class="favorite-situation-list">
        ${group.items.map((item) => swipeItemHtml(item, true)).join("")}
      </div>
    </div>`;
  }

  function swipeTip(screen, wasSeen, hasRows) {
    if (!hasRows) return "";
    if (activeSwipeTip !== screen) {
      if (wasSeen || swipeTipsSeenThisSession.has(screen)) return "";
      activeSwipeTip = screen;
      swipeTipsSeenThisSession.add(screen);
      try {
        Store.markSwipeTipSeen(screen);
      } catch {
        // This visit can still show the guide when the device cannot save its state.
      }
    }
    return `<p class="swipe-tip">${icon("back")} 왼쪽으로 밀어 삭제</p>`;
  }

  function renderPhrases() {
    const data = Store.read();
    const filter = state.phraseFilter || industryId() || "cafe";
    state.phraseFilter = filter;
    const favs = data.favorites.filter((f) => f.industryId === filter);
    if (state.view === "favorite-situation" || state.view === "favorite-situations") {
      const groups = groupFavoritesBySituation(favs);
      const selected = groups.find((group) => group.key === state.favoriteSituation);
      if (state.view === "favorite-situation" && selected) return renderFavoriteSituation(selected);
      state.view = "favorite-situations";
      state.favoriteSituation = null;
      return renderFavoriteSituations(groups);
    }

    const favoriteKeys = new Set(data.favorites.map(Store.phraseKey));
    const recent = data.recent
      .filter((item) => item.industryId === filter && !favoriteKeys.has(Store.phraseKey(item)))
      .slice(0, 3);
    const recentOpen = appEl.querySelector(".favorite-recent")?.open;
    const groups = groupFavoritesBySituation(favs.slice(0, 3));

    function recentHtml(item) {
      return `<li>
        <button type="button" class="favorite-recent-row" data-open-phrase="${esc(item.situationId)}" data-node="${esc(item.nodeId || "")}" data-phrase-industry="${esc(item.industryId || "")}">
          <span class="favorite-recent-copy">
            <span class="en" lang="en">${formatEn(item.en)}</span>
            <span class="ko">${esc(item.ko)}</span>
          </span>
          ${icon("chevron")}
        </button>
      </li>`;
    }

    let favHtml;
    if (!favs.length) {
      favHtml = favoriteEmptyHtml();
    } else {
      favHtml =
        groups
          .map(
            (g) =>
              `<section class="favorite-group">
                <h3 class="favorite-category">${esc(g.title)}</h3>
                ${g.items.map((item) => swipeItemHtml(item)).join("")}
              </section>`
          )
          .join("") +
        (favs.length > 3
          ? `<button type="button" class="more-favs-btn" data-action="open-favorites">즐겨찾기 전체 보기 ${icon("chevron")}</button>`
          : "");
    }

    return `<div class="page tab-home favorites-page">
      <h1 class="page-title" tabindex="-1">즐겨찾기</h1>
      <div class="filter-tabs filter-tabs-spaced">
        ${D.INDUSTRIES.map(
          (i) =>
            `<button type="button" class="filter-tab ${filter === i.id ? "active" : ""}" data-filter="${i.id}" aria-pressed="${filter === i.id}">${i.label}</button>`
        ).join("")}
      </div>
      <div class="favorite-heading">
        <h2>${illustration("favoritesTab")} 저장한 표현</h2>
        <span>총 ${favs.length}개</span>
      </div>
      ${swipeTip("favorites", data.swipeTipsSeen.favorites, favs.length > 0)}
      ${favHtml}
      ${recent.length ? `<details class="favorite-recent"${recentOpen ? " open" : ""}>
        <summary>최근 사용 ${icon("down")}</summary>
        <ul class="favorite-recent-list" role="list">${recent.map(recentHtml).join("")}</ul>
      </details>` : ""}
    </div>`;
  }

  function reportButton(source, sentence, feedback) {
    return `<button type="button" class="report-link" data-action="open-report" data-report-source="${esc(source)}" data-report-sentence="${esc(sentence || "")}" data-report-feedback="${esc(feedback || "")}">오류 신고</button>`;
  }

  function practiceMessageHeader(label, source, message, feedback) {
    return `<div class="practice-message-header">
      <strong>${esc(label)}</strong>
      <details class="practice-message-menu">
        <summary aria-label="${esc(label)} 메시지 더 보기">${icon("more")}</summary>
        ${reportButton(source, message, feedback)}
      </details>
    </div>`;
  }

  function feedbackHtml(fb, isVoice) {
    if (!fb) return "";
    const cls =
      fb.level === "good" || fb.level === "example" ? "fb-good" : fb.level === "ok" ? "fb-ok" : "fb-bad";
    return `<div class="answer-feedback ${cls}">
      ${fb.mark ? `<span class="fb-mark">${esc(fb.mark)}</span>` : ""}
      <span class="fb-text">${esc(fb.text)}</span>
      ${fb.suggest ? `
        <div>
          ${isVoice && fb.level !== "example" ? `<span class="fb-coaching-label">${fb.level === "good" ? "이렇게도 말할 수 있어요" : "이렇게 말해 보세요"}</span>` : ""}
          <p class="fb-suggest" lang="en">${formatEn(fb.suggest)}</p>
          ${isVoice ? `<button type="button" class="fb-play" data-action="play-feedback" data-feedback-sentence="${esc(fb.suggest)}"
            ${state.listening || (state.custom ? state.custom.busy : state.practiceBusy) ? "disabled" : ""}>${icon("speaker")} 표현 듣기</button>` : ""}
        </div>` : ""}
    </div>`;
  }

  function practiceTextInput({ action, draft, retry, hasError }) {
    const label = retry ? "같은 질문에 영어로 다시 답하기" : "영어로 답하기";
    return `<div class="practice-composer">
      <div class="practice-input-row">
        <input type="text" id="practice-input" placeholder="${label}" aria-label="${label}" value="${esc(draft || "")}" autocomplete="off" />
        <button type="button" class="btn btn-primary practice-send-btn" data-action="${action}">${hasError ? "다시 보내기" : "보내기"}</button>
      </div>
    </div>`;
  }

  function practiceHintHtml(hint) {
    return `<div class="practice-short-hint">
      <button type="button" class="btn btn-secondary" data-action="toggle-practice-hint" aria-expanded="false" aria-controls="practice-hint-text">힌트 보기</button>
      <div id="practice-hint-text" class="practice-hint-text" hidden>
        <p>${esc(hint.ko)}</p>
        <p lang="en">${esc(hint.en)}</p>
      </div>
    </div>`;
  }

  function guestPracticeBubble(message, index, isVoice, source) {
    const expanded = revealedTranslations.has(message);
    const translation = message.ko ? isVoice ? `
      <button type="button" class="back-link practice-translation-toggle" data-action="toggle-practice-translation"
        data-message-index="${index}" aria-expanded="${expanded}" aria-controls="practice-translation-${index}">${expanded ? "뜻 닫기" : "뜻 보기"}</button>
      <p id="practice-translation-${index}" class="bubble-ko" ${expanded ? "" : "hidden"}>${esc(message.ko)}</p>
    ` : `<p class="bubble-ko">${esc(message.ko)}</p>` : "";
    return `<div class="bubble-wrap">
      <div class="bubble bubble-guest">
        ${practiceMessageHeader("손님", source, message.text, message.ko || "")}
        <p class="bubble-en" lang="en">${formatEn(message.text)}</p>${translation}
      </div>
    </div>`;
  }

  function staffPracticeBubble(message, { source, isVoice, review, busy, voiceDraft }) {
    const feedback = message.feedback;
    const feedbackText = feedback ? [feedback.text, feedback.suggest].filter(Boolean).join(" ") : "";
    const canReview = review?.message === message && !busy && !voiceDraft;
    return `<div class="bubble-wrap bubble-wrap-staff">
      <div class="bubble bubble-staff">
        ${practiceMessageHeader(message.label || "나", source, message.text, feedbackText)}
        <p class="bubble-en" lang="en">${formatEn(message.text)}</p>
      </div>
      ${feedbackHtml(feedback, isVoice)}
      ${canReview ? practiceReviewControls({
        voiceAction: isVoice ? (source === "roleplay" ? "custom-voice" : "voice-answer") : "",
        retrying: review.editing,
        pause: review.pause,
        hasSuggestion: Boolean(feedback?.suggest),
      }) : ""}
    </div>`;
  }

  function practiceReplyBubble({ hint, input, transcript, listening, voiceAction }) {
    if (!hint && !input && !transcript && !listening) return "";
    return `<div class="bubble-wrap bubble-wrap-staff practice-answer-wrap">
      <div class="bubble bubble-staff practice-answer-bubble">
        <strong>나</strong>
        ${hint ? practiceHintHtml(hint) : ""}
        ${input || (transcript
          ? `<p class="bubble-en" lang="en">${formatEn(transcript)}</p>`
          : listening && !hint ? `<p class="practice-answer-placeholder">말한 내용이 여기에 표시돼요.</p>` : "")}
        ${voiceAction ? `<div class="practice-voice-draft-actions">
          <button type="button" class="btn btn-secondary" data-action="${voiceAction}">다시 말하기</button>
          <button type="button" class="btn btn-primary" data-action="send-voice-draft">보내기</button>
        </div>` : ""}
      </div>
    </div>`;
  }

  function practiceReviewControls({ voiceAction, retrying, pause, hasSuggestion }) {
    const retry = !hasSuggestion || retrying ? "" : voiceAction
      ? `<button type="button" class="btn btn-primary ${state.listening ? "is-listening" : ""}" data-action="${voiceAction}">
          ${state.listening ? "듣는 중…" : "다시 말하기"}
        </button>`
      : `<button type="button" class="btn btn-primary" data-action="retry-text-answer">다시 답해 보기</button>`;
    const continueClass = pause && !retry ? "btn-primary" : "btn-secondary";
    return `<div class="practice-review">
      ${retry}
      <button type="button" class="btn ${continueClass}" data-action="continue-practice-turn" ${state.listening ? "disabled" : ""}>${pause ? "이어서 연습하기" : "계속하기"}</button>
      ${pause ? `<button type="button" class="btn btn-secondary" data-action="end-practice-turn" ${state.listening ? "disabled" : ""}>여기까지</button>` : ""}
    </div>`;
  }

  function practiceModeTile(mode, custom = false) {
    const textMode = mode === "text";
    const selected = custom && state.custom.mode === mode;
    return `<button type="button" class="practice-mode-tile mode-${mode} ${selected ? "is-on" : ""}" data-action="${custom ? "custom" : "practice"}-mode-${mode}" ${custom ? `aria-pressed="${selected}"` : ""}>
      <span class="ico" aria-hidden="true">${illustration(textMode ? "keyboard" : "microphone")}</span>
      <span class="mode-copy">
        <span class="label" lang="en">${textMode ? "Text" : "Voice"}</span>
        ${custom ? "" : `<span class="tile-hint">${textMode ? "글로 답하기" : "말로 답하기"}</span>`}
      </span>
    </button>`;
  }

  function practiceCheckResultHtml(text) {
    return `<p class="hint-box practice-check-result"><strong>확인 결과</strong> ${esc(text)}</p>`;
  }

  function guestPracticeItem(seed, showIndustry, { recent = false } = {}) {
    const industry = D.getIndustry(seed.industryId);
    const situation = D.getSituation(seed.situationId);
    const title = D.guestPracticeTitle(seed);
    const combination = D.getGuestPracticeCombination(seed.industryId, seed.options || {});
    const summary = [showIndustry ? industry.label : "", D.guestPracticeOptionsLabel(seed)].filter(Boolean).join(" · ");
    const key = esc(Store.guestPracticeKey(seed));
    const launch = `<button type="button" class="situation-btn" data-action="practice-recent-guest" data-history-key="${key}"
      aria-label="${esc([title, summary, "연습하기"].filter(Boolean).join(" · "))}" aria-keyshortcuts="Delete">
      <span class="ico" aria-hidden="true">${illustration(combination?.icon || situation.icon)}</span>
      <span class="guest-practice-item"><strong class="label">${esc(title)}</strong>${summary ? `<small>${esc(summary)}</small>` : ""}</span>
      <span class="chev" aria-hidden="true">${icon("chevron")}</span>
    </button>`;
    const save = recent
      ? `<button type="button" class="recent-save" data-action="save-recent-guest" data-history-key="${key}" aria-label="${esc(title)} 저장">저장</button>`
      : "";
    return `<div class="swipe-row guest-practice-swipe" data-swipe-key="${key}" data-history-industry="${esc(seed.industryId)}" data-swipe-collection="${recent ? "recentGuestPractice" : "guestPractice"}">
      <div class="swipe-delete-bg" aria-hidden="true">${icon("trash")}</div>
      <div class="swipe-front${recent ? " recent-practice-row" : ""}">${launch}${save}</div>
    </div>`;
  }

  function renderGuestPracticeHistory() {
    const { guestPractice: entries, recentGuestPractice: recent, swipeTipsSeen } = Store.read();
    const items = entries.slice(0, 3).map((seed) => guestPracticeItem(seed, true)).join("");
    const tip = swipeTip("guestHistory", swipeTipsSeen.guestHistory, entries.length + recent.length > 0);
    return `<div class="page guest-practice-page">
      <button type="button" class="back-link" data-action="close-guest-practice-history">${icon("back")} 연습</button>
      <h1 class="page-title" tabindex="-1">응대에서 만난 상황</h1>
      <h2 class="practice-divider">저장한 상황</h2>
      ${items ? `${tip}<div class="situation-list guest-practice-list">${items}</div>` : `<p class="page-sub">아직 저장된 상황이 없어요.</p>`}
      ${entries.length > 3 ? `<button type="button" class="btn guest-practice-link" data-action="open-guest-practice-all">저장한 상황 전체 보기 ${icon("chevron")}</button>` : ""}
      ${items ? "" : tip}
      <h2 class="practice-divider">최근 응대</h2>
      ${recent.length ? `<div class="situation-list guest-practice-list">${recent.map((seed) => guestPracticeItem(seed, true, { recent: true })).join("")}</div>` : `<p class="page-sub">아직 최근 응대가 없어요.</p>`}
    </div>`;
  }

  function renderGuestPracticeAll() {
    const entries = Store.read().guestPractice;
    const groups = D.INDUSTRIES.map((industry) => {
      const matches = entries.filter((seed) => seed.industryId === industry.id);
      if (!matches.length) return "";
      return `<details class="guest-practice-group" ${state.guestPracticeIndustry === industry.id ? "open" : ""}>
        <summary class="situation-btn">
          <span class="ico guest-practice-industry guest-practice-industry-${industry.id}" aria-hidden="true">${illustration(industry.icon)}</span>
          <strong class="label">${esc(industry.label)}</strong>
          <small>${matches.length}개</small>
          ${icon("down")}
        </summary>
        <div class="situation-list">${matches.map((seed) => guestPracticeItem(seed, false)).join("")}</div>
      </details>`;
    }).join("");
    return `<div class="page guest-practice-page">
      <button type="button" class="back-link" data-action="open-guest-practice-history">${icon("back")} 응대에서 만난 상황</button>
      <h1 class="page-title" tabindex="-1">응대 상황 전체 보기</h1>
      ${groups ? `<div class="guest-practice-groups">${groups}</div>` : `<p class="page-sub">아직 저장된 상황이 없어요.</p>`}
    </div>`;
  }

  function renderPractice() {
    if (state.custom) return renderCustom();
    if (state.practiceSession) {
      const s = state.practiceSession;
      const isVoice = s.inputMode === "voice";
      const review = practiceReviewFor(s);
      const voiceDraft = state.practiceVoiceDraft?.owner === s ? state.practiceVoiceDraft : null;
      const textInput = isVoice ? "" : practiceTextInput({
        action: "practice-send", draft: state.practiceDraft, retry: review?.editing, hasError: state.practiceError,
      });
      const canAnswer = !s.needsAi && !s.done && (!review || review.editing || voiceDraft || state.listening || state.practiceBusy);
      const replyBubble = canAnswer ? practiceReplyBubble({
        hint: !review && !voiceDraft && !state.practiceBusy && !state.practiceLaunch ? Practice.getPracticeHint(s) : null,
        input: "",
        transcript: voiceDraft?.transcript || (isVoice || state.practiceBusy ? state.practiceDraft : ""),
        listening: isVoice && state.listening,
        voiceAction: voiceDraft ? "voice-answer" : "",
      }) : "";
      return `<div class="page practice-session-page">
        <button type="button" class="back-link" data-action="practice-exit">${icon("back")} 나가기</button>
        <div class="flow-top">
          <h1 class="page-title" style="margin:0">${esc(s.scenario.title)}</h1>
          <span class="step-pill">${isVoice ? "말로 답하기" : "글로 답하기"}</span>
        </div>
        ${s.sceneKo ? `<p class="card-when">${esc(s.sceneKo)}</p>` : ""}
        ${s.engine === "demo" && !s.needsAi && !s.scenario.hint ? `<p class="hint-inline">기본 대본 연습 · 손님 대사가 순서대로 나와요.</p>` : ""}
        ${!s.needsAi ? `<div class="chat-log" id="chat-log">
          ${practiceMessages(s)
            .map((m, index) => {
              if (m.role === "check-result") return practiceCheckResultHtml(m.text);
              if (m.role === "guest") return guestPracticeBubble(m, index, isVoice, "practice");
              if (m.role === "staff") return staffPracticeBubble(m, {
                source: "practice", isVoice, review, busy: state.practiceBusy, voiceDraft,
              });
              return "";
            })
            .join("")}
          ${replyBubble}
        </div>` : ""}
        ${
          state.practiceError
            ? `<p class="hint-inline report-error" role="alert">${esc(state.practiceError)}</p>`
            : ""
        }
        ${
          state.practiceLaunch || state.practiceBusy
            ? `<p class="hint-inline" role="status">${state.practiceLaunch ? "손님의 첫 대사를 만들고 있어요…" : "손님이 답하고 있어요…"}</p>`
            : s.needsAi
              ? `<p class="hint-inline" role="alert">AI 연습을 연결할 수 없어요. 잠시 후 다시 시도해 주세요.</p>`
              : voiceDraft || review ? ""
              : s.done
              ? `<div class="btn-row">
                  <button type="button" class="btn btn-secondary" data-action="practice-repeat">같은 상황 다시 연습</button>
                  <button type="button" class="btn btn-primary" data-action="practice-exit">목록으로</button>
                </div>`
              : isVoice
                ? `<div class="voice-controls practice-composer">
                    <button type="button" class="btn btn-secondary" data-action="play-guest">다시 듣기</button>
                    <button type="button" class="btn btn-primary ${state.listening ? "is-listening" : ""}" data-action="voice-answer">
                      ${state.listening ? "듣는 중…" : "마이크로 답하기"}
                    </button>
                    ${state.practiceError && state.practiceDraft ? `<button type="button" class="btn btn-secondary" data-action="practice-send">다시 보내기</button>` : ""}
                  </div>`
                : ""
        }
        ${!isVoice && canAnswer && !state.practiceBusy && !state.practiceLaunch ? textInput : ""}
        ${(s.needsAi || state.practiceError) && !state.practiceBusy && !state.practiceLaunch
          ? `<button type="button" class="back-link" data-action="practice-scripted">기본 대본으로 새로 시작</button>` : ""}
      </div>`;
    }

    if (state.view === "guest-practice-history") return renderGuestPracticeHistory();
    if (state.view === "guest-practice-all") return renderGuestPracticeAll();
    if (!state.practiceMode) {
      const { guestPractice, recentGuestPractice } = Store.read();
      return `<div class="page tab-home practice-pick">
        <h1 class="page-title">연습</h1>
        <button type="button" class="custom-entry" data-action="open-custom">
          ${cueMascotHtml("custom-entry-mascot", 50)}
          <span class="custom-entry-copy">
            <strong>내 상황으로 연습</strong>
            <span>큐와 함께 어려웠던 상황을 연습해요</span>
          </span>
          ${icon("chevron")}
        </button>
        <button type="button" class="custom-entry guest-history-entry" data-action="open-guest-practice-history">
          <span class="custom-entry-icon" aria-hidden="true">${illustration("bookmark")}</span>
          <span class="custom-entry-copy">
            <strong>응대에서 만난 상황</strong>
            <span>저장한 상황 ${guestPractice.length}개${recentGuestPractice.length ? ` · 최근 응대 ${recentGuestPractice.length}개` : ""}</span>
          </span>
          ${icon("chevron")}
        </button>
        <h2 class="practice-divider">기본 연습</h2>
        <div class="practice-mode-row">
          ${practiceModeTile("text")}
          ${practiceModeTile("voice")}
        </div>
      </div>`;
    }

    if (!state.practiceIndustry) {
      return `<div class="page">
        <button type="button" class="back-link" data-action="practice-mode-back">${icon("back")} 방식 변경</button>
        <h1 class="page-title">업종 선택</h1>
        <p class="page-sub tight">${state.practiceMode === "voice" ? "Voice" : "Text"} · 연습할 업종을 고르세요</p>
        <div class="industry-grid">
          ${D.INDUSTRIES.map(
            (i) =>
              `<button type="button" class="industry-btn" data-practice-industry="${i.id}">
                <span class="ico" aria-hidden="true">${illustration(i.icon)}</span>
                <span>${i.label}</span>
              </button>`
          ).join("")}
        </div>
      </div>`;
    }

    const { common, specific } = D.situationsForIndustry(state.practiceIndustry);
    const ind = D.getIndustry(state.practiceIndustry);
    const combination = D.getGuestPracticeCombination(state.practiceIndustry);

    function practiceSituationButton(situation) {
      return `<button type="button" class="situation-btn" data-practice-start="${esc(situation.id)}" ${state.practiceLaunch ? "disabled" : ""}>
        <span class="ico" aria-hidden="true">${illustration(situation.icon)}</span>
        <span class="label">${esc(situation.title)}</span>
        <span class="chev" aria-hidden="true">${icon("chevron")}</span>
      </button>`;
    }

    return `<div class="page">
      <button type="button" class="back-link" data-action="practice-industry-back">${icon("back")} 업종 변경</button>
      <h1 class="page-title">상황 선택</h1>
      <p class="page-sub tight">${ind ? ind.label : ""} · ${state.practiceMode === "voice" ? "Voice" : "Text"}</p>
      ${state.practiceLaunch ? `<p class="hint-inline" role="status">손님의 첫 대사를 만들고 있어요…</p>` : ""}
      ${combination ? situationSectionHtml("두 요청에 함께 답하기", [combination], practiceSituationButton) : ""}
      ${situationSectionHtml("공통 응대", common, practiceSituationButton)}
      ${situationSectionHtml(ind ? ind.label + " 전용" : "업종 전용", specific, practiceSituationButton)}
    </div>`;
  }

  function refreshAccountScreen() {
    if (state.view === "entry") {
      refreshEntryScreen();
      return;
    }
    if (state.tab === "settings" && ["home", "account"].includes(state.view)) render();
  }

  window.addEventListener("countercue-account-change", () => {
    const uid = Account.user?.uid ?? null;
    if (accountForm.uid !== uid) {
      accountForm.uid = uid;
      closeAvatarPicker();
      accountForm.nicknameError = "";
      accountForm.draft = null;
      accountForm.error = "";
    }
    refreshAccountScreen();
  });

  function accountError(error) {
    switch (error.code) {
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request": return "";
      case "auth/popup-blocked": return "팝업을 허용한 다음 다시 눌러 주세요.";
      case "auth/unauthorized-domain":
      case "auth/operation-not-allowed":
      case "auth/invalid-api-key": return "이 주소에서 Google 로그인을 사용할 수 없어요. 앱 설정을 확인해 주세요.";
      case "auth/network-request-failed": return "인터넷 연결을 확인하고 다시 시도해 주세요.";
      default: return "요청을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.";
    }
  }

  function validateNickname(nickname) {
    if (!nickname) return "닉네임을 입력해 주세요.";
    if (Array.from(nickname).length > NICKNAME_LIMIT) return `닉네임은 ${NICKNAME_LIMIT}자까지 입력할 수 있어요.`;
    return "";
  }

  const consentVersion = "2026-12-05";
  function accountConsent(next) {
    if (document.querySelector(".account-consent")) return;
    const dialog = document.createElement("dialog");
    dialog.className = "popup-card account-consent";
    dialog.setAttribute("aria-labelledby", "consent-title");
    dialog.innerHTML = `<h2 id="consent-title">개인정보 수집·이용 동의</h2>
      <p>Google 계정으로 로그인하고 닉네임을 관리하기 위해 다음 정보를 이용해요.</p>
      <dl><dt>수집 항목</dt><dd>계정 식별자, 이메일 주소, Google에서 제공하는 프로필 이름·사진(있는 경우), 설정한 닉네임</dd>
      <dt>보유 기간</dt><dd>Firebase Authentication에 저장된 계정 정보는 해당 앱 계정을 삭제할 때까지 보관해요. 로그아웃해도 계정은 유지돼요.</dd></dl>
      <p>동의를 거부할 수 있어요. 이 경우 Google 로그인은 이용할 수 없고 게스트로 이용할 수 있어요.</p>
      <div class="btn-row"><button class="btn btn-secondary" type="button" data-cancel>취소</button>
      <button class="btn btn-primary" type="button" data-accept>동의하고 계속</button></div>`;
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    dialog.querySelector("[data-cancel]").onclick = () => dialog.close();
    dialog.querySelector("[data-accept]").onclick = () => { dialog.close(); next(); };
    document.body.append(dialog);
    dialog.showModal();
  }

  function consentKey(uid) { return "countercue.account-consent." + uid; }
  function recordConsent(user) {
    if (user) {
      try { localStorage.setItem(consentKey(user.uid), consentVersion); } catch {}
    }
  }
  async function submitAccountAction(kind) {
    if (Account.status !== "ready" || accountForm.busy) return;
    const user = Account.user;
    const fromEntry = state.view === "entry";
    const nickname = (accountForm.draft ?? user?.displayName ?? "").trim();
    accountForm.error = "";
    if (kind === "nickname") {
      accountForm.nicknameError = validateNickname(nickname);
      if (accountForm.nicknameError) {
        refreshAccountScreen();
        document.getElementById("account-nickname")?.focus();
        return;
      }
    }
    accountForm.busy = kind;
    refreshAccountScreen();
    try {
      if (kind === "login" || kind === "switch") {
        const result = await Account.signIn();
        recordConsent(result.user);
        if (kind === "login") continueFromEntry();
      } else if (kind === "nickname") {
        await Account.saveNickname(user.uid, nickname);
        if (Account.user?.uid === user.uid) {
          accountForm.draft = null;
          if (state.view === "account") toast("닉네임을 저장했어요.");
        }
      } else {
        await Account.signOut();
        if (fromEntry) {
          continueFromEntry();
        } else {
          rememberEntryCompletion(false);
          state.view = "entry";
          state.tab = "work";
          pageScroll(0);
          showLaunchIntro();
        }
      }
    } catch (error) {
      if (user?.uid === Account.user?.uid) accountForm.error = accountError(error);
    } finally {
      accountForm.busy = "";
      refreshAccountScreen();
    }
  }

  function accountDisplayName() {
    if (Account.user) return Account.user.displayName || "Google 사용자";
    return Account.status === "loading" ? "계정 확인 중…" : "Guest";
  }


  const PROFILE_AVATARS = [
    ["cue", "Cue"],
    ["cafe-woman", "카페 · 여성"],
    ["cafe-man", "카페 · 남성"],
    ["restaurant-woman", "요식업 · 여성"],
    ["restaurant-man", "요식업 · 남성"],
    ["convenience-woman", "편의점 · 여성"],
    ["convenience-man", "편의점 · 남성"],
    ["beauty-woman", "뷰티샵 · 여성"],
    ["beauty-man", "뷰티샵 · 남성"],
  ];

  function currentProfileAvatar(uid = Account.user?.uid) {
    const stored = Store.getProfileAvatar(uid);
    return PROFILE_AVATARS.some(([id]) => id === stored) ? stored : "";
  }

  function renderAvatarArt(avatarId) {
    return avatarId
      ? `<span class="avatar-art" aria-hidden="true"><img src="assets/avatars/${avatarId}.jpg" width="320" height="320" alt=""></span>`
      : illustration("profile");
  }

  function renderAvatarEditButton(avatarId) {
    return `<button type="button" class="settings-profile-avatar account-intro-avatar account-avatar-edit"
      data-action="choose-avatar" aria-label="프로필 아바타 변경" aria-haspopup="dialog">
      ${renderAvatarArt(avatarId)}
      <span class="account-avatar-badge" aria-hidden="true">${icon("pencil")}</span>
    </button>`;
  }

  function closeAvatarPicker() {
    const dialog = document.getElementById("avatar-picker");
    dialog?.close();
    dialog?.remove();
  }

  function showAvatarPicker() {
    if (document.querySelector("#avatar-picker[open]")) return;
    closeAvatarPicker();
    const uid = Account.user?.uid;
    const current = currentProfileAvatar(uid);
    const dialog = document.createElement("dialog");
    dialog.id = "avatar-picker";
    dialog.className = "popup-card avatar-picker";
    dialog.setAttribute("aria-labelledby", "avatar-picker-title");
    dialog.innerHTML = `<h2 id="avatar-picker-title">프로필 아바타</h2>
      <form>
        <div class="avatar-picker-grid" role="radiogroup" aria-labelledby="avatar-picker-title">
          ${PROFILE_AVATARS.map(([id, label]) => `
            <label class="avatar-option">
              <input class="visually-hidden" type="radio" name="avatar" aria-label="${label}" value="${id}" ${id === current ? "checked" : ""}>
              <span class="avatar-option-preview">
                ${renderAvatarArt(id)}
                <span class="avatar-option-check" aria-hidden="true">${icon("check")}</span>
              </span>
            </label>`).join("")}
        </div>
        <p class="avatar-picker-error" role="alert"></p>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" data-avatar-cancel>취소</button>
          <button type="submit" class="btn btn-primary" disabled>저장</button>
        </div>
      </form>`;
    const form = dialog.querySelector("form");
    const save = form.querySelector('[type="submit"]');
    const error = dialog.querySelector(".avatar-picker-error");
    form.addEventListener("change", () => {
      save.disabled = !form.elements.avatar.value || form.elements.avatar.value === current;
      error.textContent = "";
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const selected = form.elements.avatar.value;
      if (selected === current || !PROFILE_AVATARS.some(([id]) => id === selected)) return;
      if (Account.user?.uid !== uid) {
        closeAvatarPicker();
        return;
      }
      try {
        Store.setProfileAvatar(uid, selected);
      } catch {
        error.textContent = "아바타를 저장하지 못했어요. 다시 시도해 주세요.";
        return;
      }
      closeAvatarPicker();
      refreshAccountScreen();
      toast("아바타를 저장했어요.");
    });
    dialog.querySelector("[data-avatar-cancel]").onclick = closeAvatarPicker;
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (!document.querySelector("#avatar-picker[open]")) {
        appEl.querySelector('[data-action="choose-avatar"]')?.focus({ preventScroll: true });
      }
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    (form.querySelector("input:checked") || form.querySelector("input"))?.focus();
  }

  function showAccountActions() {
    if (!Account.user || accountForm.busy || document.getElementById("account-actions")) return;
    const dialog = document.createElement("dialog");
    dialog.id = "account-actions";
    dialog.className = "popup-card account-actions";
    dialog.setAttribute("aria-labelledby", "account-actions-title");
    dialog.innerHTML = `<h2 id="account-actions-title">로그인 계정</h2>
      <button type="button" class="account-action account-switch" data-account-switch>
        ${icon("switchAccount")} 계정 전환
      </button>
      <button type="button" class="account-action account-logout" data-account-logout>
        ${icon("logout")} 로그아웃
      </button>
      <form method="dialog"><button type="submit" class="btn btn-secondary">닫기</button></form>`;
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    dialog.querySelector("[data-account-switch]").onclick = () => {
      dialog.close();
      accountConsent(() => submitAccountAction("switch"));
    };
    dialog.querySelector("[data-account-logout]").onclick = () => {
      dialog.close();
      showConfirm({
        title: "로그아웃할까요?",
        body: "다시 로그인하거나 게스트로 계속할 수 있어요.",
        okLabel: "로그아웃",
        onOk: () => submitAccountAction("logout"),
      });
    };
    document.body.append(dialog);
    dialog.showModal();
  }

  function renderSignedInAccount(user, busy) {
    const value = accountForm.draft ?? user.displayName ?? "";
    return `<form id="account-profile-form" class="account-profile-form">
      ${renderAvatarEditButton(currentProfileAvatar(user.uid))}
      <label class="account-field-label" for="account-nickname">닉네임</label>
      <div class="nickname-controls">
        <input id="account-nickname" name="nickname" autocomplete="nickname" value="${esc(value)}"
          placeholder="앱에서 쓸 이름" aria-describedby="nickname-error"
          aria-invalid="${Boolean(accountForm.nicknameError)}" ${busy ? "disabled" : ""}>
        <button type="submit" class="btn btn-primary" ${busy || accountForm.nicknameError || value.trim() === (user.displayName || "") ? "disabled" : ""}>${busy === "nickname" ? "저장 중" : "저장"}</button>
      </div>
      <p id="nickname-error" class="nickname-error" aria-live="polite">${esc(accountForm.nicknameError)}</p>
    </form>
    <button type="button" class="account-group account-current-login" data-action="account-options"
      aria-haspopup="dialog" ${busy ? "disabled" : ""}>
      <span class="account-provider-mark" role="img" aria-label="Google">${GOOGLE_MARK}</span>
      <span class="account-provider-copy">
        <span class="account-provider-title">로그인 계정</span>
        <span class="account-email">${esc(user.email || "Google 계정")}</span>
      </span>
      ${icon("chevron")}
    </button>`;
  }

  function renderAccount() {
    const user = Account.user;
    const busy = accountForm.busy;
    let content;
    if (user) {
      content = renderSignedInAccount(user, busy);
    } else {
      const ready = Account.status === "ready" && !busy;
      const hint = {
        loading: "로그인 정보를 확인하고 있어요.",
        unconfigured: "업데이트 예정",
        offline: "로그인 연결을 불러오지 못했어요.",
        ready: "로그인하고 앱에서 쓸 닉네임을 정해 보세요.",
      }[Account.status] || "";
      content = `<div class="account-panel">
          <button type="button" class="google-signin" data-action="account-login" ${ready ? "" : "disabled"}>
            ${GOOGLE_MARK}
            ${busy === "login" ? "로그인 중…" : "Google 계정으로 로그인"}
          </button>
          <p class="account-hint">${hint}</p>
          ${Account.status === "offline" ? '<button type="button" class="account-retry" data-action="account-retry">다시 연결</button>' : ""}
        </div>`;
    }
    return `<div class="page account-page">
      <button type="button" class="back-link" data-action="account-back">${icon("back")} 설정</button>
      <h1 class="page-title">프로필 · 계정 관리</h1>
      ${user ? "" : `<div class="account-intro">
        ${renderAvatarEditButton(currentProfileAvatar())}
        <h2 class="account-intro-name">${esc(accountDisplayName())}</h2>
      </div>`}
      ${content}
      ${accountForm.error ? `<p class="account-error" role="alert">${esc(accountForm.error)}</p>` : ""}
      <p class="account-local-note">아바타, 즐겨찾기, 연습 기록은 이 기기에 저장돼요.</p>
    </div>`;
  }

  function renderInquiry() {
    return `<div class="page">
      <button type="button" class="back-link" data-action="inquiry-back">${icon("back")} 설정</button>
      <h1 class="page-title">문의하기</h1>
      <div class="settings-list settings-list-compact" style="margin-top:12px">
        <button type="button" class="settings-row settings-row-compact settings-row-btn" data-action="open-direct-inquiry">
          <div class="label">1:1 문의</div>
          <span class="chev" aria-hidden="true">${icon("chevron")}</span>
        </button>
        <button type="button" class="settings-row settings-row-compact settings-row-btn" data-action="open-report" data-report-source="inquiry">
          <div class="label">오류 신고</div>
          <span class="chev" aria-hidden="true">${icon("chevron")}</span>
        </button>
      </div>
    </div>`;
  }

  function renderDirectInquiry() {
    return `<main class="page direct-inquiry" aria-labelledby="direct-inquiry-title">
      <button type="button" class="back-link" data-action="direct-inquiry-back">${icon("back")} 문의하기</button>
      <h1 class="page-title" id="direct-inquiry-title" tabindex="-1">1:1 문의</h1>
      <form id="direct-inquiry-form">
        <div class="direct-inquiry-fields">
          <label class="field-label" for="direct-inquiry-email">이메일 (선택)</label>
          <input id="direct-inquiry-email" name="email" type="email" autocomplete="email"
            placeholder="example@email.com">
          <label class="field-label" for="direct-inquiry-message">문의 내용</label>
          <textarea id="direct-inquiry-message" name="message" rows="5" required placeholder="궁금한 점을 알려 주세요."></textarea>
        </div>
        <p class="direct-inquiry-error" role="alert"></p>
        <div class="direct-inquiry-actions">
          <button type="submit" class="btn btn-primary" aria-describedby="direct-inquiry-status" disabled>제출하기</button>
          <p class="submission-note" id="direct-inquiry-status">${SUPPORT_STORAGE_NOTE}</p>
        </div>
      </form>
    </main>`;
  }

  const accentLabels = { us: "미국", gb: "영국", au: "호주" };
  const genderLabels = { female: "여성", male: "남성" };

  function voiceOptions(group, title, labels, selected) {
    return `<fieldset class="voice-options"><legend>${title}</legend><div class="voice-segments">
      ${Object.entries(labels).map(([value, label]) => `<button type="button" data-${group}="${value}"
        aria-pressed="${value === selected}">${label}</button>`).join("")}
    </div></fieldset>`;
  }

  function renderVoiceSettings() {
    const prefs = Speech.getPrefs();
    const summary = `${accentLabels[prefs.accent] || "미국"}식 · ${genderLabels[prefs.gender] || "여성"}`;
    return `<section class="voice-settings" aria-label="음성 설정">
      <button type="button" class="voice-toggle" data-action="toggle-voice-settings" aria-expanded="${state.voiceExpanded}" aria-controls="voice-options">
        <span class="voice-icon" aria-hidden="true">${illustration("speaker")}</span>
        <strong>음성 설정</strong>
        <span class="voice-summary">${summary}</span>
        ${icon("down")}
      </button>
      <div id="voice-options" class="voice-fields" ${state.voiceExpanded ? "" : "hidden"}>
        ${voiceOptions("accent", "영어 억양", accentLabels, prefs.accent)}
        ${voiceOptions("gender", "목소리", genderLabels, prefs.gender)}
        <button type="button" class="btn voice-sample" data-action="preview-voice">${icon("play")}미리 듣기</button>
      </div>
    </section>`;
  }

  function renderSettings() {
    if (Account.status === "idle") Account.connect();
    const name = accountDisplayName();
    return `<div class="page tab-home settings-home">
      <h1 class="page-title">설정</h1>
      <button type="button" class="settings-profile" data-action="open-account">
        <span class="settings-profile-avatar" aria-hidden="true">${renderAvatarArt(currentProfileAvatar())}</span>
        <span class="settings-profile-name">${esc(name)}</span>
        <span class="settings-profile-link">계정 관리 ${icon("chevron")}</span>
      </button>

      ${renderVoiceSettings()}

      <div class="settings-list settings-list-compact" style="margin-top:20px">
        <button type="button" class="settings-row settings-row-compact settings-row-btn" data-action="open-inquiry">
          <div class="label">문의하기</div>
          <span class="chev" aria-hidden="true">${icon("chevron")}</span>
        </button>
        <button type="button" class="settings-row settings-row-compact settings-row-btn" data-action="clear-data">
          <div class="label">저장 기록 초기화</div>
          <span class="chev" aria-hidden="true">${icon("chevron")}</span>
        </button>
      </div>
      <ul class="notice settings-notice" aria-label="이용 안내">
        <li>‘손님 말로 답변 찾기’는 브라우저 음성 인식을 사용합니다. 앱에는 음성이나 인식한 문장을 저장하지 않습니다.</li>
        <li>환불·재고·알레르기 안전은 앱이&nbsp;보장하지&nbsp;않습니다.</li>
      </ul>
      <footer class="settings-brand">
        <div class="brand-text">
          <span class="brand-name" lang="en">${BRAND_WORDMARK}</span>
          <span class="brand-tag">${BRAND_TAGLINE}</span>
        </div>
      </footer>
    </div>`;
  }

  function waitGemini() {
    if (location.protocol === "file:") {
      return Promise.reject(new Error("Counter Cue 서버를 켜고 서버 주소에서 앱을 열어 주세요."));
    }
    return new Promise((resolve, reject) => {
      const fail = (msg) => reject(new Error(msg));
      if (window.OOS_GEMINI && window.OOS_GEMINI.ready) {
        window.OOS_GEMINI.ready().then(resolve).catch((e) => fail((e && e.message) || "AI를 불러오지 못했습니다."));
        return;
      }
      const t = setTimeout(() => fail("AI 연결을 확인하지 못했습니다. 입력한 내용은 그대로 두었어요."), 8000);
      window.addEventListener(
        "oos-gemini-ready",
        () => {
          clearTimeout(t);
          if (window.OOS_GEMINI && window.OOS_GEMINI.ready) {
            window.OOS_GEMINI.ready().then(resolve).catch((e) => fail((e && e.message) || "AI를 불러오지 못했습니다."));
          } else fail("AI를 불러오지 못했습니다. 입력한 내용은 그대로 두었어요.");
        },
        { once: true }
      );
    });
  }

  function friendlyAiError(e, fallback) {
    const msg = String((e && e.message) || "");
    if (/API key|UNAUTHENTICATED|401|403|GEMINI_API_KEY/.test(msg) || msg.trim().startsWith("{")) {
      return "Gemini 키를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.";
    }
    return msg || fallback;
  }

  function voiceSnapshot() {
    const prefs = Speech.getPrefs();
    return {
      accent: prefs.accent,
      gender: prefs.gender,
      voiceName: Speech.getVoiceLabel(),
    };
  }

  async function startCustomRoleplay() {
    const c = state.custom;
    if (!c || c.busy) return;
    const field = document.getElementById("custom-situation");
    if (field) c.situationKo = field.value;
    if (!c.industryId || !String(c.situationKo || "").trim() || !c.mode) return;
    stopListen();
    Speech.stop();
    c.busy = true;
    c.error = "";
    render();
    try {
      await waitGemini();
      const ind = D.getIndustry(c.industryId);
      const res = await window.OOS_GEMINI.startRoleplay({
        situationKo: String(c.situationKo).trim(),
        industry: ind ? ind.label : c.industryId,
        previousSessionId: c.sessionId,
      });
      if (state.custom !== c) return;
      state.practiceReview = null;
      c.sessionId = res.sessionId;
      c.sceneKo = res.sceneKo;
      c.draft = "";
      c.messages = [{ role: "guest", text: res.guestEn, ko: res.guestKo || "", hintKo: res.hintKo }];
      c.screen = "run";
      c.done = false;
      c.busy = false;
      c.error = "";
      renderPracticeUpdate();
      if (state.tab === "practice" && c.mode === "voice" && res.guestEn) Speech.speak(res.guestEn, (err) => toast(err));
    } catch (e) {
      if (state.custom !== c) return;
      c.busy = false;
      c.error = friendlyAiError(e, "시나리오를 만들지 못했습니다. 입력한 내용은 그대로 두었어요.");
      renderPracticeUpdate();
    }
  }

  async function sendCustomAnswer(text) {
    const c = state.custom;
    if (!c || c.busy || c.done || !c.sessionId) return;
    const spoken = String(text || c.draft || "").trim();
    if (!spoken) {
      toast("영어로 답을 입력해 주세요.");
      return;
    }
    c.busy = true;
    c.error = "";
    c.draft = spoken;
    render();
    try {
      await waitGemini();
      const res = await window.OOS_GEMINI.getFeedback({
        sessionId: c.sessionId, userEnglish: spoken, inputMode: c.mode, deferTurn: true,
      });
      if (state.custom !== c) return;
      const messages = Practice.roleplayMessages(spoken, res);
      const isVoice = c.mode === "voice";
      c.draft = "";
      c.busy = false;
      finishPracticeTurn(c, {
        message: messages[0],
        commitTurn: res.commitTurn,
        pause: offerPracticePause(c, messages[0], res),
        apply(endEarly) {
          c.done = endEarly || res.done;
          c.messages.push(...(endEarly ? [messages[0]] : messages));
          c.draft = "";
          c.error = "";
          renderPracticeUpdate();
          scrollToPracticeCheckResult(c.messages);
          if (!endEarly && isVoice && state.tab === "practice") Speech.speak(res.guestEn, (err) => toast(err));
        },
      });
    } catch (e) {
      if (state.custom !== c) return;
      c.busy = false;
      c.error = friendlyAiError(e, "응답을 받지 못했습니다. 입력한 답은 그대로 두었어요.");
      if (c.mode === "voice") state.practiceVoiceDraft = { owner: c, transcript: spoken };
      renderPracticeUpdate();
    }
  }

  function startCustomVoice() {
    if (!state.custom?.sessionId || state.custom.busy || state.custom.done) return;
    startPracticeListening(state.custom);
  }

  function renderCustom() {
    const c = state.custom;
    if (c.screen === "run") {
      const isVoice = c.mode === "voice";
      const review = practiceReviewFor(c);
      const voiceDraft = state.practiceVoiceDraft?.owner === c ? state.practiceVoiceDraft : null;
      const textInput = isVoice ? "" : practiceTextInput({
        action: "custom-send", draft: c.draft, retry: review?.editing, hasError: c.error,
      });
      const canAnswer = !c.done && (!review || review.editing || voiceDraft || state.listening || c.busy);
      const replyBubble = canAnswer ? practiceReplyBubble({
        hint: !review && !voiceDraft && !c.busy ? Practice.getPracticeHint({ messages: c.messages, industryId: c.industryId }) : null,
        input: "",
        transcript: voiceDraft?.transcript || (isVoice || c.busy ? c.draft : ""),
        listening: isVoice && state.listening,
        voiceAction: voiceDraft ? "custom-voice" : "",
      }) : "";
      return `<div class="page practice-session-page">
        <button type="button" class="back-link" data-action="custom-exit">${icon("back")} 연습</button>
        <h1 class="page-title">내 상황으로 연습</h1>
        ${c.sceneKo ? `<p class="card-when">${esc(c.sceneKo)}</p>` : ""}
        <div class="chat-log" id="chat-log">
          ${practiceMessages(c)
            .map((m, index) => {
              if (m.role === "check-result") return practiceCheckResultHtml(m.text);
              if (m.role === "guest") return guestPracticeBubble(m, index, isVoice, "roleplay");
              if (m.role === "staff") return staffPracticeBubble(m, {
                source: "roleplay", isVoice, review, busy: c.busy, voiceDraft,
              });
              return "";
            })
            .join("")}
          ${replyBubble}
        </div>
        ${
          c.busy
            ? `<p class="hint-inline" role="status">응답을 반영하고 있어요…</p>`
            : c.done || voiceDraft || review ? ""
            : isVoice
              ? `<div class="voice-controls practice-composer">
                  <button type="button" class="btn btn-secondary" data-action="custom-replay">다시 듣기</button>
                  <button type="button" class="btn btn-primary ${state.listening ? "is-listening" : ""}" data-action="custom-voice">
                    ${state.listening ? "듣는 중…" : "말로 답하기"}
                  </button>
                  ${c.error && c.draft ? `<button type="button" class="btn btn-secondary" data-action="custom-send">다시 보내기</button>` : ""}
                </div>`
              : ""
        }
        ${!isVoice && canAnswer && !c.busy ? textInput : ""}
        ${c.error ? `<p class="hint-inline report-error" role="alert">${esc(c.error)}</p>` : ""}
        <button type="button" class="back-link" data-action="custom-start" ${c.busy ? "disabled" : ""}>같은 상황 다시 연습</button>
      </div>`;
    }

    const ready = !!(c.industryId && String(c.situationKo || "").trim() && c.mode);
    return `<div class="page custom-setup">
      <button type="button" class="back-link" data-action="custom-exit">${icon("back")} 연습</button>
      <h1 class="page-title">내 상황으로 연습</h1>
      <fieldset class="custom-field">
        <legend>업종</legend>
        <div class="custom-industry">
          ${D.INDUSTRIES.map((i) => `<button type="button" class="choice-chip ${c.industryId === i.id ? "is-on" : ""}" data-custom-industry="${i.id}" aria-pressed="${c.industryId === i.id}">${esc(i.label)}</button>`).join("")}
        </div>
      </fieldset>
      <div class="custom-field">
        <label for="custom-situation">어려웠던 상황</label>
        <div class="custom-situation-field">
          <textarea id="custom-situation" rows="4" maxlength="${CUSTOM_SITUATION_LIMIT}" aria-describedby="custom-situation-count" placeholder="예: 카드 결제가 안 됐을 때 다른 결제 수단을 안내하기 어려웠어요.">${esc(c.situationKo || "")}</textarea>
          <span id="custom-situation-count" class="custom-situation-count">${c.situationKo.length}/${CUSTOM_SITUATION_LIMIT}</span>
        </div>
      </div>
      <fieldset class="custom-field">
        <legend>응답 방식</legend>
        <div class="practice-mode-row custom-mode-row">
          ${practiceModeTile("text", true)}
          ${practiceModeTile("voice", true)}
        </div>
      </fieldset>
      <div class="custom-setup-footer">
        ${c.error ? `<p class="hint-inline report-error" role="alert">${esc(c.error)}</p>` : ""}
        <button type="button" class="btn btn-primary custom-start" data-action="custom-start" ${ready && !c.busy ? "" : "disabled"}>
          ${icon("play")} ${c.busy ? "시나리오를 만들고 있어요…" : "역할극 시작"}
        </button>
      </div>
    </div>`;
  }

  function renderReportForm(r) {
    return `${r.sentence ? `<p class="report-target">${formatEn(r.sentence)}</p>` : ""}
    <div class="chip-row" role="group" aria-label="오류 유형">
      <button type="button" class="choice-chip ${r.type === "expression" ? "is-on" : ""}" data-action="report-type" data-report-type="expression" aria-pressed="${r.type === "expression"}">표현·철자 오류</button>
      <button type="button" class="choice-chip ${r.type === "voice" ? "is-on" : ""}" data-action="report-type" data-report-type="voice" aria-pressed="${r.type === "voice"}">음성·발음 오류</button>
      <button type="button" class="choice-chip ${r.type === "other" ? "is-on" : ""}" data-action="report-type" data-report-type="other" aria-pressed="${r.type === "other"}">기타 오류</button>
    </div>
    <label class="field-label" for="report-note">설명 (선택)</label>
    <textarea id="report-note" rows="3" placeholder="어색하게 느껴진 부분이 있다면 편하게 알려주세요.">${esc(r.note || "")}</textarea>
    ${r.error ? `<p class="hint-inline report-error" role="alert">${esc(r.error)}</p>` : ""}
    <div class="btn-row">
      <button type="button" class="btn btn-secondary" data-action="report-close">취소</button>
      <button type="button" class="btn btn-primary" data-action="report-submit" aria-describedby="report-storage-note" ${r.type ? "" : "disabled"}>제출하기</button>
    </div>
    <p class="submission-note" id="report-storage-note">${SUPPORT_STORAGE_NOTE}</p>`;
  }

  function renderReportPage() {
    return `<main class="page report-page" aria-labelledby="report-title">
      <button type="button" class="back-link" data-action="report-close">${icon("back")} 문의하기</button>
      <h1 class="page-title" id="report-title" tabindex="-1">오류 신고</h1>
      ${renderReportForm(state.report)}
    </main>`;
  }

  function renderReportModal() {
    return `<div class="modal-back" data-action="report-close">
      <div class="modal report-modal" role="dialog" aria-modal="true" aria-labelledby="report-modal-title">
        <h3 id="report-modal-title">오류 신고</h3>
        ${renderReportForm(state.report)}
      </div>
    </div>`;
  }

  function openReportFrom(el) {
    const source = (el && el.getAttribute("data-report-source")) || "card";
    let sentence = (el && el.getAttribute("data-report-sentence")) || "";
    let feedback = (el && el.getAttribute("data-report-feedback")) || "";
    if (source === "card") {
      const cur = currentPhrase();
      sentence = cur ? cur.phrase.en : sentence;
      feedback = cur ? cur.phrase.ko : feedback;
    }
    state.report = { source, sentence, feedback, type: "", note: "", error: "" };
    if (source === "inquiry") state.view = "report";
    render();
    if (state.view === "report") document.getElementById("report-title")?.focus();
  }

  function submitReport() {
    const r = state.report;
    if (!r || !r.type) return;
    const noteEl = document.getElementById("report-note");
    if (noteEl) r.note = noteEl.value;
    try {
      Store.addReport({
        type: r.type,
        note: r.note,
        source: r.source,
        sentence: r.sentence,
        feedback: r.feedback,
        voice: r.type === "voice" ? voiceSnapshot() : null,
      });
    } catch {
      r.error = SUPPORT_SAVE_ERROR;
      render();
      return;
    }

    const isReportPage = state.view === "report";
    state.report = isReportPage ? { ...r, type: "", note: "", error: "" } : null;
    render();
    if (isReportPage) document.getElementById("report-title")?.focus({ preventScroll: true });
    toast(SUPPORT_SUBMITTED);
  }

  function render() {
    const id = industryId();
    if (!id && state.view !== "entry" && state.view !== "onboarding") {
      state.view = "onboarding";
    }

    const favoritesHome = state.tab === "phrases" && state.view === "home";
    const guestHistory = state.tab === "practice" && state.view === "guest-practice-history";
    if ((activeSwipeTip === "favorites" && !favoritesHome) || (activeSwipeTip === "guestHistory" && !guestHistory)) {
      activeSwipeTip = null;
    }

    let main = "";
    if (state.view === "entry") {
      main = renderFirstEntry();
    } else if (state.view === "onboarding") {
      main = renderOnboarding();
    } else if (state.view === "account") {
      main = renderAccount();
    } else if (state.view === "inquiry") {
      main = renderInquiry();
    } else if (state.view === "direct-inquiry") {
      main = renderDirectInquiry();
    } else if (state.view === "report") {
      main = renderReportPage();
    } else if (state.view === "guest-advice" && state.tab === "work") {
      main = renderGuestAdvice();
    } else if (state.view === "flow" && (state.tab === "work" || state.tab === "phrases")) {
      main = renderFlow();
    } else if (state.tab === "work") {
      main = renderWorkHome();
    } else if (state.tab === "phrases") {
      main = renderPhrases();
    } else if (state.tab === "practice") {
      main = renderPractice();
    } else if (state.tab === "settings") {
      main = renderSettings();
    }

    appEl.innerHTML =
      main +
      navHtml() +
      modalHtml() +
      (state.guestOpen ? renderGuest() : "") +
      (state.report && state.view !== "report" ? renderReportModal() : "");

    const log = document.getElementById("chat-log");
    if (log) log.scrollTop = log.scrollHeight;

    bind();
    startFavoriteCue();
  }

  function deleteSwipedEntry(row, keyboard) {
    const collection = row.getAttribute("data-swipe-collection");
    const key = row.getAttribute("data-swipe-key");
    let deletion;
    try {
      deletion = Store.removeSwipeEntry(collection, key);
    } catch {
      toast("항목을 삭제하지 못했어요. 다시 시도해 주세요.");
      return false;
    }
    if (!deletion) return false;
    if (state.view === "guest-practice-all") state.guestPracticeIndustry = row.getAttribute("data-history-industry");
    showHistoryUndo(deletion, keyboard);
    return true;
  }

  function bindSwipe() {
    appEl.querySelectorAll(".swipe-row").forEach((row) => {
      const front = row.querySelector(".swipe-front");
      let gesture;
      let suppressClick = false;
      let removing = false;

      const deleteThreshold = () => Math.max(84, row.clientWidth * 0.48);

      const reset = () => {
        gesture = null;
        front.style.transform = "";
        row.classList.remove("is-swiping", "is-delete-ready");
      };

      const remove = (keyboard) => {
        if (removing || !deleteSwipedEntry(row, keyboard)) return false;
        removing = true;
        if (keyboard) render();
        else {
          front.style.transform = "translateX(-100%)";
          row.classList.add("is-deleting");
          setTimeout(() => {
            if (row.isConnected) render();
          }, 150);
        }
        return true;
      };

      front.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || event.button !== 0 || removing) return;
        suppressClick = false;
        gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, axis: null };
      });

      front.addEventListener("pointermove", (event) => {
        if (gesture?.id !== event.pointerId) return;
        const dx = event.clientX - gesture.x;
        const dy = event.clientY - gesture.y;
        if (gesture.axis === null && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
          gesture.axis = Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
          if (gesture.axis === "horizontal") {
            suppressClick = true;
            front.setPointerCapture(event.pointerId);
            row.classList.add("is-swiping");
          }
        }
        if (gesture.axis !== "horizontal") return;
        const distance = Math.min(row.clientWidth, Math.max(0, -dx));
        front.style.transform = `translateX(${-distance}px)`;
        row.classList.toggle("is-delete-ready", distance >= deleteThreshold());
      });

      front.addEventListener("pointerup", (event) => {
        if (gesture?.id !== event.pointerId) return;
        const shouldDelete = gesture.axis === "horizontal" && gesture.x - event.clientX >= deleteThreshold();
        gesture = null;
        row.classList.remove("is-swiping");
        if (!shouldDelete) {
          reset();
          return;
        }
        reset();
        const phrase = row.querySelector(".en, .choice-meaning, strong")?.textContent?.trim();
        showConfirm({
          title: "삭제할까요?",
          body: phrase
            ? `「${phrase.length > 72 ? phrase.slice(0, 72) + "…" : phrase}」을 삭제합니다. 삭제한 뒤에는 잠시 실행 취소할 수 있어요.`
            : "삭제한 뒤에는 잠시 실행 취소할 수 있어요.",
          okLabel: "삭제",
          onOk: () => remove(false),
        });
      });
      front.addEventListener("pointercancel", reset);
      front.addEventListener("lostpointercapture", (event) => {
        if (event.target === front && gesture?.id === event.pointerId) reset();
      });
      front.addEventListener("pointerleave", () => {
        if (gesture && gesture.axis !== "horizontal") reset();
      });

      front.addEventListener("click", (event) => {
        if (!removing && (!suppressClick || event.detail === 0)) return;
        suppressClick = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      }, true);
      front.addEventListener("keydown", (event) => {
        if (event.key !== "Delete" || event.repeat || !event.target.matches("[aria-keyshortcuts=Delete]")) return;
        event.preventDefault();
        showConfirm({
          title: "삭제할까요?",
          body: "삭제한 뒤에는 잠시 실행 취소할 수 있어요.",
          okLabel: "삭제",
          onOk: () => remove(true),
        });
      });
    });
  }

  function bindDirectInquiry(form) {
    const { email, message } = form.elements;
    const submit = form.querySelector('button[type="submit"]');
    const error = form.querySelector(".direct-inquiry-error");
    form.addEventListener("input", () => {
      submit.disabled = !message.value.trim();
      error.textContent = "";
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!message.value.trim()) return;
      try {
        Store.addInquiry({ email: email.value, message: message.value });
      } catch {
        error.textContent = SUPPORT_SAVE_ERROR;
        return;
      }
      form.reset();
      submit.disabled = true;
      error.textContent = "";
      toast(SUPPORT_SUBMITTED);
    });
  }

  function bind() {
    const inquiryForm = document.getElementById("direct-inquiry-form");
    if (inquiryForm) bindDirectInquiry(inquiryForm);

    const profile = document.getElementById("account-profile-form");
    if (profile) {
      const input = profile.elements.nickname;
      const saveButton = profile.querySelector('button[type="submit"]');
      const warning = profile.querySelector("#nickname-error");
      input.addEventListener("input", () => {
        accountForm.draft = input.value;
        const nickname = input.value.trim();
        accountForm.nicknameError = nickname ? validateNickname(nickname) : "";
        input.setAttribute("aria-invalid", String(Boolean(accountForm.nicknameError)));
        if (warning.textContent !== accountForm.nicknameError) warning.textContent = accountForm.nicknameError;
        saveButton.disabled = Boolean(accountForm.nicknameError) || nickname === (Account.user?.displayName || "");
        if (accountForm.error) {
          accountForm.error = "";
          appEl.querySelector(".account-error")?.remove();
        }
      });
      profile.addEventListener("submit", (event) => {
        event.preventDefault();
        submitAccountAction("nickname");
      });
    }


    appEl.querySelectorAll("[data-tab]").forEach((el) => {
      el.addEventListener("click", () => switchTab(el.getAttribute("data-tab")));
    });

    appEl.querySelectorAll("[data-industry]").forEach((el) => {
      el.addEventListener("pointerdown", (event) => {
        if (event.isPrimary && event.button === 0) el.classList.add("is-pressed");
      });
      const release = (event) => {
        if (event.isPrimary) el.classList.remove("is-pressed");
      };
      for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
        el.addEventListener(type, release);
      }
      el.addEventListener("click", () => selectIndustry(el.getAttribute("data-industry")));
    });

    appEl.querySelectorAll("[data-situation]").forEach((el) => {
      el.addEventListener("click", () => openSituation(el.getAttribute("data-situation")));
    });

    appEl.querySelectorAll("[data-choice]").forEach((el) => {
      el.addEventListener("click", () => {
        goNode(el.getAttribute("data-choice"));
      });
    });

    appEl.querySelectorAll("[data-slot]").forEach((el) => {
      el.addEventListener("change", () => {
        state.slots[el.getAttribute("data-slot")] = el.value;
        render();
        const again = appEl.querySelector(`[data-slot="${el.getAttribute("data-slot")}"]`);
        if (again) {
          again.focus();
          const v = again.value;
          again.setSelectionRange(v.length, v.length);
        }
      });
    });

    appEl.querySelectorAll("[data-filter]").forEach((el) => {
      el.addEventListener("click", () => {
        state.phraseFilter = el.getAttribute("data-filter");
        state.favoriteSituation = null;
        render();
      });
    });

    appEl.querySelectorAll("[data-accent], [data-gender]").forEach((button) => {
      button.addEventListener("click", () => {
        const group = button.hasAttribute("data-accent") ? "accent" : "gender";
        const value = button.dataset[group];
        Store.setVoicePrefs({ [group]: value });
        Speech.setPrefs({ [group]: value });
        render();
        appEl.querySelector(`[data-${group}="${value}"]`)?.focus({ preventScroll: true });
      });
    });

    appEl.querySelectorAll("[data-open-phrase]").forEach((el) => {
      el.addEventListener("click", () => {
        const sid = el.getAttribute("data-open-phrase");
        const nid = el.getAttribute("data-node");
        if (!D.getSituation(sid)) {
          toast("이 표현의 상황을 찾을 수 없어요.");
          return;
        }
        state.favoriteReturn = { scrollTop: pageScroll(), recentOpen: !!appEl.querySelector(".favorite-recent")?.open };
        openSituation(sid, { nodeId: nid, fromPhrases: true, industryId: el.getAttribute("data-phrase-industry") });
      });
    });

    appEl.querySelectorAll("[data-custom-industry]").forEach((el) => {
      el.addEventListener("click", () => {
        if (!state.custom) return;
        const field = document.getElementById("custom-situation");
        if (field) state.custom.situationKo = field.value;
        state.custom.industryId = el.getAttribute("data-custom-industry");
        render();
      });
    });

    const customSit = document.getElementById("custom-situation");
    if (customSit) {
      customSit.addEventListener("input", () => {
        if (!state.custom) return;
        state.custom.situationKo = customSit.value;
        const count = document.getElementById("custom-situation-count");
        if (count) count.textContent = customSit.value.length + "/" + CUSTOM_SITUATION_LIMIT;
        const start = appEl.querySelector('[data-action="custom-start"]');
        if (start) {
          const ready = !!(state.custom.industryId && customSit.value.trim() && state.custom.mode);
          start.disabled = !ready || !!state.custom.busy;
        }
      });
    }

    appEl.querySelectorAll("[data-practice-industry]").forEach((el) => {
      el.addEventListener("click", () => {
        state.practiceIndustry = el.getAttribute("data-practice-industry");
        render();
      });
    });

    appEl.querySelectorAll("[data-practice-start]").forEach((el) => {
      el.addEventListener("click", () => {
        launchPractice(el.getAttribute("data-practice-start"), {
          mode: state.practiceMode,
          industryId: state.practiceIndustry,
        });
      });
    });

    const actions = {
      sos: openSos,
      "open-industry-popup": () => showIndustryPopup(),
      "close-industry-popup": () => hideIndustryPopup(),
      "open-favorites": () => showFavoritesView("favorite-situations"),
      "open-favorite-situation": (el) => showFavoritesView("favorite-situation", el.getAttribute("data-favorite-situation")),
      "favorites-back": () => showFavoritesView("home"),
      "flow-back": goBack,
      "flow-home": goHomeFlow,
      "flow-alternate": (button) => goNode(button.getAttribute("data-flow-alt")),
      "flow-check-result": (button) => {
        const result = currentPhrase()?.node.checkResults?.[Number(button.getAttribute("data-check-result"))];
        if (!result) return;
        goNode(result.next);
        appEl.querySelector(".flow-page")?.scrollIntoView({ block: "start" });
      },
      "read-aloud": startReadAloud,
      "start-guest-advice": openGuestAdvice,
      "listen-guest-advice": listenToGuest,
      "edit-guest-transcript": editGuestTranscript,
      "speak-guest-advice": (button) => {
        const reply = guestAdviceReply(button);
        if (reply) Speech.speak(reply.en, (error) => toast(error));
      },
      "open-guest-advice": (button) => {
        const reply = guestAdviceReply(button);
        if (reply?.nodeId) openSituation(reply.situationId, {
          nodeId: reply.nodeId,
          fromAdvice: true,
          replyIndex: button.getAttribute("data-reply-index"),
        });
      },
      "save-guest-advice": saveGuestAdvice,
      "open-guest-practice-history": () => {
        state.view = "guest-practice-history";
        state.guestPracticeIndustry = null;
        render();
        appEl.querySelector(".guest-practice-page .page-title")?.focus();
      },
      "open-guest-practice-all": () => {
        state.view = "guest-practice-all";
        state.guestPracticeIndustry = null;
        render();
        appEl.querySelector(".guest-practice-page .page-title")?.focus();
      },
      "close-guest-practice-history": () => {
        state.practiceLaunch = null;
        state.view = "home";
        render();
      },
      "practice-recent-guest": (button) => {
        const key = button.getAttribute("data-history-key");
        const { guestPractice, recentGuestPractice } = Store.read();
        const seed = [...guestPractice, ...recentGuestPractice].find((entry) => Store.guestPracticeKey(entry) === key);
        if (!seed) return;
        if (state.view === "guest-practice-all") state.guestPracticeIndustry = seed.industryId;
        showGuestPractice(button, seed, state.view);
      },
      "save-recent-guest": (button) => {
        const key = button.getAttribute("data-history-key");
        const seed = Store.read().recentGuestPractice.find((entry) => Store.guestPracticeKey(entry) === key);
        if (!seed) return;
        try {
          Store.saveGuestPractice([seed]);
        } catch {
          toast("상황을 저장하지 못했어요. 다시 시도해 주세요.");
          return;
        }
        render();
        appEl.querySelector(`[data-swipe-collection="guestPractice"][data-swipe-key="${CSS.escape(key)}"] [data-action="practice-recent-guest"]`)?.focus({ preventScroll: true });
        toast("저장한 상황으로 옮겼어요.");
      },
      speak: () => {
        if (state.listening) {
          stopListen();
          render();
        }
        speakPhrase();
      },
      fav: toggleFav,
      guest: openGuest,
      "guest-close": closeGuest,
      "goto-manager": () => goNode("manager"),
      "open-quick-practice": showQuickPractice,
      "close-quick-practice": () => hideQuickPractice(),
      "practice-exit": () => {
        stopListen();
        Speech.stop();
        state.practiceLaunch = null;
        state.practiceSession = null;
        state.practiceReview = null;
        state.practiceDraft = "";
        const returnTo = state.practiceReturn;
        if (returnTo) {
          state.practiceReturn = null;
          state.practiceMode = null;
          state.practiceIndustry = null;
          if (returnTo === "phrases") {
            state.view = "home";
            switchTab("phrases");
            return;
          } else if (returnTo === "guest-practice-history" || returnTo === "guest-practice-all") {
            state.view = returnTo;
          }
        }
        render();
      },
      "practice-scripted": () => {
        const session = state.practiceSession;
        if (session) beginPracticeSession(Practice.startScripted(session), { returnTo: state.practiceReturn });
      },
      "practice-repeat": () => {
        const session = state.practiceSession;
        if (session) {
          launchPractice(session.scenario.situationId, {
            mode: session.inputMode,
            industryId: session.scenario.industryId,
            guestPractice: session.scenario.guestPractice,
            returnTo: state.practiceReturn,
          });
        }
      },
      "practice-mode-text": () => {
        state.practiceMode = "text";
        state.practiceIndustry = null;
        render();
      },
      "practice-mode-voice": () => {
        state.practiceMode = "voice";
        state.practiceIndustry = null;
        render();
      },
      "practice-mode-back": () => {
        state.practiceMode = null;
        state.practiceIndustry = null;
        render();
      },
      "practice-industry-back": () => {
        state.practiceLaunch = null;
        state.practiceIndustry = null;
        render();
      },
      "preview-voice": () => {
        if (!state.voiceExpanded) return;
        if (Speech.isPlaying()) {
          toast("잠시만 기다려주세요");
          return;
        }
        Speech.speak("Just to confirm — one iced americano, right?", (err) => toast(err), undefined, {
          onFallback: () => toast("이 기기에서는 기본 영어 음성으로 들려 드려요."),
        });
      },
      "practice-send": () => {
        const input = document.getElementById("practice-input");
        const text = (input && input.value) || state.practiceDraft || "";
        submitPracticeAnswer(text);
      },
      "toggle-practice-hint": (button) => {
        const hint = document.getElementById("practice-hint-text");
        if (!hint) return;
        hint.hidden = !hint.hidden;
        button.setAttribute("aria-expanded", String(!hint.hidden));
        button.textContent = hint.hidden ? "힌트 보기" : "힌트 닫기";
        if (!hint.hidden) hint.scrollIntoView?.({ block: "nearest" });
      },
      "toggle-practice-translation": (button) => {
        const owner = state.custom || state.practiceSession;
        const message = owner?.messages[Number(button.getAttribute("data-message-index"))];
        const translation = document.getElementById(button.getAttribute("aria-controls"));
        if (message?.role !== "guest" || !translation) return;
        translation.hidden = !translation.hidden;
        if (translation.hidden) revealedTranslations.delete(message);
        else revealedTranslations.add(message);
        button.setAttribute("aria-expanded", String(!translation.hidden));
        button.textContent = translation.hidden ? "뜻 보기" : "뜻 닫기";
      },
      "send-voice-draft": () => {
        const draft = state.practiceVoiceDraft;
        if (!draft || draft.owner !== (state.custom || state.practiceSession)) return;
        state.practiceVoiceDraft = null;
        if (state.custom) sendCustomAnswer(draft.transcript);
        else submitPracticeAnswer(draft.transcript);
      },
      "end-practice-turn": () => {
        const review = practiceReviewFor(state.custom || state.practiceSession);
        if (review?.pause) review.accept(true);
      },
      "play-guest": playGuestLine,
      "play-feedback": (el) => Speech.speak(el.getAttribute("data-feedback-sentence"), (err) => toast(err)),
      "voice-answer": startVoiceAnswer,
      "retry-text-answer": () => {
        const review = practiceReviewFor(state.custom || state.practiceSession);
        if (!review) return;
        review.editing = true;
        render();
        document.getElementById("practice-input")?.focus();
      },
      "continue-practice-turn": () => {
        const busy = state.custom ? state.custom.busy : state.practiceBusy;
        if (busy || state.listening) return;
        practiceReviewFor(state.custom || state.practiceSession)?.accept();
      },
      "entry-google": () => {
        if (Account.user) {
          const user = Account.user;
          let accepted = false;
          try { accepted = localStorage.getItem(consentKey(user.uid)) === consentVersion; } catch {}
          if (accepted) continueFromEntry();
          else accountConsent(() => { if (Account.user?.uid === user.uid) { recordConsent(user); continueFromEntry(); } });
        }
        else accountConsent(() => submitAccountAction("login"));
      },
      "entry-guest": () => {
        if (Account.user) submitAccountAction("logout");
        else continueFromEntry();
      },
      "account-login": () => accountConsent(() => submitAccountAction("login")),
      "account-options": () => showAccountActions(),
      "account-retry": () => {
        Account.connect();
        refreshAccountScreen();
      },
      "toggle-voice-settings": (button) => {
        state.voiceExpanded = !state.voiceExpanded;
        button.setAttribute("aria-expanded", String(state.voiceExpanded));
        document.getElementById("voice-options").hidden = !state.voiceExpanded;
      },
      "open-account": () => {
        accountForm.nicknameError = "";
        accountForm.draft = null;
        accountForm.error = "";
        state.view = "account";
        render();
      },
      "account-back": () => {
        state.view = "home";
        state.tab = "settings";
        render();
      },
      "open-inquiry": () => {
        state.view = "inquiry";
        render();
      },
      "open-direct-inquiry": () => {
        state.view = "direct-inquiry";
        render();
        pageScroll(0);
        document.getElementById("direct-inquiry-title")?.focus();
      },
      "direct-inquiry-back": () => {
        state.view = "inquiry";
        render();
        appEl.querySelector('[data-action="open-direct-inquiry"]')?.focus();
      },
      "inquiry-back": () => {
        state.view = "home";
        state.tab = "settings";
        render();
      },
      "open-custom": () => {
        state.practiceReview = null;
        state.custom = {
          screen: "setup",
          industryId: industryId() || "cafe",
          situationKo: "",
          mode: "",
          busy: false,
          error: "",
          sceneKo: "",
          sessionId: null,
          messages: [],
          draft: "",
        };
        render();
      },
      "custom-exit": () => {
        stopListen();
        Speech.stop();
        state.custom = null;
        state.practiceReview = null;
        render();
      },
      "custom-mode-text": () => {
        if (!state.custom) return;
        const field = document.getElementById("custom-situation");
        if (field) state.custom.situationKo = field.value;
        state.custom.mode = "text";
        render();
      },
      "custom-mode-voice": () => {
        if (!state.custom) return;
        const field = document.getElementById("custom-situation");
        if (field) state.custom.situationKo = field.value;
        state.custom.mode = "voice";
        render();
      },
      "custom-start": () => startCustomRoleplay(),
      "custom-send": () => {
        const input = document.getElementById("practice-input");
        sendCustomAnswer((input && input.value) || (state.custom && state.custom.draft) || "");
      },
      "custom-voice": () => startCustomVoice(),
      "custom-replay": () => {
        const c = state.custom;
        if (!c) return;
        const lastGuest = [...c.messages].reverse().find((m) => m.role === "guest");
        if (lastGuest) Speech.speak(lastGuest.text, (err) => toast(err));
      },
      "open-report": (el) => openReportFrom(el),
      "report-close": () => {
        const fromInquiry = state.view === "report";
        state.report = null;
        if (fromInquiry) state.view = "inquiry";
        render();
        if (fromInquiry) appEl.querySelector('[data-report-source="inquiry"]')?.focus();
      },
      "report-type": (el) => {
        if (!state.report) return;
        const noteEl = document.getElementById("report-note");
        if (noteEl) state.report.note = noteEl.value;
        state.report.type = el.getAttribute("data-report-type");
        render();
        appEl.querySelector('[data-report-type][aria-pressed="true"]')?.focus();
      },
      "report-submit": () => submitReport(),
      "choose-avatar": () => showAvatarPicker(),
      "show-update-planned": () => toast("업데이트 예정"),
      "clear-data": () => {
        showConfirm({
          title: "저장 기록을 지울까요?",
          body: "즐겨찾기, 최근 사용, 응대에서 만난 상황, 업종 선택이 모두 삭제됩니다.",
          okLabel: "모두 삭제",
          onOk: () => {
            Store.clearAll();
            swipeTipsSeenThisSession.clear();
            activeSwipeTip = null;
            dismissHistoryUndo();
            tabLocations.clear();
            state.guestAdvice = null;
            state.flowReturn = null;
            state.practiceSession = null;
            state.practiceReview = null;
            state.practiceVoiceDraft = null;
            state.practiceLaunch = null;
            state.practiceReturn = null;
            state.practiceMode = null;
            state.practiceIndustry = null;
            state.custom = null;
            goOnboarding();
            toast("기록을 초기화했어요");
          },
        });
      },
      "modal-cancel": () => {
        state.modal = null;
        render();
      },
      "modal-ok": () => {
        if (state.modal && state.modal.onOk) state.modal.onOk();
        else {
          state.modal = null;
          render();
        }
      },
    };

    const guestTranscript = document.getElementById("guest-transcript-edit");
    if (guestTranscript) {
      guestTranscript.addEventListener("input", () => {
        const advice = state.guestAdvice;
        if (!advice?.editing) return;
        advice.transcript = guestTranscript.value;
        advice.editBase = null;
      });
    }
    appEl.querySelector("[data-action='edit-guest-transcript']")?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      editGuestTranscript();
    });

    appEl.querySelectorAll("[data-action]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (
          (el.classList.contains("modal-back") || el.classList.contains("popup-back")) &&
          e.target !== el
        ) {
          return;
        }
        const a = el.getAttribute("data-action");
        if (actions[a]) actions[a](el);
      });
    });

    const pInput = document.getElementById("practice-input");
    if (pInput) {
      pInput.addEventListener("input", () => {
        if (state.custom && state.custom.screen === "run") state.custom.draft = pInput.value;
        else state.practiceDraft = pInput.value;
      });
      pInput.addEventListener("focus", () => {
        setTimeout(() => pInput.scrollIntoView({ block: "center", inline: "nearest" }), 280);
      });
      pInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          if (state.custom && state.custom.screen === "run") actions["custom-send"]();
          else actions["practice-send"]();
        }
      });
    }

    bindSwipe();
  }

  // sync stored voice prefs
  function bindKeyboardInset() {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      const open = inset > 60;
      document.documentElement.style.setProperty("--keyboard-inset", Math.round(inset) + "px");
      document.documentElement.style.setProperty("--app-height", Math.round(viewport.height) + "px");
      document.documentElement.classList.toggle("keyboard-open", open);
    };
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    update();
  }
  bindKeyboardInset();

  Speech.setPrefs(Store.getVoicePrefs());
  state.phraseFilter = industryId() || "cafe";

  const { entryCompleted, chooseIndustryAgain } = Store.read();
  if (entryCompleted !== true) state.view = "entry";
  else state.view = industryId() && !chooseIndustryAgain ? "home" : "onboarding";
  Speech.refreshVoices();
  favoriteCueMotion.addEventListener("change", startFavoriteCue);
  let firstVisit = false;
  if (state.view === "entry" && !chooseIndustryAgain && !industryId()) {
    try {
      const key = "countercue.welcome-seen";
      firstVisit = !localStorage.getItem(key);
      if (firstVisit) localStorage.setItem(key, "1");
    } catch {
      // Use the shorter intro when the browser cannot remember this visit.
      firstVisit = false;
    }
  }
  showLaunchIntro(firstVisit);
})();
