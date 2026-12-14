/* =========================
   LUMERIA - GAME LOGIC
========================= */

// ★ 단일 난이도 변수 (과제 난이도 검증용: 이 값만 변경하면 전체 도전 기회/난이도가 즉시 반영됨)
const MAX_TURNS = 15;

// Rule 7번 기준 localStorage 키
const STORAGE_KEY = "lumeria-save";

// 3개 탐험 지역 메타 정보
const AREAS = [
  {
    id: 1,
    code: "AREA 01",
    name: "산호의 해변",
    subtitle: "왕국의 입구",
    difficulty: "쉬움",
    diffClass: "easy",
    description: "기본적인 해양 지식을 활용하는 첫 번째 탐험 지역입니다.",
    levels: [1, 2, 3],
    bonusPearls: 10
  },
  {
    id: 2,
    code: "AREA 02",
    name: "별빛 해파리 숲",
    subtitle: "왕국의 거리",
    difficulty: "보통",
    diffClass: "normal",
    description: "해양 지식의 비교와 응용이 필요한 두 번째 탐험 지역입니다.",
    levels: [4, 5, 6, 7],
    bonusPearls: 10
  },
  {
    id: 3,
    code: "AREA 03",
    name: "심해의 유적",
    subtitle: "왕국의 궁전",
    difficulty: "어려움",
    diffClass: "hard",
    description: "앞선 지식을 바탕으로 판단해야 하는 마지막 심화 탐험입니다.",
    levels: [8, 9, 10],
    bonusPearls: 20
  }
];

// 총 10개 퍼즐 (정답 10개×10 + 지역 보너스 40 = 총 140 진주)
const PUZZLES = [
  // AREA 01 (Lv.1~3: 쉬움)
  {
    level: 1,
    areaId: 1,
    question: "바닷속에서 물고기들이 숨을 쉴 때 사용하는 기관은 무엇일까요?",
    options: ["아가미", "폐", "지느러미", "비늘"],
    answer: 0
  },
  {
    level: 2,
    areaId: 1,
    question: "바닷물이 짠 맛을 내는 주된 이유는 무엇이 녹아 있기 때문일까요?",
    options: ["설탕", "소금(염분)", "산소", "모래"],
    answer: 1
  },
  {
    level: 3,
    areaId: 1,
    question: "바다 생물들의 보금자리가 되며 식물처럼 보이지만 실제로는 동물인 것은?",
    options: ["미역", "다시마", "산호", "김"],
    answer: 2
  },
  // AREA 02 (Lv.4~7: 보통)
  {
    level: 4,
    areaId: 2,
    question: "몸이 투명하고 촉수를 가지며, 어두운 바다에서 스스로 빛을 내기도 하는 생물은?",
    options: ["해파리", "성게", "불가사리", "소라"],
    answer: 0
  },
  {
    level: 5,
    areaId: 2,
    question: "달과 태양의 인력 때문에 바닷물이 주기적으로 들어오고 나가는 현상은?",
    options: ["해류", "조수(밀물과 썰물)", "해일", "수증기"],
    answer: 1
  },
  {
    level: 6,
    areaId: 2,
    question: "어류가 아니라 포유류이기 때문에 물 위로 올라와 숨을 쉬어야 하는 바다 생물은?",
    options: ["상어", "참치", "돌고래", "가오리"],
    answer: 2
  },
  {
    level: 7,
    areaId: 2,
    question: "조개 안에 모래 같은 이물질이 들어왔을 때, 이를 감싸며 만들어지는 보석은?",
    options: ["호박", "진주", "수정", "옥"],
    answer: 1
  },
  // AREA 03 (Lv.8~10: 어려움)
  {
    level: 8,
    areaId: 3,
    question: "햇빛이 거의 닿지 않는 깊은 바다(심해)로 내려갈수록 일어나는 변화로 옳은 것은?",
    options: ["수압이 높아지고 수온이 낮아진다", "수압이 낮아지고 수온이 높아진다", "햇빛이 더 강해진다", "염분이 완전히 사라진다"],
    answer: 0
  },
  {
    level: 9,
    areaId: 3,
    question: "심해 생물들이 먹이를 유인하거나 짝을 찾기 위해 스스로 빛을 내는 현상은?",
    options: ["광합성", "생물 발광", "증발 작용", "적조 현상"],
    answer: 1
  },
  {
    level: 10,
    areaId: 3,
    question: "산호초가 파괴되면 바다 생태계에 미치는 가장 큰 영향은 무엇일까요?",
    options: ["바닷물의 소금이 사라진다", "파도가 완전히 멈춘다", "수많은 해양 생물의 서식지와 먹이 사슬이 무너진다", "달의 인력이 약해진다"],
    answer: 2
  }
];

