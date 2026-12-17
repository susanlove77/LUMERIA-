/* ==========================================================================
   LUMERIA - SCRIPT (상용 퍼즐 UX: 핀포인트 소환 + 비행 파티클 + 피버 타임)
   ========================================================================== */

const STORAGE_KEY = "lumeria_save_v3";
const MAX_TURNS = 15;
const VIEW_STORAGE_KEY = "lumeria_last_view_v1";
let currentViewState = { screen: "start", view: "kingdom" };

const GEM_TYPES = [
  { id: "pearl_obj", name: "진주",   img: "assets/item_pearl_obj.png" },
  { id: "coral",     name: "산호",   img: "assets/item_coral.png" },
  { id: "fountain",  name: "조개",   img: "assets/item_fountain.png" },
  { id: "crystal",   name: "수정",   img: "assets/item_crystal.png" },
  { id: "jellyfish", name: "해파리", img: "assets/item_jellyfish.png" },
  { id: "flower",    name: "바다꽃", img: "assets/item_flower.png" }
];

const AREAS = [
  { id: 1, code: "AREA 01", name: "산호의 해변",      difficulty: "쉬움",   diffClass: "easy",   levels: [1, 2, 3],     rule: "4연결 ⚡ · 5연결 💣" },
  { id: 2, code: "AREA 02", name: "진주빛 거리",      difficulty: "보통",   diffClass: "normal", levels: [4, 5, 6],     rule: "7×7 보드 · 공백 주의" },
  { id: 3, code: "AREA 03", name: "깊은 바다의 성역", difficulty: "어려움", diffClass: "hard",   levels: [7, 8, 9, 10], rule: "8×8 보드 · ❄️ 얼음 해제" }
];

const STAGE_CONFIGS = [
  { level: 1,  areaId: 1, size: 6, gemCount: 4, moves: 16, targetScore: 300,  collectType: "pearl_obj", collectTarget: 6,  rewardPearls: 25,  voids: [], frozen: [] },
  { level: 2,  areaId: 1, size: 6, gemCount: 5, moves: 15, targetScore: 450,  collectType: "coral",     collectTarget: 8,  rewardPearls: 30,  voids: [], frozen: [] },
  { level: 3,  areaId: 1, size: 6, gemCount: 5, moves: 14, targetScore: 600,  collectType: "fountain",  collectTarget: 9,  rewardPearls: 35,  voids: [], frozen: [] },
  { level: 4,  areaId: 2, size: 7, gemCount: 5, moves: 16, targetScore: 800,  collectType: "crystal",   collectTarget: 10, rewardPearls: 45,  voids: [[3, 3]], frozen: [] },
  { level: 5,  areaId: 2, size: 7, gemCount: 5, moves: 15, targetScore: 1000, collectType: "jellyfish", collectTarget: 12, rewardPearls: 50,  voids: [[2, 2], [4, 4]], frozen: [] },
  { level: 6,  areaId: 2, size: 7, gemCount: 6, moves: 15, targetScore: 1250, collectType: "flower",    collectTarget: 14, rewardPearls: 60,  voids: [[1, 3], [5, 3]], frozen: [] },
  { level: 7,  areaId: 3, size: 8, gemCount: 6, moves: 17, targetScore: 1500, collectType: "pearl_obj", collectTarget: 15, rewardPearls: 70,  voids: [[3, 3], [4, 4]], frozen: [[2, 3], [5, 4]] },
  { level: 8,  areaId: 3, size: 8, gemCount: 6, moves: 16, targetScore: 1800, collectType: "coral",     collectTarget: 16, rewardPearls: 80,  voids: [[3, 4], [4, 3]], frozen: [[2, 2], [2, 5], [5, 2], [5, 5]] },
  { level: 9,  areaId: 3, size: 8, gemCount: 6, moves: 17, targetScore: 1950, collectType: "crystal",   collectTarget: 15, rewardPearls: 95,  voids: [[0, 0], [0, 7], [7, 0], [7, 7]], frozen: [[3, 3], [3, 4], [4, 3], [4, 4]] },
  { level: 10, areaId: 3, size: 8, gemCount: 6, moves: 18, targetScore: 2200, collectType: "flower",    collectTarget: 16, rewardPearls: 110, voids: [[2, 2], [2, 5], [5, 2], [5, 5]], frozen: [[3, 2], [3, 5], [4, 2], [4, 5]] }
];

const DECOR_ITEMS = {
  coral:     { id: "coral",     name: "빛나는 산호", cost: 25,  buffText: "+1 이동",      story: "산호 정원에 무지갯빛 산호가 피어나 바다의 숨결을 깨웁니다." },
  flower:    { id: "flower",    name: "바다꽃",      cost: 45,  buffText: "점수 +15%",    story: "바다꽃의 영롱한 꽃가루가 보석의 에너지를 증폭시킵니다." },
  jellyfish: { id: "jellyfish", name: "해파리 조명", cost: 70,  buffText: "시작 시 ⚡1",   story: "별빛 거리를 밝히는 해파리 조명이 탐험 시작부터 파도를 일으킵니다." },
  crystal:   { id: "crystal",   name: "별빛 수정",   cost: 100, buffText: "+1 이동",      story: "별빛 수정의 맑은 공명이 탐험가에게 여유로운 발걸음을 선물합니다." },
  pearl_obj: { id: "pearl_obj", name: "진주 오브제", cost: 140, buffText: "점수 +20%",    story: "진주 광장 중앙의 거대한 진주가 왕국의 고대 마력을 되살립니다." },
  fountain:  { id: "fountain",  name: "조개 분수",   cost: 180, buffText: "시작 시 💣1",   story: "왕실 조개 분수가 뿜어내는 황금 물방울이 강력한 폭탄 진주를 빚어냅니다." }
};

const defaultState = {
  level: 1,
  coins: 0,
  turnsLeft: MAX_TURNS,
  ownedDecor: [],
  completedLevels: [],
  soundOn: true
};

let state = loadState();
let board = [];
let currentBoardSize = 6;
let selectedCell = null;
let dragStart = null;
let suppressNextClick = false;
let isLocked = false;
let isPaused = false;
let hintTimer = null;
let stageSessionId = 0;

let hasActiveStageSession = false;
let activeStageLevel = null;
let lastPurchasedDecorId = null;
let newlyBoughtTimer = null;

let stageState = {
  movesLeft: 16,
  score: 0,
  collected: 0,
  cleared: false
};

/* ==========================================================================
   DOM 요소 참조
   ========================================================================== */
