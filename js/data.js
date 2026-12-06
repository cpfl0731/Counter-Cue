/* Counter Cue content — draft, not professionally reviewed. Edit this file to change phrases. */
window.OOS_DATA = (function () {
  const INDUSTRIES = [
    { id: "cafe", label: "카페", icon: "cafe" },
    { id: "convenience", label: "편의점", icon: "convenience" },
    { id: "restaurant", label: "식당", icon: "restaurant" },
    { id: "beauty", label: "뷰티샵", icon: "beauty" },
  ];

  function byIndustry(map) {
    return map; // resolved at runtime with resolveText()
  }

  /** Resolve industry-specific string or plain string */
  function resolveText(value, industryId) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    return value[industryId] || value.default || Object.values(value)[0] || "";
  }

  function applySlots(text, slots) {
    if (!text) return text;
    return text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const v = slots && slots[key];
      return v && String(v).trim() ? String(v).trim() : "";
    });
  }

  function hasEmptySlots(text, slots) {
    if (!text || typeof text !== "string") return false;
    const matches = text.match(/\{\{(\w+)\}\}/g);
    if (!matches) return false;
    return matches.some((m) => {
      const key = m.slice(2, -2);
      const v = slots && slots[key];
      return !v || !String(v).trim();
    });
  }

  // Shared fallback nodes reused via copy in situations
  const FALLBACK = {
    clarify: {
      id: "clarify",
      en: "I'm sorry, could you say that again more slowly?",
      ko: "죄송합니다. 조금 천천히 다시 말씀해 주실 수 있을까요?",
      choices: [
        {
          meaning: "다시 말씀해 주셨어요",
          enExample: "(guest repeats)",
          next: "__back__",
        },
        {
          meaning: "아직도 잘 모르겠어요",
          enExample: "I still don't understand",
          next: "manager",
        },
      ],
    },
    manager: {
      id: "manager",
      en: "Please wait a moment. I'll check with my manager.",
      ko: "잠시만 기다려 주세요. 담당자에게 확인해 볼게요.",
      endStatus: "need_check",
      endLabel: "추가 확인 필요",
    },
    sos: {
      id: "sos",
      en: "Sorry, could you say that again?",
      ko: "죄송합니다. 다시 한 번 말씀해 주시겠어요?",
      choices: [
        {
          meaning: "다시 말씀해 주셨어요",
          enExample: "(guest repeats)",
          next: "__back__",
        },
        {
          meaning: "담당자에게 확인하고 싶어요",
          enExample: "Can I speak to a manager?",
          next: "manager",
        },
      ],
    },
  };

  /**
   * Situation shape:
   * - industries: ['all'] or list of industry ids
   * - start: node id
   * - nodes: { id: { en, ko, slots?, choices?, endStatus?, endLabel?, hint? } }
   * en/ko may be string or { cafe, convenience, restaurant, beauty, default }
   * slots: [{ key, label, help }] — fill before showing guest / speaking
   * checkResults: [{ meaning, next }] — outcomes selected by staff after checking
   */
  const SITUATIONS = [
    // ——— Common 5 ———
    {
      id: "common-clarify",
      afterRepeat: "s2",
      title: "되묻기·이해 확인",
      icon: "listen",
      industries: ["all"],
      start: "s1",
      nodes: {
        s1: {
          en: "I'm sorry, could you say that again?",
          ko: "죄송합니다. 다시 한 번 말씀해 주시겠어요?",
          choices: [
            {
              meaning: "천천히 다시 말해 주셨어요",
              enExample: "Sure. I said…",
              next: "s2",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Never mind / Forget it",
              next: "clarify",
            },
          ],
        },
        s2: {
          en: "Just to make sure I understand — is this what you mean?",
          ko: "제가 맞게 이해했는지 확인하고 싶어요. 이 뜻이 맞을까요?",
          choices: [
            {
              meaning: "맞다고 하셨어요",
              enExample: "Yes, that's right.",
              next: "done",
            },
            {
              meaning: "아니라고 하셨어요",
              enExample: "No, that's not it.",
              next: "clarify",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        done: {
          en: "Thank you. I'll take care of that for you.",
          ko: "감사합니다. 바로 도와드리겠습니다.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "common-wait",
      title: "잠시 대기·담당자 확인",
      icon: "wait",
      industries: ["all"],
      start: "s1",
      nodes: {
        s1: {
          en: byIndustry({
            cafe: "Please wait a moment. I'll check on that for you.",
            convenience: "Please wait a moment. I'll check that for you.",
            restaurant: "Please wait a moment. I'll check with the kitchen.",
            beauty: "Please wait a moment. I'll check that for you.",
            default: "Please wait a moment. I'll check on that for you.",
          }),
          ko: byIndustry({
            cafe: "잠시만 기다려 주세요. 확인해 볼게요.",
            convenience: "잠시만 기다려 주세요. 확인해 볼게요.",
            restaurant: "잠시만 기다려 주세요. 주방에 확인해 볼게요.",
            beauty: "잠시만 기다려 주세요. 확인해 볼게요.",
            default: "잠시만 기다려 주세요. 확인해 볼게요.",
          }),
          choices: [
            {
              meaning: "기다릴 수 있다는 뜻이에요",
              enExample: "Okay / No problem.",
              next: "s2",
            },
            {
              meaning: "오래 기다리기 어렵다는 뜻이에요",
              enExample: "How long will it take?",
              next: "s_wait",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s_wait: {
          en: "I'll check right away and get back to you as soon as I can.",
          ko: "지금 확인하고, 결과가 나오는 대로 알려 드릴게요.",
          choices: [
            {
              meaning: "기다린다고 하셨어요",
              enExample: "Okay, I'll wait.",
              next: "s2",
            },
            {
              meaning: "담당자를 찾고 싶다고 하셨어요",
              enExample: "Can I talk to a manager?",
              next: "manager",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s2: {
          en: "Thank you for waiting. I'll let you know as soon as I find out.",
          ko: "기다려 주셔서 감사합니다. 확인되는 대로 바로 알려 드릴게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "common-payment",
      title: "결제 오류·다른 결제 수단",
      icon: "payment",
      industries: ["all"],
      start: "s1",
      nodes: {
        s1: {
          en: "I'm sorry, the payment didn't go through. Would you like to try another card or another payment method?",
          ko: "죄송합니다. 결제가 되지 않았어요. 다른 카드나 다른 결제 수단으로 시도해 보시겠어요?",
          choices: [
            {
              meaning: "다른 카드로 할게요",
              enExample: "I'll try another card.",
              next: "s2_card",
            },
            {
              meaning: "현금으로 할게요",
              enExample: "I'll pay with cash.",
              next: "s2_cash",
            },
            {
              meaning: "나중에 다시 할게요 / 취소할게요",
              enExample: "Never mind. / Cancel, please.",
              next: "s2_cancel",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "What happened?",
              next: "clarify",
            },
          ],
        },
        s2_card: {
          en: "Sure. Please try again when you're ready.",
          ko: "네. 준비가 되시면 다시 시도해 주세요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s2_cash: {
          en: "Of course. Cash is fine.",
          ko: "네, 현금으로 가능합니다.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s2_cancel: {
          en: "No problem. I've canceled this payment attempt.",
          ko: "알겠습니다. 이번 결제 시도는 취소할게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "common-unavailable",
      title: "이용 불가·대안 제안",
      icon: "unavailable",
      industries: ["all"],
      start: "s1",
      nodes: {
        s1: {
          en: byIndustry({
            cafe: "I'm sorry, that drink isn't available right now. Would you like something else?",
            convenience: "I'm sorry, that item isn't available right now. Would you like something else?",
            restaurant: "I'm sorry, that dish isn't available right now. Would you like something else?",
            beauty: "I'm sorry, that product isn't available right now. Would you like something else?",
            default: "I'm sorry, that isn't available right now. Would you like something else?",
          }),
          ko: byIndustry({
            cafe: "죄송합니다. 그 음료는 지금은 준비할 수 없어요. 다른 걸로 드릴까요?",
            convenience: "죄송합니다. 그 상품은 지금은 없어요. 다른 상품을 찾아 드릴까요?",
            restaurant: "죄송합니다. 그 메뉴는 지금은 준비할 수 없어요. 다른 메뉴로 드릴까요?",
            beauty: "죄송합니다. 그 제품은 지금은 없어요. 다른 제품으로 안내해 드릴까요?",
            default: "죄송합니다. 지금은 이용할 수 없어요. 다른 걸로 도와드릴까요?",
          }),
          choices: [
            {
              meaning: "다른 상품이나 메뉴를 원해요",
              enExample: "Sure, what else do you have?",
              next: "s2_alt",
            },
            {
              meaning: "괜찮아요 / 됐어요",
              enExample: "That's okay. Never mind.",
              next: "s2_ok",
            },
            {
              meaning: "담당자에게 확인하고 싶어요",
              enExample: "Can you check again?",
              next: "manager",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s2_alt: {
          en: byIndustry({
            cafe: "Sure. What would you like instead?",
            convenience: "Sure. Which one would you like instead?",
            restaurant: "Sure. What would you like instead?",
            beauty: "Sure. I can show you similar products.",
            default: "Sure. What would you like instead?",
          }),
          ko: byIndustry({
            cafe: "네. 대신 어떤 걸로 드릴까요?",
            convenience: "네. 대신 어떤 걸로 드릴까요?",
            restaurant: "네. 대신 어떤 메뉴로 드릴까요?",
            beauty: "네. 비슷한 다른 제품을 안내해 드릴게요.",
            default: "네. 대신 어떤 걸로 드릴까요?",
          }),
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s2_ok: {
          en: "Okay. Please let me know if you need anything else.",
          ko: "알겠습니다. 다른 도움이 필요하시면 말씀해 주세요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "common-refund",
      title: "취소·교환·환불 요청",
      icon: "refund",
      industries: ["all"],
      start: "s1",
      nodes: {
        s1: {
          en: "I understand. Let me check whether we can cancel, exchange, or refund this.",
          ko: "알겠습니다. 취소·교환·환불이 가능한지 먼저 확인해 볼게요.",
          hint: "가능 여부는 확인 후에만 안내하세요.",
          choices: [
            {
              meaning: "취소하고 싶다는 뜻이에요",
              enExample: "I'd like to cancel.",
              next: "s2_check",
            },
            {
              meaning: "교환하고 싶다는 뜻이에요",
              enExample: "Can I exchange this?",
              next: "s2_check",
            },
            {
              meaning: "환불하고 싶다는 뜻이에요",
              enExample: "Can I get a refund?",
              next: "s2_check",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s2_check: {
          en: "Please wait a moment. I need to check with my manager about our policy.",
          ko: "잠시만 기다려 주세요. 매장 정책을 담당자에게 확인해 볼게요.",
          choices: [
            {
              meaning: "기다린다고 하셨어요",
              enExample: "Okay, I'll wait.",
              next: "manager",
            },
            {
              meaning: "그냥 됐어요",
              enExample: "Never mind.",
              next: "s2_cancel_req",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s2_cancel_req: {
          en: "Okay. Please let me know if you change your mind.",
          ko: "알겠습니다. 마음이 바뀌시면 말씀해 주세요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },

    // ——— Cafe ———
    {
      id: "cafe-options",
      title: "음료 옵션 확인",
      icon: "milk",
      industries: ["cafe"],
      start: "s1",
      nodes: {
        s1: {
          en: "Would you like that hot or iced?",
          ko: "뜨겁게 드릴까요, 아이스로 드릴까요?",
          choices: [
            {
              meaning: "뜨겁게요",
              enExample: "Hot, please.",
              next: "s2_size",
            },
            {
              meaning: "아이스요",
              enExample: "Iced, please.",
              next: "s2_size",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s2_size: {
          en: "What size would you like?",
          ko: "사이즈는 어떻게 드릴까요?",
          choices: [
            {
              meaning: "사이즈를 골랐어요",
              enExample: "Regular / Large, please.",
              next: "s3",
            },
            {
              meaning: "옵션을 더 묻고 있어요",
              enExample: "Can I get oat milk? / Less sweet?",
              next: "s3_extra",
            },
            {
              meaning: "토핑을 추가해 달라고 하셨어요",
              enExample: "Could you add extra whipped cream?",
              next: "s_topping",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s3: {
          en: "Got it. I'll prepare that for you.",
          ko: "알겠습니다. 그렇게 준비해 드릴게요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s3_extra: {
          en: "Sure. Please tell me the options you'd like, and I'll check if we can do that.",
          ko: "네. 원하시는 옵션을 말씀해 주세요. 가능한지 확인해 볼게요.",
          hint: "알레르기·성분은 추측하지 마세요.",
          choices: [
            {
              meaning: "옵션을 말해 주셨어요",
              enExample: "Oat milk, please.",
              next: "s3",
            },
            {
              meaning: "확인하고 싶다고 하셨어요",
              enExample: "Can you check?",
              next: "manager",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s_topping: {
          en: "Let me check if we can add that to your drink.",
          ko: "음료에 요청하신 토핑을 넣을 수 있는지 확인해 볼게요.",
          checkResults: [
            { meaning: "토핑 추가 가능", next: "s_topping_yes" },
            { meaning: "토핑 추가 불가", next: "s_topping_no" },
          ],
        },
        s_topping_yes: {
          en: "Yes, we can add that for you.",
          ko: "네, 넣어 드릴 수 있어요.",
          endStatus: "done",
        },
        s_topping_no: {
          en: "Sorry, we can't add that today. Would you like something else?",
          ko: "죄송하지만 오늘은 그 토핑을 추가하기 어려워요. 다른 토핑으로 드릴까요?",
          endStatus: "done",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "cafe-here-or-go",
      title: "매장 이용·포장 확인",
      icon: "takeawayCup",
      industries: ["cafe"],
      start: "s1",
      nodes: {
        s1: {
          en: "For here or to go?",
          ko: "매장에서 드실래요, 포장해 드릴까요?",
          choices: [
            {
              meaning: "매장에서 먹을게요",
              enExample: "For here.",
              next: "s2_here",
            },
            {
              meaning: "포장해 주세요",
              enExample: "To go, please.",
              next: "s2_go",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s2_here: {
          en: "Okay. I'll bring it to you when it's ready. Please take a seat.",
          ko: "네. 준비되면 가져다드릴게요. 자리에 앉아 계세요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s2_go: {
          en: "Okay. I'll pack it for you.",
          ko: "네. 포장해 드릴게요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },

    {
      id: "cafe-pickup",
      title: "음료 픽업·주문 번호 확인",
      icon: "bell",
      industries: ["cafe"],
      start: "s1",
      nodes: {
        s1: {
          en: "Could you show me your order number, please?",
          ko: "주문 번호를 보여 주시겠어요?",
          choices: [
            {
              meaning: "주문 번호를 보여 주셨어요",
              enExample: "Sure, here it is.",
              next: "s_check",
            },
            {
              meaning: "주문 번호를 모르겠대요",
              enExample: "I don't know my order number.",
              next: "s_drink",
            },
          ],
        },
        s_drink: {
          en: "That's okay. What drink did you order?",
          ko: "괜찮아요. 어떤 음료를 주문하셨어요?",
          choices: [
            {
              meaning: "주문한 음료를 말씀하셨어요",
              enExample: "An iced latte.",
              next: "s_check",
            },
          ],
        },
        s_check: {
          en: "Thanks. I'll check if your drink is ready.",
          ko: "감사합니다. 주문하신 음료가 나왔는지 확인해 볼게요.",
          hint: "주문 내역과 음료가 맞는지 확인한 뒤 건네주세요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "음료가 준비됐어요", next: "s_ready" },
            { meaning: "아직 준비 중이에요", next: "s_not_ready" },
          ],
        },
        s_ready: {
          en: "Your drink is ready. Here you go.",
          ko: "음료 나왔습니다. 여기 있어요.",
          endStatus: "done",
        },
        s_not_ready: {
          en: "Your drink isn't ready yet. We'll let you know when it's ready.",
          ko: "아직 음료가 준비되지 않았어요. 나오면 알려 드릴게요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    {
      id: "cafe-order-change",
      title: "주문 후 음료 변경",
      icon: "drinkSwap",
      industries: ["cafe"],
      start: "s1",
      nodes: {
        s1: {
          en: "What would you like to change?",
          ko: "어떤 부분을 바꾸고 싶으세요?",
          choices: [
            {
              meaning: "우유를 바꾸고 싶대요",
              enExample: "Could I get oat milk instead?",
              next: "s_check",
            },
            {
              meaning: "아이스로 바꾸고 싶대요",
              enExample: "Could I get it iced instead?",
              next: "s_check",
            },
            {
              meaning: "그대로 받겠대요",
              enExample: "Actually, I'll keep it as it is.",
              next: "s_keep",
            },
          ],
        },
        s_check: {
          en: "I'll check if we can still change your drink.",
          ko: "지금 음료를 바꿀 수 있는지 확인해 볼게요.",
          hint: "음료가 이미 만들어지고 있는지 먼저 확인해 주세요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "변경할 수 있어요", next: "s_change_ok" },
            { meaning: "변경할 수 없어요", next: "s_change_no" },
          ],
        },
        s_keep: {
          en: "Of course. We'll keep your order as it is.",
          ko: "네, 처음 주문하신 대로 준비해 드릴게요.",
          endStatus: "done",
        },
        s_change_ok: {
          en: "Yes, we can still make that change.",
          ko: "네, 아직 요청하신 대로 바꿔 드릴 수 있어요.",
          endStatus: "done",
        },
        s_change_no: {
          en: "I'm sorry, but we can't change your drink now.",
          ko: "죄송하지만 지금은 음료를 바꿔 드릴 수 없어요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    {
      id: "cafe-reusable-cup",
      title: "개인 컵 사용 문의",
      icon: "reusableCup",
      industries: ["cafe"],
      start: "s1",
      nodes: {
        s1: {
          en: "Could I take a look at your cup, please?",
          ko: "컵을 잠깐 봐도 될까요?",
          choices: [
            {
              meaning: "개인 컵을 건네주셨어요",
              enExample: "Of course. Here you go.",
              next: "s_check",
            },
            {
              meaning: "매장 컵으로 받겠대요",
              enExample: "Actually, a regular cup is fine.",
              next: "s_regular",
            },
          ],
        },
        s_check: {
          en: "Thanks. I'll check if we can use it for your drink.",
          ko: "감사합니다. 주문하신 음료를 이 컵에 담을 수 있는지 확인해 볼게요.",
          hint: "개인 컵 사용은 매장 기준을 확인해 주세요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "개인 컵을 쓸 수 있어요", next: "s_cup_ok" },
            { meaning: "개인 컵을 쓸 수 없어요", next: "s_cup_no" },
          ],
        },
        s_regular: {
          en: "Sure. We'll use one of our cups.",
          ko: "네, 매장 컵에 담아 드릴게요.",
          endStatus: "done",
        },
        s_cup_ok: {
          en: "Yes, we can make your drink in your cup.",
          ko: "네, 가져오신 컵에 담아 드릴 수 있어요.",
          endStatus: "done",
        },
        s_cup_no: {
          en: "I'm sorry, we can't use that cup. Would one of our cups be okay?",
          ko: "죄송하지만 그 컵은 사용할 수 없어요. 매장 컵에 담아 드려도 괜찮을까요?",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    // ——— Convenience ———
    {
      id: "cvs-location",
      title: "상품 위치 안내",
      icon: "location",
      industries: ["convenience"],
      start: "s1",
      nodes: {
        s1: {
          en: "What are you looking for?",
          ko: "무엇을 찾고 계세요?",
          choices: [
            {
              meaning: "상품 이름을 말씀해 주셨어요",
              enExample: "Where is the water? / Do you have…?",
              next: "s2",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s2: {
          en: "It's over this way. Please follow me.",
          ko: "이쪽에 있어요. 따라와 주세요.",
          choices: [
            {
              meaning: "안내해 드리면 됩니다",
              enExample: "Thank you.",
              next: "done",
            },
            {
              meaning: "없다고 해야 할 것 같아요",
              enExample: "Do you have it in stock?",
              next: "s_out",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s_out: {
          en: "I'm not sure if we have it right now. Please wait a moment while I check.",
          ko: "지금 있는지는 확실하지 않아요. 잠시만 기다려 주세요. 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        done: {
          en: "Here you go. Let me know if you need anything else.",
          ko: "여기 있어요. 다른 도움이 필요하시면 말씀해 주세요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "cvs-promo",
      title: "행사 적용 여부 확인",
      icon: "priceTag",
      industries: ["convenience"],
      start: "s1",
      nodes: {
        s1: {
          en: "Let me check if a promotion applies to this item.",
          ko: "이 상품에 행사가 적용되는지 확인해 볼게요.",
          choices: [
            {
              meaning: "행사인지 묻고 있어요",
              enExample: "Is this on sale? / Buy one get one?",
              next: "s2",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s2: {
          en: "Please wait a moment. I'll confirm and let you know.",
          ko: "잠시만 기다려 주세요. 확인해서 알려 드릴게요.",
          choices: [
            {
              meaning: "기다린다고 하셨어요",
              enExample: "Okay.",
              next: "s3_safe",
            },
            {
              meaning: "담당자를 원해요",
              enExample: "Manager, please.",
              next: "manager",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s3_safe: {
          en: "I'll confirm the promotion details and get back to you.",
          ko: "행사 내용을 확인한 뒤 다시 안내해 드릴게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },

    {
      id: "cvs-heat-food",
      title: "도시락 데우기·전자레인지",
      icon: "microwave",
      industries: ["convenience"],
      start: "s1",
      nodes: {
        s1: {
          en: "Would you like help heating that up?",
          ko: "데우는 것을 도와드릴까요?",
          choices: [
            {
              meaning: "데워 달라고 하셨어요",
              enExample: "Yes, could you help me with it?",
              next: "s_help",
            },
            {
              meaning: "직접 데우겠대요",
              enExample: "I'll heat it up myself. Where's the microwave?",
              next: "s_microwave",
            },
          ],
        },
        s_help: {
          en: "Sure. Let's check the heating instructions on the package first.",
          ko: "네. 먼저 포장에 적힌 조리 방법을 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "데우는 방법을 확인했어요", next: "s_heat_ok" },
            { meaning: "데우는 방법을 확인하기 어려워요", next: "s_heat_no" },
          ],
        },
        s_microwave: {
          en: "The microwave is over here. Please follow the instructions on the package.",
          ko: "전자레인지는 이쪽에 있어요. 포장에 적힌 방법대로 데워 주세요.",
          endStatus: "done",
        },
        s_heat_ok: {
          en: "I found the instructions. I can heat it up for you.",
          ko: "데우는 방법을 확인했어요. 데워 드릴게요.",
          endStatus: "done",
        },
        s_heat_no: {
          en: "I'm sorry, I can't confirm how to heat this up.",
          ko: "죄송하지만 이 제품을 어떻게 데워야 하는지 확인하기 어렵네요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    {
      id: "cvs-bag",
      title: "봉투 요청·봉투값 확인",
      icon: "shoppingBag",
      industries: ["convenience"],
      start: "s1",
      nodes: {
        s1: {
          en: "Would you like a bag for these?",
          ko: "봉투 필요하세요?",
          choices: [
            {
              meaning: "봉투값을 물어보셨어요",
              enExample: "Yes, please. How much is a bag?",
              next: "s_price",
            },
            {
              meaning: "개인 가방이 있대요",
              enExample: "No, thanks. I have my own bag.",
              next: "s_own",
            },
            {
              meaning: "더 큰 봉투를 원하세요",
              enExample: "Do you have a bigger bag?",
              next: "s_large",
            },
          ],
        },
        s_price: {
          en: "I'll check how much a bag costs.",
          ko: "봉투값을 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "봉투가 유료예요", next: "s_paid" },
            { meaning: "봉투가 무료예요", next: "s_free" },
          ],
        },
        s_own: {
          en: "Sure. You can put your things in your bag right here.",
          ko: "네. 여기서 가져오신 가방에 담으셔도 돼요.",
          endStatus: "done",
        },
        s_large: {
          en: "Let me see if we have a larger bag.",
          ko: "더 큰 봉투가 있는지 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "더 큰 봉투가 있어요", next: "s_big_available" },
            { meaning: "더 큰 봉투가 없어요", next: "s_big_unavailable" },
          ],
        },
        s_paid: {
          enSlot: "Bags are {{bagPrice}} won each. Would you like one?",
          enFallback: "There's a charge for bags. Would you like one?",
          koSlot: "봉투는 한 장에 {{bagPrice}}원이에요. 필요하세요?",
          koFallback: "봉투는 유료예요. 필요하세요?",
          slots: [
            { key: "bagPrice", label: "확인한 봉투값 (원)", help: "금액을 입력하면 표현에 반영돼요." },
          ],
          endStatus: "done",
        },
        s_free: {
          en: "The bags are free. Would you like one?",
          ko: "봉투는 무료예요. 하나 드릴까요?",
          endStatus: "done",
        },
        s_big_available: {
          en: "I found a larger bag for you.",
          ko: "더 큰 봉투를 찾았어요.",
          endStatus: "done",
        },
        s_big_unavailable: {
          en: "I'm sorry, this is the largest bag we have.",
          ko: "죄송하지만 이게 저희가 가진 가장 큰 봉투예요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    {
      id: "cvs-transit-top-up",
      title: "교통카드 충전 요청",
      icon: "transit",
      industries: ["convenience"],
      start: "s1",
      nodes: {
        s1: {
          en: "Could you show me your transit card, please?",
          ko: "교통카드를 보여 주시겠어요?",
          choices: [
            {
              meaning: "실물 카드를 보여 주셨어요",
              enExample: "Sure. Here's my card.",
              next: "s_amount",
            },
            {
              meaning: "휴대전화로 쓰는 카드래요",
              enExample: "My transit card is on my phone.",
              next: "s_phone",
            },
          ],
        },
        s_amount: {
          en: "How much would you like to add?",
          ko: "얼마 충전해 드릴까요?",
          choices: [
            {
              meaning: "충전할 금액을 말씀하셨어요",
              enExample: "Ten thousand won, please.",
              next: "s_payment",
            },
          ],
        },
        s_payment: {
          en: "I'll check which payment methods we can use for the top-up.",
          ko: "충전할 때 어떤 결제 수단을 쓸 수 있는지 확인해 볼게요.",
          hint: "충전 가능 여부와 결제 수단은 매장 기준을 확인해 주세요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "현금으로만 충전할 수 있어요", next: "s_cash" },
            { meaning: "카드로도 결제할 수 있어요", next: "s_card" },
            { meaning: "여기서는 충전할 수 없어요", next: "s_top_up_no" },
          ],
        },
        s_phone: {
          en: "Let me check whether we can top up that type of card here.",
          ko: "이 종류의 교통카드도 여기서 충전할 수 있는지 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "휴대전화 교통카드도 충전할 수 있어요", next: "s_phone_ok" },
            { meaning: "휴대전화 교통카드는 충전할 수 없어요", next: "s_phone_no" },
          ],
        },
        s_cash: {
          en: "You can only use cash to top up this card.",
          ko: "이 교통카드는 현금으로만 충전할 수 있어요.",
          endStatus: "done",
        },
        s_card: {
          en: "You can pay by card for the top-up.",
          ko: "충전 비용은 카드로도 결제하실 수 있어요.",
          endStatus: "done",
        },
        s_top_up_no: {
          en: "I'm sorry, we can't top up this card here.",
          ko: "죄송하지만 이 교통카드는 여기서 충전할 수 없어요.",
          endStatus: "done",
        },
        s_phone_ok: {
          en: "Yes, we can top up your mobile transit card here.",
          ko: "네, 휴대전화 교통카드도 여기서 충전할 수 있어요.",
          endStatus: "done",
        },
        s_phone_no: {
          en: "I'm sorry, we can't top up mobile transit cards here.",
          ko: "죄송하지만 여기서는 휴대전화 교통카드를 충전할 수 없어요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    // ——— Restaurant ———
    {
      id: "rest-seating",
      title: "인원·좌석·대기 안내",
      icon: "chair",
      industries: ["restaurant"],
      start: "s1",
      nodes: {
        s1: {
          en: "How many people are in your party?",
          ko: "몇 분이세요?",
          slots: [
            {
              key: "partySize",
              label: "인원수 (확인한 뒤 입력)",
              help: "숫자를 입력하면 다음 안내에 반영됩니다. 비우면 안전한 문장으로 안내합니다.",
            },
          ],
          choices: [
            {
              meaning: "인원을 말씀해 주셨어요",
              enExample: "Two, please. / Table for four.",
              next: "s2",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s2: {
          en: "Please wait a moment. I'll check for available seats.",
          ko: "잠시만 기다려 주세요. 자리가 있는지 확인해 볼게요.",
          choices: [
            {
              meaning: "바로 안내하면 됩니다",
              enExample: "Okay.",
              next: "s3_seat",
            },
            {
              meaning: "대기가 필요해요",
              enExample: "How long is the wait?",
              next: "s3_wait",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s3_seat: {
          enSlot: "Right this way. A table for {{partySize}}.",
          enFallback: "Right this way. Please follow me to your table.",
          koSlot: "이쪽으로 오세요. {{partySize}}분 자리입니다.",
          koFallback: "이쪽으로 오세요. 자리로 안내해 드릴게요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s3_wait: {
          en: "Please wait a moment. I'll confirm the wait and let you know.",
          ko: "잠시만 기다려 주세요. 대기 여부를 확인해서 알려 드릴게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "rest-order",
      title: "주문 내용·요청 사항 확인",
      icon: "orderNotes",
      industries: ["restaurant"],
      start: "s1",
      practiceTurns: 4,
      nodes: {
        s1: {
          en: "Are you ready to order?",
          ko: "주문하실 준비가 되셨나요?",
          choices: [
            {
              meaning: "주문할 준비가 됐어요",
              enExample: "Yes, I'd like…",
              next: "s2",
            },
            {
              meaning: "아직이에요 / 메뉴를 더 볼게요",
              enExample: "Not yet. / I need a minute.",
              next: "s_wait",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s_wait: {
          en: "No problem. Please take your time. Just let me know when you're ready.",
          ko: "괜찮습니다. 천천히 보세요. 준비가 되시면 불러 주세요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s2: {
          en: "Just to confirm — is there anything I should note, like spice level or no ingredients?",
          ko: "확인할게요. 맵기나 빼실 재료 같은 요청 사항이 있으신가요?",
          hint: "알레르기·성분은 추측하지 마세요.",
          choices: [
            {
              meaning: "요청 사항이 있어요",
              enExample: "Not too spicy. / No onions, please.",
              next: "s3",
            },
            {
              meaning: "특별한 요청은 없어요",
              enExample: "No special requests.",
              next: "s_extra",
            },
            {
              meaning: "알레르기라고 하셨어요",
              enExample: "I have an allergy.",
              next: "s_allergy",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s_extra: {
          en: "Can I get you anything else?",
          ko: "더 필요한 것 있으세요?",
          choices: [
            {
              meaning: "없어요, 이게 전부예요",
              enExample: "No, that's everything. Thanks!",
              next: "s3",
            },
            {
              meaning: "추가로 주문할게요",
              enExample: "Could we also get a side of rice?",
              next: "s_add",
            },
          ],
        },
        s_add: {
          en: "Of course. I'll add that to your order.",
          ko: "네, 주문에 추가해 드릴게요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s3: {
          en: "Got it. I'll place your order now.",
          ko: "알겠습니다. 주문을 넣어 드릴게요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s_allergy: {
          en: "Thank you for telling me. Please wait a moment — I need to check with the kitchen about the ingredients.",
          ko: "말씀해 주셔서 감사합니다. 잠시만요. 재료는 주방에 확인해 볼게요.",
          hint: "알레르기·성분은 추측하지 마세요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },

    {
      id: "rest-split-bill",
      title: "계산서 요청·나눠 결제",
      icon: "billClipboard",
      industries: ["restaurant"],
      start: "s1",
      nodes: {
        s1: {
          en: "Would you like to pay together or separately?",
          ko: "한 번에 계산하실까요, 따로 계산하실까요?",
          choices: [
            {
              meaning: "한 번에 결제한대요",
              enExample: "Together, please.",
              next: "s_together",
            },
            {
              meaning: "나눠서 결제하고 싶대요",
              enExample: "We'd like to pay separately.",
              next: "s_how",
            },
          ],
        },
        s_together: {
          en: "Of course. I'll bring the bill over.",
          ko: "네. 계산서를 갖다드릴게요.",
          endStatus: "done",
        },
        s_how: {
          en: "Would you like to split it evenly or pay for what you each ordered?",
          ko: "같은 금액으로 나누실까요, 각자 주문한 것만 결제하실까요?",
          choices: [
            {
              meaning: "같은 금액으로 나누고 싶대요",
              enExample: "Could we split it evenly?",
              next: "s_check",
            },
            {
              meaning: "각자 주문한 것만 결제한대요",
              enExample: "We'd like to pay for what we each ordered.",
              next: "s_check",
            },
          ],
        },
        s_check: {
          en: "Let me check what we can do at the register.",
          ko: "계산대에서 어떤 방식으로 결제할 수 있는지 확인해 볼게요.",
          hint: "나눠 결제 가능 여부는 매장 기준을 확인해 주세요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "요청한 방식으로 나눌 수 있어요", next: "s_split_ok" },
            { meaning: "요청한 방식으로 나눌 수 없어요", next: "s_split_no" },
          ],
        },
        s_split_ok: {
          en: "Yes, we can split the bill that way.",
          ko: "네, 말씀하신 방식으로 나눠서 결제할 수 있어요.",
          endStatus: "done",
        },
        s_split_no: {
          en: "I'm sorry, we can't split the bill that way. Could you pay together?",
          ko: "죄송하지만 그 방식으로 나눠 결제할 수 없어요. 한 번에 결제해 주실 수 있을까요?",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    {
      id: "rest-missing-dish",
      title: "주문한 메뉴가 안 나왔을 때",
      icon: "dish",
      industries: ["restaurant"],
      start: "s1",
      nodes: {
        s1: {
          en: "I'm sorry about the wait. Which dish are you waiting for?",
          ko: "기다리게 해서 죄송합니다. 어떤 메뉴가 아직 안 나왔나요?",
          choices: [
            {
              meaning: "안 나온 메뉴를 말씀하셨어요",
              enExample: "We're still waiting for the dumplings.",
              next: "s_check",
            },
            {
              meaning: "주문 내역을 확인해 달라고 하셨어요",
              enExample: "Could you check what we ordered?",
              next: "s_order",
            },
          ],
        },
        s_check: {
          en: "I'll check with the kitchen and let you know.",
          ko: "주방에 확인하고 알려 드릴게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "주방에서 준비 중이에요", next: "s_preparing" },
            { meaning: "주문에서 빠졌어요", next: "s_missing" },
            { meaning: "메뉴가 품절됐어요", next: "s_sold_out" },
          ],
        },
        s_order: {
          en: "Of course. Let me check your order first.",
          ko: "네. 주문 내역부터 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "주문이 들어갔고 준비 중이에요", next: "s_preparing" },
            { meaning: "주문에서 빠졌어요", next: "s_missing" },
          ],
        },
        s_preparing: {
          en: "The kitchen is still preparing your dish. I'm sorry for the wait.",
          ko: "주방에서 아직 준비 중이에요. 기다리게 해서 죄송합니다.",
          endStatus: "done",
        },
        s_missing: {
          en: "I'm sorry, that dish was left off your order. Would you like me to add it now?",
          ko: "죄송합니다. 그 메뉴가 주문에서 빠졌네요. 지금 추가해 드릴까요?",
          endStatus: "done",
        },
        s_sold_out: {
          en: "I'm sorry, we're out of that dish. Would you like to order something else?",
          ko: "죄송하지만 그 메뉴가 품절됐어요. 다른 메뉴로 주문하시겠어요?",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    {
      id: "rest-leftovers",
      title: "남은 음식 포장 요청",
      icon: "leftoverBag",
      industries: ["restaurant"],
      start: "s1",
      nodes: {
        s1: {
          en: "Which dishes would you like to take home?",
          ko: "어떤 음식을 포장해 드릴까요?",
          choices: [
            {
              meaning: "포장할 음식을 말씀하셨어요",
              enExample: "Just the noodles, please.",
              next: "s_pack",
            },
            {
              meaning: "직접 담을 용기를 원하세요",
              enExample: "Could I just have a box for these?",
              next: "s_box",
            },
          ],
        },
        s_pack: {
          en: "I'll check whether we can pack that for you.",
          ko: "그 음식은 포장이 가능한지 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "포장할 수 있어요", next: "s_pack_ok" },
            { meaning: "포장할 수 없어요", next: "s_pack_no" },
          ],
        },
        s_box: {
          en: "Let me see if we have a container you can use.",
          ko: "담으실 수 있는 용기가 있는지 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "드릴 수 있는 용기가 있어요", next: "s_box_ok" },
            { meaning: "드릴 수 있는 용기가 없어요", next: "s_box_no" },
          ],
        },
        s_pack_ok: {
          en: "Yes, we can pack that for you.",
          ko: "네, 그 음식은 포장해 드릴 수 있어요.",
          endStatus: "done",
        },
        s_pack_no: {
          en: "I'm sorry, we can't pack that dish to go.",
          ko: "죄송하지만 그 음식은 포장해 드릴 수 없어요.",
          endStatus: "done",
        },
        s_box_ok: {
          en: "Here you go. You can use this container.",
          ko: "여기 있어요. 이 용기에 담으시면 돼요.",
          endStatus: "done",
        },
        s_box_no: {
          en: "I'm sorry, we don't have any takeout containers available.",
          ko: "죄송하지만 지금 드릴 수 있는 포장 용기가 없어요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    // ——— Beauty / cosmetics ———
    {
      id: "beauty-location",
      title: "상품 위치·카테고리 안내",
      icon: "beautyDisplay",
      industries: ["beauty"],
      start: "s1",
      nodes: {
        s1: {
          en: "Are you looking for skincare, masks, or makeup?",
          ko: "스킨케어, 마스크팩, 메이크업 중 어떤 코너를 찾고 계세요?",
          choices: [
            {
              meaning: "스킨케어를 찾아요",
              enExample: "Skincare, please. / Face cream.",
              next: "s_skin",
            },
            {
              meaning: "마스크팩을 찾아요",
              enExample: "Where are the face masks?",
              next: "s_mask",
            },
            {
              meaning: "메이크업을 찾아요",
              enExample: "Makeup / Lipstick / Foundation.",
              next: "s_makeup",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s_skin: {
          en: "The skincare section is this way. Please follow me.",
          ko: "스킨케어 코너는 이쪽이에요. 따라와 주세요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s_mask: {
          en: "Face masks are over here. Let me show you.",
          ko: "마스크팩은 이쪽에 있어요. 안내해 드릴게요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s_makeup: {
          en: "Makeup is this way — lips, eyes, and base are separated by category.",
          ko: "메이크업은 이쪽이에요. 립·아이·베이스로 나뉘어 있어요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "beauty-taxfree",
      title: "면세(Tax Free)·결제 확인",
      icon: "passport",
      industries: ["beauty"],
      start: "s1",
      nodes: {
        s1: {
          en: "Would you like tax-free shopping today?",
          ko: "오늘 면세(Tax Free)로 결제하실까요?",
          choices: [
            {
              meaning: "면세하고 싶어요",
              enExample: "Yes, tax free, please.",
              next: "s2",
            },
            {
              meaning: "일반 결제할게요",
              enExample: "No, regular payment is fine.",
              next: "s_regular",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "What is tax free?",
              next: "s_explain",
            },
          ],
        },
        s2: {
          en: "Please show me your passport. I'll check the tax-free process and guide you.",
          ko: "여권을 보여 주시겠어요? 면세 절차를 확인한 뒤 안내해 드릴게요.",
          hint: "환급 금액·한도·즉시/사후 조건은 임의로 말하지 마세요.",
          choices: [
            {
              meaning: "여권을 보여 주셨어요",
              enExample: "Here you go. / Here's my passport.",
              next: "s3",
            },
            {
              meaning: "여권이 없어요 / 준비가 안 됐어요",
              enExample: "I don't have my passport with me.",
              next: "s_no_pass",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s3: {
          en: "Please wait a moment. I'll confirm whether instant refund or later refund applies, then I'll explain.",
          ko: "잠시만 기다려 주세요. 즉시 환급인지 사후 면세인지 확인한 뒤 안내해 드릴게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        s_regular: {
          en: "Okay. We'll proceed with a regular payment.",
          ko: "알겠습니다. 일반 결제로 진행할게요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s_explain: {
          en: "Tax-free means you may get a VAT refund as a traveler. Please wait a moment — I'll confirm the details for you.",
          ko: "면세는 여행객 부가세 환급을 말씀하시는 경우가 많아요. 잠시만요. 자세한 내용은 확인 후 안내해 드릴게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        s_no_pass: {
          en: "I'm sorry. For tax-free, a passport is usually required. Please wait a moment — I'll check what options we have.",
          ko: "죄송합니다. 면세에는 보통 여권이 필요해요. 잠시만요. 가능한 방법을 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "beauty-tester",
      title: "테스터·샘플 요청 응대",
      icon: "tester",
      industries: ["beauty"],
      start: "s1",
      nodes: {
        s1: {
          en: "Would you like to try a tester, or are you asking about a sample?",
          ko: "테스터를 써 보고 싶으신가요, 아니면 샘플을 문의하시는 건가요?",
          choices: [
            {
              meaning: "테스터를 찾아요",
              enExample: "Can I try a tester?",
              next: "s_tester",
            },
            {
              meaning: "샘플 있나요?",
              enExample: "Do you have a sample?",
              next: "s_sample",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s_tester: {
          en: "Please wait a moment. I'll check if we have a tester and where it's displayed.",
          ko: "잠시만 기다려 주세요. 테스터가 있는지, 어디에 비치되어 있는지 확인해 볼게요.",
          choices: [
            {
              meaning: "테스터가 있어요 / 안내해 주세요",
              enExample: "Okay, thank you.",
              next: "s_tester_ok",
            },
            {
              meaning: "테스터가 없다고 안내해야 해요",
              enExample: "(no tester)",
              next: "s_tester_no",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s_tester_ok: {
          en: "The tester is over here. You're welcome to try it.",
          ko: "테스터는 이쪽에 있어요. 사용해 보시면 됩니다.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s_tester_no: {
          en: "I'm sorry, we don't have a tester for this one right now. I can show you similar products.",
          ko: "죄송합니다. 이 제품 테스터는 지금은 없어요. 비슷한 제품을 안내해 드릴까요?",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s_sample: {
          en: "One moment, please. I'll check if we have a sample.",
          ko: "잠시만요. 샘플이 있는지 확인해 볼게요.",
          hint: "샘플 유무·개수를 추측하지 마세요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "beauty-stock",
      title: "재고 문의·다른 지점 안내",
      icon: "stock",
      industries: ["beauty"],
      start: "s1",
      nodes: {
        s1: {
          en: "Please wait a moment. I'll check if we have that in stock.",
          ko: "잠시만 기다려 주세요. 재고가 있는지 확인해 볼게요.",
          hint: "재고 수량·타 지점 재고를 임의로 말하지 마세요.",
          choices: [
            {
              meaning: "매장에 있는 것 같아요",
              enExample: "Okay.",
              next: "s_have",
            },
            {
              meaning: "품절인 것 같아요",
              enExample: "Is it sold out?",
              next: "s_out",
            },
            {
              meaning: "다른 지점도 물어봐요",
              enExample: "Do other stores have it?",
              next: "s_branch",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s_have: {
          en: "Yes, we have it here. Let me get it for you.",
          ko: "네, 매장에 있어요. 찾아 드릴게요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        s_out: {
          en: "I'm sorry, it's out of stock at this store right now. I can check other branches for you.",
          ko: "죄송합니다. 이 매장에서는 지금은 품절이에요. 다른 지점 재고를 확인해 드릴까요?",
          choices: [
            {
              meaning: "다른 지점 확인해 주세요",
              enExample: "Yes, please check other stores.",
              next: "s_branch",
            },
            {
              meaning: "괜찮아요",
              enExample: "That's okay. Never mind.",
              next: "s_ok",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "I don't understand.",
              next: "clarify",
            },
          ],
        },
        s_branch: {
          en: "Please wait a moment. I'll check stock at other branches and get back to you.",
          ko: "잠시만 기다려 주세요. 다른 지점 재고를 확인해서 알려 드릴게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        s_ok: {
          en: "Okay. Please let me know if you need anything else.",
          ko: "알겠습니다. 다른 도움이 필요하시면 말씀해 주세요.",
          endStatus: "done",
          endLabel: "응대 마침",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "beauty-promo",
      title: "1+1·행사·사은품 안내",
      icon: "gift",
      industries: ["beauty"],
      start: "s1",
      nodes: {
        s1: {
          en: "Are you asking about a 1+1 / 2+1 deal, or about a free gift?",
          ko: "1+1·2+1 행사 문의이신가요, 아니면 사은품 문의이신가요?",
          choices: [
            {
              meaning: "1+1 / 2+1 행사요",
              enExample: "Is this 1+1? / Buy one get one?",
              next: "s_deal",
            },
            {
              meaning: "사은품·증정품이요",
              enExample: "Do I get a free gift?",
              next: "s_gift",
            },
            {
              meaning: "무슨 뜻인지 모르겠어요",
              enExample: "Sorry?",
              next: "clarify",
            },
          ],
        },
        s_deal: {
          en: "Please wait a moment. I'll confirm which promotion applies to this product.",
          ko: "잠시만 기다려 주세요. 이 제품에 어떤 행사가 적용되는지 확인해 볼게요.",
          hint: "할인율·행사 조건을 추측하지 마세요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        s_gift: {
          en: "Please wait a moment. I'll check the gift-with-purchase conditions for you.",
          ko: "잠시만 기다려 주세요. 사은품 증정 조건을 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
        },
        clarify: FALLBACK.clarify,
        manager: FALLBACK.manager,
        sos: FALLBACK.sos,
      },
    },
    {
      id: "beauty-moisturizer",
      title: "피부 타입·보습 제품 추천",
      icon: "moisture",
      industries: ["beauty"],
      start: "s1",
      nodes: {
        s1: {
          en: "Does your skin usually feel dry, oily, or a bit of both?",
          ko: "피부가 평소에 건조한 편이세요, 유분이 많은 편이세요, 아니면 둘 다인가요?",
          choices: [
            {
              meaning: "건조한 편이래요",
              enExample: "My skin is usually dry.",
              next: "s_texture",
            },
            {
              meaning: "유분이 많은 편이래요",
              enExample: "My skin tends to get oily.",
              next: "s_texture",
            },
            {
              meaning: "유분도 있고 건조한 부분도 있대요",
              enExample: "A bit of both, actually.",
              next: "s_texture",
            },
          ],
        },
        s_texture: {
          en: "Would you prefer something light or a richer cream?",
          ko: "가벼운 제형이 좋으세요, 아니면 좀 더 묵직한 크림이 좋으세요?",
          choices: [
            {
              meaning: "가벼운 제형이 좋대요",
              enExample: "Something light, please.",
              next: "s_light",
            },
            {
              meaning: "좀 더 묵직한 크림이 좋대요",
              enExample: "I'd prefer a richer cream.",
              next: "s_rich",
            },
          ],
        },
        s_light: {
          en: "I can show you some lightweight gel moisturizers.",
          ko: "가벼운 젤 타입 보습제를 보여 드릴게요.",
          endStatus: "done",
        },
        s_rich: {
          en: "I can show you some creams with a richer texture.",
          ko: "좀 더 묵직한 제형의 크림을 보여 드릴게요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    {
      id: "beauty-shade-match",
      title: "파운데이션 색상 비교",
      icon: "shades",
      industries: ["beauty"],
      start: "s1",
      nodes: {
        s1: {
          en: "Let's compare these two shades side by side.",
          ko: "두 색상을 나란히 비교해 볼게요.",
          choices: [
            {
              meaning: "한 색상이 조금 어둡대요",
              enExample: "This one looks a bit dark on me.",
              next: "s_lighter",
            },
            {
              meaning: "한 색상이 잘 맞는 것 같대요",
              enExample: "I think this shade looks close.",
              next: "s_confirm",
            },
          ],
        },
        s_lighter: {
          en: "Let's try the next lighter shade.",
          ko: "한 단계 밝은 색상을 비교해 볼게요.",
          endStatus: "done",
        },
        s_confirm: {
          en: "If you'd like, we can compare it with one more shade.",
          ko: "원하시면 다른 색상 하나와 더 비교해 볼 수 있어요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
    {
      id: "beauty-fragrance",
      title: "무향·향료 확인",
      icon: "fragrance",
      industries: ["beauty"],
      start: "s1",
      nodes: {
        s1: {
          en: "Would you prefer a product with no added fragrance or something with a light scent?",
          ko: "향료가 첨가되지 않은 제품이 좋으세요, 아니면 향이 약한 제품도 괜찮으세요?",
          choices: [
            {
              meaning: "향료가 없는 제품을 원하세요",
              enExample: "I'd prefer something with no added fragrance.",
              next: "s_label",
            },
            {
              meaning: "향이 약하면 괜찮대요",
              enExample: "A light scent is fine.",
              next: "s_light",
            },
          ],
        },
        s_label: {
          en: "Let's check the ingredient list for added fragrance.",
          ko: "향료가 들어 있는지 성분표에서 확인해 볼게요.",
          endStatus: "need_check",
          endLabel: "추가 확인 필요",
          checkResults: [
            { meaning: "향료 무첨가 표시가 있어요", next: "s_no_added" },
            { meaning: "향료가 들어 있어요", next: "s_has_fragrance" },
            { meaning: "표시만으로는 알기 어려워요", next: "s_unclear" },
          ],
        },
        s_light: {
          en: "I can show you a few products with a lighter scent.",
          ko: "향이 좀 더 은은한 제품을 몇 가지 보여 드릴게요.",
          endStatus: "done",
        },
        s_no_added: {
          en: "The label says it has no added fragrance.",
          ko: "제품에 향료가 첨가되지 않았다고 표시돼 있어요.",
          endStatus: "done",
        },
        s_has_fragrance: {
          en: "This one contains fragrance. I can help you find a fragrance-free option.",
          ko: "이 제품에는 향료가 들어 있어요. 향료가 없는 다른 제품을 찾아 드릴게요.",
          endStatus: "done",
        },
        s_unclear: {
          en: "I can't tell from this label whether it contains added fragrance.",
          ko: "이 제품의 표시만으로는 향료가 들어 있는지 확인하기 어려워요.",
          endStatus: "done",
        },
        ...FALLBACK,
      },
    },
  ];

  function getIndustry(id) {
    return INDUSTRIES.find((i) => i.id === id) || null;
  }

  function situationsForIndustry(industryId) {
    const common = SITUATIONS.filter((s) => s.industries.includes("all"));
    const specific = SITUATIONS.filter(
      (s) => !s.industries.includes("all") && s.industries.includes(industryId)
    );
    return { common, specific };
  }

  function getSituation(id) {
    return SITUATIONS.find((s) => s.id === id) || null;
  }

  // Keep the original question across multiple requests for clarification.
  function guestReplyChoices(sit, nodeId, history) {
    const choices = sit.nodes[nodeId].choices || [];
    if (nodeId !== "clarify" && nodeId !== "sos") return choices;
    const origin = history.slice().reverse().find(id => id !== "clarify" && id !== "sos") || sit.start;
    const answers = (sit.nodes[origin]?.choices || []).filter(choice =>
      choice.next !== "clarify" && choice.next !== "sos"
    );
    const options = [];
    for (const choice of choices) {
      if (choice.next === "__back__") {
        if (sit.afterRepeat || !answers.length) {
          options.push({ ...choice, next: sit.afterRepeat || origin });
        } else {
          options.push(...answers);
        }
      } else if (!options.some(option => option.next === choice.next)) {
        options.push(choice);
      }
    }
    return options;
  }
  function getNodePhrase(node, industryId, slots) {
    if (!node) return { en: "", ko: "", incomplete: false };

    let en = "";
    let ko = "";

    if (node.enSlot || node.enFallback) {
      const slotted = applySlots(node.enSlot || "", slots);
      if (node.enSlot && !hasEmptySlots(node.enSlot, slots) && slotted) {
        en = slotted;
      } else {
        en = node.enFallback || resolveText(node.en, industryId);
      }
    } else {
      en = resolveText(node.en, industryId);
      en = applySlots(en, slots);
    }

    if (node.koSlot || node.koFallback) {
      const slotted = applySlots(node.koSlot || "", slots);
      if (node.koSlot && !hasEmptySlots(node.koSlot, slots) && slotted) {
        ko = slotted;
      } else {
        ko = node.koFallback || resolveText(node.ko, industryId);
      }
    } else {
      ko = resolveText(node.ko, industryId);
      ko = applySlots(ko, slots);
    }

    const incomplete =
      hasEmptySlots(resolveText(node.en, industryId) || node.enSlot || "", slots) ||
      (node.enSlot && hasEmptySlots(node.enSlot, slots) && !node.enFallback);

    // If still has {{}} after apply, treat as incomplete for guest/TTS
    const hasBrackets = /\{\{\w+\}\}/.test(en);
    return {
      en: hasBrackets ? (node.enFallback || "I'll confirm and get back to you.") : en,
      ko: hasBrackets ? (node.koFallback || "확인 후 안내해 드릴게요.") : ko,
      incomplete: hasBrackets || (incomplete && !node.enFallback),
      rawIncomplete: hasBrackets,
    };
  }

  // Match common guest requests to existing staff expressions.
  const GUEST_REQUESTS = {
    cafe: [
      [/\b(?<topping>whip(?:ped)? cream|caramel drizzle|chocolate drizzle|chocolate chips|sprinkles|cream)\b/, "cafe-options", "s_topping"],
      [/\b(?:own cup|this cup|my cup|reusable cup)\b/, "cafe-reusable-cup", "s1"],
      [/(?<!\bnot )(?<!\bdon\x27t )\b(?:make|do) (?:it|this|that|(?:my|the|this|that) (?:drink|(?:iced |hot )?(?:coffee|latte|americano|tea))) (?<temperature>iced|hot|cold)\b(?! brew\b)(?: with (?<milk>(?:oat|soy|almond|regular) milk)\b)?/, "cafe-order-change", "s_check"],
      [/\b(?:get|have) (?:it|that|my drink|an?) (?<temperature>iced|hot|cold)(?: one)? instead\b/, "cafe-order-change", "s_check"],
      [/(?<!\bnot )(?<!\bdon\x27t )\b(?:change|switch|swap) (?:(?!(?:and|or|but)\b)[a-z]+ ){0,5}(?:to|for) (?<temperature>iced|hot|cold)\b(?=[.!?,;]|$| (?:instead|please|and|or|but|with)\b)/, "cafe-order-change", "s_check"],
      [/(?<!\bnot )(?<!\bdon\x27t )\b(?:change|switch|swap) (?:(?!(?:and|or|but)\b)[a-z]+ ){0,5}(?:to|for|with) (?<milk>(?:oat|soy|almond|regular) milk)\b/, "cafe-order-change", "s_check"],
      [/\b(?<milk>(?:oat|soy|almond|regular) milk) instead\b/, "cafe-order-change", "s_check"],
      [/(?<!\bnot )(?<!\bdon\x27t )\b(?:change|switch|swap) (?:(?:my|the|this|that) )?(?:order|drink|milk|latte|coffee|size|temperature)\b/, "cafe-order-change", "s_check"],
      [/\b(?:pick(?:ing)? up|is my (?:drink|order) ready|order (?:number|no\.?))\b/, "cafe-pickup", "s1"],
      [/\b(?:to[- ]go|takeaway|take away|takeout|take out|take (?:it|that|this) with me|(?:get|have|take|make) (?:it|that|this) (?:togo|too go|two go))\b/, "cafe-here-or-go", "s2_go"],
      [/\b(?:for here|dine in|eat in)\b/, "cafe-here-or-go", "s2_here"],
      [/\b(?:tumbler|keep cup|reusable bottle)\b/, "cafe-reusable-cup", "s1"],
      [/\b(?:hot|iced),? please\b/, "cafe-options", "s2_size"],
      [/\b(?:small|regular|medium|large|grande|venti),? please\b/, "cafe-options", "s3"],
      [/\b(?:oat milk|soy milk|almond milk|less sweet)\b/, "cafe-options", "s3"],
      [/\bkeep it as it is\b/, "cafe-order-change", "s_keep"],
      [/\bregular cup is fine\b/, "cafe-reusable-cup", "s_regular"],
    ],
    convenience: [
      [/\b(?:transit|transport|subway|bus|t[- ]?money) card\b/, "cvs-transit-top-up", "s1"],
      [/\b(?:heat (?:this|it|my|the)(?: \w+){0,3} up|warm(?: \w+){0,3} up|microwave (?:this|it|my|the)|use the microwave)\b/, "cvs-heat-food", "s_help"],
      [/\b(?:bigger|larger) bag\b/, "cvs-bag", "s_large"],
      [/\b(?:bag costs?|cost of (?:a |the )?bag|how much (?:is|are) (?:a |the )?bags?)\b/, "cvs-bag", "s_price"],
      [/\b(?:can i (?:get|have)|could i (?:get|have)|i need|do you have) (?:a |the )?(?:plastic |shopping )?bag\b/, "cvs-bag", "s_price"],
      [/\b(?:on sale|discount|coupon|buy one get one|two for one)\b/, "cvs-promo", "s1"],
      [/\b(?:where(?: is|'s| are| can i find)|which aisle|looking for)\b/, "cvs-location", "s2"],
      [/\bin stock\b/, "cvs-location", "s_out"],
      [/\bmy own bag\b/, "cvs-bag", "s_own"],
      [/\bphone\b.*\b(?:transit|t[- ]?money) card\b|\b(?:transit|t[- ]?money) card\b.*\bphone\b/, "cvs-transit-top-up", "s_phone"],
    ],
    restaurant: [
      [/\b(?:allerg(?:y|ies|ic)|contain (?:nuts|peanuts|dairy)|ingredients)\b/, "rest-order", "s_allergy"],
      [/\b(?:not yet|need a minute|still (?:looking|deciding))\b/, "rest-order", "s_wait"],
      [/\b(?:i'd like|i would like|i'll have|can i (?:get|order)|could (?:i|we) (?:get|have|order)|we'll have|ready to order|just the (?!(?:bill|check|box|manager)\b)\w+)\b(?!\s+(?:a |the |to )?(?:refund|cancel|exchange|bill|check|box|manager|table|seat)\b)/, "rest-order", "s3"],
      [/\bcould (?:we|i) also (?:get|have)\b/, "rest-order", "s_add"],
      [/\b(?:not too spicy|less spicy|no onions|that(?:'s| is) everything)\b/, "rest-order", "s3"],
      [/\bno special requests\b/, "rest-order", "s_extra"],
      [/\b(?:(?:pay|settle up) (?:separately|individually)|each pay for (?:our|their) own|split (?:the |our |this )?(?:bill|check)|separate (?:checks|bills))\b|(?:^|[.!?] *)separately,? please\b/, "rest-split-bill", "s_how"],
      [/\b(?:get (?:the |our )?(?:bill|check)|pay now|check,? please|bill,? please|(?:have|get|like) the (?:bill|check))\b/, "rest-split-bill", "s1"],
      [/\btogether,? please\b/, "rest-split-bill", "s_together"],
      [/\b(?:split it evenly|pay for what (?:we|i) each ordered)\b/, "rest-split-bill", "s_check"],
      [/\b(?:still waiting for|missing (?:one |a )?(?:dish|meal|order)|never (?:came|arrived)|hasn\x27t (?:come|arrived))\b/, "rest-missing-dish", "s1"],
      [/\bcheck what (?:we|i) ordered\b/, "rest-missing-dish", "s_order"],
      [/\b(?:leftovers|take the rest home|take (?:this|these) home|box (?:up|(?:it|this|that) up)|pack (?:up )?(?:the rest|what(?:'s| is) left)|pack (?:it|this|that) up)\b/, "rest-leftovers", "s_pack"],
      [/\b(?:(?:a |the )?(?:to[- ]go |takeout )?box|container)\b/, "rest-leftovers", "s_box"],
      [/\b(?:table for|reservation for|party of (?:\d+|two|three|four|five|six|seven|eight)|we(?:'re| are) (?:\d+|two|three|four|five|six|seven|eight)|(?:\d+|two|three|four|five|six|seven|eight) (?:people|persons|of us)|(?:two|three|four|five|six|seven|eight), please|how long (?:is|will) the wait)\b/, "rest-seating", "s2"],
    ],
    beauty: [
      [/\bwhat (?:is|does) tax.free\b/, "beauty-taxfree", "s_explain"],
      [/\b(?:tax.free|tax refund|vat refund)\b/, "beauty-taxfree", "s2"],
      [/\bregular payment\b/, "beauty-taxfree", "s_regular"],
      [/\bhere(?:'s| is) my passport\b/, "beauty-taxfree", "s3"],
      [/\b(?:don(?:'t| not) have my passport|no passport)\b/, "beauty-taxfree", "s_no_pass"],
      [/\b(?:fragrance.free|no added fragrance|without fragrance|unscented|no scent|(?:have|has) (?:a |any )?fragrance)\b/, "beauty-fragrance", "s_label"],
      [/\blight scent\b/, "beauty-fragrance", "s_light"],
      [/\b(?:tester|try (?:this|it) on)\b/, "beauty-tester", "s_tester"],
      [/\b(?:samples?)\b/, "beauty-tester", "s_sample"],
      [/\b(?:in stock|out of stock|sold out|still have this)\b/, "beauty-stock", "s1"],
      [/\bother (?:stores|branches|shops)\b/, "beauty-stock", "s_branch"],
      [/\b(?:too dark|a bit dark|looks dark)\b/, "beauty-shade-match", "s_lighter"],
      [/\b(?:compare (?:two |these )?shades|which shade|foundation shade|my shade|too light|a bit light|shades?)\b/, "beauty-shade-match", "s1"],
      [/\b(?:buy one get one|bogo|1\+1|2\+1)\b/, "beauty-promo", "s_deal"],
      [/\b(?:free gift|gift with purchase)\b/, "beauty-promo", "s_gift"],
      [/\b(?:dry skin|skin (?:is|feels) (?:really |very |so |usually )?dry|oily skin|skin (?:is|gets) (?:really |very )?oily|tends to get oily|combination skin|a bit of both)\b/, "beauty-moisturizer", "s_texture"],
      [/\bmoisturi[sz]ers?\b/, "beauty-moisturizer", "s1"],
      [/\bsomething light\b/, "beauty-moisturizer", "s_light"],
      [/\bricher cream\b/, "beauty-moisturizer", "s_rich"],
      [/\b(?:face masks?|sheet masks?)\b/, "beauty-location", "s_mask"],
      [/\b(?:lipstick|mascara|makeup|foundation)\b/, "beauty-location", "s_makeup"],
      [/\b(?:skincare|sunscreen|serum|face cream|face wash)\b/, "beauty-location", "s_skin"],
      [/\b(?:where(?: is|'s| are| can i find)|looking for)\b/, "beauty-location", "s1"],
    ],
    all: [
      [/\b(?:refund|return this|exchange|i(?:'d| would) like to cancel|cancel (?:my|the) (?:order|this))\b/, "common-refund", "s2_check"],
      [/\b(?:card (?:was |got )?(?:declined|rejected)|payment (?:failed|didn\x27t go through)|card (?:didn\x27t|did not) work)\b/, "common-payment", "s1"],
      [/\b(?:pay (?:in |with )?cash|cash is fine|i(?:'ll| will) pay cash)\b/, "common-payment", "s2_cash"],
      [/\b(?:another card|different card|try (?:my |another )?card again)\b/, "common-payment", "s2_card"],
      [/\bcancel,? please\b/, "common-payment", "s2_cancel"],
      [/\b(?:sold out|out of stock|isn\x27t available|not available|don\x27t have (?:any|this|that|it)|unavailable)\b/, "common-unavailable", "s1"],
      [/\bwhat else do you have\b/, "common-unavailable", "s2_alt"],
      [/\bcheck again\b/, "common-unavailable", "manager"],
      [/\bhow long will it take\b/, "common-wait", "s_wait"],
      [/\b(?:can i (?:see|talk to|speak (?:to|with)) (?:a |the )?manager|speak (?:to|with) (?:a |the )?manager|talk to (?:a |the )?manager|manager, please)\b/, "common-wait", "manager"],
    ],
  };

  const DRINK_TEMPERATURES = { iced: "아이스", hot: "따뜻하게", cold: "차갑게" };
  const DRINK_NAMES = {
    "hot chocolate": "핫초콜릿",
    "flat white": "플랫 화이트",
    "cold brew": "콜드브루",
    cappuccino: "카푸치노",
    latte: "라테",
    americano: "아메리카노",
    espresso: "에스프레소",
    macchiato: "마키아토",
    mocha: "모카",
    smoothie: "스무디",
    coffee: "커피",
    cocoa: "코코아",
    tea: "티",
    ade: "에이드",
  };
  const DRINK_SIZES = { small: "스몰", tall: "톨", regular: "레귤러", medium: "미디엄", large: "라지", grande: "그란데", venti: "벤티" };
  const DRINK_EXTRAS = {
    "extra-shot": ["an extra shot", "샷 추가"],
    "half-sugar": ["half the sugar", "당도 절반"],
    "less-sugar": ["less sugar", "당도를 낮춰서"],
    "no-sugar": ["no sugar", "당도 없이"],
    decaf: ["decaf", "디카페인으로"],
    "oat-milk": ["oat milk", "오트밀크"],
    "soy-milk": ["soy milk", "두유"],
    "almond-milk": ["almond milk", "아몬드 밀크"],
  };
  const DRINK_MILKS = { "oat milk": "오트밀크", "soy milk": "두유", "almond milk": "아몬드 밀크", "regular milk": "일반 우유" };

  const DRINK_TOPPINGS = {
    "whipped cream": "휘핑크림",
    cream: "크림",
    "caramel drizzle": "캐러멜 드리즐",
    "chocolate drizzle": "초콜릿 드리즐",
    "chocolate chips": "초콜릿 칩",
    sprinkles: "스프링클",
  };

  function filterCafeToppingRequests(text, matches) {
    let previousTopping;
    return matches.filter((match) => {
      const spokenTopping = match.detail?.topping;
      if (!spokenTopping) return true;

      const prefix = text.slice(0, match.position).split(/[.,!?;]|\bbut\b/).at(-1);
      const tail = text.slice(match.end);
      const omit = /\b(?:no|not|without|hold|skip|omit|remove|less|instead of|rather than)\s+(?:(?:any|the|extra|more|some|a little)\s+)*$/.test(prefix);
      const decline = /\b(?:don't|do not|didn't|did not|never|not)\s+(?:really\s+)?(?:want|need|add|include|like|have|get|put|make|with)\b/.test(prefix);
      const asksWhatIsIncluded = /\b(?:come|comes|came|made|served)\s+with\s+(?:(?:any|some|extra)\s+)*$/.test(prefix) ||
        /^\s*(?:do|does|did)\b.*\b(?:have|include|contain)\s+(?:(?:any|some|extra)\s+)*$/.test(prefix) ||
        /^\s*(?:is|are)\s+there\s+(?:(?:any|some|extra|more)\s+)*$/.test(prefix);
      if (omit || decline || asksWhatIsIncluded) return false;

      const extra = /\b(?:extra|more|additional)\s+$/.test(prefix);
      const add = /\b(?:with|add|include|want|like|have|get|put)\s+(?:(?:some|a little|a bit of)\s+)*$/.test(prefix);
      const standalone = !prefix.trim() && /^\s*(?:on top\b|,?\s*please\b)/.test(tail);
      const joined = previousTopping && /^\s*,?\s*and\s+$/.test(text.slice(previousTopping.end, match.position));
      if (!extra && !add && !standalone && !joined) return false;

      const previousName = previousTopping?.detail.topping;
      const topping = spokenTopping === "whip cream" || (spokenTopping === "cream" && extra && previousName === "whipped cream")
        ? "whipped cream"
        : spokenTopping;
      match.detail = { topping, extra };
      previousTopping = match;
      return true;
    });
  }

  function cafeToppingPhrase(phrase, { topping, extra }) {
    if (!topping) return phrase;
    return {
      ...phrase,
      en: "Let me check if we can add " + (extra ? "extra " : "") + topping + " to your drink.",
      ko: DRINK_TOPPINGS[topping] + (extra ? " 더 넣어 드릴" : " 추가해 드릴") + " 수 있는지 확인해 볼게요.",
    };
  }

  function cafeChangeOptions(details) {
    const temperatures = new Set(details.map((detail) => detail.temperature).filter(Boolean));
    const milks = new Set(details.map((detail) => detail.milk).filter(Boolean));
    if (temperatures.size > 1 || milks.size > 1) return {};
    const [temperature] = temperatures;
    const [milk] = milks;
    return { temperature, milk };
  }

  function cafeChangePhrase(phrase, { temperature, milk }) {
    if (!temperature && !milk) return phrase;
    const options = [temperature, milk && "with " + milk].filter(Boolean).join(" ");
    const en = "I'll check if we can still make your drink " + options + ".";
    const milkChange = milk ? DRINK_MILKS[milk] + "를 넣을" : "";
    const temperatureChange = temperature === "iced" ? "아이스로" : DRINK_TEMPERATURES[temperature];
    const ko = temperatureChange
      ? "음료를 " + temperatureChange + (milkChange ? " 바꾸고 " + milkChange : " 바꿀") + " 수 있는지 확인해 볼게요."
      : "음료에 " + milkChange + " 수 있는지 확인해 볼게요.";
    return { ...phrase, en, ko };
  }

  function canonicalDrink(name) {
    return name.replace(/s$/, "").replace(/ie$/, "y");
  }

  function detectCafeDrinkOrder(text) {
    const pattern = new RegExp("\\b(?<drink>" + Object.keys(DRINK_NAMES).join("|") + ")s?\\b", "g");
    const found = Array.from(text.matchAll(pattern)).find((match) => {
      const prefix = text.slice(Math.max(0, match.index - 40), match.index);
      return !/\b(?:no|not|without|don't|do not)\b[^.]{0,30}$/.test(prefix);
    });
    if (!found) return null;
    const drink = Object.hasOwn(DRINK_NAMES, found.groups.drink) ? found.groups.drink : canonicalDrink(found.groups.drink);
    if (!Object.hasOwn(DRINK_NAMES, drink)) return null;
    const temperature = drink === "cold brew" ? "iced" : text.match(/\b(hot|iced|cold)\b/)?.[1];
    const size = text.match(/\b(small|tall|regular|medium|large|grande|venti)\b/)?.[1];
    const extraEn = [];
    const extraKo = [];
    const extras = [
      [/\b(?:extra|double|additional) shots?\b/, "extra-shot"],
      [/\bhalf (?:the )?sugar\b/, "half-sugar"],
      [/\b(?:less sugar|less sweet|not too sweet)\b/, "less-sugar"],
      [/\b(?:no sugar|sugar[ -]?free|unsweetened)\b/, "no-sugar"],
      [/\bdecaf(?:feinated)?\b/, "decaf"],
      [/\boat milk\b/, "oat-milk"],
      [/\bsoy milk\b/, "soy-milk"],
      [/\balmond milk\b/, "almond-milk"],
    ];
    for (const [extraPattern, id] of extras) {
      if (!extraPattern.test(text)) continue;
      extraEn.push(DRINK_EXTRAS[id][0]);
      extraKo.push(DRINK_EXTRAS[id][1]);
    }
    const knownTemperature = Boolean(temperature) || drink === "hot chocolate";
    const ask = !knownTemperature ? "temperature" : !size ? "size" : "confirm";
    return {
      drink,
      temperature: temperature || "",
      size: size || "",
      extraEn,
      extraKo,
      ask,
      position: found.index,
    };
  }

  function cafeDrinkWords(order) {
    const temperature = order.temperature && order.drink !== "hot chocolate" && order.drink !== "cold brew" ? order.temperature : "";
    const englishName = [temperature, order.drink].filter(Boolean).join(" ");
    const english = (order.size ? order.size + " " : "") + englishName;
    const article = /^[aeiou]/.test(english) ? "an" : "a";
    const extra = order.extraEn.length
      ? " with " + (order.extraEn.length === 1 ? order.extraEn[0] : order.extraEn.slice(0, -1).join(", ") + " and " + order.extraEn.at(-1))
      : "";
    const namedTemperature = order.drink === "cold brew" || order.drink === "hot chocolate";
    const koreanTemperature = namedTemperature ? "" : order.temperature === "hot" ? "따뜻한" : order.temperature === "iced" || order.temperature === "cold" ? "아이스" : "";
    const korean = [order.size ? DRINK_SIZES[order.size] : "", koreanTemperature, DRINK_NAMES[order.drink]].filter(Boolean).join(" ");
    const koreanExtra = order.extraKo.length ? ", " + order.extraKo.join(", ") : "";
    return { article, english, extra, korean, koreanExtra };
  }

  function koreanParticleRo(text) {
    const last = [...text].at(-1) || "";
    const code = last.codePointAt(0);
    if (code < 0xac00 || code > 0xd7a3) return "로";
    const batchim = (code - 0xac00) % 28;
    return batchim === 0 || batchim === 8 ? "로" : "으로";
  }

  function cafeOrderPhrase(order) {
    const words = cafeDrinkWords(order);
    const orderKo = words.korean + words.koreanExtra;
    if (order.ask === "temperature") {
      return {
        en: "Sure. " + words.article[0].toUpperCase() + words.article.slice(1) + " " + words.english + words.extra + ". Would you like that hot or iced?",
        ko: "네. " + orderKo + " 맞으시죠? 뜨겁게 드릴까요, 아이스로 드릴까요?",
      };
    }
    if (order.ask === "size") {
      return {
        en: "Sure. " + words.article[0].toUpperCase() + words.article.slice(1) + " " + words.english + words.extra + ". What size would you like?",
        ko: "네. " + orderKo + koreanParticleRo(orderKo) + " 준비할게요. 사이즈는 어떻게 드릴까요?",
      };
    }
    return {
      en: "Got it. " + words.article[0].toUpperCase() + words.article.slice(1) + " " + words.english + words.extra + ". I'll prepare that for you.",
      ko: "알겠습니다. " + orderKo + koreanParticleRo(orderKo) + " 준비해 드릴게요.",
    };
  }

  function matchGuestRequests(text, rules) {
    return rules.flatMap(([pattern, situationId, nodeId]) =>
      Array.from(text.matchAll(new RegExp(pattern, "g")), (match) => ({
        situationId,
        nodeId,
        position: match.index,
        end: match.index + match[0].length,
        detail: match.groups,
      }))
    );
  }

  function findGuestReplies(transcript, industryId) {
    const text = String(transcript || "").toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ");
    const matched = matchGuestRequests(text, GUEST_REQUESTS[industryId] || []);
    const specific = industryId === "cafe" ? filterCafeToppingRequests(text, matched) : matched;
    const common = matchGuestRequests(text, GUEST_REQUESTS.all).filter((request) =>
      !specific.some((match) => request.position < match.end && match.position < request.end)
    );
    const requests = new Map();
    for (const { situationId, nodeId, position, detail } of [...specific, ...common]) {
      const key = [situationId, nodeId, detail?.topping].filter(Boolean).join("/");
      const request = requests.get(key) || { situationId, nodeId, position, details: [] };
      request.position = Math.min(request.position, position);
      if (detail) request.details.push(detail);
      requests.set(key, request);
    }
    if (requests.has("rest-split-bill/s_how")) requests.delete("rest-split-bill/s1");
    const hasRequest = (situationId, nodeId) => requests.has(situationId + "/" + nodeId);
    if (["s_skin", "s_mask", "s_makeup"].some((nodeId) => hasRequest("beauty-location", nodeId))) {
      requests.delete("beauty-location/s1");
    }
    if (hasRequest("beauty-moisturizer", "s_texture")) requests.delete("beauty-moisturizer/s1");
    if (hasRequest("beauty-taxfree", "s_explain")) requests.delete("beauty-taxfree/s2");
    if (hasRequest("beauty-shade-match", "s_lighter")) requests.delete("beauty-shade-match/s1");
    if (hasRequest("rest-order", "s3") || hasRequest("rest-order", "s_allergy")) requests.delete("rest-order/s_wait");
    if (hasRequest("beauty-stock", "s1") && !/\b(?:where|looking for)\b/.test(text)) {
      ["s1", "s_skin", "s_mask", "s_makeup"].forEach((nodeId) => requests.delete("beauty-location/" + nodeId));
    }
    if (hasRequest("beauty-stock", "s_branch")) requests.delete("beauty-stock/s1");
    if (hasRequest("beauty-shade-match", "s1") || hasRequest("beauty-shade-match", "s_lighter")) {
      requests.delete("beauty-location/s_makeup");
      requests.delete("beauty-location/s1");
    }
    if (hasRequest("beauty-moisturizer", "s_light") || hasRequest("beauty-moisturizer", "s_rich")) {
      requests.delete("beauty-moisturizer/s1");
      requests.delete("beauty-moisturizer/s_texture");
    }
    if (hasRequest("cvs-location", "s2") && /\b(?:where|looking for)\b/.test(text)) {
      requests.delete("cvs-heat-food/s_help");
    }
    if (hasRequest("cvs-transit-top-up", "s_phone")) requests.delete("cvs-transit-top-up/s1");
    if (hasRequest("rest-split-bill", "s_check") || hasRequest("rest-split-bill", "s_together")) {
      requests.delete("rest-split-bill/s1");
      requests.delete("rest-split-bill/s_how");
    }
    if (hasRequest("rest-order", "s_add")) requests.delete("rest-order/s3");
    if (hasRequest("rest-leftovers", "s_pack") && hasRequest("rest-leftovers", "s_box")) {
      requests.delete(/\b(?:box (?:this |it |that )?up|leftovers|take the rest home|take (?:this|these) home)\b/.test(text) ? "rest-leftovers/s_box" : "rest-leftovers/s_pack");
    }
    if (hasRequest("common-refund", "s2_check")) requests.delete("common-payment/s2_cancel");
    if (hasRequest("cafe-order-change", "s_check") || hasRequest("cafe-order-change", "s_keep")) {
      requests.delete("cafe-options/s2_size");
      requests.delete("cafe-options/s3");
      requests.delete("cafe-options/s3_extra");
    }
    if (hasRequest("common-unavailable", "s1")) {
      for (const key of [...requests.keys()]) {
        if (key.startsWith("cafe-options/")) requests.delete(key);
      }
    }
    if (/\b(?:for here|dine in|eat in)\b.*\bor\b.*\b(?:to[- ]go|takeaway)\b|\b(?:to[- ]go|takeaway)\b.*\bor\b.*\b(?:for here|dine in|eat in)\b/.test(text)) {
      requests.delete("cafe-here-or-go/s2_here");
      requests.delete("cafe-here-or-go/s2_go");
    }
    if (industryId === "cafe" && !hasRequest("common-unavailable", "s1") && ![...requests.values()].some((request) => request.situationId === "cafe-order-change" || request.situationId === "cafe-pickup")) {
      const order = detectCafeDrinkOrder(text);
      if (order) {
        const nodeId = order.ask === "temperature" ? "s1" : order.ask === "size" ? "s2_size" : "s3";
        requests.set("cafe-options/" + nodeId + "/order", {
          situationId: "cafe-options",
          nodeId,
          position: order.position,
          details: [order],
        });
        requests.delete("cafe-options/s1");
        requests.delete("cafe-options/s2_size");
        requests.delete("cafe-options/s3");
        requests.delete("cafe-options/s3_extra");
      }
    }
    const ordered = [...requests.values()].sort((first, second) => first.position - second.position);
    return ordered.map(({ situationId, nodeId, details }) => {
      const situation = getSituation(situationId);
      const phrase = getNodePhrase(situation.nodes[nodeId], industryId, {});
      let options = {};
      if (situationId === "cafe-order-change") options = cafeChangeOptions(details);
      if (nodeId === "s_topping") {
        options = { topping: details[0].topping, extra: details.some((detail) => detail.extra) };
      }
      const order = details.find((detail) => detail.drink);
      if (order) options = order;
      const reply = options.drink ? cafeOrderPhrase(options)
        : options.topping ? cafeToppingPhrase(phrase, options)
        : situationId === "cafe-order-change" ? cafeChangePhrase(phrase, options) : phrase;
      return { situationId, nodeId, title: situation.title, options, ...reply };
    });
  }

  function guestRequestLabel(request) {
    if (request.options?.drink && DRINK_NAMES[request.options.drink]) {
      const words = cafeDrinkWords(request.options);
      return "음료 주문 (" + words.korean + words.koreanExtra + ")";
    }
    if (request.situationId === "cafe-order-change") {
      const options = guestPracticeOptionsLabel(request);
      return options ? "음료 변경 (" + options + ")" : "음료 변경";
    }
    if (request.nodeId === "s_topping") {
      const options = guestPracticeOptionsLabel(request);
      return options ? "토핑 추가 (" + options + ")" : "토핑 추가";
    }
    if (request.situationId === "cafe-here-or-go" && request.nodeId === "s2_go") return "포장";
    if (request.situationId === "rest-split-bill" && request.nodeId === "s_how") return "따로 계산";
    if (request.situationId === "rest-leftovers" && request.nodeId === "s_pack") return "남은 음식 포장";
    return request.title;
  }

  function guestPracticeSeed(industryId, request) {
    if (!getIndustry(industryId) || !request) return null;
    const { situationId, nodeId } = request;
    const rules = [...(GUEST_REQUESTS[industryId] || []), ...GUEST_REQUESTS.all];
    const fallback = situationId === "common-clarify" && nodeId === "s1";
    const drinkOrder = situationId === "cafe-options" && request.options?.drink && Object.hasOwn(DRINK_NAMES, request.options.drink);
    if (!fallback && !drinkOrder && !rules.some(([, id, node]) => situationId === id && nodeId === node)) return null;

    // Only predefined options can leave the recognition screen.
    const options = {};
    if (situationId === "cafe-order-change") {
      const { temperature, milk } = request.options || {};
      if (typeof temperature === "string" && Object.hasOwn(DRINK_TEMPERATURES, temperature)) options.temperature = temperature;
      if (typeof milk === "string" && Object.hasOwn(DRINK_MILKS, milk)) options.milk = milk;
    }
    if (drinkOrder) {
      options.drink = request.options.drink;
      if (Object.hasOwn(DRINK_TEMPERATURES, request.options.temperature)) options.temperature = request.options.temperature;
      if (Object.hasOwn(DRINK_SIZES, request.options.size)) options.size = request.options.size;
      options.ask = request.options.ask === "temperature" || request.options.ask === "confirm" ? request.options.ask : "size";
      options.extraEn = (request.options.extraEn || []).filter((extra) => Object.values(DRINK_EXTRAS).some((item) => item[0] === extra));
      options.extraKo = (request.options.extraKo || []).filter((extra) => Object.values(DRINK_EXTRAS).some((item) => item[1] === extra));
    }
    if (situationId === "cafe-options" && nodeId === "s_topping") {
      const { topping, extra } = request.options || {};
      if (typeof topping === "string" && Object.hasOwn(DRINK_TOPPINGS, topping)) {
        options.topping = topping;
        if (extra === true) options.extra = true;
      }
    }
    const combination = getGuestPracticeCombination(industryId, request.options || {});
    if (combination && situationId === combination.primary[0] && nodeId === combination.primary[1]) {
      options[combination.flag] = true;
    }
    return { industryId, situationId, nodeId, options };
  }

  const GUEST_PRACTICE_COMBINATIONS = {
    cafe: {
      id: "cafe-change-and-takeaway",
      title: "음료 변경·포장 요청",
      icon: "takeawayCup",
      primary: ["cafe-order-change", "s_check"],
      secondary: ["cafe-here-or-go", "s2_go"],
      flag: "takeaway",
      defaultOptions: { temperature: "iced" },
      hint: "I’ll check if…",
      hintKo: "음료를 바꿀 수 있는지 확인하겠다고 말하고, 포장 요청도 확인해 주세요.",
      sceneKo: "음료를 주문한 손님이 카운터로 돌아왔어요.",
      guestExtra: { en: "And could I get it to go?", ko: "그리고 포장해 주실 수 있나요?" },
      requests: [
        {
          id: "change", label: "change the drink as requested",
          en: "And could you still change my drink?", ko: "그리고 음료도 바꿔 주실 수 있나요?",
          hintKo: "음료를 바꿀 수 있는지 확인하겠다고 답해 보세요.",
          mentions: /\b(?:chang\w*|switch\w*|swap\w*|iced|cold|hot|milk)\b/i,
        },
        {
          id: "takeaway", label: "make the drink to go",
          en: "And could I get it to go?", ko: "그리고 포장해 주실 수 있나요?",
          hintKo: "음료를 포장으로 준비하겠다고 답해 보세요.",
          mentions: /\b(?:to[- ]go|take[- ]?away|take[- ]?out|take (?:it|that) with)\b/i,
        },
      ],
    },
    restaurant: {
      id: "rest-leftovers-and-split",
      title: "남은 음식 포장·따로 계산",
      icon: "mealAndBill",
      primary: ["rest-leftovers", "s_pack"],
      secondary: ["rest-split-bill", "s_how"],
      flag: "splitBill",
      hint: "I’ll check if we can… / How would you like to…?",
      hintKo: "포장 가능한지 확인하겠다고 말하고, 어떻게 나눠 계산할지 물어보세요.",
      sceneKo: "식사를 마친 손님들이 테이블에 앉아 있어요.",
      guestOpenings: [
        { en: "Could we get a box for the leftovers? And could we pay separately?", ko: "남은 음식을 담을 상자 좀 주실래요? 그리고 따로 계산할 수 있을까요?" },
        { en: "Can we split the check? Oh, and could you box up what's left?", ko: "따로 계산할 수 있을까요? 아, 그리고 남은 음식은 포장해 주실래요?" },
      ],
      requests: [
        {
          id: "pack", label: "pack up the leftover food or provide a container",
          en: "And could we take the leftovers home?", ko: "그리고 남은 음식은 포장할 수 있을까요?",
          hintKo: "남은 음식을 포장할 수 있는지 확인하겠다고 답해 보세요.",
          mentions: /\b(?:pack\w*|box\w*|container\w*|leftovers|take (?:it|them|the rest) home|to[- ]go)\b/i,
        },
        {
          id: "split", label: "let the guests pay separately or ask how to split the bill",
          en: "And could we pay separately?", ko: "그리고 따로 계산할 수 있을까요?",
          hintKo: "따로 계산이 가능한지 알려 주거나, 어떻게 나눌지 물어보세요.",
          mentions: /\b(?:split|separat\w*|individually|each (?:pay|of you)|divid\w*)\b/i,
        },
      ],
      reply: {
        en: "I'll check if we can pack that up for you. How would you like to split the bill?",
        ko: "남은 음식을 포장해 드릴 수 있는지 확인해 볼게요. 계산은 어떻게 나눠 드릴까요?",
      },
    },
  };

  function getGuestPracticeCombination(industryId, options) {
    const combination = GUEST_PRACTICE_COMBINATIONS[industryId];
    if (!combination || (options && options[combination.flag] !== true)) return null;
    return combination;
  }

  function combineGuestRequests(industryId, replies) {
    const combination = getGuestPracticeCombination(industryId);
    if (!combination) return null;
    const parts = [combination.primary, combination.secondary].map(([situationId, nodeId]) =>
      replies.find((reply) => reply.situationId === situationId && reply.nodeId === nodeId)
    );
    if (parts.some((part) => !part)) return null;
    const [primary] = parts;
    const practice = guestPracticeSeed(industryId, {
      ...primary,
      options: { ...primary.options, [combination.flag]: true },
    });
    return { practice, parts, title: combination.title, ...guestPracticePhrase(practice) };
  }

  function guestPracticeTitle(seed) {
    return getGuestPracticeCombination(seed.industryId, seed.options)?.title || getSituation(seed.situationId).title;
  }

  function guestPracticePhrase(seed) {
    const combination = getGuestPracticeCombination(seed.industryId, seed.options);
    if (combination?.reply) return combination.reply;
    const situation = getSituation(seed.situationId);
    const phrase = getNodePhrase(situation.nodes[seed.nodeId], seed.industryId, {});
    if (seed.options?.drink) return cafeOrderPhrase(seed.options);
    if (seed.nodeId === "s_topping") return cafeToppingPhrase(phrase, seed.options);
    if (situation.id !== "cafe-order-change") return phrase;
    const reply = cafeChangePhrase(phrase, seed.options);
    if (!seed.options.takeaway) return reply;
    return {
      ...reply,
      en: reply.en + " I've noted that it's to go.",
      ko: reply.ko + " 포장으로 요청하신 것도 확인했어요.",
    };
  }

  function guestPracticeOptionsLabel(seed) {
    const { temperature, milk, topping, extra } = seed.options;
    if (seed.nodeId === "s_topping" && topping) return DRINK_TOPPINGS[topping] + (extra ? " 더" : "");
    if (seed.situationId === "cafe-order-change") {
      return [DRINK_TEMPERATURES[temperature], DRINK_MILKS[milk]].filter(Boolean).join(" · ");
    }
    const branchLabels = {
      "cafe-here-or-go": { s2_go: "포장" },
      "cvs-bag": { s_large: "큰 봉투", s_price: "봉투 가격" },
      "rest-split-bill": { s_how: "따로 결제", s1: "계산서 요청" },
      "beauty-tester": { s_tester: "테스터", s_sample: "샘플" },
      "common-wait": { s1: "결제 문의", manager: "담당자 요청" },
    };
    return branchLabels[seed.situationId]?.[seed.nodeId] || "";
  }

  return {
    INDUSTRIES,
    SITUATIONS,
    FALLBACK,
    getIndustry,
    situationsForIndustry,
    getSituation,
    resolveText,
    getNodePhrase,
    guestReplyChoices,
    findGuestReplies,
    guestRequestLabel,
    guestPracticeSeed,
    combineGuestRequests,
    getGuestPracticeCombination,
    guestPracticeTitle,
    guestPracticePhrase,
    guestPracticeOptionsLabel,
    applySlots,
    hasEmptySlots,
  };
})();