// 총 6개 꾸미기 아이템 (총 구매 비용 130 진주)
const SHOP_ITEMS = [
  { id: "coral", name: "빛나는 산호", price: 10, zone: "산호 정원", slotId: "slot-coral" },
  { id: "jellyfish", name: "해파리 조명", price: 20, zone: "별빛 거리", slotId: "slot-jellyfish" },
  { id: "pearl_obj", name: "진주 오브제", price: 20, zone: "진주 광장", slotId: "slot-pearl-obj" },
  { id: "flower", name: "바다꽃", price: 25, zone: "산호 정원", slotId: "slot-flower" },
  { id: "crystal", name: "별빛 수정", price: 25, zone: "별빛 거리", slotId: "slot-crystal" },
  { id: "fountain", name: "조개 분수", price: 30, zone: "진주 광장", slotId: "slot-fountain" }
];

function createDefaultState() {
  return {
    level: 1,               // 현재 진행 레벨 (1 ~ 10, 11이면 전체 완료)
    coins: 0,               // 현재 보유 진주
    completedLevels: [],    // 완료한 레벨 목록
    completedAreas: [],     // 완료한 지역 목록
    purchasedItems: [],     // 구매한 장식 목록
    endingCompleted: false, // 최종 엔딩 완료 여부
    turnsUsed: 0,           // 사용한 도전 기회
    muted: false            // 음소거 여부
  };
}

let state = createDefaultState();
let isLocked = false; // 중복 판정 및 연타 방지 락
let isPaused = false;
let audioCtx = null;

// DOM 요소 캐싱
const el = {
  startScreen: document.getElementById("start-screen"),
  gameScreen: document.getElementById("game-screen"),
  endingScreen: document.getElementById("ending-screen"),
  startButton: document.getElementById("start-button"),
  startButtonLabel: document.getElementById("start-button-label"),
  startWelcomeNote: document.getElementById("start-welcome-note"),
  guideButton: document.getElementById("guide-button"),
  hintButton: document.getElementById("hint-button"),

  guideModal: document.getElementById("guide-modal"),
  modalEyebrow: document.getElementById("modal-eyebrow"),
  modalTitle: document.getElementById("modal-title"),
  modalIntro: document.getElementById("modal-intro"),
  modalContent: document.getElementById("modal-content"),

  pauseModal: document.getElementById("pause-modal"),
  failModal: document.getElementById("fail-modal"),
  resetModal: document.getElementById("reset-modal"),

  level: document.getElementById("level"),
  turnsLeft: document.getElementById("turns-left"),
  coins: document.getElementById("coins"),
  decorationCoins: document.getElementById("decoration-coins"),
  areaBadge: document.getElementById("area-badge"),
  statusBanner: document.getElementById("status-banner"),

  // 단독 화면 뷰
  kingdomView: document.getElementById("kingdom-view"),
  puzzleView: document.getElementById("puzzle-view"),

  restorationStatus: document.getElementById("restoration-status"),
  kingdomStage: document.getElementById("kingdom-stage"),
  ownedCount: document.getElementById("owned-count"),
  dotArea1: document.getElementById("dot-area-1"),
  dotArea2: document.getElementById("dot-area-2"),
  dotArea3: document.getElementById("dot-area-3"),

  btnGoExplore: document.getElementById("btn-go-explore"),
  exploreCtaLabel: document.getElementById("explore-cta-label"),
  btnToggleShop: document.getElementById("btn-toggle-shop"),
  shopDrawer: document.getElementById("shop-drawer"),
  shopBadge: document.getElementById("shop-badge"),
  shopList: document.getElementById("shop-list"),

  btnBackKingdom: document.getElementById("btn-back-kingdom"),
  difficultyChip: document.getElementById("difficulty-chip"),
  levelProgressText: document.getElementById("level-progress-text"),
  stageTitle: document.getElementById("stage-title"),
  stageDescription: document.getElementById("stage-description"),
  questionNumber: document.getElementById("question-number"),
  question: document.getElementById("question"),
  answerButtons: document.getElementById("answer-buttons"),
  feedback: document.getElementById("feedback"),

  postAnswerActions: document.getElementById("post-answer-actions"),
  btnReturnKingdomAfter: document.getElementById("btn-return-kingdom-after"),
  btnNextPuzzle: document.getElementById("btn-next-puzzle"),
  nextPuzzleLabel: document.getElementById("next-puzzle-label"),

  pauseButton: document.getElementById("pause-button"),
  resumeButton: document.getElementById("resume-button"),
  muteButton: document.getElementById("mute-button"),
  restartButton: document.getElementById("restart-button"),
  cancelReset: document.getElementById("cancel-reset"),
  confirmReset: document.getElementById("confirm-reset"),
  failRetryButton: document.getElementById("fail-retry-button"),

  endingPearls: document.getElementById("ending-pearls"),
  endingDecor: document.getElementById("ending-decor"),
  endingTurns: document.getElementById("ending-turns"),
  endingBackKingdom: document.getElementById("ending-back-kingdom"),
  endingRestart: document.getElementById("ending-restart")
};