const el = {
  btnGoExplore: document.getElementById("btn-go-explore"),
  exploreCtaLabel: document.getElementById("explore-cta-label"),
  btnRestartLevel1: document.getElementById("btn-restart-level-1"),

  startScreen: document.getElementById("start-screen"),
  gameScreen: document.getElementById("game-screen"),
  endingScreen: document.getElementById("ending-screen"),

  startButton: document.getElementById("start-button"),
  startButtonLabel: document.getElementById("start-button-label"),
  guideButton: document.getElementById("guide-button"),
  hintButton: document.getElementById("hint-button"),

  areaBadge: document.getElementById("area-badge"),
  levelDisplay: document.getElementById("level"),
  turnsLeftDisplay: document.getElementById("turns-left"),
  coinsDisplay: document.getElementById("coins"),

  pauseButton: document.getElementById("pause-button"),
  muteButton: document.getElementById("mute-button"),
  restartButton: document.getElementById("restart-button"),
  statusBanner: document.getElementById("status-banner"),

  kingdomView: document.getElementById("kingdom-view"),
  puzzleView: document.getElementById("puzzle-view"),

  kingdomStage: document.getElementById("kingdom-stage"),
  restorationStatus: document.getElementById("restoration-status"),
  dotArea1: document.getElementById("dot-area-1"),
  dotArea2: document.getElementById("dot-area-2"),
  dotArea3: document.getElementById("dot-area-3"),
  passiveBuffText: document.getElementById("passive-buff-text"),
  ownedCount: document.getElementById("owned-count"),

  shopDrawer: document.getElementById("shop-drawer"),
  shopList: document.getElementById("shop-list"),
  btnToggleShop: document.getElementById("btn-toggle-shop"),
  btnCloseShop: document.getElementById("btn-close-shop"),
  shopAffordBadge: document.getElementById("shop-afford-badge"),

  btnBackKingdom: document.getElementById("btn-back-kingdom"),
  questionNumber: document.getElementById("question-number"),
  difficultyChip: document.getElementById("difficulty-chip"),
  stageTitle: document.getElementById("stage-title"),
  stageDescription: document.getElementById("stage-description"),

  matchMoves: document.getElementById("match-moves"),
  movesEmblem: document.getElementById("moves-emblem"),
  matchScore: document.getElementById("match-score"),
  matchTargetScore: document.getElementById("match-target-score"),
  matchCollectBox: document.getElementById("match-collect-box"),
  collectTargetImg: document.getElementById("collect-target-img"),
  matchCollectLabel: document.getElementById("match-collect-label"),
  matchCollectValue: document.getElementById("match-collect-value"),
  matchProgressFill: document.getElementById("match-progress-fill"),
  star1: document.getElementById("star-1"),
  star2: document.getElementById("star-2"),
  star3: document.getElementById("star-3"),

  puzzleArea: document.getElementById("puzzle-area"),
  beamLayer: document.getElementById("beam-layer"),
  matchBoard: document.getElementById("match-board"),
  readyStartBanner: document.getElementById("ready-start-banner"),
  readyStartText: document.getElementById("ready-start-text"),
  readyGimmickTip: document.getElementById("ready-gimmick-tip"),

  feedback: document.getElementById("feedback"),
  postAnswerActions: document.getElementById("post-answer-actions"),
  btnReturnKingdomAfter: document.getElementById("btn-return-kingdom-after"),
  btnNextPuzzle: document.getElementById("btn-next-puzzle"),
  nextPuzzleLabel: document.getElementById("next-puzzle-label"),

  endingPearls: document.getElementById("ending-pearls"),
  endingDecor: document.getElementById("ending-decor"),
  endingTurns: document.getElementById("ending-turns"),
  endingBackKingdom: document.getElementById("ending-back-kingdom"),
  endingRestart: document.getElementById("ending-restart"),

  guideModal: document.getElementById("guide-modal"),
  modalEyebrow: document.getElementById("modal-eyebrow"),
  modalTitle: document.getElementById("modal-title"),
  modalIntro: document.getElementById("modal-intro"),
  modalContent: document.getElementById("modal-content"),

  pauseModal: document.getElementById("pause-modal"),
  resumeButton: document.getElementById("resume-button"),
  pauseKingdomButton: document.getElementById("pause-kingdom-button"),

  failModal: document.getElementById("fail-modal"),
  failRetryButton: document.getElementById("fail-retry-button"),

  resetModal: document.getElementById("reset-modal"),
  cancelReset: document.getElementById("cancel-reset"),
  retryCurrentLevel: document.getElementById("retry-current-level"),
  confirmReset: document.getElementById("confirm-reset")
};

/* ==========================================================================
   유틸리티 & 패시브 버프 계산 & 효과음
   ========================================================================== */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    const safeLevel = Math.min(Math.max(Number(parsed.level) || 1, 1), STAGE_CONFIGS.length);
    return {
      ...defaultState,
      ...parsed,
      level: safeLevel,
      ownedDecor: Array.isArray(parsed.ownedDecor) ? parsed.ownedDecor : [],
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : []
    };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 무시
  }
}

function saveLastView(screenName, viewName = currentViewState.view) {
  currentViewState = { screen: screenName, view: viewName };
  try { localStorage.setItem(VIEW_STORAGE_KEY, JSON.stringify(currentViewState)); } catch {}
}

