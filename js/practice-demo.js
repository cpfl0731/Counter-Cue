/**
 * Practice engine — prepared opening with AI follow-up, plus optional scripted practice.
 * - Multiple guest-line variants per scenario
 * - Saved work situations → playable practice from situation data
 * - Score answers: good / ok / bad (shown under staff bubble in UI)
 */
window.OOS_PRACTICE = (function () {
  const ENGINE = "demo";

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokens(s) {
    return normalize(s).split(" ").filter((w) => w.length > 1);
  }

  function jaccard(a, b) {
    const A = new Set(tokens(a));
    const B = new Set(tokens(b));
    if (!A.size || !B.size) return 0;
    let inter = 0;
    A.forEach((t) => {
      if (B.has(t)) inter++;
    });
    return inter / (A.size + B.size - inter);
  }

  /** Rule-based grading against example answers */
  function evaluateAnswer(userText, exampleAnswers) {
    const examples = exampleAnswers || [];
    const bestExample = examples[0] || "I'm sorry, could you wait a moment while I check?";
    const raw = String(userText || "").trim();
    if (!raw) {
      return {
        level: "bad",
        mark: "X",
        text: "답이 비어 있어요. 이렇게 말해 보세요.",
        suggest: bestExample,
      };
    }

    let best = 0;
    let bestEx = bestExample;
    examples.forEach((ex) => {
      const s = jaccard(raw, ex);
      if (s > best) {
        best = s;
        bestEx = ex;
      }
    });

    // Keyword bonus for polite service phrases
    const n = normalize(raw);
    const polite = ["sorry", "please", "would you", "could you", "let me", "i'll", "check", "moment", "available", "instead"];
    const hit = polite.filter((k) => n.includes(k)).length;

    if (best >= 0.45 || (best >= 0.28 && hit >= 2)) {
      return {
        level: "good",
        mark: "O",
        text: "적절한 표현이에요.",
        suggest: null,
      };
    }
    if (best >= 0.18 || hit >= 2) {
      return {
        level: "ok",
        mark: "△",
        text: "괜찮아요. 더 자연스럽게는 이렇게 말해 보세요.",
        suggest: bestEx,
      };
    }
    return {
      level: "bad",
      mark: "X",
      text: "상황에 맞지 않아요. 이렇게 말해 보세요.",
      suggest: bestEx,
    };
  }

  // ——— Cafe unavailable: several guest scripts ———
  const CAFE_UNAVAILABLE_VARIANTS = [
    {
      steps: [
        {
          guest: "Hi, can I get a caramel latte?",
          guestKo: "캐러멜 라테 주문할게요.",
          exampleAnswers: [
            "I'm sorry, that drink isn't available right now. Would you like something else?",
            "Sorry, we're out of caramel latte. Can I suggest another drink?",
          ],
        },
        {
          guest: "Oh no. What else is good?",
          guestKo: "아쉽네요. 다른 추천 있어요?",
          exampleAnswers: [
            "Would you like a vanilla latte or an Americano instead?",
            "Sure — what kind of drink do you usually like?",
          ],
        },
        {
          guest: "Vanilla latte, please. For here.",
          guestKo: "바닐라 라테로 할게요. 매장에서 마실게요.",
          exampleAnswers: [
            "Got it. A vanilla latte for here. I'll prepare that for you.",
            "Okay, vanilla latte for here. Coming right up.",
          ],
        },
      ],
    },
    {
      steps: [
        {
          guest: "I'd like an iced matcha latte, please.",
          guestKo: "아이스 말차 라테 주세요.",
          exampleAnswers: [
            "I'm sorry, matcha isn't available right now. Would you like something else?",
            "Sorry, we're out of matcha. Can I offer another drink?",
          ],
        },
        {
          guest: "Do you have anything similar?",
          guestKo: "비슷한 거 있어요?",
          exampleAnswers: [
            "We have green tea, or I can recommend a latte. What would you like?",
            "Would you like a green tea latte or an Americano instead?",
          ],
        },
        {
          guest: "Green tea latte to go, please.",
          guestKo: "녹차 라테 포장으로 주세요.",
          exampleAnswers: [
            "Sure. A green tea latte to go. I'll get that ready.",
            "Got it — green tea latte to go.",
          ],
        },
      ],
    },
    {
      steps: [
        {
          guest: "Can I order a strawberry smoothie?",
          guestKo: "딸기 스무디 주문할 수 있나요?",
          exampleAnswers: [
            "I'm sorry, that isn't available right now. Would you like something else?",
            "Sorry, we're out of strawberry smoothie. Anything else I can get you?",
          ],
        },
        {
          guest: "I'll just take an iced Americano then.",
          guestKo: "그럼 아이스 아메리카노로 할게요.",
          exampleAnswers: [
            "Sure. One iced Americano. For here or to go?",
            "Got it. An iced Americano — for here or to go?",
          ],
        },
        {
          guest: "To go, please.",
          guestKo: "포장해 주세요.",
          exampleAnswers: [
            "Okay. I'll pack it for you.",
            "Sure, iced Americano to go.",
          ],
        },
      ],
    },
    {
      steps: [
        {
          guest: "One blueberry muffin and a cappuccino, please.",
          guestKo: "블루베리 머핀이랑 카푸치노 주세요.",
          exampleAnswers: [
            "I'm sorry, the blueberry muffin isn't available. Would you like another pastry?",
            "Sorry, we're out of blueberry muffins. Can I suggest something else?",
          ],
        },
        {
          guest: "Just the cappuccino is fine. Hot, please.",
          guestKo: "카푸치노만 뜨겁게 주세요.",
          exampleAnswers: [
            "Sure. One hot cappuccino. For here or to go?",
            "Got it — a hot cappuccino. For here or to go?",
          ],
        },
        {
          guest: "For here.",
          guestKo: "매장에서요.",
          exampleAnswers: [
            "Okay. I'll bring it to you when it's ready.",
            "Got it. One hot cappuccino for here.",
          ],
        },
      ],
    },
  ];

  const BUILTIN = [
    {
      id: "demo-cafe-unavailable",
      situationId: "common-unavailable",
      title: "품절 후 대안 제안 (카페)",
      industryId: "cafe",
      variants: CAFE_UNAVAILABLE_VARIANTS,
    },
  ];

  function resolvePhrase(node, industryId) {
    if (!node) return { en: "", ko: "" };
    const D = window.OOS_DATA;
    if (D && D.getNodePhrase) {
      return D.getNodePhrase(node, industryId || "cafe", {});
    }
    const en = typeof node.en === "string" ? node.en : (node.en && (node.en[industryId] || node.en.default)) || "";
    const ko = typeof node.ko === "string" ? node.ko : (node.ko && (node.ko[industryId] || node.ko.default)) || "";
    return { en, ko };
  }

  /**
   * Local guest openers per situation for practice without the AI server.
   */
  const GUEST_OPENERS = {
    "common-clarify": [
      { en: "Sorry, could you help me for a second?", ko: "죄송한데, 잠깐만요." },
      { en: "Excuse me — I asked something just now.", ko: "저기요, 방금 말씀드렸는데요." },
      { en: "Hi, I think you missed what I said.", ko: "안녕하세요. 제 말 못 들으신 것 같아요." },
    ],
    "common-wait": [
      { en: "Excuse me, is my order ready yet?", ko: "저기요, 제 주문 아직인가요?" },
      { en: "Hi, can someone check this for me?", ko: "안녕하세요. 이거 좀 확인해 주실 수 있나요?" },
      { en: "Sorry, how much longer will this take?", ko: "죄송한데, 얼마나 더 걸려요?" },
    ],
    "common-payment": [
      { en: "My card isn't working. Can I pay another way?", ko: "카드가 안 되네요. 다른 방법으로 결제할 수 있나요?" },
      { en: "Hi, the payment failed just now.", ko: "안녕하세요. 방금 결제가 실패했어요." },
      { en: "Excuse me, do you take cash or another card?", ko: "저기요, 현금이나 다른 카드도 되나요?" },
    ],
    "common-unavailable": [
      { en: "Hi, can I get a caramel latte?", ko: "안녕하세요. 캐러멜 라테 주문할게요." },
      { en: "Excuse me, do you still have this?", ko: "저기요, 이거 아직 있나요?" },
      { en: "Hi, I'd like to order this one, please.", ko: "안녕하세요. 이거로 주문하고 싶어요." },
    ],
    "common-refund": [
      { en: "Hi, I'd like to return this, please.", ko: "안녕하세요. 이거 반품하고 싶어요." },
      { en: "Excuse me, can I get a refund?", ko: "저기요, 환불 가능할까요?" },
      { en: "Sorry, I need to cancel my order.", ko: "죄송한데, 주문 취소하고 싶어요." },
    ],
    "cafe-options": [
      { en: "Hi, I'd like a vanilla latte, please.", ko: "안녕하세요. 바닐라 라테 한 잔 주세요." },
      { en: "Can I get a cappuccino?", ko: "카푸치노 한 잔 주실 수 있나요?" },
      { en: "One mocha, please.", ko: "모카 한 잔 주세요." },
    ],
    "cafe-here-or-go": [
      { en: "Hi, one iced americano, please.", ko: "아이스 아메리카노 하나 주세요." },
      { en: "For here or to go? Oh wait — I'll take it to go.", ko: "매장이요, 포장이요? 아, 포장할게요." },
      { en: "Hi, can I drink this here?", ko: "안녕하세요. 여기서 마셔도 되나요?" },
    ],
    "cafe-pickup": [
      {
        en: "Hi, I'm here to pick up my drink.",
        ko: "안녕하세요. 주문한 음료 받으러 왔어요.",
        guestIntent: "The customer ordered an iced latte and has order number 24. Give the number or drink name if asked.",
        sceneKo: "손님이 픽업대에서 자기 음료가 나왔는지 확인하고 있어요.",
      },
      {
        en: "Excuse me, is my drink ready yet?",
        ko: "저기요, 제 음료 나왔나요?",
        guestIntent: "The customer ordered a hot Americano and cannot find their receipt. If asked for the order number, say so and give the drink name if asked.",
        sceneKo: "손님이 픽업대에서 자기 음료가 나왔는지 확인하고 있어요.",
      },
    ],
    "cafe-order-change": [
      {
        en: "Sorry, can I still change one thing about my order?",
        ko: "죄송한데, 주문한 거 하나만 바꿀 수 있을까요?",
        guestIntent: "The customer already ordered an Americano and wants it iced. Wait for staff to ask what to change before specifying iced.",
        sceneKo: "음료를 주문한 손님이 아직 음료를 받기 전에 카운터로 돌아왔어요.",
      },
      {
        en: "Is it too late to change part of my order?",
        ko: "지금 주문을 조금 바꾸기엔 너무 늦었나요?",
        guestIntent: "The customer ordered an Americano and wants it iced. Wait for staff to ask what is missing or what to change before specifying iced.",
        sceneKo: "음료를 주문한 손님이 아직 음료를 받기 전에 카운터로 돌아왔어요.",
      },
    ],
    "cafe-reusable-cup": [
      {
        en: "Can you make my drink in this cup?",
        ko: "제 음료를 이 컵에 담아 주실 수 있나요?",
        guestIntent: "The customer brought a reusable cup and would like to use it. They are fine with a store cup if their own cup cannot be used.",
        sceneKo: "손님이 음료를 주문하며 개인 컵을 카운터에 올려놓았어요.",
      },
      {
        en: "Is it okay if I use my own cup?",
        ko: "제 개인 컵을 써도 될까요?",
        guestIntent: "The customer wants to use their own cup and can hand it over for staff to check.",
        sceneKo: "손님이 음료를 주문하며 개인 컵을 카운터에 올려놓았어요.",
      },
    ],
    "cvs-location": [
      { en: "Excuse me, where can I find the batteries?", ko: "저기요, 건전지가 어디에 있어요?" },
      { en: "Hi, I'm looking for instant ramen.", ko: "안녕하세요. 라면 어디 있나요?" },
      { en: "Sorry, where is the water aisle?", ko: "죄송한데, 생수 코너가 어디예요?" },
    ],
    "cvs-promo": [
      { en: "Is this on sale? The sign says 1+1.", ko: "이거 세일인가요? 1+1이라고 되어 있어요." },
      { en: "Hi, can I use this coupon?", ko: "안녕하세요. 이 쿠폰 쓸 수 있나요?" },
      { en: "Excuse me, does the discount apply to this?", ko: "저기요, 이것도 할인되나요?" },
    ],
    "cvs-heat-food": [
      {
        en: "Hi, how can I heat this up?",
        ko: "안녕하세요. 이거 어떻게 데우면 돼요?",
        guestIntent: "The customer wants help warming a packaged meal. If staff point to instructions, follow their guidance without asking staff to guess a heating time.",
        sceneKo: "손님이 도시락을 들고 전자레인지가 있는 카운터 쪽으로 왔어요.",
      },
      {
        en: "Can I warm up this lunch box here?",
        ko: "여기서 이 도시락 데울 수 있나요?",
        guestIntent: "The customer would prefer to use the microwave themselves and needs to know where it is.",
        sceneKo: "손님이 도시락을 들고 전자레인지가 있는 카운터 쪽으로 왔어요.",
      },
    ],
    "cvs-bag": [
      {
        en: "Hi, I'd like to pay for these, please.",
        ko: "안녕하세요. 이것들 계산할게요.",
        guestIntent: "The customer needs a bag and would like to know its price if the clerk offers one.",
        sceneKo: "손님이 계산대에 물건을 올려놓고 결제를 준비하고 있어요.",
      },
      {
        en: "That's everything, thanks.",
        ko: "이게 다예요. 감사합니다.",
        guestIntent: "The customer has their own bag. If asked whether they need one, say they brought a bag.",
        sceneKo: "손님이 계산대에 물건을 올려놓고 결제를 준비하고 있어요.",
      },
    ],
    "cvs-transit-top-up": [
      {
        en: "Hi, can I add money to my transit card here?",
        ko: "안녕하세요. 여기서 교통카드 충전할 수 있나요?",
        guestIntent: "The customer has a physical transit card and wants to add 10,000 won. State the amount only if asked.",
        sceneKo: "손님이 계산대에서 교통카드를 충전할 수 있는지 물어봐요.",
      },
      {
        en: "Excuse me, can I top up my transit card?",
        ko: "저기요, 교통카드 충전할 수 있나요?",
        guestIntent: "The customer uses a transit card on their phone and wants to add 5,000 won if the store can top up that card.",
        sceneKo: "손님이 계산대에서 교통카드를 충전할 수 있는지 물어봐요.",
      },
    ],
    "rest-seating": [
      { en: "Hi, table for three, please.", ko: "안녕하세요. 세 명인데요." },
      { en: "Excuse me, how long is the wait?", ko: "저기요, 대기 얼마나 걸려요?" },
      { en: "Hi, do you have a table near the window?", ko: "창가 자리 있나요?" },
    ],
    "rest-order": [
      {
        en: "Hi, we'd like to order, please.",
        ko: "안녕하세요. 주문할게요.",
        guestIntent: "The guest wants the noodles with no special prep. If asked whether they would like anything else, ask for a side of rice. If asked about ingredients or prep, say the noodles are fine as they come.",
      },
      {
        en: "We're ready to order.",
        ko: "주문할게요.",
        guestIntent: "The guest wants pasta and has no special prep requests. If asked before the order goes in whether anything else is needed, say no, thanks.",
      },
    ],
    "rest-split-bill": [
      {
        en: "Could we get the bill, please?",
        ko: "계산서 좀 주시겠어요?",
        guestIntent: "There are two guests who want to split the bill evenly across two cards. Wait for the staff's question before explaining how they want to pay.",
        sceneKo: "식사를 마친 손님들이 계산서를 요청해요.",
      },
      {
        en: "Excuse me, can we pay now?",
        ko: "저기요, 지금 계산할 수 있을까요?",
        guestIntent: "The group wants to pay for what each person ordered. If the restaurant cannot do that, one guest can pay the whole bill.",
        sceneKo: "식사를 마친 손님들이 계산서를 요청해요.",
      },
    ],
    "rest-missing-dish": [
      {
        en: "Excuse me, we're still waiting for one dish.",
        ko: "저기요, 아직 안 나온 메뉴가 하나 있어요.",
        guestIntent: "The table received its noodles but is still waiting for dumplings. Give the dish name when asked and acknowledge a promise to check.",
        sceneKo: "일부 메뉴가 나온 테이블에서 손님이 직원을 부르고 있어요.",
      },
      {
        en: "Hi, I think we're missing something we ordered.",
        ko: "저기요, 주문한 메뉴가 하나 빠진 것 같아요.",
        guestIntent: "A soup the customer ordered hasn't arrived. Give the dish name if the employee asks which dish is missing.",
        sceneKo: "일부 메뉴가 나온 테이블에서 손님이 직원을 부르고 있어요.",
      },
    ],
    "rest-leftovers": [
      {
        en: "Can I take the rest home?",
        ko: "남은 음식 가져가도 될까요?",
        guestIntent: "The customer would like to take home the remaining noodles and is happy to pack them if given a container.",
        sceneKo: "손님이 식사를 마치고 테이블에 남은 음식을 가리켜요.",
      },
      {
        en: "Could we take these leftovers with us?",
        ko: "이 남은 음식 가져가도 될까요?",
        guestIntent: "The customer wants a container for the leftover pizza and can pack it themselves. If asked how they would like it packed, ask for just a box.",
        sceneKo: "손님이 식사를 마치고 테이블에 남은 음식을 가리켜요.",
      },
    ],
    "beauty-location": [
      { en: "Hi, where is the skincare section?", ko: "스킨케어 코너가 어디예요?" },
      { en: "Excuse me, where can I find face masks?", ko: "마스크팩은 어디에 있어요?" },
      { en: "Hi, I'm looking for lipstick.", ko: "립스틱 찾고 있어요." },
    ],
    "beauty-taxfree": [
      { en: "Hi, can I get tax free?", ko: "면세로 구매할 수 있나요?" },
      { en: "Do I need my passport for tax free?", ko: "면세하려면 여권이 필요해요?" },
      { en: "Is this instant refund or later?", ko: "즉시 환급인가요, 사후 면세인가요?" },
    ],
    "beauty-tester": [
      { en: "Can I try a tester for this foundation?", ko: "이 파운데이션 테스터를 써 봐도 되나요?",
        guestIntent: "The customer wants to try this foundation and will clarify the shade if asked.",
        sceneKo: "손님이 파운데이션을 살펴보고 있어요." },
      { en: "Do you have a sample?", ko: "샘플 있나요?",
        guestIntent: "The customer is looking at a lipstick and wants a rose-pink sample. If asked which product or shade, answer the specific question.",
        sceneKo: "손님이 립스틱을 살펴보다가 말을 걸어요." },
      { en: "Is there a tester here?", ko: "여기에 테스터가 있나요?",
        guestIntent: "The customer wants to know where the tester for this product is displayed.",
        sceneKo: "손님이 진열대 가까이에서 문의해요." },
    ],
    "beauty-stock": [
      { en: "Do you have this in stock?", ko: "이거 재고 있나요?" },
      { en: "Is this sold out?", ko: "품절인가요?" },
      { en: "Can you check other stores?", ko: "다른 지점도 확인해 주실래요?" },
    ],
    "beauty-promo": [
      { en: "Is this 1+1?", ko: "이거 1+1인가요?" },
      { en: "Do I get a free gift with this?", ko: "사은품도 받을 수 있나요?" },
      { en: "What's the promotion on this?", ko: "이 제품 행사 뭐예요?" },
    ],
    "beauty-moisturizer": [
      {
        en: "Hi, could you help me choose a moisturizer?",
        ko: "안녕하세요. 보습제 고르는 것 좀 도와주실래요?",
        guestIntent: "The customer has dry skin but wants something light. Mention skin type and texture only when each is asked.",
        sceneKo: "손님이 보습 제품 진열대 앞에서 제품을 고르고 있어요.",
      },
      {
        en: "Which of these moisturizers would you recommend?",
        ko: "이 보습제 중에 어떤 걸 추천하세요?",
        guestIntent: "The customer has combination skin and prefers a richer cream. Answer only the preference or skin type the employee asks about.",
        sceneKo: "손님이 보습 제품 진열대 앞에서 제품을 고르고 있어요.",
      },
    ],
    "beauty-shade-match": [
      {
        en: "I'm not sure which shade suits me.",
        ko: "어떤 색상이 저한테 잘 맞는지 모르겠어요.",
        guestIntent: "The customer is choosing between two foundation shades. They are happy to compare them and think the darker one may be too dark.",
        sceneKo: "손님이 색상이 다른 파운데이션 두 가지를 살펴보고 있어요.",
      },
      {
        en: "Could you help me choose between these two shades?",
        ko: "이 두 색상 중에 고르는 것 좀 도와주실래요?",
        guestIntent: "The customer wants help choosing between two foundation shades and would like to compare them side by side.",
        sceneKo: "손님이 색상이 다른 파운데이션 두 가지를 살펴보고 있어요.",
      },
    ],
    "beauty-fragrance": [
      {
        en: "Does this moisturizer have a scent?",
        ko: "이 보습제는 향이 있나요?",
        guestIntent: "The customer wants a moisturizer with no added fragrance and is happy to check the label.",
        sceneKo: "손님이 스킨케어 제품의 향을 물어봐요.",
      },
      {
        en: "I don't like strong scents. Can you help me find something?",
        ko: "향이 강한 건 별로예요. 제품 고르는 것 좀 도와주실래요?",
        guestIntent: "The customer would consider a light scent and wants to know which products to look at. Answer if asked whether they want no fragrance or a milder scent.",
        sceneKo: "손님이 스킨케어 제품의 향을 물어봐요.",
      },
    ],
  };

  // These broad situations use a consistent customer request when replayed.
  const SAME_REQUEST_OPENINGS = {
    "common-wait": [["Is my order ready yet?", "제 주문 나왔나요?"], ["How much longer for my order?", "제 주문은 얼마나 더 걸려요?"]],
    "common-refund": [["Could I get a refund for this?", "이거 환불받을 수 있나요?"], ["I'd like to get my money back for this, please.", "이거 환불받고 싶어요."]],
    "cafe-here-or-go": [["One iced Americano, please.", "아이스 아메리카노 한 잔 주세요."], ["Could I get an iced Americano?", "아이스 아메리카노 한 잔 주실 수 있나요?"]],
    "cvs-promo": [["Is this part of the sale?", "이것도 할인 대상인가요?"], ["Does the discount apply to this one?", "이 제품도 할인되나요?"]],
    "rest-seating": [["Do you have a table for two?", "두 명 자리 있나요?"], ["Could the two of us sit down now?", "저희 둘 지금 앉을 수 있을까요?"]],
    "rest-split-bill": [["Could we pay separately?", "따로 계산해도 될까요?"], ["Can we get separate checks?", "계산서 따로 받을 수 있나요?"]],
    "beauty-taxfree": [["Can I get a tax refund on this?", "이거 세금 환급을 받을 수 있나요?"], ["Is this eligible for tax-free shopping?", "이거 면세 대상인가요?"]],
    "beauty-tester": [["Can I try this foundation before I buy it?", "이 파운데이션 사기 전에 발라 볼 수 있나요?"], ["Do you have a tester for this foundation?", "이 파운데이션 테스터 있나요?"]],
    "beauty-stock": [["Do you have this in stock?", "이거 재고 있나요?"], ["Is this still available?", "이거 아직 구매할 수 있나요?"]],
    "beauty-promo": [["What’s the deal on this product?", "이 제품에는 어떤 행사가 적용되나요?"], ["Is there a promotion on this item?", "이 제품 행사 중이에요?"]],
    "beauty-fragrance": [["Is this moisturizer fragrance-free?", "이 보습제는 무향인가요?"], ["Does this moisturizer have added fragrance?", "이 보습제에 향료가 들어 있나요?"]],
  };

  const GUEST_OPENERS_FALLBACK = [
    { en: "Excuse me, can you help me with this?", ko: "저기요, 이것 좀 도와주실 수 있나요?" },
    { en: "Hi, I have a quick question.", ko: "안녕하세요. 잠깐 여쭤볼게요." },
    { en: "Sorry, could you check something for me?", ko: "죄송한데, 이것 좀 확인해 주시겠어요?" },
  ];

  const REPLAY_OPENINGS = {
    "cafe-here-or-go/s2_go": [
      { en: "Could I get it to go?", ko: "포장해 주실 수 있나요?" },
      { en: "Can I take this with me?", ko: "이거 가져갈 수 있을까요?" },
    ],
    "cvs-heat-food/s_help": [
      { en: "Could you help me heat this up?", ko: "이거 데우는 것 좀 도와주실래요?" },
      { en: "Can you show me how to warm this up?", ko: "이거 어떻게 데우는지 알려 주실래요?" },
    ],
    "rest-leftovers/s_pack": GUEST_OPENERS["rest-leftovers"],
    "rest-seating/s2": [
      { en: "Do you have a table for two?", ko: "두 명 자리 있나요?" },
      { en: "Could the two of us sit down now?", ko: "저희 둘 지금 앉을 수 있을까요?" },
    ],
    "rest-order/s_allergy": [
      { en: "I’m allergic to peanuts. Does this have any in it?", ko: "땅콩 알레르기가 있는데, 이 음식에 들어 있나요?" },
      { en: "Could you check for peanuts? I’m allergic.", ko: "땅콩이 들어 있는지 확인해 주실래요? 알레르기가 있어요." },
    ],
    "rest-split-bill/s1": [
      { en: "Could we have the bill, please?", ko: "계산서 주시겠어요?" },
      { en: "Can we get the check, please?", ko: "계산서 받을 수 있나요?" },
    ],
    "common-wait/s1": [
      { en: "Can I try a different payment method?", ko: "다른 방법으로 결제할 수 있을까요?" },
      { en: "Is there another way I can pay?", ko: "다른 결제 방법이 있나요?" },
    ],
    "common-wait/manager": [
      { en: "Could I speak to the manager, please?", ko: "담당자와 이야기할 수 있을까요?" },
      { en: "Is there a manager I could talk to?", ko: "제가 이야기할 수 있는 담당자가 있나요?" },
    ],
  };

  function replayOpeners(sit, seed) {
    const { temperature, milk, topping, extra } = seed.options;
    if (topping) {
      const request = (extra ? "extra " : "") + topping;
      const label = window.OOS_DATA.guestPracticeOptionsLabel(seed);
      return [
        { en: "Could you add " + request + " to my drink?", ko: label + " 넣어 주실 수 있나요?" },
        { en: "Can I get my drink with " + request + "?", ko: label + " 넣어서 받을 수 있을까요?" },
      ];
    }
    if (temperature || milk) {
      const options = [temperature, milk && "with " + milk].filter(Boolean).join(" ");
      const label = window.OOS_DATA.guestPracticeOptionsLabel(seed);
      const sceneKo = "음료를 주문한 손님이 아직 음료를 받기 전에 카운터로 돌아왔어요.";
      const guestIntent = "The customer has already ordered a drink. Keep the exact drink change requested in the opening line.";
      return [
        { en: "Could I get my drink " + options + " instead?", ko: "제 음료를 바꿀 수 있을까요? (" + label + ")", sceneKo, guestIntent },
        { en: "Is it too late to make my drink " + options + "?", ko: "지금도 음료를 바꿀 수 있을까요? (" + label + ")", sceneKo, guestIntent },
      ];
    }
    const override = REPLAY_OPENINGS[sit.id + "/" + seed.nodeId];
    if (override) return override;
    if (seed.nodeId === sit.start) return null;
    const lines = Object.values(sit.nodes).flatMap((node) => node.choices || [])
      .filter((choice) => choice.next === seed.nodeId && choice.enExample && !choice.enExample.startsWith("("))
      .map((choice) => ({ en: choice.enExample, ko: choice.meaning }));
    return lines.length ? lines : null;
  }

  const lastOpeningBySituation = new Map();

  function pickGuestOpenerLocal(sit, industryId, seed, combination) {
    const key = JSON.stringify([industryId, sit.id, seed?.nodeId, seed?.options]);
    const sameRequest = SAME_REQUEST_OPENINGS[sit.id]?.map(([en, ko]) => ({ en, ko }));
    let pool = combination?.guestOpenings || (seed && replayOpeners(sit, seed)) || sameRequest || GUEST_OPENERS[sit.id] || GUEST_OPENERS_FALLBACK;
    const extra = combination?.guestExtra;
    if (extra) {
      pool = pool.map((opening) => ({ ...opening, en: opening.en + " " + extra.en, ko: opening.ko + " " + extra.ko }));
    }
    const previous = lastOpeningBySituation.get(key);
    const variants = pool.filter((entry) => entry.en !== previous);
    const opener = pick(variants.length ? variants : pool);
    lastOpeningBySituation.set(key, opener.en);
    return opener;
  }

  /** Build practice from the dialogue tree, including confirmed outcomes when present. */
  function buildFromSituation(sit, industryId, seed) {
    const steps = [];
    let nodeId = seed?.nodeId || sit.start;
    const nodes = Object.values(sit.nodes);
    const maxSteps = nodes.some((node) => node.checkResults?.length) ? nodes.length : (sit.practiceTurns ?? 3);
    const visited = new Set();
    const opener = pickGuestOpenerLocal(sit, industryId, seed);
    let prevGuest = opener.en;
    let prevGuestKo = opener.ko;
    let checkResult = "";

    while (nodeId && sit.nodes[nodeId] && !visited.has(nodeId) && steps.length < maxSteps) {
      visited.add(nodeId);
      const node = sit.nodes[nodeId];
      if (nodeId === "sos" || nodeId === "clarify") break;
      const phrase = seed && !steps.length ? window.OOS_DATA.guestPracticePhrase(seed) : resolvePhrase(node, industryId);
      if (!phrase.en) break;

      const examples = [phrase.en];
      if (node.enFallback) examples.push(node.enFallback);

      steps.push({
        guest: prevGuest,
        guestKo: prevGuestKo,
        opening: steps.length ? null : opener,
        nodeId,
        exampleAnswers: examples,
        ...(checkResult ? { checkResult } : {}),
      });

      const hasCheckResults = Boolean(node.checkResults?.length);
      const choices = (hasCheckResults ? node.checkResults : node.choices || []).filter(
        (c) => c.next && c.next !== "clarify" && c.next !== "sos" && c.next !== "manager" && c.next !== "__back__"
      );
      if (!choices.length) break;
      const ch = pick(choices);
      if (hasCheckResults) {
        checkResult = ch.meaning;
        prevGuest = "Sure, thank you.";
        prevGuestKo = "네, 감사합니다.";
      } else {
        checkResult = "";
        prevGuest = ch.enExample && !String(ch.enExample).startsWith("(") ? ch.enExample : ch.meaning;
        prevGuestKo = ch.meaning;
      }
      nodeId = ch.next;
    }

    if (!steps.length) {
      const phrase = resolvePhrase(sit.nodes[sit.start], industryId);
      steps.push({
        guest: opener.en,
        guestKo: opener.ko,
        opening: opener,
        nodeId: sit.start,
        exampleAnswers: [phrase.en || "Please wait a moment."],
      });
    }
    return steps;
  }

  function getMode() {
    return ENGINE;
  }

  function listSituationsForIndustry(industryId) {
    const D = window.OOS_DATA;
    if (!D || !D.situationsForIndustry) return [];
    const { common, specific } = D.situationsForIndustry(industryId);
    return []
      .concat(common || [], specific || [])
      .map((s) => ({
        id: s.id,
        title: s.title,
        icon: s.icon || "conversation",
        industryId: industryId,
      }));
  }

  /** @deprecated kept for older callers — prefer listSituationsForIndustry */
  function listScenarios(savedPracticeIds) {
    const list = BUILTIN.map((b) => ({
      id: b.id,
      title: b.title,
      demo: true,
      situationId: b.situationId,
      industryId: b.industryId,
    }));
    (savedPracticeIds || []).forEach((s) => {
      if (list.some((x) => x.situationId === s.situationId)) return;
      list.push({
        id: "saved-" + s.situationId,
        title: s.title,
        demo: false,
        situationId: s.situationId,
        industryId: s.industryId === "all" ? null : s.industryId,
        fromSaved: true,
      });
    });
    return list;
  }

  function resolveScenario(scenarioId, industryId, guestPractice) {
    const builtin = BUILTIN.find((b) => b.id === scenarioId);
    if (builtin) {
      const variant = pick(builtin.variants);
      return {
        id: builtin.id,
        situationId: builtin.situationId,
        title: builtin.title,
        industryId: builtin.industryId,
        steps: variant.steps,
      };
    }

    const raw = String(scenarioId || "");
    let sitId = null;
    if (raw.startsWith("saved-") || raw.startsWith("sit-")) {
      sitId = raw.replace(/^(saved-|sit-)/, "");
    } else if (raw) {
      sitId = raw;
    }
    if (!sitId) return null;

    const D = window.OOS_DATA;
    const selection = D?.getGuestPracticeCombination(industryId);
    if (selection?.id === sitId) {
      const [situationId, nodeId] = selection.primary;
      guestPractice = { situationId, nodeId, options: { ...selection.defaultOptions, [selection.flag]: true } };
      sitId = situationId;
    }
    const sit = D && D.getSituation ? D.getSituation(sitId) : null;
    if (!sit) return null;
    const ind =
      industryId ||
      (sit.industries && sit.industries[0] !== "all" ? sit.industries[0] : "cafe");
    const seed = guestPractice?.situationId === sitId ? D.guestPracticeSeed(ind, guestPractice) : null;
    const combination = seed && D.getGuestPracticeCombination(ind, seed.options);
    if (combination) {
      const opening = pickGuestOpenerLocal(sit, ind, seed, combination);
      return {
        id: combination.id,
        situationId: sitId,
        title: combination.title,
        industryId: ind,
        guestPractice: seed,
        sceneKo: combination.sceneKo,
        requests: combination.requests,
        hint: combination.hint,
        hintKo: combination.hintKo,
        steps: [{
          guest: opening.en,
          guestKo: opening.ko,
          opening,
          exampleAnswers: [D.guestPracticePhrase(seed).en],
        }],
      };
    }
    return {
      id: "sit-" + sitId,
      situationId: sitId,
      title: sit.title,
      industryId: ind,
      steps: buildFromSituation(sit, ind, seed),
      ...(seed ? { guestPractice: seed } : {}),
    };
  }

  function makeSession(scenario, inputMode) {
    if (!scenario || !scenario.steps || !scenario.steps.length) {
      return { ok: false, message: "이 연습 상황을 불러올 수 없습니다." };
    }
    const mode = inputMode === "voice" ? "voice" : "text";
    const first = scenario.steps[0];
    return {
      ok: true,
      engine: ENGINE,
      inputMode: mode,
      scenario: scenario,
      sceneKo: scenario.sceneKo,
      stepIndex: 0,
      messages: [
        {
          role: "guest",
          text: first.guest,
          ko: first.guestKo,
        },
      ],
    };
  }

  async function startSession(scenarioId, inputMode, industryId, guestPractice) {
    const scenario = resolveScenario(scenarioId, industryId, guestPractice);
    const demo = makeSession(scenario, inputMode);
    if (!demo.ok) return demo;

    const gemini = window.OOS_GEMINI;
    if (!gemini) return scenario.guestPractice ? demo : { ...demo, needsAi: true };

    const data = window.OOS_DATA;
    const industry = data.getIndustry(scenario.industryId);
    const situation = data.getSituation(scenario.situationId);
    const checkTopics = Object.entries(situation?.nodes || {})
      .filter(([, node]) => node.checkResults?.length)
      .map(([id, node]) => ({
        id,
        task: scenario.guestPractice?.nodeId === id ? scenario.steps[0].exampleAnswers[0] : resolvePhrase(node, scenario.industryId).en,
        results: node.checkResults.map((result) => result.meaning),
      }));
    const first = scenario.steps[0];
    try {
      await gemini.ready();
    } catch {
      return { ...demo, needsAi: true };
    }
    const roleplay = await gemini.startRoleplay({
      industry: industry ? industry.label : scenario.industryId,
      situationKo: scenario.title,
      situationId: scenario.situationId,
      checkTopics,
      requests: scenario.requests,
      opening: {
        guestEn: first.guest,
        guestKo: first.guestKo,
        guestIntent: first.opening?.guestIntent,
        sceneKo: scenario.sceneKo || first.opening?.sceneKo,
      },
    });
    return { ...demo, engine: "ai", roleplayId: roleplay.sessionId, sceneKo: roleplay.sceneKo };
  }

  const PRACTICE_DIRECTIONS = {
    "common-clarify": {
      s1: "손님에게 다시 한 번 말해 달라고 부탁해 보세요.",
      s2: "이해한 내용이 맞는지 되짚어 물어보세요.",
      done: "확인해 줘서 감사하다고 하고 요청을 처리해 드린다고 말해 보세요.",
    },
    "common-wait": { s1: "잠시 기다려 달라고 하고, 확인해 보겠다고 말해 보세요." },
    "common-payment": {
      s1: "결제가 안 됐다고 알리고 다른 카드나 결제 수단을 제안해 보세요.",
      s2_card: "다른 카드로 다시 시도해 달라고 말해 보세요.",
      s2_cash: "현금으로 결제할 수 있다고 안내해 보세요.",
      s2_cancel: "이번 결제 시도를 취소했다고 알려 주세요.",
    },
    "common-unavailable": {
      s1: "지금은 이용할 수 없다고 알리고 다른 선택지를 제안해 보세요.",
      s2_alt: "무엇으로 바꿔 드릴지 물어보세요.",
    },
    "common-refund": {
      s1: "취소·교환·환불이 가능한지 먼저 확인하겠다고 말해 보세요.",
      s2_check: "잠시 기다려 달라고 하고, 매장 규정을 확인하겠다고 말해 보세요.",
    },
    "cafe-options": {
      s1: "뜨겁게 드실지, 아이스로 드실지 물어보세요.",
      s2_size: "어떤 사이즈를 원하시는지 물어보세요.",
      s3: "고르신 옵션대로 준비하겠다고 말해 보세요.",
      s3_extra: "원하시는 추가 옵션을 묻고 가능한지 확인하겠다고 말해 보세요.",
      s_topping: "요청하신 토핑을 넣을 수 있는지 확인하겠다고 말해 보세요.",
      s_topping_yes: "토핑을 추가해 드릴 수 있다고 알려 주세요.",
      s_topping_no: "토핑을 추가하기 어렵다고 알리고 다른 옵션을 물어보세요.",
    },
    "cafe-here-or-go": {
      s1: "매장에서 드실지, 포장해 드릴지 물어보세요.",
      s2_here: "준비되면 자리에 가져다드리겠다고 말해 보세요.",
      s2_go: "포장으로 준비하겠다고 알려 주세요.",
    },
    "cafe-pickup": {
      s1: "주문 번호를 보여 달라고 부탁해 보세요.",
      s_drink: "어떤 음료를 주문하셨는지 물어보세요.",
      s_check: "주문한 음료가 준비됐는지 확인하겠다고 말해 보세요.",
    },
    "cafe-order-change": {
      s1: "주문에서 어떤 부분을 바꾸고 싶은지 물어보세요.",
      s_check: "요청하신 옵션으로 아직 변경할 수 있는지 확인하겠다고 말해 보세요.",
      s_keep: "처음 주문하신 대로 준비하겠다고 말해 보세요.",
    },
    "cafe-reusable-cup": {
      s1: "개인 컵을 잠깐 봐도 되는지 물어보세요.",
      s_check: "그 컵을 사용할 수 있는지 확인하겠다고 말해 보세요.",
      s_regular: "매장 컵으로 준비하겠다고 말해 보세요.",
    },
    "cvs-location": {
      s1: "어떤 상품을 찾으시는지 물어보세요.",
      s2: "상품이 있는 쪽을 가리키며 따라오시라고 안내해 보세요.",
      s_out: "잠시 기다려 달라고 하고, 재고를 확인하겠다고 말해 보세요.",
    },
    "cvs-promo": { s1: "이 상품에 행사가 적용되는지 확인하겠다고 말해 보세요." },
    "cvs-heat-food": {
      s1: "음식을 데우는 데 도움을 드릴지 물어보세요.",
      s_help: "포장에 적힌 데우는 방법부터 확인하겠다고 말해 보세요.",
      s_microwave: "전자레인지 위치를 안내하고 포장의 설명을 따르라고 말해 보세요.",
    },
    "cvs-bag": {
      s1: "봉투가 필요한지 물어보세요.",
      s_price: "봉투 가격을 확인하겠다고 말해 보세요.",
      s_own: "가지고 오신 봉투에 여기서 물건을 담아도 된다고 안내해 보세요.",
      s_large: "더 큰 봉투가 있는지 확인하겠다고 말해 보세요.",
    },
    "cvs-transit-top-up": {
      s1: "교통카드를 보여 달라고 부탁해 보세요.",
      s_amount: "얼마를 충전하실지 물어보세요.",
      s_payment: "어떤 결제 수단으로 충전할 수 있는지 확인하겠다고 말해 보세요.",
      s_phone: "휴대전화의 교통카드를 여기서 충전할 수 있는지 확인하겠다고 말해 보세요.",
    },
    "rest-seating": {
      s1: "일행이 몇 명인지 물어보세요.",
      s2: "잠시 기다려 달라고 하고, 자리가 있는지 확인하겠다고 말해 보세요.",
      s3_seat: "테이블로 안내하며 따라오시라고 말해 보세요.",
      s3_wait: "얼마나 기다려야 하는지 확인하겠다고 말해 보세요.",
    },
    "rest-order": {
      s1: "지금 주문하실 준비가 됐는지 물어보세요.",
      s_wait: "천천히 보시고 준비되면 불러 달라고 말해 보세요.",
      s2: "맵기나 빼야 할 재료 등 요청 사항이 있는지 물어보세요.",
      s_extra: "주문을 마무리하기 전에 더 필요한 게 있는지 물어보세요.",
      s_add: "추가로 요청하신 메뉴를 주문에 넣어 드리겠다고 말해 보세요.",
      s3: "확인한 요청 사항을 반영해 주문을 넣겠다고 말해 보세요.",
      s_allergy: "알려 주셔서 감사하다고 하고, 재료는 주방에 확인하겠다고 말해 보세요.",
    },
    "rest-split-bill": {
      s1: "한 번에 계산할지, 따로 계산할지 물어보세요.",
      s_together: "계산서를 가져다드리겠다고 말해 보세요.",
      s_how: "금액을 똑같이 나눌지, 각자 주문한 것만 계산할지 물어보세요.",
      s_check: "어떤 방식으로 나눠 결제할 수 있는지 확인하겠다고 말해 보세요.",
    },
    "rest-missing-dish": {
      s1: "기다리게 해서 죄송하다고 하고 어떤 음식을 기다리는지 물어보세요.",
      s_check: "주방에 확인하고 알려 드리겠다고 말해 보세요.",
      s_order: "주문 내역부터 확인해 보겠다고 말해 보세요.",
    },
    "rest-leftovers": {
      s1: "어떤 음식을 포장해 가실지 물어보세요.",
      s_pack: "남은 음식을 포장할 수 있는지 확인하겠다고 말해 보세요.",
      s_box: "사용할 수 있는 포장 용기가 있는지 확인하겠다고 말해 보세요.",
    },
    "beauty-location": {
      s1: "스킨케어, 마스크팩, 메이크업 중 무엇을 찾는지 물어보세요.",
      s_skin: "스킨케어 코너로 안내해 보세요.",
      s_mask: "마스크팩이 있는 곳을 안내해 보세요.",
      s_makeup: "메이크업 코너 위치와 진열 분류를 알려 주세요.",
    },
    "beauty-taxfree": {
      s1: "면세 구매를 원하시는지 물어보세요.",
      s2: "여권을 보여 달라고 하고 면세 절차를 확인하겠다고 말해 보세요.",
      s3: "어떤 환급 방식이 적용되는지 확인해 보겠다고 말해 보세요.",
      s_regular: "일반 결제로 진행하겠다고 말해 보세요.",
      s_explain: "여행객이 세금을 환급받을 수 있는 제도라고 짧게 설명해 보세요.",
      s_no_pass: "보통 여권이 필요하다고 알린 뒤 가능한 방법을 확인하겠다고 말해 보세요.",
    },
    "beauty-tester": {
      s1: "매장에서 써 볼 테스터인지 가져갈 샘플인지 물어보세요.",
      s_tester: "테스터가 있는지와 어디에 놓여 있는지 확인하겠다고 말해 보세요.",
      s_sample: "샘플이 있는지 확인하겠다고 말해 보세요.",
    },
    "beauty-stock": {
      s1: "해당 상품의 재고를 확인하겠다고 말해 보세요.",
      s_branch: "다른 지점에 재고가 있는지 확인하겠다고 말해 보세요.",
    },
    "beauty-promo": {
      s1: "묶음 행사인지 증정품인지 어떤 혜택을 물어보는지 확인해 보세요.",
      s_deal: "이 제품에 어떤 행사가 적용되는지 확인하겠다고 말해 보세요.",
      s_gift: "증정품을 받을 수 있는 조건을 확인하겠다고 말해 보세요.",
    },
    "beauty-moisturizer": {
      s1: "피부가 건조한 편인지, 유분이 많은 편인지 물어보세요.",
      s_texture: "가벼운 제형과 좀 더 진한 크림 중 어느 쪽을 선호하는지 물어보세요.",
      s_light: "가벼운 젤 타입 보습제를 보여 드리겠다고 말해 보세요.",
      s_rich: "좀 더 꾸덕한 크림을 보여 드리겠다고 말해 보세요.",
    },
    "beauty-shade-match": {
      s1: "두 가지 색상을 나란히 비교해 보자고 제안해 보세요.",
      s_lighter: "한 단계 밝은 색상을 써 보자고 제안해 보세요.",
      s_confirm: "원하시면 색상을 하나 더 비교해 보자고 말해 보세요.",
    },
    "beauty-fragrance": {
      s1: "향료가 없는 제품과 은은한 향 중 어느 쪽을 원하는지 물어보세요.",
      s_label: "향료가 들어 있는지 성분표를 확인해 보겠다고 말해 보세요.",
      s_light: "향이 은은한 제품을 보여 드리겠다고 말해 보세요.",
    },
  };

  function scenarioDirection(situationId, nodeId) {
    if (nodeId === "manager") return "잠시 기다려 달라고 하고 담당자에게 확인하겠다고 말해 보세요.";
    if (nodeId === "clarify" || nodeId === "sos") return PRACTICE_DIRECTIONS["common-clarify"].s1;
    return PRACTICE_DIRECTIONS[situationId]?.[nodeId];
  }

  function getPracticeHint({ messages, scenario, stepIndex, engine, industryId = scenario?.industryId }) {
    const hasAnswer = messages.some((message) => message.role === "staff");
    if (scenario?.hint && !hasAnswer) return { en: scenario.hint, ko: scenario.hintKo };

    // A scripted example only applies to its own turn. Follow-ups can change direction.
    const useScript = !hasAnswer || (engine !== "ai" && !scenario?.requests);
    const step = useScript ? scenario?.steps[stepIndex] : null;
    if (messages.at(-1)?.role === "check-result") {
      return { en: "I’ve checked, and…", ko: "확인 결과를 바탕으로 가능한지 손님에게 알려 주세요." };
    }

    const guest = messages.findLast((message) => message.role === "guest");
    const match = guest && (!step || (engine === "ai" && !scenario.guestPractice))
      ? window.OOS_DATA.findGuestReplies(guest.text, industryId)[0] : null;
    const contextual = !step || match?.situationId === scenario.situationId ? match : null;
    const proposed = String(guest?.hintKo || "").trim();
    const guestHint = proposed.length <= 80 && /[가-힣]/.test(proposed) && !/[a-z]/i.test(proposed) ? proposed : "";
    const direction = step && scenarioDirection(scenario.situationId, step.nodeId);
    const matchedDirection = contextual && scenarioDirection(contextual.situationId, contextual.nodeId);
    const ko = guestHint || matchedDirection || direction ||
      "손님이 원하는 게 맞는지 확인하거나, 도와드릴 수 있는 다음 행동을 말해 보세요.";

    const opening = (contextual?.en || step?.exampleAnswers?.[0] || "").trim();
    const words = [...opening.matchAll(/[a-z]+(?:['’-][a-z]+)*/gi)];
    // Keep a fragment, even when the prepared answer is very short.
    const last = words[Math.min(2, words.length - 2)];
    let en = "Let me…";
    if (last) en = opening.slice(0, last.index + last[0].length) + "…";
    else if (/확인(?:해 보겠|하겠)다고/.test(ko)) en = "I’ll check…";
    else if (/물어보세요|부탁해 보세요/.test(ko)) en = "Could you…";
    return { en, ko };
  }

  function startScripted(session) {
    return makeSession(session.scenario, session.inputMode);
  }

  async function startFromSituation(situationId, industryId, inputMode, guestPractice) {
    return startSession("sit-" + situationId, inputMode, industryId, guestPractice);
  }

  function submitAnswer(session, userText) {
    const scenario = session.scenario;
    if (scenario.requests) return submitCombinedScript(session, userText);
    const step = scenario.steps[session.stepIndex];
    const messages = session.messages.slice();
    const label = session.inputMode === "voice" ? "나 (음성)" : "나";
    const feedback = {
      level: "example",
      mark: "",
      text: scenario.hint ? "두 요청에 이렇게 답할 수 있어요." : "이 대본에서 연습할 표현",
      suggest: step.exampleAnswers[0],
    };

    messages.push({
      role: "staff",
      text: userText || "(빈 답변)",
      label: label,
      feedback: feedback,
    });

    const nextIndex = session.stepIndex + 1;
    if (nextIndex >= scenario.steps.length) {
      return {
        ...session,
        messages,
        stepIndex: nextIndex,
        done: true,
      };
    }

    const next = scenario.steps[nextIndex];
    messages.push({
      role: "guest",
      text: next.guest,
      ko: next.guestKo,
    });
    if (next.checkResult) messages.push({ role: "check-result", text: next.checkResult });
    return {
      ...session,
      messages,
      stepIndex: nextIndex,
      done: false,
    };
  }

  // The offline fallback offers an example when it cannot judge intent reliably.
  function submitCombinedScript(session, userText) {
    const { scenario } = session;
    const pending = session.pendingRequests || scenario.requests;
    const mentions = pending.filter((request) => request.mentions.test(userText));
    const makesResponse = /\b(?:yes|sure|of course|no problem|can|could|will|i['’]ll|we['’]ll|let me|how|would|sorry|okay)\b/i.test(userText);
    const remaining = makesResponse ? pending.filter((request) => !mentions.includes(request)) : pending;
    const reminder = mentions.length === 1 && remaining.length === 1 ? remaining[0] : null;
    const model = scenario.steps[0].exampleAnswers[0];
    const feedback = reminder
      ? { level: "ok", text: "손님이 남은 요청을 다시 물어봐요." }
      : { level: "example", text: "이 상황에 이렇게 답할 수 있어요.", suggest: normalize(model) !== normalize(userText) ? model : "" };
    const messages = [...session.messages, { role: "staff", text: userText, feedback }];
    if (reminder) messages.push({ role: "guest", text: reminder.en, ko: reminder.ko, hintKo: reminder.hintKo });
    return { ...session, messages, pendingRequests: remaining, done: !reminder };
  }

  function roleplayMessages(userText, reply) {
    const suggestion = String(reply.betterEn || "").trim();
    const level = reply.score === "good" ? "good" : reply.score === "bad" ? "bad" : "ok";
    const messages = [{
      role: "staff",
      text: userText,
      feedback: {
        level,
        mark: level === "good" ? "O" : level === "bad" ? "X" : "△",
        text: reply.tipKo || "피드백을 확인하세요.",
        suggest: level !== "good" && !reply.reasksMissed && normalize(suggestion) !== normalize(userText) ? suggestion : "",
      },
    }];
    const check = { role: "check-result", text: reply.checkResult };
    if (reply.checkResult && reply.reasksMissed) messages.push(check);
    messages.push({ role: "guest", text: reply.guestEn, ko: reply.guestKo, hintKo: reply.hintKo });
    if (reply.checkResult && !reply.reasksMissed) messages.push(check);
    return messages;
  }

  async function submitAnswerAI(session, userText, { deferTurn = false } = {}) {
    const reply = await window.OOS_GEMINI.getFeedback({
      sessionId: session.roleplayId,
      userEnglish: userText,
      inputMode: session.inputMode,
      deferTurn,
    });
    return {
      ...session,
      messages: [...session.messages, ...roleplayMessages(userText, reply)],
      reasksMissed: reply.reasksMissed,
      done: reply.done,
      ...(deferTurn ? { commitTurn: reply.commitTurn } : {}),
    };
  }

  return {
    getMode,
    listScenarios,
    listSituationsForIndustry,
    startSession,
    startFromSituation,
    startScripted,
    getPracticeHint,
    submitAnswer,
    submitAnswerAI,
    roleplayMessages,
    evaluateAnswer,
  };
})();