/* =========================
   효과음 (Web Audio API)
========================= */

function playTone(freq, duration = 0.14, type = "sine", volume = 0.08, delay = 0) {
  if (state.muted) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (_) {
    // 오디오 초기화 실패 시 조용히 무시
  }
}

const SFX = {
  click() { playTone(520, 0.08, "sine", 0.05); },
  correct() {
    playTone(587.33, 0.14, "triangle", 0.08, 0);
    playTone(880, 0.22, "sine", 0.09, 0.1);
  },
  wrong() {
    playTone(240, 0.18, "sawtooth", 0.05, 0);
    playTone(190, 0.22, "sawtooth", 0.04, 0.12);
  },
  restore() {
    playTone(523.25, 0.18, "sine", 0.08, 0);
    playTone(659.25, 0.18, "sine", 0.08, 0.12);
    playTone(783.99, 0.22, "sine", 0.09, 0.24);
    playTone(1046.5, 0.35, "triangle", 0.09, 0.36);
  },
  buy() {
    playTone(740, 0.12, "triangle", 0.07, 0);
    playTone(987.77, 0.2, "sine", 0.08, 0.09);
  }
};

/* =========================
   저장 및 손상 데이터 복구
========================= */

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {
    // 저장 공간 부족 등 예외 시 무시
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error("Invalid format");

    const validItemIds = new Set(SHOP_ITEMS.map((item) => item.id));
    const safePurchased = Array.isArray(parsed.purchasedItems)
      ? [...new Set(parsed.purchasedItems.filter((id) => validItemIds.has(id)))]
      : [];

    const safeLevels = Array.isArray(parsed.completedLevels)
      ? [...new Set(parsed.completedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 10))]
      : [];

    const safeAreas = Array.isArray(parsed.completedAreas)
      ? [...new Set(parsed.completedAreas.filter((n) => Number.isInteger(n) && n >= 1 && n <= 3))]
      : [];

    const level = Number.isInteger(parsed.level) && parsed.level >= 1 && parsed.level <= 11
      ? parsed.level : 1;
    const coins = Number.isInteger(parsed.coins) && parsed.coins >= 0 && parsed.coins <= 999
      ? parsed.coins : 0;
    const turnsUsed = Number.isInteger(parsed.turnsUsed) && parsed.turnsUsed >= 0 && parsed.turnsUsed <= MAX_TURNS
      ? parsed.turnsUsed : 0;

    state = {
      level,
      coins,
      completedLevels: safeLevels,
      completedAreas: safeAreas,
      purchasedItems: safePurchased,
      endingCompleted: Boolean(parsed.endingCompleted),
      turnsUsed,
      muted: Boolean(parsed.muted)
    };
  } catch (_) {
    state = createDefaultState();
    saveState();
  }
}

/* =========================
   화면 뷰 전환 (왕국 단독 / 퍼즐 단독)
========================= */