function loadSavedView() {
  try {
    const raw = localStorage.getItem(VIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const screen = ["start", "game", "ending"].includes(parsed?.screen) ? parsed.screen : "start";
    const view = ["kingdom", "puzzle"].includes(parsed?.view) ? parsed.view : "kingdom";
    currentViewState = { screen, view };
    return { screen, view };
  } catch {
    return null;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getActiveBuffs() {
  const owned = new Set(state.ownedDecor);
  let bonusMoves = 0;
  let scoreMult = 1.0;
  let startLine = owned.has("jellyfish");
  let startBomb = owned.has("fountain");

  if (owned.has("coral")) bonusMoves += 1;
  if (owned.has("crystal")) bonusMoves += 1;
  if (owned.has("flower")) scoreMult += 0.15;
  if (owned.has("pearl_obj")) scoreMult += 0.20;

  return { bonusMoves, scoreMult, startLine, startBomb };
}

let audioCtx = null;
function playTone(freq, duration = 0.14, type = "sine", volume = 0.06) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // 무시
  }
}

function setBanner(text) {
  if (el.statusBanner) el.statusBanner.textContent = text;
}

function getCurrentArea() {
  return AREAS.find((a) => a.levels.includes(state.level)) || AREAS[AREAS.length - 1];
}

function getRestoredStageCount() {
  let count = 0;
  if ([1, 2, 3].every((lvl) => state.completedLevels.includes(lvl))) count++;
  if ([4, 5, 6].every((lvl) => state.completedLevels.includes(lvl))) count++;
  if ([7, 8, 9, 10].every((lvl) => state.completedLevels.includes(lvl))) count++;
  return count;
}

/* ==========================================================================
   화면 전환
   ========================================================================== */
function showScreen(screenName) {
  el.startScreen.classList.add("hidden");
  el.gameScreen.classList.add("hidden");
  el.endingScreen.classList.add("hidden");

  if (screenName === "start") {
    stageSessionId++;
    isLocked = false;
    isPaused = false;
    clearAutoHint();
    el.startScreen.classList.remove("hidden");
  } else if (screenName === "game") {
    el.gameScreen.classList.remove("hidden");
    updateHeaderUI();
 } else if (screenName === "ending") {
    stageSessionId++;
    isLocked = false;
    isPaused = false;
    clearAutoHint();
    el.endingPearls.textContent = `${state.coins} 진주`;
    el.endingDecor.textContent = `${state.ownedDecor.length} / 6`;
    el.endingTurns.textContent = `${state.turnsLeft} / ${MAX_TURNS}`;

    const endingMsgEl = el.endingScreen.querySelector(".ending-message");
    if (endingMsgEl) {
      const ownedNames = state.ownedDecor
        .map((id) => DECOR_ITEMS[id]?.name)
        .filter(Boolean);
      const totalDecorCount = Object.keys(DECOR_ITEMS).length;
      const isAllDecorDone = state.ownedDecor.length >= totalDecorCount;
      const areaDoneCount = getRestoredStageCount();

      if (isAllDecorDone && areaDoneCount >= 3) {
        endingMsgEl.innerHTML =
          "10단계 완주와 함께 모든 아이템으로 마을의 빛을 되살렸어요!<br>" +
          "<strong>빛이 살아난 루메리아 왕국</strong>이 마침내 온전히 완성되었습니다.";
      } else if (ownedNames.length > 0) {
        endingMsgEl.innerHTML =
          "10단계를 마치고 <strong>" + ownedNames.join(", ") + "</strong>을(를) 배치해 마을에 빛을 밝혔어요!<br>" +
          "남은 진주로 아이템을 더 채워 각 마을의 빛을 끝까지 되살려 보세요.";
      } else {
        endingMsgEl.innerHTML =
          "10단계 탐험을 마쳤어요! 이제 모은 진주로 아이템을 사서<br>" +
          "각 마을에 잠든 빛을 되살려야 여정이 진짜로 마무리됩니다.";
      }
    }

    el.endingScreen.classList.remove("hidden");
  }
}

function switchView(viewName) {
  if (viewName === "kingdom") {
    stageSessionId++;
    isLocked = false;
    isPaused = false;
    clearAutoHint();
    if (el.readyStartBanner) el.readyStartBanner.classList.add("hidden");
    el.gameScreen.classList.remove("in-puzzle");
    el.puzzleView.classList.add("hidden");
    el.kingdomView.classList.remove("hidden");
    updateKingdomUI();
  } else if (viewName === "puzzle") {
    if (el.shopDrawer) el.shopDrawer.classList.add("hidden");
    el.gameScreen.classList.add("in-puzzle");
    el.kingdomView.classList.add("hidden");
    el.puzzleView.classList.remove("hidden");
    initMatchStage();
  }
}

/* ==========================================================================
   헤더 & 해저 왕국 꾸미기 UI 업데이트
   ========================================================================== */
function updateHeaderUI() {
  const area = getCurrentArea();
  el.areaBadge.textContent = `${area.code} · ${area.name}`;
  el.levelDisplay.textContent = state.level;
  el.turnsLeftDisplay.textContent = state.turnsLeft;
  el.coinsDisplay.textContent = state.coins;
  el.muteButton.textContent = state.soundOn ? "🔊 소리 켬" : "🔇 소리 끔";
  el.muteButton.setAttribute("aria-pressed", String(!state.soundOn));
}

function renderShopDrawer() {
  if (!el.shopList) return;
  el.shopList.innerHTML = "";
  let canAffordAny = false;

  Object.values(DECOR_ITEMS).forEach((item) => {
    const owned = state.ownedDecor.includes(item.id);
    const affordable = !owned && state.coins >= item.cost;
    if (affordable) canAffordAny = true;

    const gemImg = GEM_TYPES.find((g) => g.id === item.id)?.img || "assets/item_pearl_obj.png";
    const card = document.createElement("div");
    card.className = `shop-item ${owned ? "owned" : ""}`;
    card.innerHTML = `
      <div class="shop-item-left">
        <img src="${gemImg}" alt="" class="shop-item-thumb">
        <div class="shop-item-info">
          <h3>${item.name}</h3>
          <p>축복: ${item.buffText}</p>
        </div>
      </div>
      <button type="button" class="buy-btn" ${owned || !affordable ? "disabled" : ""}>
        ${owned ? "배치 완료 ✓" : `✦ ${item.cost} 진주`}
      </button>
    `;

    card.querySelector(".buy-btn").addEventListener("click", () => {
      if (owned || state.coins < item.cost) return;
      state.coins -= item.cost;
      state.ownedDecor.push(item.id);
      lastPurchasedDecorId = item.id;
      saveState();
      playTone(587.33, 0.14, "sine", 0.07);
      setTimeout(() => playTone(880, 0.24, "triangle", 0.08), 110);
      updateKingdomUI();
      setBanner(`✨ '${item.name}' 배치 완료! [${item.buffText}] 축복이 활성화되었습니다.`);
    });

    el.shopList.appendChild(card);
  });

  if (el.shopAffordBadge) {
    el.shopAffordBadge.classList.toggle("hidden", !canAffordAny);
  }
}

function updateKingdomUI() {
  updateHeaderUI();
  const stageCount = getRestoredStageCount();
  el.kingdomStage.className = `kingdom-stage stage-${stageCount}`;

  const statusTexts = [
    "빛을 잃고 어두워진 왕국 (복원 0/3)",
    "산호 정원에 따스한 빛이 돌아왔습니다 (복원 1/3)",
    "별빛 거리가 환하게 깨어났습니다 (복원 2/3)",
    "루메리아의 모든 빛이 부활했습니다! (복원 3/3)"
  ];
  el.restorationStatus.textContent = statusTexts[stageCount];

  el.dotArea1.classList.toggle("lit", stageCount >= 1);
  el.dotArea2.classList.toggle("lit", stageCount >= 2);
  el.dotArea3.classList.toggle("lit", stageCount >= 3);

  renderShopDrawer();

  if (state.ownedDecor.length === 0) {
    el.passiveBuffText.textContent = "장식을 배치해 축복을 깨우세요";
  } else {
    const activeLabels = state.ownedDecor.map((id) => DECOR_ITEMS[id]?.buffText).filter(Boolean);
    el.passiveBuffText.textContent = activeLabels.join(" · ");
  }

  el.ownedCount.textContent = state.ownedDecor.length;

  if (state.completedLevels.length >= STAGE_CONFIGS.length) {
    el.exploreCtaLabel.textContent = "✨ 엔딩 광장 보기";
  } else {
    el.exploreCtaLabel.textContent = `🧭 바다 탐험 떠나기 (LEVEL ${state.level})`;
  }

  if (el.kingdomStage) {
    const boughtIdToHighlight = lastPurchasedDecorId;
    if (newlyBoughtTimer) {
      clearTimeout(newlyBoughtTimer);
      newlyBoughtTimer = null;
    }

    el.kingdomStage.querySelectorAll(".decor-prop").forEach((prop) => {
      const decorId = prop.dataset.decor;
      const isOwned = state.ownedDecor.includes(decorId);
      prop.classList.toggle("is-placed", isOwned);
      prop.classList.remove("is-newly-bought");

      const parentZone = prop.closest(".zone");
      if (parentZone) parentZone.classList.remove("zone-newly-bought");

      if (boughtIdToHighlight && decorId === boughtIdToHighlight) {
        prop.classList.add("is-placed");
        void prop.offsetWidth;
        prop.classList.add("is-newly-bought");
        if (parentZone) {
          void parentZone.offsetWidth;
          parentZone.classList.add("zone-newly-bought");
        }
      }
    });

    if (boughtIdToHighlight) {
      lastPurchasedDecorId = null;
      newlyBoughtTimer = setTimeout(() => {
        el.kingdomStage?.querySelectorAll(".decor-prop.is-newly-bought").forEach((n) => {
          n.classList.remove("is-newly-bought");
        });
        el.kingdomStage?.querySelectorAll(".zone.zone-newly-bought").forEach((z) => {
          z.classList.remove("zone-newly-bought");
        });
      }, 1500);
    }
  }
}

/* ==========================================================================
   3매치 퍼즐 보드 생성 & 매칭 로직
   ========================================================================== */
const COMBO_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

function playComboNote(combo) {
  const idx = Math.min(Math.max(combo - 1, 0), COMBO_NOTES.length - 1);
  playTone(COMBO_NOTES[idx], 0.17, "triangle", 0.075);
}

function createInitialBoard(cfg) {
  const size = cfg.size;
  const grid = Array.from({ length: size }, () => Array(size).fill(null));
  const voidSet = new Set(cfg.voids.map(([r, c]) => `${r},${c}`));
  const frozenSet = new Set(cfg.frozen.map(([r, c]) => `${r},${c}`));

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (voidSet.has(`${r},${c}`)) {
        grid[r][c] = { void: true };
        continue;
      }

      let candidate;
      let attempts = 0;
      do {
        candidate = Math.floor(Math.random() * cfg.gemCount);
        attempts++;
      } while (attempts < 30 && causesImmediateMatch(grid, r, c, candidate));

      grid[r][c] = {
        type: candidate,
        special: null,
        frozen: frozenSet.has(`${r},${c}`),
        dropIn: false
      };
    }
  }

  const buffs = getActiveBuffs();
  const validCoords = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] && !grid[r][c].void && !grid[r][c].frozen) validCoords.push({ r, c });
    }
  }
  if (buffs.startLine && validCoords.length > 0) {
    const pick = validCoords.splice(Math.floor(Math.random() * validCoords.length), 1)[0];
    grid[pick.r][pick.c].special = "line";
  }
  if (buffs.startBomb && validCoords.length > 0) {
    const pick = validCoords.splice(Math.floor(Math.random() * validCoords.length), 1)[0];
    grid[pick.r][pick.c].special = "bomb";
  }

  return grid;
}

