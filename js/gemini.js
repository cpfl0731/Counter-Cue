/** Counter Cue Gemini client. Uses the local server when it is running, otherwise the browser calls Gemini directly. */
let readyPromise = null;
let transport = null;
const DIRECT_MODEL = "gemini-3.5-flash-lite";
const DIRECT_FALLBACK_MODEL = "gemini-3.1-flash-lite";

function clientApiKey() {
  const config = window.COUNTER_CUE_GEMINI;
  if (config && typeof config.getApiKey === "function") return config.getApiKey();
  return String(config?.apiKey || "").trim();
}

function redactKey(message, key) {
  const text = String(message || "");
  return key ? text.split(key).join("[redacted]") : text;
}

function missingKeyError() {
  return new Error("Gemini 키가 설정되지 않았어요.");
}

async function probeProxy() {
  try {
    const response = await fetch("./api/health", { method: "GET" });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data || data.ok !== true) return null;
    return data;
  } catch {
    return null;
  }
}

async function proxyRequest(endpoint, options) {
  let response;
  try {
    response = await fetch("./api/" + endpoint, options);
  } catch {
    throw new Error("Counter Cue AI 서버에 연결되지 않았어요. 서버를 켜고 다시 시도해 주세요.");
  }

  const data = await response.json().catch(() => null);
  if (!data || (response.status === 404 && !data.error)) {
    throw new Error("Counter Cue AI 서버가 필요한 기능이에요. Node 서버로 앱을 열어 주세요.");
  }
  if (/GEMINI_API_KEY.*없습니다/.test(data.error || "")) {
    throw new Error("서버에 Gemini 키가 설정되지 않았어요.");
  }
  if (response.status === 401 || response.status === 403 || /api key not valid/i.test(data.error || "")) {
    throw new Error("Gemini 키 인증에 실패했어요. 키와 프로젝트 권한을 확인해 주세요.");
  }
  if (response.status === 429) {
    throw new Error("Gemini 사용 한도에 도달했어요. 잠시 후 다시 시도해 주세요.");
  }
  if (response.status === 503) {
    throw new Error("지금 AI 요청이 몰리고 있어요. 잠시 후 다시 시도해 주세요.");
  }
  if (response.status === 504) {
    throw new Error("AI 응답이 늦어지고 있어요. 잠시 후 다시 시도해 주세요.");
  }
  if (!response.ok || !data.ok) {
    throw new Error("Gemini 응답을 받지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
  return data;
}

async function generateDirect(model, { prompt, systemInstruction, responseJson }, key) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/"
    + encodeURIComponent(model)
    + ":generateContent?key="
    + encodeURIComponent(key);
  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: 1024 },
  };
  if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] };
  if (responseJson) body.generationConfig.responseMimeType = "application/json";

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("브라우저에서 Gemini에 연결하지 못했어요. 키의 HTTP 리퍼러 제한과 네트워크를 확인해 주세요.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = redactKey((data.error && data.error.message) || ("Gemini HTTP " + response.status), key);
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  const text = (data.candidates?.[0]?.content?.parts || []).map((part) => part.text || "").join("");
  return { text, model };
}

function resetReady() {
  readyPromise = null;
  transport = null;
}

function ready() {
  if (!readyPromise) {
    readyPromise = (async () => {
      const proxy = await probeProxy();
      if (proxy?.geminiKeyConfigured) {
        transport = "proxy";
        return { ok: true, transport };
      }
      if (!clientApiKey()) throw missingKeyError();
      transport = "direct";
      return { ok: true, transport };
    })().catch((error) => {
      readyPromise = null;
      transport = null;
      throw error;
    });
  }
  return readyPromise;
}

function parseJsonLoose(text) {
  const raw = String(text || "").trim();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (_) {
    const m = raw.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      return JSON.parse(m[0]);
    } catch (e2) {
      return null;
    }
  }
}

async function health() {
  try {
    return await ready();
  } catch (error) {
    return { ok: false, reason: 'server', error: error.message };
  }
}

/**
 * @param {{ prompt: string, systemInstruction?: string, responseJson?: boolean }} opts
 */