function showKingdomView() {
  el.puzzleView.classList.add("hidden");
  el.postAnswerActions.classList.add("hidden");
  el.kingdomView.classList.remove("hidden");
  renderKingdom();
  renderHeader();
  renderShop();
}

function showPuzzleView() {
  if (state.level > 10) {
    state.endingCompleted = true;
    saveState();
    openEndingScreen();
    return;
  }
  el.kingdomView.classList.add("hidden");
  el.puzzleView.classList.remove("hidden");
  renderPuzzle();
}

/* =========================
   UI 렌더링
========================= */

function showBanner(message) {
  el.statusBanner.textContent = message;
}

function getCurrentArea() {
  if (state.level <= 3) return AREAS[0];
  if (state.level <= 7) return AREAS[1];
  return AREAS[2];
}

function renderKingdom() {
  const stage = state.completedAreas.length;
  el.kingdomStage.className = `kingdom-stage stage-${stage}`;

  const statusTexts = [
    "빛을 잃고 어두워진 왕국 (복원 0/3)",
    "왕국 입구와 산호 정원에 빛이 돌아왔어요 (복원 1/3)",
    "별빛 거리의 조명이 환하게 켜졌어요 (복원 2/3)",
    "진주의 궁전과 빛의 진주가 모두 깨어났어요! (복원 3/3)"
  ];
  el.restorationStatus.textContent = statusTexts[stage] || statusTexts[0];

  el.dotArea1.classList.toggle("lit", state.completedAreas.includes(1));
  el.dotArea2.classList.toggle("lit", state.completedAreas.includes(2));
  el.dotArea3.classList.toggle("lit", state.completedAreas.includes(3));

  SHOP_ITEMS.forEach((item) => {
    const slot = document.getElementById(item.slotId);
    if (slot) {
      slot.classList.toggle("owned", state.purchasedItems.includes(item.id));
    }
  });

  el.ownedCount.textContent = state.purchasedItems.length;

  // 왕국 메인 버튼 문구 갱신
  if (state.level > 10) {
    el.exploreCtaLabel.textContent = "✦ 최종 엔딩 보기";
  } else {
    el.exploreCtaLabel.textContent = `🧭 탐험하기 (LEVEL ${state.level})`;
  }
}

function renderHeader() {
  const area = getCurrentArea();
  el.areaBadge.textContent = `${area.code} · ${area.name}`;
  el.level.textContent = Math.min(state.level, 10);
  el.turnsLeft.textContent = Math.max(0, MAX_TURNS - state.turnsUsed);
  el.coins.textContent = state.coins;
  el.decorationCoins.textContent = state.coins;

  const canBuyAny = SHOP_ITEMS.some(
    (item) => !state.purchasedItems.includes(item.id) && state.coins >= item.price
  );
  el.shopBadge.classList.toggle("hidden", !canBuyAny);

  el.muteButton.textContent = state.muted ? "🔇 음소거" : "🔊 소리 켬";
  el.muteButton.setAttribute("aria-pressed", String(state.muted));
  el.muteButton.classList.toggle("active", state.muted);
}

function renderPuzzle() {
  el.feedback.textContent = "";
  el.feedback.classList.remove("error");
  el.postAnswerActions.classList.add("hidden");
  el.btnReturnKingdomAfter.classList.remove("area-restored-glow");

  const area = getCurrentArea();
  const puzzle = PUZZLES[state.level - 1];
  const indexInArea = area.levels.indexOf(state.level) + 1;

  el.difficultyChip.textContent = `난이도: ${area.difficulty}`;
  el.difficultyChip.className = `difficulty-chip ${area.diffClass}`;
  el.levelProgressText.textContent = `${area.name} (${indexInArea} / ${area.levels.length})`;
  el.stageTitle.textContent = `${area.code}. ${area.name}`;
  el.stageDescription.textContent = area.description;
  el.questionNumber.textContent = `PUZZLE ${String(puzzle.level).padStart(2, "0")}`;
  el.question.textContent = puzzle.question;

  el.answerButtons.innerHTML = "";
  puzzle.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "answer-button";
    btn.textContent = `${idx + 1}. ${opt}`;
    btn.addEventListener("click", () => handleAnswer(idx, btn));
    el.answerButtons.appendChild(btn);
  });
}