function causesImmediateMatch(grid, r, c, type) {
  if (c >= 2 && grid[r][c - 1] && !grid[r][c - 1].void && grid[r][c - 2] && !grid[r][c - 2].void) {
    if (grid[r][c - 1].type === type && grid[r][c - 2].type === type) return true;
  }
  if (r >= 2 && grid[r - 1][c] && !grid[r - 1][c].void && grid[r - 2][c] && !grid[r - 2][c].void) {
    if (grid[r - 1][c].type === type && grid[r - 2][c].type === type) return true;
  }
  return false;
}

function findMatchGroups(grid) {
  const size = grid.length;
  const rawRuns = [];

  for (let r = 0; r < size; r++) {
    let c = 0;
    while (c < size) {
      const cell = grid[r][c];
      if (!cell || cell.void) { c++; continue; }
      let end = c + 1;
      while (end < size && grid[r][end] && !grid[r][end].void && grid[r][end].type === cell.type) end++;
      if (end - c >= 3) {
        const coords = [];
        for (let k = c; k < end; k++) coords.push({ r, c: k });
        rawRuns.push({ coords, dir: "h", type: cell.type });
      }
      c = end;
    }
  }

  for (let c = 0; c < size; c++) {
    let r = 0;
    while (r < size) {
      const cell = grid[r][c];
      if (!cell || cell.void) { r++; continue; }
      let end = r + 1;
      while (end < size && grid[end][c] && !grid[end][c].void && grid[end][c].type === cell.type) end++;
      if (end - r >= 3) {
        const coords = [];
        for (let k = r; k < end; k++) coords.push({ r: k, c });
        rawRuns.push({ coords, dir: "v", type: cell.type });
      }
      r = end;
    }
  }

  // 같은 보석 타입(type)이고 서로 교차/인접한 run을 하나의 그룹으로 병합
  const visited = new Array(rawRuns.length).fill(false);
  const mergedGroups = [];

  const isAdjacentOrSame = (runA, runB) => {
    if (runA.type !== runB.type) return false;
    return runA.coords.some((a) =>
      runB.coords.some((b) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) <= 1)
    );
  };

  for (let i = 0; i < rawRuns.length; i++) {
    if (visited[i]) continue;
    visited[i] = true;

    const queue = [rawRuns[i]];
    const coordMap = new Map();
    const dirs = new Set([rawRuns[i].dir]);

    rawRuns[i].coords.forEach((p) => coordMap.set(`${p.r},${p.c}`, p));

    while (queue.length > 0) {
      const curr = queue.shift();
      for (let j = 0; j < rawRuns.length; j++) {
        if (visited[j]) continue;
        if (isAdjacentOrSame(curr, rawRuns[j])) {
          visited[j] = true;
          dirs.add(rawRuns[j].dir);
          rawRuns[j].coords.forEach((p) => coordMap.set(`${p.r},${p.c}`, p));
          queue.push(rawRuns[j]);
        }
      }
    }

    const mergedDir = dirs.size > 1 ? "hv" : rawRuns[i].dir;
    mergedGroups.push({
      coords: Array.from(coordMap.values()),
      dir: mergedDir,
      type: rawRuns[i].type
    });
  }

  return mergedGroups;
}

function findOnePossibleMove(grid) {
  const size = grid.length;
  const dirs = [[0, 1], [1, 0]];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cellA = grid[r][c];
      if (!cellA || cellA.void) continue;
      if (cellA.special) return [{ r, c }];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= size || nc >= size) continue;
        const cellB = grid[nr][nc];
        if (!cellB || cellB.void) continue;

        grid[r][c] = cellB;
        grid[nr][nc] = cellA;
        const groups = findMatchGroups(grid);
        grid[r][c] = cellA;
        grid[nr][nc] = cellB;

        if (groups.length > 0) return [{ r, c }, { r: nr, c: nc }];
      }
    }
  }
  return null;
}

function hasPossibleMove(grid) {
  return Boolean(findOnePossibleMove(grid));
}

function clearAutoHint() {
  if (hintTimer) {
    clearTimeout(hintTimer);
    hintTimer = null;
  }
  if (el.matchBoard) {
    el.matchBoard.querySelectorAll(".gem-cell.auto-hint").forEach((node) => node.classList.remove("auto-hint"));
  }
}

function scheduleAutoHint() {
  clearAutoHint();
  if (isLocked || isPaused || stageState.cleared) return;
  const sessionAtSchedule = stageSessionId;
  hintTimer = setTimeout(() => {
    if (sessionAtSchedule !== stageSessionId || isLocked || isPaused || stageState.cleared) return;
    const move = findOnePossibleMove(board);
    if (!move) return;
    move.forEach(({ r, c }) => {
      const target = el.matchBoard.querySelector(`.gem-cell[data-r="${r}"][data-c="${c}"]`);
      if (target) target.classList.add("auto-hint");
    });
  }, 3000);
}

/* --- 새로 추가된 헬퍼 3개 --- */
function canInteractWithBoard() {
  return !isLocked && !isPaused && !stageState.cleared;
}

function resetStageLocks(sessionId = null) {
  if (sessionId !== null && sessionId !== stageSessionId) return;
  isLocked = false;
  isPaused = false;
  dragStart = null;
  suppressNextClick = false;
  if (el.readyStartBanner) el.readyStartBanner.classList.add("hidden");
  if (el.readyGimmickTip) el.readyGimmickTip.classList.add("hidden");
}

function ensureBoardClickDelegation() {
  if (!el.matchBoard || el.matchBoard.dataset.delegated === "true") return;
  el.matchBoard.dataset.delegated = "true";

  el.matchBoard.addEventListener("click", (e) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    const cellBtn = e.target.closest(".gem-cell");
    if (!cellBtn) return;
    if (!canInteractWithBoard()) return;

    const r = Number(cellBtn.dataset.r);
    const c = Number(cellBtn.dataset.c);
    if (Number.isInteger(r) && Number.isInteger(c)) {
      handleGemClick(r, c);
    }
  });
}

function getStageSpotlightTip(cfg) {
  if (cfg.level === 4) return "뚫린 공간은 보석이 건너뛰어 떨어집니다";
  if (cfg.level === 7) return "❄️ 얼음 칸은 인접 보석을 매치해 녹여주세요";
  return "";
}

/* --- 교체된 playReadyStartSequence & initMatchStage --- */
async function playReadyStartSequence(cfg, sessionId) {
  if (!el.readyStartBanner || !el.readyStartText) {
    resetStageLocks(sessionId);
    return;
  }

  isLocked = true;
  renderBoard();

  try {
    const tipText = getStageSpotlightTip(cfg);
    if (el.readyGimmickTip) {
      if (tipText) {
        el.readyGimmickTip.textContent = tipText;
        el.readyGimmickTip.classList.remove("hidden");
      } else {
        el.readyGimmickTip.classList.add("hidden");
      }
    }

    if (cfg.level === 7) {
      el.matchBoard.querySelectorAll(".gem-cell.frozen").forEach((n) => n.classList.add("gimmick-spotlight"));
    }

    el.readyStartText.textContent = "READY";
    el.readyStartBanner.classList.remove("hidden");
    playTone(523.25, 0.14, "triangle", 0.07);
    await sleep(tipText ? 900 : 500);
    if (sessionId !== stageSessionId) return;

    el.readyStartText.textContent = "START!";
    el.readyStartText.style.animation = "none";
    void el.readyStartText.offsetWidth;
    el.readyStartText.style.animation = "";
    playTone(783.99, 0.22, "sine", 0.08);
    await sleep(350);
  } finally {
    el.matchBoard.querySelectorAll(".gimmick-spotlight").forEach((n) => n.classList.remove("gimmick-spotlight"));
    if (sessionId === stageSessionId) {
      resetStageLocks(sessionId);
      renderBoard();
      scheduleAutoHint();
    }
  }
}

