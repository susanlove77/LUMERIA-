<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#102b3b">
  <title>LUMERIA | The Little Kingdom Beneath the Sea</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <main id="app">

    <!-- =========================
         SCREEN 01. 시작 화면
    ========================== -->
    <section id="start-screen" class="screen">
      <div class="opening-decoration" aria-hidden="true">
        <span class="bubble bubble-one"></span>
        <span class="bubble bubble-two"></span>
        <span class="bubble bubble-three"></span>
        <span class="bubble bubble-four"></span>
        <span class="star star-one">✧</span>
        <span class="star star-two">✦</span>
        <span class="star star-three">✧</span>
      </div>

      <div class="title-content">
        <p class="subtitle">✧ THE LITTLE KINGDOM BENEATH THE SEA ✧</p>

        <h1>LUMERIA</h1>

        <div class="title-divider">
          <span></span>
          ✧
          <span></span>
        </div>

        <p class="description">
          잊혀진 바닷속 왕국에<br>
          다시 빛을 밝혀 주세요
        </p>

        <p class="welcome-note" id="start-welcome-note">
          신비로운 바다의 문이 열리고 있어요.
        </p>

        <button id="start-button" class="primary-button">
          <span id="start-button-label">여행 시작하기</span>
          <span class="button-arrow">→</span>
        </button>

        <div class="guide-buttons">
          <button id="guide-button" class="guide-card">
            <span class="guide-icon">♧</span>
            <span class="guide-name">여행 안내서</span>
            <span class="guide-caption">ABOUT THE JOURNEY</span>
            <span class="guide-more">게임 방법 알아보기 ↗</span>
          </button>

          <button id="hint-button" class="guide-card hint-card">
            <span class="guide-icon">✧</span>
            <span class="guide-name">모험의 힌트</span>
            <span class="guide-caption">ADVENTURE TIPS</span>
            <span class="guide-more">플레이 팁 확인하기 ↗</span>
          </button>
        </div>
      </div>

      <p class="bottom-caption">
        EXPLORE · COLLECT · RESTORE
      </p>
    </section>

    <!-- =========================
         SCREEN 02. 메인 화면 (왕국 단독 뷰 / 퍼즐 단독 뷰 전환)
    ========================== -->
    <section id="game-screen" class="screen hidden">

      <header class="game-header">
        <div class="brand-area">
          <h1>LUMERIA</h1>
          <span id="area-badge" class="area-badge">AREA 01 · 산호의 해변</span>
        </div>

        <div class="header-right">
          <div class="game-info" aria-label="게임 상태">
            <span class="info-pill">LEVEL <strong id="level">1</strong>/10</span>
            <span class="info-pill">남은 기회 <strong id="turns-left">15</strong></span>
            <span class="info-pill pearl-pill">✦ 진주 <strong id="coins">0</strong></span>
          </div>

          <div class="utility-controls">
            <button id="pause-button" class="util-btn" aria-label="일시정지 (P)" title="일시정지 (P)">⏸ 일시정지</button>
            <button id="mute-button" class="util-btn" aria-pressed="false" title="효과음 켜기/끄기">🔊 소리 켬</button>
            <button id="restart-button" class="util-btn danger-btn" title="처음부터 다시 시작">↺ 초기화</button>
          </div>
        </div>
      </header>

      <!-- 상태 안내 배너 -->
      <div id="status-banner" class="status-banner" role="status" aria-live="polite">
        루메리아에 오신 것을 환영합니다.
      </div>

      <!-- =========================================
           VIEW A. 작은 해저 왕국 단독 화면
      ========================================== -->
      <div id="kingdom-view" class="single-view">
        <section class="kingdom-section" aria-label="루메리아 해저 왕국">
          <div class="kingdom-header-bar">
            <div>
              <h2>작은 해저 왕국</h2>
              <p id="restoration-status" class="restoration-text">빛을 잃고 어두워진 왕국 (복원 0/3)</p>
            </div>
            <div class="restoration-dots" aria-label="지역 복원 단계">
              <span class="dot" id="dot-area-1" title="AREA 01 산호 정원"></span>
              <span class="dot" id="dot-area-2" title="AREA 02 별빛 거리"></span>
              <span class="dot" id="dot-area-3" title="AREA 03 진주의 궁전"></span>
            </div>
          </div>

          <div id="kingdom-stage" class="kingdom-stage stage-0">
            <div class="ocean-rays" aria-hidden="true"></div>
            <div class="stage-bubbles" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span>
            </div>

            <!-- 4-1. 진주의 궁전 -->
            <div class="zone zone-palace" data-zone="palace">
              <div class="palace-silhouette" aria-hidden="true">
                <div class="palace-spire left-spire"></div>
                <div class="palace-dome">
                  <div class="light-pearl" id="light-pearl" title="빛의 진주"></div>
                </div>
                <div class="palace-spire right-spire"></div>
              </div>
              <span class="zone-label">진주의 궁전</span>
            </div>

            <!-- 4-2. 산호 정원 -->
            <div class="zone zone-garden" data-zone="garden">
              <div class="zone-glow"></div>
              <div class="decor-slot" id="slot-coral" data-item="coral" aria-label="빛나는 산호">
                <div class="art-coral"></div>
                <span class="decor-tag">빛나는 산호</span>
              </div>
              <div class="decor-slot" id="slot-flower" data-item="flower" aria-label="바다꽃">
                <div class="art-flower"></div>
                <span class="decor-tag">바다꽃</span>
              </div>
              <span class="zone-label">산호 정원</span>
            </div>

            <!-- 4-3. 별빛 거리 -->
            <div class="zone zone-street" data-zone="street">
              <div class="zone-glow"></div>
              <div class="decor-slot" id="slot-jellyfish" data-item="jellyfish" aria-label="해파리 조명">
                <div class="art-jellyfish"></div>
                <span class="decor-tag">해파리 조명</span>
              </div>
              <div class="decor-slot" id="slot-crystal" data-item="crystal" aria-label="별빛 수정">
                <div class="art-crystal"></div>
                <span class="decor-tag">별빛 수정</span>
              </div>
              <span class="zone-label">별빛 거리</span>
            </div>

            <!-- 4-4. 진주 광장 -->
            <div class="zone zone-plaza" data-zone="plaza">
              <div class="zone-glow"></div>
              <div class="decor-slot" id="slot-pearl-obj" data-item="pearl_obj" aria-label="진주 오브제">
                <div class="art-pearl-obj"></div>
                <span class="decor-tag">진주 오브제</span>
              </div>
              <div class="decor-slot" id="slot-fountain" data-item="fountain" aria-label="조개 분수">
                <div class="art-fountain"></div>
                <span class="decor-tag">조개 분수</span>
              </div>
              <span class="zone-label">진주 광장</span>
            </div>

            <div class="seabed" aria-hidden="true"></div>
          </div>

          <div class="kingdom-footer-bar">
            <span>배치된 장식: <strong id="owned-count">0</strong> / 6</span>
            <span class="hint-inline">※ 지역을 완료할수록 왕국에 빛이 돌아옵니다.</span>
          </div>

          <!-- 왕국 메인 선택 버튼 -->
          <div class="kingdom-main-actions">
            <button id="btn-go-explore" class="primary-button kingdom-cta">
              <span id="explore-cta-label">🧭 탐험하기 (LEVEL 1)</span>
              <span class="button-arrow">→</span>
            </button>

            <button id="btn-toggle-shop" class="secondary-action-btn" aria-expanded="false">
              <span>🐚 왕국 꾸미기</span>
              <span id="shop-badge" class="shop-badge hidden">구매 가능</span>
            </button>
          </div>
        </section>

        <!-- 왕국 꾸미기 상점 (왕국 아래에 열려 장식 배치를 즉시 확인) -->
        <section id="shop-drawer" class="shop-drawer hidden" aria-label="장식 아이템 상점">
          <div class="shop-header">
            <div>
              <h2>장식 아이템 상점</h2>
              <p>구매한 장식은 위 왕국의 지정된 구역에 즉시 나타납니다.</p>
            </div>
            <div class="shop-pearl-box">
              보유 진주 <strong id="decoration-coins">0</strong>
            </div>
          </div>

          <div id="shop-list" class="shop-list"></div>
        </section>
      </div>

      <!-- =========================================
           VIEW B. 퍼즐 탐험 단독 화면
      ========================================== -->
      <div id="puzzle-view" class="single-view hidden">
        <section class="puzzle-card" aria-label="해양 퍼즐 탐험">
          <div class="puzzle-top-nav">
            <button id="btn-back-kingdom" class="back-kingdom-btn">
              ← 왕국으로 돌아가기
            </button>
            <div class="stage-meta">
              <span id="difficulty-chip" class="difficulty-chip easy">난이도: 쉬움</span>
              <span id="level-progress-text" class="progress-text">산호의 해변 (1 / 3)</span>
            </div>
          </div>

          <div class="puzzle-header-text">
            <h2 id="stage-title">AREA 01. 산호의 해변</h2>
            <p id="stage-description">기본적인 해양 지식을 활용하는 첫 번째 탐험 지역입니다.</p>
          </div>

          <div id="puzzle-area">
            <p class="question-label" id="question-number">PUZZLE 01</p>
            <p id="question">퍼즐을 불러오는 중...</p>
            <div id="answer-buttons"></div>
          </div>

          <p id="feedback" aria-live="polite"></p>

          <!-- 정답 후 플레이어가 직접 선택하는 행동 버튼 -->
          <div id="post-answer-actions" class="post-answer-actions hidden">
            <button id="btn-return-kingdom-after" class="secondary-action-btn return-kingdom-btn">
              ✦ 왕국으로 돌아가기
            </button>
            <button id="btn-next-puzzle" class="primary-button next-puzzle-btn">
              <span id="next-puzzle-label">다음 레벨</span>
              <span class="button-arrow">→</span>
            </button>
          </div>
        </section>
      </div>

    </section>

    <!-- =========================
         SCREEN 03. 엔딩 화면
    ========================== -->
    <section id="ending-screen" class="screen hidden">
      <div class="ending-card">
        <div class="ending-pearl-aura" aria-hidden="true">
          <div class="ending-pearl"></div>
        </div>
        <p class="subtitle">✦ THE END — LUMERIA ✦</p>
        <h1>루메리아의 빛이 다시 깨어났어요!</h1>
        <p class="ending-message">
          "오랜 시간 잠들어 있던 빛이 다시 깨어났어요."<br>
          "당신 덕분에 루메리아 왕국이 다시 빛나기 시작했습니다."
        </p>

        <div class="ending-stats">
          <div class="stat-box">
            <span>최종 보유 진주</span>
            <strong id="ending-pearls">0</strong>
          </div>
          <div class="stat-box">
            <span>배치한 장식</span>
            <strong id="ending-decor">0 / 6</strong>
          </div>
          <div class="stat-box">
            <span>사용한 기회</span>
            <strong id="ending-turns">0 / 15</strong>
          </div>
        </div>

        <div class="ending-actions">
          <button id="ending-back-kingdom" class="cancel-reset">왕국으로 돌아가 꾸미기</button>
          <button id="ending-restart" class="primary-button">
            <span>다시 시작하기</span>
            <span class="button-arrow">→</span>
          </button>
        </div>
      </div>
    </section>

    <!-- =========================
         모달 1: 여행 안내서 / 모험의 힌트
    ========================== -->
    <div id="guide-modal" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-backdrop"></div>
      <section class="modal-panel">
        <button class="modal-close" aria-label="닫기">×</button>
        <p class="modal-eyebrow" id="modal-eyebrow">WELCOME TO LUMERIA</p>
        <h2 id="modal-title">여행 안내서</h2>
        <p class="modal-intro" id="modal-intro">루메리아에서 펼쳐질 모험을 소개합니다.</p>
        <div id="modal-content" class="modal-content"></div>
      </section>
    </div>

    <!-- =========================
         모달 2: 일시정지
    ========================== -->
    <div id="pause-modal" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="pause-title">
      <div class="modal-backdrop"></div>
      <section class="modal-panel reset-panel">
        <div class="reset-decoration">✧ ⏸ ✧</div>
        <p class="modal-eyebrow">PAUSED</p>
        <h2 id="pause-title">잠시 쉬어갈까요?</h2>
        <p class="reset-description">
          루메리아의 바다가 잠시 고요해졌습니다.<br>
          준비가 되면 언제든 다시 빛을 찾아 떠나보세요.
        </p>
        <div class="reset-buttons">
          <button id="resume-button" class="confirm-reset">탐험 재개 (P)</button>
        </div>
      </section>
    </div>

    <!-- =========================
         모달 3: 탐험 실패
    ========================== -->
    <div id="fail-modal" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="fail-title">
      <div class="modal-backdrop"></div>
      <section class="modal-panel reset-panel">
        <div class="reset-decoration">✧ ◇ ✧</div>
        <p class="modal-eyebrow">THE LIGHT FADED</p>
        <h2 id="fail-title">바다의 빛이 잠시 흩어졌어요</h2>
        <p class="reset-description">
          주어진 탐험 기회를 모두 사용했습니다.<br>
          다시 도전해서 루메리아의 빛을 되찾아 볼까요?
        </p>
        <div class="reset-buttons">
          <button id="fail-retry-button" class="confirm-reset">처음부터 다시 도전하기</button>
        </div>
      </section>
    </div>

    <!-- =========================
         모달 4: 게임 초기화 확인창
    ========================== -->
    <div id="reset-modal" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="reset-title">
      <div class="modal-backdrop"></div>
      <section class="modal-panel reset-panel">
        <div class="reset-decoration">✧ ◇ ✧</div>
        <p class="modal-eyebrow">A NEW JOURNEY AWAITS</p>
        <h2 id="reset-title">다시 여행을 떠날까요?</h2>
        <p class="reset-description">
          지금까지의 탐험과 장식을 초기화하고<br>
          처음부터 새로운 모험을 시작합니다.
        </p>
        <div class="reset-buttons">
          <button id="cancel-reset" class="cancel-reset">계속 탐험하기</button>
          <button id="confirm-reset" class="confirm-reset">새로 시작하기</button>
        </div>
      </section>
    </div>

  </main>
</body>
</html>