function renderShop() {
  el.shopList.innerHTML = "";
  SHOP_ITEMS.forEach((item) => {
    const isOwned = state.purchasedItems.includes(item.id);
    const canAfford = state.coins >= item.price;

    const card = document.createElement("div");
    card.className = `shop-item ${isOwned ? "owned" : ""}`;

    const info = document.createElement("div");
    info.className = "shop-item-info";
    info.innerHTML = `
      <h3>${item.name}</h3>
      <p>배치 구역: ${item.zone} · 가격: ${item.price} 진주</p>
    `;

    const btn = document.createElement("button");
    btn.className = "buy-btn";

    if (isOwned) {
      btn.textContent = "구매 완료 ✓";
      btn.disabled = true;
    } else if (!canAfford) {
      btn.textContent = `진주 부족 (${item.price})`;
      btn.disabled = true;
      btn.title = "진주가 조금 더 필요해요.";
    } else {
      btn.textContent = `${item.price} 진주 구매`;
      btn.addEventListener("click", () => handleBuyItem(item));
    }

    card.appendChild(info);
    card.appendChild(btn);
    el.shopList.appendChild(card);
  });
}

/* =========================
   핵심 게임 플레이 로직
========================= */

function handleAnswer(selectedIndex, clickedBtn) {
  if (isLocked || isPaused || state.level > 10) return;
  isLocked = true;

  const puzzle = PUZZLES[state.level - 1];
  const allButtons = el.answerButtons.querySelectorAll("button");
  allButtons.forEach((b) => (b.disabled = true));

  state.turnsUsed += 1;

  if (selectedIndex === puzzle.answer) {
    clickedBtn.classList.add("correct");
    SFX.correct();

    if (!state.completedLevels.includes(puzzle.level)) {
      state.completedLevels.push(puzzle.level);
      state.coins += 10;
    }

    const completedArea = AREAS.find((a) => a.levels[a.levels.length - 1] === state.level);
    let areaJustRestored = false;

    if (completedArea && !state.completedAreas.includes(completedArea.id)) {
      state.completedAreas.push(completedArea.id);
      state.coins += completedArea.bonusPearls;
      areaJustRestored = true;
      SFX.restore();

      if (completedArea.id === 3) {
        el.feedback.textContent = "루메리아의 빛이 다시 깨어났어요!";
        showBanner(`루메리아의 빛이 다시 깨어났어요! (최종 복원 보너스 +${completedArea.bonusPearls} 진주)`);
      } else {
        el.feedback.textContent = "이곳에 잃어버린 빛이 돌아왔어요!";
        showBanner(`이곳에 잃어버린 빛이 돌아왔어요! (${completedArea.name} 복원 보너스 +${completedArea.bonusPearls} 진주)`);
      }
    } else {
      el.feedback.textContent = "정답이에요! 진주를 획득했어요.";
      showBanner("정답이에요! 진주를 획득했어요. (+10 진주)");
    }

    state.level += 1;
    saveState();
    renderHeader();

    // 정답 직후 왕국 복귀 / 다음 레벨 선택 버튼 표시
    el.btnReturnKingdomAfter.classList.toggle("area-restored-glow", areaJustRestored);
    if (state.level > 10) {
      el.nextPuzzleLabel.textContent = "✦ 최종 엔딩 보기";
    } else {
      el.nextPuzzleLabel.textContent = `다음 레벨 (LEVEL ${state.level})`;
    }
    el.postAnswerActions.classList.remove("hidden");
    isLocked = false;
  } else {
    clickedBtn.classList.add("wrong");
    el.feedback.classList.add("error");
    el.feedback.textContent = "아직 아니에요. 다시 생각해 볼까요?";
    showBanner("아직 아니에요. 다시 생각해 볼까요?");
    SFX.wrong();

    saveState();
    renderHeader();

    if (state.turnsUsed >= MAX_TURNS) {
      setTimeout(() => {
        isLocked = false;
        el.failModal.classList.remove("hidden");
      }, 650);
      return;
    }

    setTimeout(() => {
      allButtons.forEach((b) => {
        b.disabled = false;
        b.classList.remove("wrong");
      });
      isLocked = false;
    }, 650);
  }
}