function initMatchStage() {
  stageSessionId++;
  const currentSession = stageSessionId;

  clearAutoHint();
  resetStageLocks(currentSession);
  ensureBoardClickDelegation();
  hasActiveStageSession = true;
  activeStageLevel = state.level;

  const area = getCurrentArea();
  const cfg = STAGE_CONFIGS[state.level - 1] || STAGE_CONFIGS[0];
  const indexInArea = area.levels.indexOf(state.level) + 1;
  const buffs = getActiveBuffs();

  currentBoardSize = cfg.size;
  el.matchBoard.style.gridTemplateColumns = `repeat(${cfg.size}, 1fr)`;
  el.matchBoard.style.gridTemplateRows = `repeat(${cfg.size}, 1fr)`;
  if (el.beamLayer) el.beamLayer.innerHTML = "";

  el.puzzleView.classList.remove("area-1", "area-2", "area-3");
  el.puzzleView.classList.add(`area-${area.id}`);

  el.feedback.textContent = "";
  el.feedback.classList.remove("error", "stage-fail-banner");
  el.postAnswerActions.classList.remove("is-fail-actions");
  el.postAnswerActions.classList.add("hidden");
  el.btnReturnKingdomAfter.classList.remove("area-restored-glow");

  el.questionNumber.textContent = `STAGE ${String(cfg.level).padStart(2, "0")} · ${cfg.size}×${cfg.size}`;
  el.stageTitle.textContent = `${area.code}. ${area.name}`;
  el.difficultyChip.textContent = `${area.difficulty} (${indexInArea}/${area.levels.length})`;
  el.difficultyChip.className = `difficulty-chip ${area.diffClass}`;
  el.stageDescription.textContent = area.rule;

  stageState = {
    movesLeft: cfg.moves + buffs.bonusMoves,
    score: 0,
    collected: 0,
    cleared: false
  };
  selectedCell = null;

  board = createInitialBoard(cfg);
  while (!hasPossibleMove(board)) {
    board = createInitialBoard(cfg);
  }

  renderMatchHUD();
  renderBoard();
  playReadyStartSequence(cfg, currentSession);
}

function renderMatchHUD() {
  const cfg = STAGE_CONFIGS[state.level - 1] || STAGE_CONFIGS[0];

  el.matchMoves.textContent = stageState.movesLeft;
  if (el.movesEmblem) {
    el.movesEmblem.classList.toggle("low", stageState.movesLeft <= 3 && !stageState.cleared);
  }

  el.matchScore.textContent = stageState.score;
  el.matchTargetScore.textContent = cfg.targetScore;

  const scoreRatio = Math.min(1, stageState.score / cfg.targetScore);
  const pct = Math.round(scoreRatio * 100);
  if (el.matchProgressFill) el.matchProgressFill.style.width = `${pct}%`;
  if (el.star1) el.star1.classList.toggle("lit", pct >= 35);
  if (el.star2) el.star2.classList.toggle("lit", pct >= 70);
  if (el.star3) el.star3.classList.toggle("lit", pct >= 100);

  if (cfg.collectType) {
    const gemInfo = GEM_TYPES.find((g) => g.id === cfg.collectType);
    const remaining = Math.max(0, cfg.collectTarget - stageState.collected);
    if (el.collectTargetImg && gemInfo) el.collectTargetImg.src = gemInfo.img;
    el.matchCollectLabel.textContent = remaining === 0 ? "수집 완료!" : `남은 ${gemInfo ? gemInfo.name : "진주"}`;
    el.matchCollectValue.textContent = remaining === 0 ? "✓" : String(remaining);
    el.matchCollectBox.classList.toggle("goal-done", remaining === 0);
  } else {
    el.matchCollectLabel.textContent = "점수 달성!";
    el.matchCollectValue.textContent = "✓";
    el.matchCollectBox.classList.add("goal-done");
  }
}

function spawnFlyGemParticle(r, c, imgSrc) {
  const cellBtn = el.matchBoard.querySelector(`.gem-cell[data-r="${r}"][data-c="${c}"]`);
  const targetNode = el.collectTargetImg || el.matchCollectBox;
  if (!cellBtn || !targetNode) return;

  const startRect = cellBtn.getBoundingClientRect();
  const targetRect = targetNode.getBoundingClientRect();

  const flyer = document.createElement("img");
  flyer.src = imgSrc;
  flyer.alt = "";
  flyer.className = "fly-gem-particle";
  flyer.style.left = `${startRect.left + startRect.width / 2 - 15}px`;
  flyer.style.top = `${startRect.top + startRect.height / 2 - 15}px`;
  document.body.appendChild(flyer);

  requestAnimationFrame(() => {
    const dx = (targetRect.left + targetRect.width / 2) - (startRect.left + startRect.width / 2);
    const dy = (targetRect.top + targetRect.height / 2) - (startRect.top + startRect.height / 2);
    flyer.style.transform = `translate(${dx}px, ${dy}px) scale(0.55)`;
    flyer.style.opacity = "0.25";
  });

  setTimeout(() => {
    flyer.remove();
    if (el.matchCollectValue) {
      el.matchCollectValue.classList.add("pop-num");
      setTimeout(() => el.matchCollectValue.classList.remove("pop-num"), 200);
    }
  }, 560);
}

function isValidGemCell(r, c) {
  if (r < 0 || r >= currentBoardSize || c < 0 || c >= currentBoardSize) return false;
  if (!Array.isArray(board[r])) return false;
  const cell = board[r][c];
  return Boolean(cell && !cell.void);
}

function renderBoard() {
  const size = currentBoardSize;
  el.matchBoard.innerHTML = "";

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = board[r] && board[r][c];
      if (!cell || cell.void) {
        const voidDiv = document.createElement("div");
        voidDiv.className = "void-cell";
        el.matchBoard.appendChild(voidDiv);
        continue;
      }

      const gemInfo = GEM_TYPES[cell.type] || GEM_TYPES[0];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gem-cell";
      if ((r + c) % 2 === 1) btn.classList.add("alt-tone");

      if (!isValidGemCell(r - 1, c)) btn.classList.add("edge-t");
      if (!isValidGemCell(r + 1, c)) btn.classList.add("edge-b");
      if (!isValidGemCell(r, c - 1)) btn.classList.add("edge-l");
      if (!isValidGemCell(r, c + 1)) btn.classList.add("edge-r");

      btn.dataset.r = String(r);
      btn.dataset.c = String(c);
      btn.setAttribute("aria-label", `${gemInfo.name} 보석 (${r + 1}행 ${c + 1}열)`);
      if (isLocked || isPaused || stageState.cleared) btn.disabled = true;

      if (cell.special === "line") btn.classList.add("special-line");
      if (cell.special === "bomb") btn.classList.add("special-bomb");
      if (cell.frozen) btn.classList.add("frozen");
      if (cell.dropIn) {
        btn.classList.add("drop-in");
        cell.dropIn = false;
      }

      if (selectedCell) {
        if (selectedCell.r === r && selectedCell.c === c) {
          btn.classList.add("selected");
        } else if (Math.abs(selectedCell.r - r) + Math.abs(selectedCell.c - c) === 1) {
          btn.classList.add("adj-hint");
        }
      }

      const img = document.createElement("img");
      img.src = cell.special === "bomb" ? "assets/item_bomb.png" : gemInfo.img;
      img.alt = gemInfo.name;
      img.className = "gem-img";
      btn.appendChild(img);

      btn.addEventListener("pointerdown", (e) => {
        if (!canInteractWithBoard()) return;
        dragStart = { r, c, x: e.clientX, y: e.clientY };
      });

      btn.addEventListener("pointerup", (e) => {
        if (!dragStart) return;
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        const startR = dragStart.r;
        const startC = dragStart.c;
        dragStart = null;

        if (Math.hypot(dx, dy) < 18) return;
        let tr = startR;
        let tc = startC;
        if (Math.abs(dx) > Math.abs(dy)) {
          tc += dx > 0 ? 1 : -1;
        } else {
          tr += dy > 0 ? 1 : -1;
        }
        if (isValidGemCell(tr, tc)) {
          suppressNextClick = true;
          selectedCell = null;
          attemptSwap({ r: startR, c: startC }, { r: tr, c: tc });
        }
      });

      el.matchBoard.appendChild(btn);
    }
  }
}

