// Google authentication and the app nickname share the same Firebase user.
window.COUNTER_CUE_ACCOUNT = (() => {
  const config = window.COUNTER_CUE_FIREBASE_CONFIG;
  const configured = ["apiKey", "authDomain", "projectId", "appId"].every((key) => config?.[key]?.trim());
  let status = configured ? "idle" : "unconfigured";
  let auth;
  let sdk;

  function notify() {
    window.dispatchEvent(new Event("countercue-account-change"));
  }

  async function connect() {
    if (status !== "idle" && status !== "offline") return;
    status = "loading";
    try {
      const [app, authSdk] = await Promise.all([
        import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"),
      ]);
      sdk = authSdk;
      auth = sdk.getAuth(app.initializeApp(config, "counter-cue"));
      auth.languageCode = "ko";
      sdk.onAuthStateChanged(auth, () => {
        status = "ready";
        notify();
      });
    } catch {
      status = "offline";
      notify();
    }
  }

  function signIn() {
    const provider = new sdk.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return sdk.signInWithPopup(auth, provider);
  }

  async function saveNickname(uid, nickname) {
    const user = auth?.currentUser;
    if (!user || user.uid !== uid) throw new Error("계정이 변경됐어요. 다시 확인해 주세요.");
    await sdk.updateProfile(user, { displayName: nickname });
  }

  return {
    get status() { return status; },
    get user() { return auth?.currentUser ?? null; },
    connect, signIn, saveNickname,
    signOut: () => sdk.signOut(auth),
  };
})();