function handleBuyItem(item) {
  if (isPaused || state.purchasedItems.includes(item.id)) return;

  if (state.coins < item.price) {
    SFX.wrong();
    showBanner("진주가 조금 더 필요해요.");
    return;
  }

  state.coins = Math.max(0, state.coins - item.price);
  state.purchasedItems.push(item.id);
  SFX.buy();
  showBanner(`새로운 장식이 왕국에 추가되었어요! (${item.name} → ${item.zone})`);
  saveState();
  renderHeader();
  renderKingdom();
  renderShop();
}

/* =========================
   화면 전환 & 모달 제어
========================= */

function startGame() {
  SFX.click();
  saveState();
  el.startScreen.classList.add("hidden");
  el.endingScreen.classList.add("hidden");
  el.gameScreen.classList.remove("hidden");
  showKingdomView();
  showBanner(
    state.level === 1 && state.turnsUsed === 0
      ? "루메리아에 오신 것을 환영합니다. 새로운 바다를 탐험해 볼까요?"
      : "이전 탐험 기록을 불러왔어요. 계속 빛을 찾아 볼까요?"
  );
}

function openEndingScreen() {
  el.gameScreen.classList.add("hidden");
  el.endingScreen.classList.remove("hidden");
  el.endingPearls.textContent = `${state.coins} 진주`;
  el.endingDecor.textContent = `${state.purchasedItems.length} / 6`;
  el.endingTurns.textContent = `${state.turnsUsed} / ${MAX_TURNS}`;
}

function toggleShopDrawer(forceOpen) {
  SFX.click();
  const shouldOpen = typeof forceOpen === "boolean"
    ? forceOpen
    : el.shopDrawer.classList.contains("hidden");
  el.shopDrawer.classList.toggle("hidden", !shouldOpen);
  el.btnToggleShop.setAttribute("aria-expanded", String(shouldOpen));
}

function openInfoModal(type) {
  SFX.click();
  if (type === "guide") {
    el.modalEyebrow.textContent = "WELCOME TO LUMERIA";
    el.modalTitle.textContent = "여행 안내서";
    el.modalIntro.textContent = "잊혀진 바닷속 왕국 루메리아의 빛을 되찾는 방법입니다.";
    el.modalContent.innerHTML = `
      <div class="modal-item"><div class="modal-number">01</div><div><h3>바닷속 탐험</h3><p>왕국에서 [탐험하기]를 눌러 총 3개 지역(10개 레벨)의 해양 퍼즐을 풀며 진주를 모으세요.</p></div></div>
      <div class="modal-item"><div class="modal-number">02</div><div><h3>왕국 복원</h3><p>각 지역을 완료한 뒤 왕국으로 돌아가면 산호 정원, 별빛 거리, 진주의 궁전에 빛이 돌아옵니다.</p></div></div>
      <div class="modal-item"><div class="modal-number">03</div><div><h3>왕국 꾸미기</h3><p>모은 진주로 6가지 장식 아이템을 구매해 해저 왕국을 아름답게 꾸며보세요.</p></div></div>
      <div class="modal-item"><div class="modal-number">04</div><div><h3>도전 기회와 조작</h3><p>주어진 ${MAX_TURNS}회의 기회 안에 10레벨을 완료하면 승리합니다. 단축키 P로 언제든 일시정지할 수 있습니다.</p></div></div>
    `;
  } else {
    el.modalEyebrow.textContent = "ADVENTURE TIPS";
    el.modalTitle.textContent = "모험의 힌트";
    el.modalIntro.textContent = "루메리아를 완벽하게 복원하기 위한 작은 팁이에요.";
    el.modalContent.innerHTML = `
      <div class="modal-item"><div class="modal-number">✧</div><div><h3>지역 완료 보너스</h3><p>정답마다 10진주, 지역 완료 보너스 총 40진주가 주어져 최대 140진주를 모을 수 있어요.</p></div></div>
      <div class="modal-item"><div class="modal-number">✧</div><div><h3>신중한 선택</h3><p>오답도 기회를 1회 소모합니다. 심해로 갈수록 문제가 어려워지니 천천히 읽어보세요.</p></div></div>
      <div class="modal-item"><div class="modal-number">✧</div><div><h3>자동 저장</h3><p>진행 상황과 배치한 장식은 브라우저에 자동 저장되어 언제든 이어서 플레이할 수 있어요.</p></div></div>
    `;
  }
  el.guideModal.classList.remove("hidden");
}