function spawnWaveBeam(r, c) {
  if (!el.beamLayer) return;
  const pctX = ((c + 0.5) / currentBoardSize) * 100;
  const pctY = ((r + 0.5) / currentBoardSize) * 100;

  const hBeam = document.createElement("div");
  hBeam.className = "wave-beam-h";
  hBeam.style.top = `${pctY}%`;
  el.beamLayer.appendChild(hBeam);

  const vBeam = document.createElement("div");
  vBeam.className = "wave-beam-v";
  vBeam.style.left = `${pctX}%`;
  el.beamLayer.appendChild(vBeam);

  setTimeout(() => {
    hBeam.remove();
    vBeam.remove();
  }, 380);
}

async function triggerSpecialImpact(specialCoords) {
  if (specialCoords.length === 0) return;
  specialCoords.forEach(({ r, c, special }) => {
    if (special === "line") spawnWaveBeam(r, c);
  });

  const card = document.querySelector(".puzzle-card");
  if (card) {
    card.classList.remove("hit-shake");
    void card.offsetWidth;
    card.classList.add("hit-shake");
  }
  await sleep(45);
}

function handleGemClick(r, c) {
  clearAutoHint();
  if (isLocked || isPaused || stageState.cleared) return;
  const cell = board[r] && board[r][c];
  if (!cell || cell.void) return;

  if (cell.special && (!selectedCell || (selectedCell.r === r && selectedCell.c === c))) {
    selectedCell = null;
    triggerSpecialCell(r, c);
    return;
  }

  if (!selectedCell) {
    selectedCell = { r, c };
    playTone(440, 0.08, "sine", 0.04);
    renderBoard();
    scheduleAutoHint();
    return;
  }

  if (selectedCell.r === r && selectedCell.c === c) {
    selectedCell = null;
    renderBoard();
    scheduleAutoHint();
    return;
  }

  const dist = Math.abs(selectedCell.r - r) + Math.abs(selectedCell.c - c);
  if (dist === 1) {
    const first = selectedCell;
    selectedCell = null;
    attemptSwap(first, { r, c });
  } else {
    selectedCell = { r, c };
    playTone(440, 0.08, "sine", 0.04);
    renderBoard();
    scheduleAutoHint();
  }
}

async function triggerSpecialCell(r, c) {
  if (isLocked || isPaused || stageState.cleared) return;
  isLocked = true;
  try {
    stageState.movesLeft = Math.max(0, stageState.movesLeft - 1);
    renderMatchHUD();

    const targets = collectSpecialBlastCoords(r, c, new Set());
    await triggerSpecialImpact([{ r, c, special: board[r]?.[c]?.special || "line" }]);
    await clearCoordsAndCascade(targets, 1);
    await checkStageOutcome();
  } finally {
    isLocked = false;
    renderBoard();
    if (!isPaused && !stageState.cleared) {
      scheduleAutoHint();
    }
  }
}

function collectSpecialBlastCoords(r, c, visited) {
  const key = `${r},${c}`;
  if (visited.has(key)) return [];
  visited.add(key);

  const size = currentBoardSize;
  const cell = board[r] && board[r][c];
  if (!cell || cell.void) return [];

  let result = [{ r, c }];

  if (cell.special === "line") {
    for (let k = 0; k < size; k++) {
      if (isValidGemCell(r, k)) {
        result.push({ r, c: k });
        if (board[r][k].special) result.push(...collectSpecialBlastCoords(r, k, visited));
      }
      if (isValidGemCell(k, c)) {
        result.push({ r: k, c });
        if (board[k][c].special) result.push(...collectSpecialBlastCoords(k, c, visited));
      }
    }
  } else if (cell.special === "bomb") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (isValidGemCell(nr, nc)) {
          result.push({ r: nr, c: nc });
          if (board[nr][nc].special) result.push(...collectSpecialBlastCoords(nr, nc, visited));
        }
      }
    }
  }

  return result;
}

async function attemptSwap(posA, posB) {
  if (isLocked || isPaused || stageState.cleared) return;
  if (!isValidGemCell(posA.r, posA.c) || !isValidGemCell(posB.r, posB.c)) return;

  isLocked = true;
  clearAutoHint();

  try {
    const cellA = board[posA.r][posA.c];
    const cellB = board[posB.r][posB.c];

    board[posA.r][posA.c] = cellB;
    board[posB.r][posB.c] = cellA;
    renderBoard();
    playTone(523.25, 0.1, "sine", 0.05);
    await sleep(160);

    const groups = findMatchGroups(board);
    if (groups.length === 0) {
      board[posA.r][posA.c] = cellA;
      board[posB.r][posB.c] = cellB;
      playTone(220, 0.14, "sawtooth", 0.04);
      showFloatingPopup("3개 이상 연결하세요!");
      return;
    }

    stageState.movesLeft = Math.max(0, stageState.movesLeft - 1);
    renderMatchHUD();

    await resolveAllMatches(posB);
    await checkStageOutcome();
  } finally {
    isLocked = false;
    renderBoard();
    if (!isPaused && !stageState.cleared) {
      scheduleAutoHint();
    }
  }
}

async function resolveAllMatches(pivotPos = null) {
  let combo = 1;
  let groups = findMatchGroups(board);

  while (groups.length > 0) {
    const toClear = new Map();
    const specialSpawns = [];

    groups.forEach((g) => {
      console.log("매치 그룹 크기:", groups.map((x) => x.coords.length));
      g.coords.forEach(({ r, c }) => toClear.set(`${r},${c}`, { r, c }));

      if (g.coords.length >= 5) {
        const spawn = pivotPos && g.coords.some((p) => p.r === pivotPos.r && p.c === pivotPos.c)
          ? pivotPos
          : g.coords[Math.floor(g.coords.length / 2)];
        specialSpawns.push({ r: spawn.r, c: spawn.c, type: g.type, special: "bomb" });
      } else if (g.coords.length === 4) {
        const spawn = pivotPos && g.coords.some((p) => p.r === pivotPos.r && p.c === pivotPos.c)
          ? pivotPos
          : g.coords[1];
        specialSpawns.push({ r: spawn.r, c: spawn.c, type: g.type, special: "line" });
      }
    });

    const visited = new Set();
    const expanded = [];
    const triggeredSpecials = [];

    toClear.forEach(({ r, c }) => {
      expanded.push({ r, c });
      if (board[r] && board[r][c] && board[r][c].special) {
        triggeredSpecials.push({ r, c, special: board[r][c].special });
        expanded.push(...collectSpecialBlastCoords(r, c, visited));
      }
    });

    if (triggeredSpecials.length > 0) {
      await triggerSpecialImpact(triggeredSpecials);
    }

    await clearCoordsAndCascade(expanded, combo, specialSpawns);
    pivotPos = null;
    combo++;
    groups = findMatchGroups(board);
  }
}