async function generateContent(opts) {
  const prompt = String(opts?.prompt || '').trim();
  if (!prompt) throw new Error('prompt가 비어 있습니다.');

  await ready();
  const payload = {
    prompt,
    systemInstruction: opts.systemInstruction,
    responseJson: Boolean(opts.responseJson),
  };
  let data;
  if (transport === "proxy") {
    data = await proxyRequest("gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } else {
    const key = clientApiKey();
    if (!key) throw missingKeyError();
    try {
      data = await generateDirect(DIRECT_MODEL, payload, key);
    } catch (error) {
      if (error.status !== 404 && error.status !== 400 && error.status !== 503) throw error;
      data = await generateDirect(DIRECT_FALLBACK_MODEL, payload, key);
    }
    data = { text: data.text, model: data.model };
  }
  const text = String(data.text || "").trim();
  if (!text) throw new Error("Gemini 응답이 비어 있습니다.");
  return { ok: true, text, model: data.model };
}

/** 연습용 손님 첫 멘트 */
async function generateGuestOpener(ctx) {
  ctx = ctx || {};
  const industry = ctx.industryLabel || ctx.industryId || "store";
  const title = ctx.situationTitle || ctx.situationId || "customer service";

  const systemInstruction =
    "You write short guest lines for Korean part-time staff practicing workplace English. " +
    "Keep guest English A2–B1, natural spoken English. Use natural Korean with standard spelling, spacing, and particles. " +
    "Return JSON only.";

  const prompt =
    `Create ONE guest opening line for this workplace practice scene.\n` +
    `Industry: ${industry}\n` +
    `Situation: ${title}\n` +
    `Rules:\n` +
    `- Guest is a customer speaking first to staff\n` +
    `- Do NOT use generic "Hi, could you help me?"\n` +
    `- Make it specific to the situation\n` +
    `- JSON shape: {"en":"...","ko":"..."}\n`;

  const res = await generateContent({
    prompt,
    systemInstruction,
    responseJson: true,
  });
  const parsed = parseJsonLoose(res.text);
  if (!parsed || !parsed.en) {
    throw new Error("손님 멘트 JSON을 해석하지 못했습니다.");
  }
  return {
    en: String(parsed.en).trim(),
    ko: String(parsed.ko || "").trim(),
  };
}

/**
 * 알바 상황별 회화 / 단어 생성
 * @param {{ industry: string, situation: string, kind?: 'dialogue'|'vocab', count?: number }} opts
 */
async function generateJobEnglish(opts) {
  opts = opts || {};
  const kind = opts.kind === "vocab" ? "vocab" : "dialogue";
  const count = Math.min(
    Math.max(Number(opts.count) || (kind === "vocab" ? 6 : 3), 1),
    12
  );
  const industry = opts.industry || "카페";
  const situation = opts.situation || "손님 응대";

  const systemInstruction =
    "You help Korean part-time workers learn short English for real store situations. " +
    "English should be practical and spoken. Return JSON only.";

  const prompt =
    kind === "vocab"
      ? `Generate ${count} useful English words/phrases for Korean staff.\n` +
        `Industry: ${industry}\nSituation: ${situation}\n` +
        `JSON: {"items":[{"en":"...","ko":"...","example":"..."}]}`
      : `Generate ${count} short staff↔guest dialogue turns for practice.\n` +
        `Industry: ${industry}\nSituation: ${situation}\n` +
        `JSON: {"lines":[{"role":"guest"|"staff","en":"...","ko":"..."}]}`;

  const res = await generateContent({
    prompt,
    systemInstruction,
    responseJson: true,
  });
  const parsed = parseJsonLoose(res.text);
  if (!parsed) throw new Error("생성 결과를 해석하지 못했습니다.");
  return { kind, industry, situation, ...parsed, rawText: res.text, model: res.model };
}

/** 편의 헬퍼: 회화 */
function loadDialogue(industry, situation, count) {
  return generateJobEnglish({ industry, situation, kind: "dialogue", count });
}

/** 편의 헬퍼: 단어 */
function loadVocab(industry, situation, count) {
  return generateJobEnglish({ industry, situation, kind: "vocab", count });
}

/* ——— 1) 역할극 + 피드백 ——— */
const roleplaySessions = new Map();
let roleplaySeq = 0;

const recentRoleplayOpenings = new Map();
const recentRoleplayChecks = new Map();
const roleplayOpeningStyles = [
  "A brief, indirect opening. Hint at the problem or request. If there is a specific choice the staff could ask about, keep that choice for a later turn.",
  "A direct but brief request. Name one important detail in plain English, then give the staff a chance to respond.",
  "Start with a short observation or a natural reaction to what just happened. Let the staff find out the request by responding.",
];

function normalizeOpening(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function registerRoleplay({ industry, situationKo, situationKey, checkTopics, requests }, opening) {
  const sessionId = "rp-" + ++roleplaySeq;
  const turn = { role: "guest", en: String(opening.guestEn).trim(), ko: String(opening.guestKo || "").trim() };
  const sceneKo = String(opening.sceneKo || "").trim();
  roleplaySessions.set(sessionId, {
    id: sessionId,
    situationKo,
    situationKey,
    industry,
    guestIntent: String(opening.guestIntent || "").trim(),
    sceneKo,
    checkTopics,
    requests,
    turns: [turn],
  });
  return {
    sessionId,
    guestEn: turn.en,
    guestKo: turn.ko,
    hintKo: String(opening.hintKo || '').trim(),
    sceneKo,
    turns: [turn],
  };
}

/** Start a new customer conversation for a selected or user-entered situation. */
async function startRoleplay(opts) {
  opts = opts || {};
  const situationKo = String(opts.situationKo || "").trim();
  if (!situationKo) throw new Error("어려웠던 상황을 입력해 주세요.");
  const industry = String(opts.industry || "카페").trim() || "카페";
  const situationKey = JSON.stringify([industry, opts.situationId || normalizeOpening(situationKo)]);
  const session = { industry, situationKo, situationKey, checkTopics: opts.checkTopics || [], requests: opts.requests || [] };
  if (opts.opening?.guestEn?.trim()) return registerRoleplay(session, opts.opening);
  const { nextStyle, lines } = recentRoleplayOpenings.get(situationKey) || { nextStyle: 0, lines: [] };
  const previous = roleplaySessions.get(opts.previousSessionId);
  const repeatedIntent = previous?.situationKey === situationKey ? previous.guestIntent : "";

  const systemInstruction =
    "You play a customer at a Korean part-time workplace. Be realistic and use short, natural A2–B1 English. Use standard Korean spelling, spacing, and particles in Korean fields. Return JSON only.";
  const prompt = `Start a roleplay. Industry: ${industry}\n` +
    `Practice situation in Korean: ${situationKo}\n` +
    `Opening style: ${roleplayOpeningStyles[nextStyle]}\n` +
    `Recent first lines to avoid (change the approach, not just the greeting): ${JSON.stringify(lines)}\n` +
    "Start where the interaction matters. Use one short spoken sentence or two very short ones. " +
    "Keep facts explicitly given in the situation. Where facts are open, choose a plausible request or object. " +
    (repeatedIntent ? `Repeat the previous customer's exact request and established details, at the same difficulty. Keep the same level of detail in the first line and rephrase naturally. Private intent to keep: ${repeatedIntent}\n` : "") +
    "For a drink change with soy milk in the situation, an indirect first line could ask if the drink can still be changed; keep soy milk in the private intent. " +
    "sceneKo is a short learner-facing description with only what the staff can already see or know. It must agree with the spoken line about what already happened. " +
    "guestKo translates only the spoken line and never reveals private details. " +
    "hintKo is a short Korean instruction on what the employee should ask, check, or say now. Give direction only, never a sample answer or private facts. " +
    "guestIntent is one private sentence with the customer's exact request and the facts to keep consistent. " +
    'JSON: {"sceneKo":"...","guestEn":"...","guestKo":"...","guestIntent":"...","hintKo":"..."}';

  const generateOpening = async (openingPrompt) => {
    const result = await generateContent({ prompt: openingPrompt, systemInstruction, responseJson: true });
    const opening = parseJsonLoose(result.text);
    if (!String(opening?.guestEn || "").trim()) {
      throw new Error("역할극 시작 멘트를 만들지 못했습니다.");
    }
    return opening;
  };
  let parsed = await generateOpening(prompt);
  if (lines.some((line) => normalizeOpening(line) === normalizeOpening(parsed.guestEn))) {
    parsed = await generateOpening(prompt + "\nThe previous output was a repeat. Start the interaction differently.");
  }

  const roleplay = registerRoleplay(session, parsed);
  recentRoleplayOpenings.delete(situationKey);
  recentRoleplayOpenings.set(situationKey, {
    nextStyle: (nextStyle + 1) % roleplayOpeningStyles.length,
    lines: [...lines, roleplay.guestEn].slice(-3),
  });
  if (recentRoleplayOpenings.size > 30) {
    recentRoleplayOpenings.delete(recentRoleplayOpenings.keys().next().value);
  }

  return roleplay;
}

function rememberStaffCheck(situationKey, result) {
  const topics = recentRoleplayChecks.get(situationKey) || new Map();
  topics.set(result.topic, result.ko);
  recentRoleplayChecks.delete(situationKey);
  recentRoleplayChecks.set(situationKey, topics);
  if (recentRoleplayChecks.size > 30) {
    recentRoleplayChecks.delete(recentRoleplayChecks.keys().next().value);
  }
}

function nextCheckOutcome(results, lastResult) {
  const lastIndex = results.indexOf(lastResult);
  const nextIndex = lastIndex < 0 ? Math.floor(Math.random() * results.length) : (lastIndex + 1) % results.length;
  return results[nextIndex];
}

function staffCheckResult(session, proposed, canInferTopic) {
  const topic = typeof proposed?.topic === "string" ? proposed.topic.trim() : "";
  const generatedResult = typeof proposed?.resultKo === "string" ? proposed.resultKo.trim() : "";
  const validResult = /[가-힣]/.test(generatedResult) && generatedResult.length <= 120;
  let known = session.checkTopics.find((check) => check.id === topic);
  if (!known && canInferTopic && !validResult && session.checkTopics.length === 1) {
    known = session.checkTopics[0];
  }
  const key = known?.id || normalizeOpening(topic);
  if (!key) return null;

  const previous = session.turns.find((turn) => turn.role === "check-result" && turn.topic === key);
  if (previous) return previous;

  const ko = known
    ? nextCheckOutcome(known.results, recentRoleplayChecks.get(session.situationKey)?.get(key))
    : validResult ? generatedResult : "";
  if (!ko) return null;
  return { role: "check-result", topic: key, ko };
}

/**
 * 직원이 영어 답변 → 더 자연·간결한 알바 표현 제안 + 손님 다음 말
 * @param {{ sessionId: string, userEnglish: string, inputMode?: string, deferTurn?: boolean }} opts
 */
async function getFeedback(opts) {
  opts = opts || {};
  const sessionId = opts.sessionId;
  const userEnglish = String(opts.userEnglish || "").trim();
  if (!sessionId || !roleplaySessions.has(sessionId)) {
    throw new Error("역할극 세션이 없습니다. startRoleplay를 먼저 호출하세요.");
  }
  if (!userEnglish) throw new Error("영어 답변을 입력해 주세요.");

  const session = roleplaySessions.get(sessionId);
  const staffTurn = { role: "staff", en: userEnglish, ko: "" };
  const isVoice = opts.inputMode === "voice";
  const isFiller = /^(?:oh|ah|uh|um|hmm|erm)(?: (?:oh|ah|uh|um|hmm|erm))*$/.test(normalizeOpening(userEnglish));

  const turnCount = session.turns.length;
  const turns = [...session.turns, staffTurn];
  const history = turns
    .map((t) => t.role === "check-result"
      ? `Check result shown only to staff [${t.topic}]: ${t.ko}`
      : `${t.role === "guest" ? "Guest" : "Staff"}: ${t.en}`)
    .join("\n");

  const systemInstruction =
    "Return separate staff coaching, the customer reply, and a simulated staff check when applicable. Return JSON only.";
  const knownChecks = session.checkTopics.map(({ id, task }) => `${id}: ${task}`).join("\n");
  const currentCheckTopics = new Set(session.turns.filter((turn) => turn.role === "check-result").map((turn) => turn.topic));
  const pastGeneratedChecks = [...(recentRoleplayChecks.get(session.situationKey) || [])]
    .filter(([topic]) => !currentCheckTopics.has(topic) && !session.checkTopics.some((check) => check.id === topic))
    .map(([topic, ko]) => `${topic}: ${ko}`).join("\n");
  const prompt =
    `Industry: ${session.industry}\nSituation: ${session.situationKo}\nSetting the employee can see: ${session.sceneKo}\n` +
    `Dialogue so far (last Staff line is their actual answer):\n${history}\n\n` +
    "First write staffFeedback. Evaluate the last Staff line as a response to the preceding Guest line, using only information available at that point. " +
    "Use standard Korean spelling, spacing, and particles in Korean fields. tipKo is one short Korean sentence addressed to the learner. Say what worked or what to add to the actual reply. " +
    "Use no reference wording as a requirement. A short, understandable answer that fits the learner's current step, including a relevant promise to check or a relevant clarification, is good. Leave betterEn empty for good answers. " +
    "Only if there is a meaningful improvement, give one complete natural A2–B1 service line and one brief reason in Korean. Ignore minor grammar errors that do not affect understanding in this exchange. " +
    "A filler-only reply such as Oh or Hmm is not a complete service response. Score it ok and give the specific question or action that would move the conversation on. " +
    (isVoice ? "The answer is a speech transcript. Ignore punctuation, capitalization, and harmless recognition artifacts. " : "") +
    "If the meaning fits and only the English sounds brusque or could be more natural, give ok and suggest a short rephrasing with the SAME intention. " +
    "A natural clarification is good. If a sample is for a shade-based product, asking which shade is appropriate. If the product is unknown, ask which product. " +
    "Use bad only for a material mismatch, and explain it specifically. Never grade by matching a model answer or assume unestablished stock or purchase requirements. " +
    "Check results in the history are established facts visible to the employee only. If staff report a result that contradicts the confirmed fact, point out the mismatch, suggest a line consistent with the result, and set customer.done to false. The customer never reads or reveals the result before the employee says it. A clear, polite report of the confirmed result is valid without an invented explanation or workaround. " +
    `\nKnown staff check topics (only use one when it matches the actual check):\n${knownChecks || "None"}\n` +
    "Set staffCheck only if the actual last staff reply commits to checking a relevant fact now, including asking for a moment to check. A routine pause, a question asking the customer for information, an offer to check only if accepted, or already reporting a result means staffCheck is null. If the employee needs the customer to answer a question before they can check, wait for that answer instead. " +
    "For a matching known check, return its exact topic ID and an empty resultKo. Otherwise use a short English topic key and one short Korean sentence describing a plausible simulated outcome, consistent with facts already established. Reuse the exact same key for a repeated check. Only describe the fact the employee checked. Do not write a sample reply or give away the customer's private preference. " +
    (pastGeneratedChecks ? `\nOutcomes from earlier practice runs, never facts for the current run:\n${pastGeneratedChecks}\n` +
      "For the same check, use the same topic key and choose a meaningfully different outcome when the situation allows. For a yes/no check, prefer the opposite. Honor facts explicitly fixed by the current situation. " : "") +
    "If staffCheck is present, keep the conversation open for the staff to report back. The customer acknowledges briefly unless a missed request still needs to be asked again. " +
    `Private intent for the customer response only: ${session.guestIntent}\n` +
    "Now write customer.en as the next line spoken by the CUSTOMER in short A2–B1 English, and customer.ko as its Korean translation. " +
    "Reply to what the staff actually said, even if it was different from betterEn. Answer questions with the needed detail and keep established facts consistent. " +
    "If staff will check or ask the customer to wait without asking a direct question, give a brief acknowledgment such as Sure, thank you, or re-ask a separate overlooked request when applicable. Keep the interaction open for staff to report back. " +
    "If staff ask a relevant question, answer it directly rather than jumping to a scripted topic. Do not invent service rules, stock, or a requirement to purchase. " +
    "A short yes or sure may invite a detail if the employee is not asking the customer to wait. For filler only, briefly restate what already needs confirming and wait. Do not answer an unasked question, reveal a new preference, or start a new request. " +
    "When the guest asked for several distinct things and the staff reasonably addressed only some, the customer politely asks only about an overlooked request, even if the staff offered to check one other request. Use the whole history to avoid re-asking a request already addressed. Set reasksMissed to true, done to false, and keep tipKo neutral without revealing a model answer. A request addressed with a relevant clarification or an explicit offer to check is not overlooked. A generic pause by itself is not a reason to pick one request at random. " +
    (session.requests.length ? "For this exercise use missedRequestId with the exact ID when re-asking one of these: " +
      session.requests.map(({ id, label }) => id + " = " + label).join("; ") + ". Otherwise leave missedRequestId empty. " : "") +
    "When all requests have been handled, give a natural closing line and set customer.done to true. Otherwise set it to false. " +
    "For customer.hintKo, tell the learner in one short Korean instruction what to do in response to this new customer line. Use visible facts only. Do not give a model answer. " +
    'JSON: {"staffFeedback":{"betterEn":"","tipKo":"...","score":"good|ok|bad"},"customer":{"en":"...","ko":"...","hintKo":"...","done":false,"reasksMissed":false,"missedRequestId":""},"staffCheck":null} or replace null with {"topic":"...","resultKo":"..."} when a check is appropriate.';

  const res = await generateContent({
    prompt,
    systemInstruction,
    responseJson: true,
  });
  const decoded = parseJsonLoose(res.text);
  const parsed = Array.isArray(decoded) && decoded.length === 1 ? decoded[0] : decoded;
  const spoken = userEnglish.replace(/’/g, "'");
  const asksForDetails = /(?:^|[.,!?]\s*|\band\s+)(?:which|what|where|how much|how many|could you|can you|do you)\b/i.test(spoken);
  const willCheck = /\b(?:i'll|i will|let me)\s+(?:just\s+)?(?:check|double[- ]check|find out|look into|see (?:if|whether))\b/i.test(spoken)
    || /확인\s*(?:해\s*(?:볼게요|보겠습니다|드릴게요)|하겠습니다)/.test(spoken);
  const checkResult = parsed && !isFiller ? staffCheckResult(session, parsed.staffCheck, willCheck && !asksForDetails) : null;
  const newResult = checkResult && !session.turns.includes(checkResult) ? checkResult : null;
  let customer = parsed?.customer;
  const missed = session.requests.find((request) => request.id === customer?.missedRequestId);
  const reasksMissed = !isFiller && Boolean(missed || customer?.reasksMissed === true);
  if (reasksMissed) {
    customer = missed
      ? { en: missed.en, ko: missed.ko, hintKo: missed.hintKo, done: false }
      : { ...customer, done: false };
  } else if (parsed && isFiller) {
    customer = { en: "Could you help me with that?", ko: "그거 좀 도와주실 수 있을까요?", done: false };
  } else if (parsed && (checkResult || (willCheck && !asksForDetails))) {
    customer = { en: "Sure, thank you.", ko: "네, 감사합니다.", done: false };
  }
  if (!String(customer?.en || "").trim()) throw new Error("손님의 다음 대사를 읽지 못했습니다.");

  const guestTurn = {
    role: "guest",
    en: String(customer.en).trim(),
    ko: String(customer.ko || "").trim(),
  };
  const nextTurns = [staffTurn];
  if (newResult && reasksMissed) nextTurns.push(newResult);
  nextTurns.push(guestTurn);
  if (newResult && !reasksMissed) nextTurns.push(newResult);
  function commitTurn() {
    if (session.turns.length !== turnCount) return false;
    session.turns.push(...nextTurns);
    if (newResult) rememberStaffCheck(session.situationKey, newResult);
    return true;
  }
  if (!opts.deferTurn) commitTurn();

  return {
    sessionId,
    betterEn: reasksMissed ? "" : String(parsed.staffFeedback?.betterEn || "").trim(),
    tipKo: reasksMissed ? "손님이 남은 요청을 다시 물어봐요." : isFiller && parsed.staffFeedback?.score === "good"
      ? "짧게 반응한 뒤, 손님이 원하는 것을 확인해 보세요."
      : String(parsed.staffFeedback?.tipKo || "").trim(),
    score: isFiller || reasksMissed ? "ok" : parsed.staffFeedback?.score || "ok",
    reasksMissed,
    done: customer.done === true,
    guestEn: guestTurn.en,
    guestKo: guestTurn.ko,
    hintKo: String(customer.hintKo || '').trim(),
    checkResult: newResult?.ko || "",
    turns: [...session.turns.slice(0, turnCount), ...nextTurns],
    ...(opts.deferTurn ? { commitTurn } : {}),
  };
}

function getRoleplaySession(sessionId) {
  const s = roleplaySessions.get(sessionId);
  return s ? { ...s, turns: s.turns.slice() } : null;
}

/* ——— 2) 한국어 → 영어 번역 ——— */
/**
 * 알바 상황에 맞는 자연스러운 영어 표현으로 번역
 * @param {string} koreanText
 * @param {{ industry?: string, situation?: string }} context
 */
async function translateToEnglish(koreanText, context) {
  context = context || {};
  const text = String(koreanText || "").trim();
  if (!text) throw new Error("번역할 한국어를 입력해 주세요.");

  const industry = context.industry || "카페";
  const situation = context.situation || "손님 응대";

  const systemInstruction =
    "Translate Korean staff speech into natural short workplace English for part-time jobs. " +
    "Prefer concise service phrases. Return JSON only.";

  const prompt =
    `Industry: ${industry}\nSituation: ${situation}\n` +
    `Korean: ${text}\n` +
    `JSON: {"en":"...","alt":["...","..."],"noteKo":"..."}\n`;

  const res = await generateContent({
    prompt,
    systemInstruction,
    responseJson: true,
  });
  const parsed = parseJsonLoose(res.text);
  if (!parsed || !parsed.en) throw new Error("번역 결과를 해석하지 못했습니다.");

  return {
    en: String(parsed.en).trim(),
    alt: Array.isArray(parsed.alt) ? parsed.alt.map((x) => String(x).trim()).filter(Boolean) : [],
    noteKo: String(parsed.noteKo || "").trim(),
    sourceKo: text,
  };
}

/* ——— 3) TTS (Web Speech API / OOS_SPEECH) ——— */
/**
 * 영어 문장 읽어주기 — 외부 TTS API 키 불필요
 * @param {string} text
 * @param {{ onError?: Function, onEnd?: Function }} opts
 */
function speakText(text, opts) {
  opts = opts || {};
  const Speech = window.OOS_SPEECH;
  if (Speech && typeof Speech.speak === "function") {
    Speech.speak(text, opts.onError, opts.onEnd);
    return;
  }
  if (!("speechSynthesis" in window)) {
    if (opts.onError) opts.onError("이 브라우저는 음성 읽기를 지원하지 않습니다.");
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text || "").trim());
  u.lang = "en-US";
  u.rate = 0.9;
  if (opts.onError) u.onerror = () => opts.onError("음성 재생 실패");
  if (opts.onEnd) u.onend = () => opts.onEnd();
  window.speechSynthesis.speak(u);
}

function stopSpeaking() {
  if (window.OOS_SPEECH && window.OOS_SPEECH.stop) window.OOS_SPEECH.stop();
  else if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

/* ——— 4) STT (SpeechRecognition) ——— */
/**
 * 브라우저 음성 인식 → 텍스트
 * @param {{ lang?: string, onResult?: (text:string)=>void, onError?: (msg:string)=>void, onEnd?: ()=>void }} opts
 * @returns {{ stop: Function }}
 */
function startSpeechRecognition(opts) {
  opts = opts || {};
  const Speech = window.OOS_SPEECH;
  if (Speech && typeof Speech.listen === "function") {
    // reuse accent prefs when lang not forced
    if (opts.lang) {
      const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) {
        if (opts.onError) opts.onError("이 브라우저는 음성 인식을 지원하지 않습니다.");
        return { stop() {} };
      }
      const rec = new Rec();
      rec.lang = opts.lang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const text =
          (ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
        if (opts.onResult) opts.onResult(String(text).trim());
      };
      rec.onerror = (ev) => {
        if (opts.onError) opts.onError(ev.error || "인식 실패");
      };
      rec.onend = () => {
        if (opts.onEnd) opts.onEnd();
      };
      try {
        rec.start();
      } catch (e) {
        if (opts.onError) opts.onError("음성 인식을 시작할 수 없습니다.");
      }
      return {
        stop() {
          try {
            rec.stop();
          } catch (e) {}
        },
      };
    }
    return Speech.listen({
      onResult: opts.onResult,
      onError: opts.onError,
      onEnd: opts.onEnd,
    });
  }

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (opts.onError) opts.onError("이 브라우저는 음성 인식을 지원하지 않습니다. Chrome/Edge를 권장합니다.");
    return { stop() {} };
  }
  const rec = new Rec();
  rec.lang = opts.lang || "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (ev) => {
    const text =
      (ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
    if (opts.onResult) opts.onResult(String(text).trim());
  };
  rec.onerror = (ev) => {
    if (opts.onError) opts.onError(ev.error || "인식 실패");
  };
  rec.onend = () => {
    if (opts.onEnd) opts.onEnd();
  };
  try {
    rec.start();
  } catch (e) {
    if (opts.onError) opts.onError("음성 인식을 시작할 수 없습니다.");
  }
  return {
    stop() {
      try {
        rec.stop();
      } catch (e) {}
    },
  };
}

window.OOS_GEMINI = {
  ready,
  resetReady,
  health,
  generateContent,
  generateGuestOpener,
  generateJobEnglish,
  loadDialogue,
  loadVocab,
  startRoleplay,
  getFeedback,
  getRoleplaySession,
  translateToEnglish,
  speakText,
  stopSpeaking,
  startSpeechRecognition,
};

window.dispatchEvent(new CustomEvent("oos-gemini-ready"));
