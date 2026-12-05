window.OOS_STORE = (function () {
  const KEY = "oos_v1";
  const RECENT_GUEST_LIMIT = 3;
  const RECENT_PHRASE_LIMIT = 30;

  const defaults = {
    industryId: null,
    favorites: [], // { id, situationId, nodeId, en, ko, industryId, title, savedAt }
    recent: [],
    guestPractice: [],
    recentGuestPractice: [],
    swipeTipsSeen: {},
    practiceSaved: [], // { situationId, title, industryId, savedAt }
    onboardingDone: false,
    entryCompleted: false,
    chooseIndustryAgain: false,
    voicePrefs: { accent: "us", gender: "female" },
    displayName: "",
    reports: [],
    inquiries: [],
    account: null, // { provider } — 실제 로그인 연결 전에는 null
  };

  function migratePcbang(item) {
    if (!item || item.industryId !== "pcbang") return item;
    return { ...item, industryId: "beauty" };
  }

  function readSavedPhrase(item) {
    const saved = migratePcbang(item);
    // Topping suggestions may contain options specific to the request.
    if (!saved || saved.nodeId === "s_topping") return saved;
    const data = window.OOS_DATA;
    const situation = data.getSituation(saved.situationId);
    const node = situation?.nodes[saved.nodeId];
    if (!node) return saved;
    const phrase = data.getNodePhrase(node, saved.industryId, {});
    const isLegacySos = saved.nodeId === "sos"
      && saved.en === "I'm sorry, I didn't catch that. Could you repeat it, please?";
    if (!phrase.ko || (phrase.en !== saved.en && !isLegacySos)) return saved;
    return { ...saved, en: phrase.en, ko: phrase.ko };
  }

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...defaults, favorites: [], recent: [], practiceSaved: [], voicePrefs: { ...defaults.voicePrefs } };
      const data = JSON.parse(raw);
      const industryId = data.industryId === "pcbang" ? "beauty" : data.industryId;
      const savedGuest = guestPracticeEntries(data.guestPractice);
      const recentGuest = guestPracticeEntries(data.recentGuestPractice);
      return {
        ...defaults,
        ...data,
        industryId,
        favorites: (Array.isArray(data.favorites) ? data.favorites : []).map(readSavedPhrase),
        recent: (Array.isArray(data.recent) ? data.recent.slice(0, RECENT_PHRASE_LIMIT) : []).map(readSavedPhrase),
        guestPractice: [...savedGuest.values()],
        recentGuestPractice: [...recentGuest].filter(([key]) => !savedGuest.has(key))
          .slice(0, RECENT_GUEST_LIMIT).map(([, seed]) => seed),
        swipeTipsSeen: {
          favorites: data.swipeTipsSeen?.favorites === true,
          guestHistory: data.swipeTipsSeen?.guestHistory === true,
        },
        practiceSaved: (Array.isArray(data.practiceSaved) ? data.practiceSaved : []).map(migratePcbang),
        voicePrefs: { ...defaults.voicePrefs, ...(data.voicePrefs || {}) },
        displayName: typeof data.displayName === "string" ? data.displayName : "",
        reports: Array.isArray(data.reports) ? data.reports : [],
        inquiries: Array.isArray(data.inquiries) ? data.inquiries : [],
        account: data.account && data.account.provider ? { provider: data.account.provider } : null,
      };
    } catch (e) {
      return { ...defaults, favorites: [], recent: [], practiceSaved: [], voicePrefs: { ...defaults.voicePrefs } };
    }
  }

  function write(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function update(fn) {
    const data = read();
    const next = fn(data) || data;
    write(next);
    return next;
  }

  function getIndustryId() {
    const id = read().industryId;
    // PC방 → 화장품·뷰티 매장 마이그레이션
    if (id === "pcbang") {
      setIndustryId("beauty");
      return "beauty";
    }
    return id;
  }

  function setEntryCompleted(completed) {
    update((data) => {
      data.entryCompleted = completed;
      if (!completed) data.chooseIndustryAgain = true;
      return data;
    });
  }

  function setIndustryId(id) {
    return update((d) => {
      d.industryId = id === "pcbang" ? "beauty" : id;
      d.onboardingDone = true;
      d.chooseIndustryAgain = false;
      return d;
    });
  }

  function markSwipeTipSeen(screen) {
    update((data) => {
      data.swipeTipsSeen = { ...data.swipeTipsSeen, [screen]: true };
      return data;
    });
  }

  function phraseKey(p) {
    return [p.situationId, p.nodeId, p.en].join("::");
  }

  function addFavorite(item) {
    return update((d) => {
      const key = phraseKey(item);
      if (d.favorites.some((f) => phraseKey(f) === key)) return d;
      d.favorites.unshift({
        ...item,
        id: "fav_" + Date.now(),
        savedAt: Date.now(),
      });
      return d;
    });
  }

  function removeFavorite(idOrKey) {
    return update((d) => {
      d.favorites = d.favorites.filter(
        (f) => f.id !== idOrKey && phraseKey(f) !== idOrKey
      );
      return d;
    });
  }

  function isFavorite(item) {
    const key = phraseKey(item);
    return read().favorites.some((f) => phraseKey(f) === key);
  }

  function toggleFavorite(item) {
    if (isFavorite(item)) {
      removeFavorite(phraseKey(item));
      return false;
    }
    addFavorite(item);
    return true;
  }

  function addRecent(item) {
    return update((d) => {
      const key = phraseKey(item);
      d.recent = d.recent.filter((r) => r.industryId !== item.industryId || phraseKey(r) !== key);
      d.recent.unshift({
        ...item,
        id: "rec_" + Date.now(),
        savedAt: Date.now(),
      });
      d.recent = d.recent.slice(0, RECENT_PHRASE_LIMIT);
      return d;
    });
  }

  function guestPracticeKey({ industryId, situationId, nodeId, options }) {
    const key = [industryId, situationId, nodeId, options.temperature, options.milk];
    const combination = window.OOS_DATA.getGuestPracticeCombination(industryId, options);
    if (combination) key.push(combination.flag);
    if (options.topping) key.push(options.topping, options.extra ? "extra" : "");
    return key.join("/");
  }

  function guestPracticeEntries(entries) {
    const seeds = (Array.isArray(entries) ? entries : [])
      .map((entry) => window.OOS_DATA.guestPracticeSeed(entry?.industryId, entry))
      .filter(Boolean);
    return new Map(seeds.map((seed) => [guestPracticeKey(seed), seed]));
  }

  function rememberRecentGuestPractice(entries) {
    const latest = guestPracticeEntries(entries);
    if (!latest.size) return;
    update((data) => {
      for (const entry of data.guestPractice) latest.delete(guestPracticeKey(entry));
      const older = data.recentGuestPractice.filter((entry) => !latest.has(guestPracticeKey(entry)));
      data.recentGuestPractice = [...latest.values(), ...older].slice(0, RECENT_GUEST_LIMIT);
      return data;
    });
  }

  function saveGuestPractice(entries) {
    const latest = guestPracticeEntries(entries);
    if (!latest.size) return;
    update((data) => {
      data.guestPractice = [...latest.values(), ...data.guestPractice.filter((entry) => !latest.has(guestPracticeKey(entry)))];
      data.recentGuestPractice = data.recentGuestPractice.filter((entry) => !latest.has(guestPracticeKey(entry)));
      return data;
    });
  }

  function removeSwipeEntry(collection, key) {
    if (!["favorites", "guestPractice", "recentGuestPractice"].includes(collection)) return null;
    const data = read();
    const entries = data[collection];
    const keyOf = collection === "favorites" ? phraseKey : guestPracticeKey;
    const index = entries.findIndex((entry) => keyOf(entry) === key);
    if (index < 0) return null;
    const before = entries[index - 1];
    const after = entries[index + 1];
    const [entry] = entries.splice(index, 1);
    write(data);
    return {
      collection, entry, index,
      before: before && keyOf(before),
      after: after && keyOf(after),
    };
  }

  function restoreSwipeEntries(deletions) {
    update((data) => {
      const restoredRecent = new Set();
      // In reverse order, a neighbor removed in the same batch can be used again.
      for (const { collection, entry, index, before, after } of [...deletions].reverse()) {
        const entries = data[collection];
        const keyOf = collection === "favorites" ? phraseKey : guestPracticeKey;
        const key = keyOf(entry);
        if (collection === "recentGuestPractice") {
          if (data.guestPractice.some((saved) => keyOf(saved) === key)) continue;
          restoredRecent.add(key);
        }
        if (entries.some((current) => keyOf(current) === key)) continue;
        if (collection === "guestPractice") {
          data.recentGuestPractice = data.recentGuestPractice.filter((current) => keyOf(current) !== key);
        }
        const nextIndex = entries.findIndex((current) => keyOf(current) === after);
        const previousIndex = entries.findIndex((current) => keyOf(current) === before);
        const position = nextIndex >= 0 ? nextIndex : previousIndex >= 0 ? previousIndex + 1 : index;
        entries.splice(position, 0, entry);
      }
      const recent = data.recentGuestPractice;
      while (recent.length > RECENT_GUEST_LIMIT) {
        const oldestOther = recent.findLastIndex((entry) => !restoredRecent.has(guestPracticeKey(entry)));
        recent.splice(oldestOther, 1);
      }
      return data;
    });
  }

  function getVoicePrefs() {
    return { ...defaults.voicePrefs, ...read().voicePrefs };
  }

  function setVoicePrefs(prefs) {
    return update((d) => {
      d.voicePrefs = { ...defaults.voicePrefs, ...d.voicePrefs, ...prefs };
      return d;
    });
  }

  function getDisplayName() {
    return read().displayName || "";
  }

  function setDisplayName(name) {
    return update((d) => {
      d.displayName = String(name || "").trim();
      return d;
    });
  }

  function savePractice(situation) {
    return update((d) => {
      if (d.practiceSaved.some((p) => p.situationId === situation.id)) return d;
      d.practiceSaved.unshift({
        situationId: situation.id,
        title: situation.title,
        industryId: situation.industries.includes("all")
          ? d.industryId || "cafe"
          : situation.industries[0],
        savedAt: Date.now(),
      });
      return d;
    });
  }

  function removePractice(situationId) {
    return update((d) => {
      d.practiceSaved = d.practiceSaved.filter((p) => p.situationId !== situationId);
      return d;
    });
  }

  function isPracticeSaved(situationId) {
    return read().practiceSaved.some((p) => p.situationId === situationId);
  }

  function clearAll() {
    const { reports, inquiries, entryCompleted } = read();
    write({ ...defaults, favorites: [], recent: [], practiceSaved: [], reports, inquiries, entryCompleted, account: null });
  }

  function addReport(report) {
    const item = {
      id: "rep_" + Date.now(),
      type: report.type,
      note: String(report.note || "").trim(),
      source: report.source || "",
      sentence: report.sentence || "",
      feedback: report.feedback || "",
      voice: report.voice || null,
      createdAt: Date.now(),
    };
    update((d) => {
      d.reports = Array.isArray(d.reports) ? d.reports : [];
      d.reports.unshift(item);
      return d;
    });
    const saved = read().reports.find((r) => r.id === item.id);
    if (!saved) throw new Error("접수에 실패했습니다.");
    return saved;
  }

  function addInquiry({ email, message }) {
    const content = String(message || "").trim();
    if (!content) throw new Error("문의 내용이 비어 있습니다.");
    const item = {
      email: String(email || "").trim(),
      message: content,
      createdAt: Date.now(),
    };
    update((data) => {
      data.inquiries.unshift(item);
      return data;
    });
  }

  function profileAvatarKey(uid) {
    return uid ? "countercue.avatar.account." + uid : "countercue.avatar.guest";
  }

  function getProfileAvatar(uid) {
    try {
      return localStorage.getItem(profileAvatarKey(uid)) || "";
    } catch {
      return "";
    }
  }

  function setProfileAvatar(uid, avatarId) {
    localStorage.setItem(profileAvatarKey(uid), avatarId);
  }


  function getAccount() {
    return read().account;
  }

  return {
    read,
    getIndustryId,
    setIndustryId,
    setEntryCompleted,
    markSwipeTipSeen,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    addRecent,
    saveGuestPractice,
    rememberRecentGuestPractice,
    guestPracticeKey,
    removeSwipeEntry,
    restoreSwipeEntries,
    savePractice,
    removePractice,
    isPracticeSaved,
    clearAll,
    phraseKey,
    getVoicePrefs,
    setVoicePrefs,
    getProfileAvatar,
    setProfileAvatar,
    getDisplayName,
    setDisplayName,
    addReport,
    addInquiry,
    getAccount,
  };
})();