async function clearCoordsAndCascade(coordsList, combo, specialSpawns = []) {
  const cfg = STAGE_CONFIGS[state.level - 1] || STAGE_CONFIGS[0];
  const buffs = getActiveBuffs();
  const size = currentBoardSize;
  const uniqueMap = new Map();
  coordsList.forEach(({ r, c }) => {
    if (isValidGemCell(r, c)) uniqueMap.set(`${r},${c}`, { r, c });
  });

  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  uniqueMap.forEach(({ r, c }) => {
    dirs.forEach(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (isValidGemCell(nr, nc) && board[nr][nc].frozen) {
        board[nr][nc].frozen = false;
      }
    });
  });

  let gainedScore = 0;
  uniqueMap.forEach(({ r, c }) => {
    const cell = board[r][c];
    if (!cell) return;
    const gemInfo = GEM_TYPES[cell.type];
    if (cfg.collectType && gemInfo && gemInfo.id === cfg.collectType) {
      stageState.collected++;
      spawnFlyGemParticle(r, c, gemInfo.img);
    }
    gainedScore += Math.round(30 * combo * buffs.scoreMult);

    const btn = el.matchBoard.querySelector(`.gem-cell[data-r="${r}"][data-c="${c}"]`);
    if (btn) btn.classList.add("matched");
  });

  stageState.score += gainedScore;
  renderMatchHUD();
  playComboNote(combo);
  showFloatingPopup(combo > 1 ? `${combo} COMBO! +${gainedScore}` : `+${gainedScore}`);

  await sleep(270);

  uniqueMap.forEach(({ r, c }) => { board[r][c] = null; });
  specialSpawns.forEach((sp) => {
    if (isValidGemCell(sp.r, sp.c)) {
      board[sp.r][sp.c] = { type: sp.type, special: sp.special, frozen: false, dropIn: false };
    }
  });

  for (let c = 0; c < size; c++) {
    const activeRows = [];
    for (let r = size - 1; r >= 0; r--) {
      if (board[r][c] && board[r][c].void) continue;
      if (board[r][c] !== null) activeRows.push(board[r][c]);
    }
    let idx = 0;
    for (let r = size - 1; r >= 0; r--) {
      if (board[r][c] && board[r][c].void) continue;
      if (idx < activeRows.length) {
        const movedCell = activeRows[idx++];
        const wasDifferent = board[r][c] !== movedCell;
        board[r][c] = movedCell;
        if (wasDifferent) board[r][c].dropIn = true;
      } else {
        board[r][c] = { type: Math.floor(Math.random() * cfg.gemCount), special: null, frozen: false, dropIn: true };
      }
    }
  }

  renderBoard();
  await sleep(210);
}


function showFloatingPopup(text) {
  const pop = document.createElement("div");
  pop.className = "floating-popup";
  pop.textContent = text;
  el.puzzleArea.appendChild(pop);
  setTimeout(() => pop.remove(), 950);
}

async function runFeverTimeBonus() {
  const remaining = stageState.movesLeft;
  if (remaining <= 0) return 0;

  showFloatingPopup(`✨ FEVER BONUS! 남은 이동 ×${remaining}`);
  const size = currentBoardSize;
  const bonusTargets = [];
  const candidates = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isValidGemCell(r, c)) candidates.push({ r, c });
    }
  }

  for (let i = 0; i < remaining && candidates.length > 0; i++) {
    const idx = Math.floor(Math.random() * candidates.length);
    const pick = candidates.splice(idx, 1)[0];
    board[pick.r][pick.c].special = i % 2 === 0 ? "line" : "bomb";
    bonusTargets.push({ ...pick, special: board[pick.r][pick.c].special });
  }

  stageState.movesLeft = 0;
  renderMatchHUD();
  renderBoard();
  await sleep(380);

  const visited = new Set();
  const blastAll = [];
  bonusTargets.forEach(({ r, c }) => {
    blastAll.push(...collectSpecialBlastCoords(r, c, visited));
  });

  if (blastAll.length > 0) {
    await triggerSpecialImpact(bonusTargets);
    await clearCoordsAndCascade(blastAll, 2);
  }

  return remaining * 2;
}

async function checkStageOutcome() {
  const cfg = STAGE_CONFIGS[state.level - 1] || STAGE_CONFIGS[0];
  const scoreMet = stageState.score >= cfg.targetScore;
  const collectMet = !cfg.collectType || stageState.collected >= cfg.collectTarget;

  if (scoreMet && collectMet) {
    stageState.cleared = true;
    clearAutoHint();

    const feverPearls = await runFeverTimeBonus();

    const isFirstClear = !state.completedLevels.includes(state.level);
    const totalEarned = (isFirstClear ? cfg.rewardPearls : 10) + feverPearls;
    if (isFirstClear) {
      state.completedLevels.push(state.level);
    }
    state.coins += totalEarned;

    const prevArea = getCurrentArea();
    const areaRestored = prevArea.levels.every((lvl) => state.completedLevels.includes(lvl));

    if (state.level < STAGE_CONFIGS.length) {
      state.level++;
    }
    saveState();
    updateHeaderUI();

    playTone(587.33, 0.14, "sine", 0.08);
    setTimeout(() => playTone(783.99, 0.28, "triangle", 0.09), 130);

    el.feedback.classList.remove("error");
    el.feedback.textContent = feverPearls > 0
      ? `✨ 클리어! 기본 보상 + 피버 보너스 = 총 ✦ ${totalEarned} 진주 획득!`
      : `✨ 스테이지 클리어! 보상 ✦ ${totalEarned} 진주를 획득했습니다!`;

    if (areaRestored) {
      el.btnReturnKingdomAfter.classList.add("area-restored-glow");
    }

    if (state.completedLevels.length >= STAGE_CONFIGS.length) {
      el.nextPuzzleLabel.textContent = "루메리아 왕국 엔딩 보기 ✨";
    } else {
      el.nextPuzzleLabel.textContent = `다음 레벨 (LEVEL ${state.level})`;
    }

    el.postAnswerActions.classList.remove("hidden");
    return;
  }

  if (stageState.movesLeft <= 0) {
    clearAutoHint();
    state.turnsLeft = Math.max(0, state.turnsLeft - 1);
    saveState();
    updateHeaderUI();
    playTone(196, 0.3, "sawtooth", 0.06);

    if (state.turnsLeft <= 0) {
      openModal(el.failModal);
    } else {
      const gemInfo = cfg.collectType ? GEM_TYPES.find((g) => g.id === cfg.collectType) : null;
      const remainCollect = cfg.collectType ? Math.max(0, cfg.collectTarget - stageState.collected) : 0;
      const reasons = [];
      if (stageState.score < cfg.targetScore) reasons.push(`목표 점수 <strong>${cfg.targetScore - stageState.score}점</strong> 부족`);
      if (remainCollect > 0) reasons.push(`<strong>${gemInfo ? gemInfo.name : "목표 보석"} ${remainCollect}개</strong> 미수집`);

      el.feedback.classList.add("error", "stage-fail-banner");
      el.feedback.innerHTML = `
        <div class="fail-banner-title">🌊 이동 횟수 소진 · 스테이지 실패</div>
        <div class="fail-banner-reason">${reasons.length ? reasons.join(" · ") + "으로 실패했습니다." : "남은 이동 횟수가 모두 소진되었습니다."} 다시 도전해 보세요!</div>
      `;
      el.nextPuzzleLabel.textContent = "현재 스테이지 다시 도전 ↻";
      el.postAnswerActions.classList.add("is-fail-actions");
      el.postAnswerActions.classList.remove("hidden");
    }
    return;
  }

  if (!hasPossibleMove(board)) {
    board = createInitialBoard(cfg);
    while (!hasPossibleMove(board)) {
      board = createInitialBoard(cfg);
    }
    showFloatingPopup("보드 재배치!");
  }
}

