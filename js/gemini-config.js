/* Counter Cue Gemini key for the public page.
   Visitors do not enter a key. The browser sends this key to Google.
   Restrict it by HTTP referrer and rotate it after the demo. */
window.COUNTER_CUE_GEMINI = {
  apiKey: "AQ.Ab8RN6L-6l9_NWkNTqP5LSvx6CW6LM6K9zi6tTET2U6oz66kZQ",
  getApiKey() {
    return String(this.apiKey || "").trim();
  },
};