function setPaused(paused) {
  if (el.gameScreen.classList.contains("hidden")) return;
  isPaused = paused;
  el.pauseModal.classList.toggle("hidden", !paused);
}

function resetGame() {
  SFX.click();
  const keepMuted = state.muted;
  state = createDefaultState();
  state.muted = keepMuted;
  isLocked = false;
  isPaused = false;
  saveState();

  el.resetModal.classList.add("hidden");
  el.failModal.classList.add("hidden");
  el.pauseModal.classList.add("hidden");
  el.endingScreen.classList.add("hidden");
  el.gameScreen.classList.remove("hidden");

  toggleShopDrawer(false);
  showKingdomView();
  showBanner("새로운 여행이 시작되었어요! 루메리아의 빛을 찾아보세요.");
}

/* =========================
   이벤트 바인딩 & 초기화
========================= */

function bindEvents() {
  el.startButton.addEventListener("click", startGame);
  el.guideButton.addEventListener("click", () => openInfoModal("guide"));
  el.hintButton.addEventListener("click", () => openInfoModal("hint"));

  el.guideModal.querySelector(".modal-close").addEventListener("click", () => {
    el.guideModal.classList.add("hidden");
  });
  el.guideModal.querySelector(".modal-backdrop").addEventListener("click", () => {
    el.guideModal.classList.add("hidden");
  });

  // 왕국 뷰 <-> 퍼즐 뷰 전환
  el.btnGoExplore.addEventListener("click", () => {
    SFX.click();
    showPuzzleView();
    if (state.level <= 10) {
      showBanner("새로운 바다를 탐험해 볼까요?");
    }
  });

  el.btnToggleShop.addEventListener("click", () => toggleShopDrawer());

  el.btnBackKingdom.addEventListener("click", () => {
    SFX.click();
    showKingdomView();
  });

  el.btnReturnKingdomAfter.addEventListener("click", () => {
    SFX.click();
    showKingdomView();
  });

  el.btnNextPuzzle.addEventListener("click", () => {
    SFX.click();
    showPuzzleView();
  });

  el.pauseButton.addEventListener("click", () => setPaused(true));
  el.resumeButton.addEventListener("click", () => setPaused(false));

  el.muteButton.addEventListener("click", () => {
    state.muted = !state.muted;
    saveState();
    renderHeader();
  });

  el.restartButton.addEventListener("click", () => {
    SFX.click();
    el.resetModal.classList.remove("hidden");
  });
  el.cancelReset.addEventListener("click", () => el.resetModal.classList.add("hidden"));
  el.resetModal.querySelector(".modal-backdrop").addEventListener("click", () => {
    el.resetModal.classList.add("hidden");
  });
  el.confirmReset.addEventListener("click", resetGame);
  el.failRetryButton.addEventListener("click", resetGame);

  el.endingBackKingdom.addEventListener("click", () => {
    SFX.click();
    el.endingScreen.classList.add("hidden");
    el.gameScreen.classList.remove("hidden");
    showKingdomView();
    toggleShopDrawer(true);
  });

  el.endingRestart.addEventListener("click", () => {
    SFX.click();
    el.resetModal.classList.remove("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      el.guideModal.classList.add("hidden");
      el.resetModal.classList.add("hidden");
    }
    if ((e.key === "p" || e.key === "P") && !el.gameScreen.classList.contains("hidden")) {
      if (!el.resetModal.classList.contains("hidden") || !el.failModal.classList.contains("hidden")) return;
      setPaused(!isPaused);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !el.gameScreen.classList.contains("hidden") && !isPaused) {
      setPaused(true);
    }
  });
}

function init() {
  loadState();
  bindEvents();

  if (state.level > 1 || state.turnsUsed > 0 || state.purchasedItems.length > 0) {
    el.startButtonLabel.textContent = "여행 이어하기";
    el.startWelcomeNote.textContent = `이전 모험 기록(LEVEL ${Math.min(state.level, 10)} · 진주 ${state.coins}개)이 저장되어 있어요.`;
  }

  renderHeader();
}

init();