/* ==========================================================================
   모달 & 이벤트 리스너 바인딩
   ========================================================================== */
function openModal(modal) {
  if (!modal) return;
  modal.classList.remove("hidden");
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.add("hidden");
}

function showInfoModal(mode) {
  if (mode === "guide") {
    el.modalEyebrow.textContent = "WELCOME TO LUMERIA";
    el.modalTitle.textContent = "왕국 안내";
    el.modalIntro.textContent = "바다 탐험 퍼즐에서 진주를 모아 어두워진 루메리아 왕국을 되살려 보세요.";
    el.modalContent.innerHTML = `
      <p>• <strong>3매치 규칙:</strong> 인접한 보석을 클릭하거나 드래그해 같은 보석 3개 이상을 연결하세요.</p>
      <p>• <strong>특수 보석:</strong> 4연결 시 번개(⚡), 5연결 이상 시 폭탄(💣)이 생성됩니다.</p>
      <p>• <strong>왕국 꾸미기:</strong> 획득한 진주로 장식을 배치하면 이동 횟수 증가·점수 보너스·시작 특수 보석 축복이 해금됩니다.</p>
    `;
  } else {
    el.modalEyebrow.textContent = "ADVENTURE TIP";
    el.modalTitle.textContent = "모험의 힌트";
    el.modalIntro.textContent = "효율적으로 스테이지를 돌파하는 팁입니다.";
    el.modalContent.innerHTML = `
      <p>• <strong>목표 집중:</strong> 점수뿐만 아니라 남은 목표 보석 개수를 함께 노리세요.</p>
      <p>• <strong>얼음 해제:</strong> 얼어붙은 칸 옆에서 보석을 터뜨리면 얼음이 녹습니다.</p>
      <p>• <strong>남은 이동 피버:</strong> 목표 달성 시 남은 이동 횟수만큼 추가 폭발과 진주 보너스가 터집니다!</p>
    `;
  }
  openModal(el.guideModal);
}

el.startButton.addEventListener("click", () => {
  showScreen("game");
  switchView("kingdom");
});

el.guideButton.addEventListener("click", () => showInfoModal("guide"));
el.hintButton.addEventListener("click", () => showInfoModal("hint"));

if (el.btnToggleShop && el.shopDrawer) {
  el.btnToggleShop.addEventListener("click", () => {
    renderShopDrawer();
    el.shopDrawer.classList.toggle("hidden");
  });
}
if (el.btnCloseShop && el.shopDrawer) {
  el.btnCloseShop.addEventListener("click", () => el.shopDrawer.classList.add("hidden"));
}

el.btnGoExplore.addEventListener("click", () => {
  if (state.completedLevels.length >= STAGE_CONFIGS.length) {
    showScreen("ending");
  } else {
    switchView("puzzle");
  }
});

el.btnRestartLevel1?.addEventListener("click", () => {
  playTone(523.25, 0.08, "sine", 0.05);
  state = { ...defaultState, ownedDecor: [], completedLevels: [] };
  hasActiveStageSession = false;
  activeStageLevel = null;
  lastPurchasedDecorId = null;
  saveState();
  updateKingdomUI();
  setBanner("1단계부터 다시 시작할 준비가 되었어요! 바다 탐험을 떠나보세요.");
});

el.btnBackKingdom.addEventListener("click", () => switchView("kingdom"));
el.btnReturnKingdomAfter.addEventListener("click", () => switchView("kingdom"));

el.btnNextPuzzle.addEventListener("click", () => {
  if (state.completedLevels.length >= STAGE_CONFIGS.length) {
    showScreen("ending");
  } else {
    initMatchStage();
  }
});

el.pauseButton.addEventListener("click", () => {
  isPaused = true;
  clearAutoHint();
  renderBoard();
  openModal(el.pauseModal);
});

el.resumeButton?.addEventListener("click", () => {
  playTone(587.33, 0.1, "sine", 0.05);
  isPaused = false;
  closeModal(el.pauseModal);
  renderBoard();
  scheduleAutoHint();
});

el.pauseKingdomButton?.addEventListener("click", () => {
  playTone(523.25, 0.08, "sine", 0.05);
  isPaused = false;
  isLocked = false;
  closeModal(el.pauseModal);
  switchView("kingdom");
});

el.muteButton.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  saveState();
  updateHeaderUI();
});

el.restartButton.addEventListener("click", () => {
  isPaused = true;
  clearAutoHint();
  renderBoard();
  openModal(el.resetModal);
});

el.cancelReset.addEventListener("click", () => {
  isPaused = false;
  closeModal(el.resetModal);
  renderBoard();
  scheduleAutoHint();
});

el.retryCurrentLevel?.addEventListener("click", () => {
  playTone(587.33, 0.1, "sine", 0.06);
  isPaused = false;
  isLocked = false;
  closeModal(el.resetModal);
  showScreen("game");
  el.gameScreen.classList.add("in-puzzle");
  el.kingdomView.classList.add("hidden");
  el.puzzleView.classList.remove("hidden");
  initMatchStage();
  setBanner(`LEVEL ${state.level} 현재 판을 다시 시작합니다!`);
});

el.confirmReset.addEventListener("click", () => {
  state = { ...defaultState, ownedDecor: [], completedLevels: [] };
  hasActiveStageSession = false;
  activeStageLevel = null;
  lastPurchasedDecorId = null;
  saveState();
  closeModal(el.resetModal);
  switchView("kingdom");
  setBanner("1단계부터 새로운 여행을 시작합니다! 첫 번째 탐험을 떠나보세요.");
});

el.failRetryButton.addEventListener("click", () => {
  state = { ...defaultState, ownedDecor: [], completedLevels: [] };
  hasActiveStageSession = false;
  activeStageLevel = null;
  lastPurchasedDecorId = null;
  saveState();
  closeModal(el.failModal);
  switchView("puzzle");
});

el.endingBackKingdom.addEventListener("click", () => {
  showScreen("game");
  switchView("kingdom");
});

el.endingRestart.addEventListener("click", () => {
  state = { ...defaultState, ownedDecor: [], completedLevels: [] };
  hasActiveStageSession = false;
  activeStageLevel = null;
  lastPurchasedDecorId = null;
  saveState();
  showScreen("game");
  switchView("kingdom");
});

document.querySelectorAll(".modal .modal-backdrop, .modal .modal-close").forEach((node) => {
  node.addEventListener("click", (e) => {
    const modal = e.target.closest(".modal");
    if (modal === el.pauseModal || modal === el.resetModal) {
      isPaused = false;
      renderBoard();
    }
    closeModal(modal);
    scheduleAutoHint();
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal:not(.hidden)").forEach((m) => {
      if (m === el.pauseModal || m === el.resetModal) isPaused = false;
      closeModal(m);
    });
    renderBoard();
    scheduleAutoHint();
  } else if ((e.key === "p" || e.key === "P") && !el.gameScreen.classList.contains("hidden")) {
    if (el.pauseModal.classList.contains("hidden")) {
      isPaused = true;
      clearAutoHint();
      renderBoard();
      openModal(el.pauseModal);
    } else {
      isPaused = false;
      closeModal(el.pauseModal);
      renderBoard();
      scheduleAutoHint();
    }
  }
});

/* 초기 진입 */
if (state.level > 1 || state.coins > 0 || state.ownedDecor.length > 0 || state.completedLevels.length > 0) {
  if (el.startButtonLabel) el.startButtonLabel.textContent = "이어서 여행하기";
}

const savedView = loadSavedView();
if (savedView && savedView.screen === "game") {
  showScreen("game");
  switchView(savedView.view === "puzzle" ? "puzzle" : "kingdom");
} else if (savedView && savedView.screen === "ending" && state.completedLevels.length >= STAGE_CONFIGS.length) {
  showScreen("ending");
} else {
  showScreen("start");
}