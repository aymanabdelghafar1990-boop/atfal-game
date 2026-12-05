(() => {
  const STORAGE_KEY = 'atfal_game_save_v1';

  const DEFAULT_SAVE = {
    unlocked: { arabic: 0, english: 0, math: 0 },
    stars: {},
    parentUnlockAll: false,
    mathLang: 'ar'
  };

  let save = loadSave();
  let currentCategory = null;
  let currentLevelIndex = 0;
  let currentQuestions = [];
  let currentQuestionIndex = 0;
  let mistakesInLevel = 0;
  let isTransitioning = false;
  let currentQuestionSpeak = null;

  // DOM refs
  const screens = {
    home: document.getElementById('screen-home'),
    levels: document.getElementById('screen-levels'),
    learn: document.getElementById('screen-learn'),
    play: document.getElementById('screen-play'),
    win: document.getElementById('screen-win')
  };

  const btnBack = document.getElementById('btn-back');
  const btnLang = document.getElementById('btn-lang');
  const btnSound = document.getElementById('btn-sound');
  const totalStarsEl = document.getElementById('total-stars');
  const levelsTitleEl = document.getElementById('levels-title');
  const levelsGridEl = document.getElementById('levels-grid');
  const learnTitleEl = document.getElementById('learn-title');
  const learnCardsEl = document.getElementById('learn-cards');
  const btnStartQuiz = document.getElementById('btn-start-quiz');
  const quizFillEl = document.getElementById('quiz-progress-fill');
  const quizStepEl = document.getElementById('quiz-step-text');
  const questionBoxEl = document.getElementById('question-box');
  const choicesGridEl = document.getElementById('choices-grid');
  const feedbackBannerEl = document.getElementById('feedback-banner');
  const winStarsEl = document.getElementById('win-stars');
  const winMessageEl = document.getElementById('win-message');
  const btnNextLevel = document.getElementById('btn-next-level');
  const btnReplayLevel = document.getElementById('btn-replay-level');
  const btnGoLevels = document.getElementById('btn-go-levels');
  const btnParentUnlock = document.getElementById('btn-parent-unlock');

  let currentScreen = 'home';

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        unlocked: { ...DEFAULT_SAVE.unlocked, ...(parsed.unlocked || {}) },
        stars: parsed.stars || {},
        parentUnlockAll: Boolean(parsed.parentUnlockAll),
        mathLang: parsed.mathLang === 'en' ? 'en' : 'ar'
      };
    } catch (_) {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function showScreen(name) {
    currentScreen = name;
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
    btnBack.classList.toggle('hidden', name === 'home');
    if (name === 'home') {
      updateHomeStats();
    }
  }

  function updateHomeStats() {
    const totalStars = Object.values(save.stars).reduce((acc, v) => acc + v, 0);
    totalStarsEl.textContent = totalStars;

    ['arabic', 'english', 'math'].forEach((cat) => {
      const levels = GAME_LEVELS[cat];
      const completedCount = levels.filter((lvl) => (save.stars[lvl.id] || 0) > 0).length;
      const el = document.getElementById(`prog-${cat}`);
      if (el) {
        el.textContent = `${completedCount} / ${levels.length} مستويات`;
      }
    });

    btnParentUnlock.textContent = save.parentUnlockAll
      ? '🔓 وضع الأهل مفعّل (كل المستويات مفتوحة - اضغط مطولاً للإلغاء)'
      : '🔓 وضع الأهل (اضغط مطولاً لفتح كل المستويات)';
    updateLangButton();
  }

  function updateLangButton() {
    btnLang.textContent = save.mathLang === 'en' ? '🗣️ EN' : '🗣️ عربي';
  }

  function openCategory(cat) {
    SoundEngine.playPop();
    currentCategory = cat;
    const titles = {
      arabic: 'الحروف والقراءة والكتابة 🦁',
      english: 'English Letters & Words 🍎',
      math: 'الجمع والطرح (حتى 50) ➕➖'
    };
    levelsTitleEl.textContent = titles[cat];
    renderLevels();
    showScreen('levels');
  }

  function renderLevels() {
    const levels = GAME_LEVELS[currentCategory];
    const maxUnlocked = save.unlocked[currentCategory] || 0;
    levelsGridEl.innerHTML = '';

    levels.forEach((lvl, idx) => {
      const isUnlocked = save.parentUnlockAll || idx <= maxUnlocked;
      const earned = save.stars[lvl.id] || 0;

      const card = document.createElement('button');
      card.className = `level-card ${isUnlocked ? 'unlocked' : 'locked'}`;
      card.disabled = !isUnlocked;

      const starsText = earned > 0 ? '⭐'.repeat(earned) + '☆'.repeat(3 - earned) : (isUnlocked ? '☆☆☆' : '🔒');
      card.innerHTML = `
        <div class="level-num">${lvl.title}</div>
        <div class="level-desc">${lvl.desc}</div>
        <div class="level-stars">${starsText}</div>
      `;

      if (isUnlocked) {
        card.addEventListener('click', () => startLevel(idx));
      }
      levelsGridEl.appendChild(card);
    });
  }

  function startLevel(idx) {
    SoundEngine.playPop();
    currentLevelIndex = idx;
    const level = GAME_LEVELS[currentCategory][idx];

    if (currentCategory === 'math') {
      renderMathLearnScreen(level);
      showScreen('learn');
    } else if ((currentCategory === 'arabic' || currentCategory === 'english') && !level.isReview) {
      learnTitleEl.textContent = 'هيا نتعرّف معاً! 🌟';
      renderLearnScreen(level);
      showScreen('learn');
    } else {
      beginQuiz();
    }
  }

  function renderMathLearnScreen(level) {
    learnTitleEl.textContent = 'مختبر الرياضيات التفاعلي 🧪';
    learnCardsEl.className = 'math-lab-wrap';
    learnCardsEl.innerHTML = '';

    const ADD_EXAMPLES = [
      { a: 2, b: 1, emoji: '🍎', tipAr: 'نجمع ٢ تفاحة مع ١ تفاحة، نعدّهم معاً ليصبحوا ٣!', tipEn: 'Put 2 apples and 1 apple together to make 3!' },
      { a: 3, b: 2, emoji: '⚽', tipAr: 'ننزل ٣ كرات ثم ٢ كرة في السلة، المجموع ٥ كرات!', tipEn: 'Move 3 balls and 2 balls into the basket to get 5!' },
      { a: 4, b: 3, emoji: '🎈', tipAr: 'لدينا ٤ بالونات ونضيف ٣ بالونات أخرى، ليصبحوا ٧!', tipEn: 'Start with 4 balloons and add 3 more to get 7!' },
      { a: 6, b: 4, emoji: '⭐', tipAr: 'هكذا نكوّن العشرة! ٦ نجوم + ٤ نجوم = ١٠ نجوم!', tipEn: 'Making 10! 6 stars + 4 stars = 10 stars!' },
      { a: 10, b: 4, emoji: '🍪', tipAr: 'بعد العشرة: ١٠ بسكويتات + ٤ = ١٤ بسكويتة!', tipEn: 'Beyond 10: 10 cookies + 4 = 14 cookies!' }
    ];

    const SUB_EXAMPLES = [
      { total: 4, take: 1, emoji: '🍎', tipAr: 'كان لدينا ٤ تفاحات، أخذنا ١، تبقى ٣ تفاحات!', tipEn: 'We had 4 apples, take away 1, and 3 are left!' },
      { total: 5, take: 2, emoji: '⚽', tipAr: 'لدينا ٥ كرات، نخرج ٢ منها، فيتبقى ٣ كرات!', tipEn: '5 balls inside, take out 2 balls, 3 are left!' },
      { total: 7, take: 3, emoji: '🎈', tipAr: 'من ٧ بالونات، طارت ٣ بالونات، تبقى ٤ بالونات!', tipEn: '7 balloons, 3 flew away, so 4 are left!' },
      { total: 9, take: 4, emoji: '🐥', tipAr: 'لدينا ٩ كتاكيت، خرج ٤ منها، تبقى ٥ كتاكيت!', tipEn: '9 chicks, take out 4 chicks, 5 chicks remain!' },
      { total: 12, take: 4, emoji: '🚗', tipAr: 'بعد العشرة: ١٢ سيارة، نخرج ٤ منها، يتبقى ٨ سيارات!', tipEn: 'Beyond 10: 12 cars minus 4 equals 8 cars!' }
    ];

    let labOp = level.ops.includes('-') && !level.ops.includes('+') ? '-' : '+';
    let exampleIdx = 0;
    let customExample = null;
    const isEn = save.mathLang === 'en';

    const tabsEl = document.createElement('div');
    tabsEl.className = 'math-lab-tabs';

    const btnAddTab = document.createElement('button');
    btnAddTab.className = 'lab-tab-btn';
    btnAddTab.textContent = isEn ? '➕ Addition' : '➕ تعلّم الجمع';

    const btnSubTab = document.createElement('button');
    btnSubTab.className = 'lab-tab-btn';
    btnSubTab.textContent = isEn ? '➖ Subtraction' : '➖ تعلّم الطرح';

    tabsEl.append(btnAddTab, btnSubTab);

    const stageEl = document.createElement('div');
    stageEl.className = 'math-baskets-area';

    function renderLabStage() {
      btnAddTab.classList.toggle('active', labOp === '+');
      btnSubTab.classList.toggle('active', labOp === '-');
      stageEl.innerHTML = '';

      if (labOp === '+') {
        const ex = customExample || ADD_EXAMPLES[exampleIdx];
        const numA = ex.a;
        const numB = ex.b;
        const emoji = ex.emoji || '⚽';
        let movedCount = 0;

        const tipEl = document.createElement('div');
        tipEl.className = 'math-explain-tip';
        tipEl.textContent = isEn ? ex.tipEn : ex.tipAr;

        const eqEl = document.createElement('div');
        eqEl.className = 'math-explain-eq';
        eqEl.textContent = `${numA} + ${numB} = ?`;

        const rowEl = document.createElement('div');
        rowEl.className = 'math-baskets-row';

        const b1 = createLabBasket(isEn ? 'Basket 1' : 'السلة الأولى', numA, 'ball-a', emoji, onBallMove);
        const plus = document.createElement('div');
        plus.className = 'math-op';
        plus.textContent = '+';
        const b2 = createLabBasket(isEn ? 'Basket 2' : 'السلة الثانية', numB, 'ball-b', emoji, onBallMove);
        rowEl.append(b1, plus, b2);

        const target = document.createElement('div');
        target.className = 'basket-target';
        const countPill = document.createElement('div');
        countPill.className = 'basket-count-pill';
        countPill.textContent = isEn ? 'Tap or drag items here: 0' : 'اضغط أو اسحب إلى السلة: 0';
        const targetHolder = document.createElement('div');
        targetHolder.className = 'balls-holder';
        target.append(countPill, targetHolder);

        enableDropZone(target, (ballClass, btnRef) => onBallMove(ballClass, btnRef));

        function onBallMove(ballClass, sourceBtn) {
          if (sourceBtn.disabled) return;
          sourceBtn.disabled = true;
          sourceBtn.classList.add('ball-removed');
          movedCount++;
          SoundEngine.playBallDrop(movedCount);
          SoundEngine.speakNumber(movedCount, save.mathLang);

          const newBall = document.createElement('button');
          newBall.className = `ball-btn ${ballClass}`;
          newBall.textContent = emoji;
          targetHolder.appendChild(newBall);

          countPill.textContent = isEn ? `In basket now: ${movedCount}` : `في السلة الآن: ${movedCount}`;
          if (movedCount === numA + numB) {
            eqEl.textContent = `${numA} + ${numB} = ${movedCount} 🎉`;
            const sumSpeech = isEn
              ? `${numA} plus ${numB} equals ${movedCount}`
              : `${SoundEngine.toArabicNumber(numA)} زائد ${SoundEngine.toArabicNumber(numB)} يساوي ${SoundEngine.toArabicNumber(movedCount)}`;
            SoundEngine.speak(sumSpeech, isEn ? 'en-US' : 'ar-SA');
          }
        }

        const nav = createLabNav(ADD_EXAMPLES.length);
        const controls = createLabControls(() => {
          customExample = {
            a: 1 + Math.floor(Math.random() * 5),
            b: 1 + Math.floor(Math.random() * 5),
            emoji: MATH_EMOJIS[Math.floor(Math.random() * MATH_EMOJIS.length)],
            tipAr: 'مثال عشوائي: أنزل الكرات في السلة لنجمعها معاً!',
            tipEn: 'Random example: move all items into the basket!'
          };
          renderLabStage();
        }, () => renderLabStage());

        stageEl.append(tipEl, eqEl, rowEl, target, nav, controls);
        SoundEngine.speak(isEn ? ex.tipEn : ex.tipAr, isEn ? 'en-US' : 'ar-SA');
      } else {
        const ex = customExample || SUB_EXAMPLES[exampleIdx];
        const total = ex.total;
        const take = ex.take;
        const emoji = ex.emoji || '⚽';
        let removedCount = 0;

        const tipEl = document.createElement('div');
        tipEl.className = 'math-explain-tip';
        tipEl.textContent = isEn ? ex.tipEn : ex.tipAr;

        const eqEl = document.createElement('div');
        eqEl.className = 'math-explain-eq';
        eqEl.textContent = `${total} - ${take} = ?`;

        const mainBasket = document.createElement('div');
        mainBasket.className = 'basket-box basket-warm';
        const label = document.createElement('div');
        label.className = 'basket-label';
        label.textContent = isEn ? `Take out ${take} (${total} inside)` : `أخرج ${take} من السلة (بداخلها ${total})`;
        const holder = document.createElement('div');
        holder.className = 'balls-holder';

        for (let i = 0; i < total; i++) {
          const ball = document.createElement('button');
          ball.className = 'ball-btn ball-a';
          ball.textContent = emoji;
          ball.addEventListener('click', () => removeOne(ball));
          holder.appendChild(ball);
        }
        mainBasket.append(label, holder);

        const outBox = document.createElement('div');
        outBox.className = 'basket-target';
        const outPill = document.createElement('div');
        outPill.className = 'basket-count-pill';
        outPill.textContent = isEn ? `Removed: 0 of ${take}` : `أخرجنا: 0 من ${take}`;
        const outHolder = document.createElement('div');
        outHolder.className = 'balls-holder';
        outBox.append(outPill, outHolder);

        function removeOne(ball) {
          if (ball.disabled || removedCount >= take) return;
          ball.disabled = true;
          ball.classList.add('ball-removed');
          removedCount++;
          SoundEngine.playBallDrop(removedCount);
          SoundEngine.speakNumber(removedCount, save.mathLang);

          const moved = document.createElement('span');
          moved.className = 'ball-btn ball-b';
          moved.textContent = emoji;
          outHolder.appendChild(moved);

          const remaining = total - removedCount;
          outPill.textContent = isEn
            ? `Removed: ${removedCount} | Left: ${remaining}`
            : `أخرجنا: ${removedCount} | المتبقي في السلة: ${remaining}`;
          if (removedCount === take) {
            eqEl.textContent = `${total} - ${take} = ${remaining} 🎉`;
            const subSpeech = isEn
              ? `${total} minus ${take} equals ${remaining}`
              : `${SoundEngine.toArabicNumber(total)} ناقص ${SoundEngine.toArabicNumber(take)} يساوي ${SoundEngine.toArabicNumber(remaining)}`;
            SoundEngine.speak(subSpeech, isEn ? 'en-US' : 'ar-SA');
          }
        }

        const nav = createLabNav(SUB_EXAMPLES.length);
        const controls = createLabControls(() => {
          const t = 3 + Math.floor(Math.random() * 7);
          const k = 1 + Math.floor(Math.random() * (t - 1));
          customExample = {
            total: t,
            take: k,
            emoji: MATH_EMOJIS[Math.floor(Math.random() * MATH_EMOJIS.length)],
            tipAr: `مثال عشوائي: لدينا ${t}، نخرج ${k} لنعرف المتبقي!`,
            tipEn: `Random example: ${t} items, take out ${k}!`
          };
          renderLabStage();
        }, () => renderLabStage());

        stageEl.append(tipEl, eqEl, mainBasket, outBox, nav, controls);
        SoundEngine.speak(isEn ? ex.tipEn : ex.tipAr, isEn ? 'en-US' : 'ar-SA');
      }
    }

    function createLabNav(totalCount) {
      const row = document.createElement('div');
      row.className = 'lab-nav-row';

      const prevBtn = document.createElement('button');
      prevBtn.className = 'ctrl-btn';
      prevBtn.textContent = isEn ? '⬅️ Prev' : '➡️ السابق';
      prevBtn.addEventListener('click', () => {
        SoundEngine.playPop();
        customExample = null;
        exampleIdx = (exampleIdx - 1 + totalCount) % totalCount;
        renderLabStage();
      });

      const badge = document.createElement('span');
      badge.className = 'lab-step-badge';
      badge.textContent = customExample
        ? (isEn ? 'Random' : 'مثال عشوائي')
        : (isEn ? `Example ${exampleIdx + 1} / ${totalCount}` : `مثال ${exampleIdx + 1} من ${totalCount}`);

      const nextBtn = document.createElement('button');
      nextBtn.className = 'ctrl-btn';
      nextBtn.textContent = isEn ? 'Next ➡️' : 'التالي ⬅️';
      nextBtn.addEventListener('click', () => {
        SoundEngine.playPop();
        customExample = null;
        exampleIdx = (exampleIdx + 1) % totalCount;
        renderLabStage();
      });

      row.append(prevBtn, badge, nextBtn);
      return row;
    }

    function createLabBasket(title, count, ballClass, emoji, onMove) {
      const box = document.createElement('div');
      box.className = 'basket-box';
      const lbl = document.createElement('div');
      lbl.className = 'basket-label';
      lbl.textContent = `${title}: ${count}`;
      const holder = document.createElement('div');
      holder.className = 'balls-holder';

      for (let i = 0; i < count; i++) {
        const ball = document.createElement('button');
        ball.className = `ball-btn ${ballClass}`;
        ball.textContent = emoji;
        ball.draggable = true;
        ball.addEventListener('click', () => onMove(ballClass, ball));
        ball.addEventListener('dragstart', (e) => {
          window.__dragBall = { ballClass, btn: ball };
          e.dataTransfer.setData('text/plain', ballClass);
        });
        holder.appendChild(ball);
      }
      box.append(lbl, holder);
      return box;
    }

    function createLabControls(onNewExample, onReset) {
      const wrap = document.createElement('div');
      wrap.className = 'builder-controls';
      const btnNew = document.createElement('button');
      btnNew.className = 'ctrl-btn ctrl-check';
      btnNew.textContent = '🎲 مثال جديد';
      btnNew.addEventListener('click', () => {
        SoundEngine.playPop();
        onNewExample();
      });

      const btnReset = document.createElement('button');
      btnReset.className = 'ctrl-btn ctrl-clear';
      btnReset.textContent = '🔄 إعادة';
      btnReset.addEventListener('click', () => {
        SoundEngine.playPop();
        onReset();
      });

      wrap.append(btnReset, btnNew);
      return wrap;
    }

    btnAddTab.addEventListener('click', () => {
      SoundEngine.playPop();
      labOp = '+';
      renderLabStage();
    });
    btnSubTab.addEventListener('click', () => {
      SoundEngine.playPop();
      labOp = '-';
      renderLabStage();
    });

    learnCardsEl.append(tabsEl, stageEl);
    renderLabStage();
  }

  function enableDropZone(targetEl, onDropBall) {
    targetEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      targetEl.classList.add('drag-over');
    });
    targetEl.addEventListener('dragleave', () => {
      targetEl.classList.remove('drag-over');
    });
    targetEl.addEventListener('drop', (e) => {
      e.preventDefault();
      targetEl.classList.remove('drag-over');
      if (window.__dragBall) {
        const { ballClass, btn } = window.__dragBall;
        window.__dragBall = null;
        onDropBall(ballClass, btn);
      }
    });
  }

  function renderLearnScreen(level) {
    learnCardsEl.className = 'learn-cards';
    learnCardsEl.innerHTML = '';
    const lang = currentCategory === 'arabic' ? 'ar-EG' : 'en-US';

    level.items.slice(0, 8).forEach((item) => {
      const card = document.createElement('button');
      card.className = 'learn-card';
      const mainText = item.sentence || item.word || (currentCategory === 'english' && item.lower ? `${item.char} ${item.lower}` : item.char);
      const subWord = (item.word && item.word !== mainText) ? item.word : '';
      card.innerHTML = `
        <div class="learn-char" style="${item.sentence ? 'font-size:1.4rem;' : ''}">${mainText}</div>
        <div class="learn-emoji">${item.emoji || '🌟'}</div>
        ${subWord ? `<div class="learn-word">${subWord}</div>` : ''}
      `;
      card.addEventListener('click', () => {
        SoundEngine.playPop();
        const spoken = item.sentence || (currentCategory === 'arabic'
          ? (item.word && item.word !== item.name ? `${item.name}، ${item.word}` : (item.name || item.word))
          : (item.word && item.word !== item.char ? `${item.char}, ${item.word}` : (item.char || item.word)));
        SoundEngine.speak(spoken, lang);
      });
      learnCardsEl.appendChild(card);
    });
  }

  function beginQuiz() {
    const level = GAME_LEVELS[currentCategory][currentLevelIndex];
    currentQuestions = buildQuestions(currentCategory, level);
    currentQuestionIndex = 0;
    mistakesInLevel = 0;
    isTransitioning = false;
    showScreen('play');
    renderQuestion();
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickRandomDistractors(pool, excludeVal, count, getKey) {
    const filtered = shuffle(pool).filter((x) => getKey(x) !== excludeVal);
    return filtered.slice(0, count);
  }

  function buildQuestions(category, level) {
    const questions = [];

    if (category === 'math') {
      const minVal = level.minVal || 1;
      const usedEquations = new Set();
      const shuffledEmojis = shuffle(MATH_EMOJIS);

      for (let i = 0; i < level.questionCount; i++) {
        let op, a, b, answer, eqKey;
        let attempts = 0;

        do {
          attempts++;
          op = level.ops[Math.floor(Math.random() * level.ops.length)];
          if (op === '+') {
            const low = Math.max(2, minVal);
            const targetSum = low + Math.floor(Math.random() * Math.max(1, level.maxVal - low + 1));
            a = 1 + Math.floor(Math.random() * Math.max(1, targetSum - 1));
            b = Math.max(1, targetSum - a);
            answer = a + b;
          } else {
            const low = Math.max(2, minVal);
            a = low + Math.floor(Math.random() * Math.max(1, level.maxVal - low + 1));
            b = 1 + Math.floor(Math.random() * (a - 1));
            answer = a - b;
          }
          eqKey = `${a}${op}${b}`;
        } while (usedEquations.has(eqKey) && attempts < 30);

        usedEquations.add(eqKey);
        const emoji = shuffledEmojis[i % shuffledEmojis.length];

        const choiceSet = new Set([answer]);
        while (choiceSet.size < 3) {
          const spread = level.maxVal > 15 ? 5 : 3;
          const delta = Math.floor(Math.random() * (spread * 2 + 1)) - spread;
          const candidate = Math.max(0, Math.min(level.maxVal + 5, answer + delta));
          if (candidate !== answer) choiceSet.add(candidate);
        }

        questions.push({
          type: 'math',
          op,
          a,
          b,
          answer,
          emoji,
          visual: level.visual,
          options: shuffle([...choiceSet])
        });
      }
      return questions;
    }

    // Arabic / English modes
    const mode = level.mode || 'letter';
    const items = shuffle(level.items);
    const targets = Array.from({ length: level.questionCount }, (_, i) => items[i % items.length]);

    if (mode === 'letter' || mode === 'syllable' || mode === 'word3' || mode === 'word_choice') {
      const fallbackPool = category === 'arabic'
        ? (mode === 'letter' ? ARABIC_LETTERS : level.items)
        : (mode === 'letter' ? ENGLISH_LETTERS : level.items);

      targets.forEach((target) => {
        const pool = level.items.length >= 4 ? level.items : fallbackPool;
        const distractors = pickRandomDistractors(pool, target.char, 2, (x) => x.char);
        questions.push({
          type: 'choice',
          mode,
          category,
          target,
          options: shuffle([target, ...distractors]),
          showHintEmoji: !level.isReview
        });
      });
    } else if (mode === 'build_word') {
      const extraPool = category === 'arabic'
        ? ['أ', 'ب', 'ت', 'س', 'م', 'ل', 'ر', 'ن', 'ي', 'و']
        : ['A', 'E', 'I', 'O', 'S', 'T', 'R', 'N', 'L', 'M'];

      targets.forEach((item) => {
        const wordText = item.word || item.char;
        const letters = item.letters;
        const extras = shuffle(extraPool.filter((c) => !letters.includes(c))).slice(0, 2);
        questions.push({
          type: 'sequence',
          seqType: 'word',
          category,
          targetText: wordText,
          tokens: letters,
          bank: shuffle([...letters, ...extras]),
          emoji: item.emoji
        });
      });
    } else if (mode === 'type_word') {
      const baseAlphabet = category === 'arabic'
        ? ['أ', 'ا', 'ب', 'ت', 'ة', 'ج', 'ح', 'خ', 'د', 'ر', 'ز', 'س', 'ش', 'ص', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'و', 'ي']
        : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'W', 'X'];

      targets.forEach((item) => {
        const wordText = item.word || item.char;
        const letters = item.letters;
        const extras = shuffle(baseAlphabet.filter((c) => !letters.includes(c))).slice(0, Math.max(4, 10 - letters.length));
        const keyboard = shuffle([...new Set([...letters, ...extras])]);
        questions.push({
          type: 'type_word',
          category,
          targetText: wordText,
          tokens: letters,
          keyboard,
          emoji: item.emoji
        });
      });
    } else if (mode === 'build_sentence') {
      targets.forEach((item) => {
        questions.push({
          type: 'sequence',
          seqType: 'sentence',
          category,
          targetText: item.sentence,
          tokens: item.words,
          bank: shuffle([...item.words]),
          emoji: item.emoji
        });
      });
    }

    return questions;
  }

  function speakCurrentQuestion() {
    if (!currentQuestionSpeak) return;
    SoundEngine.speak(currentQuestionSpeak.text, currentQuestionSpeak.lang);
  }

  questionBoxEl.addEventListener('click', () => {
    speakCurrentQuestion();
  });

  function renderQuestion() {
    isTransitioning = false;
    feedbackBannerEl.classList.add('hidden');
    const total = currentQuestions.length;
    const q = currentQuestions[currentQuestionIndex];

    quizStepEl.textContent = `${currentQuestionIndex + 1} / ${total}`;
    quizFillEl.style.width = `${(currentQuestionIndex / total) * 100}%`;

    questionBoxEl.innerHTML = '';
    choicesGridEl.innerHTML = '';
    choicesGridEl.className = 'choices-grid';

    if (q.type === 'choice') {
      const isAr = q.category === 'arabic';
      const lang = isAr ? 'ar-EG' : 'en-US';
      const spoken = isAr ? q.target.name : (q.target.word && q.mode === 'word_choice' ? q.target.word : q.target.char);

      let promptLabel = '';
      if (q.mode === 'letter') {
        promptLabel = isAr ? `اختر حرف (${q.target.name})` : `Find letter "${q.target.char}"`;
      } else if (q.mode === 'syllable') {
        promptLabel = `اسمع واختر المقطع: (${q.target.name})`;
      } else if (q.mode === 'word3') {
        promptLabel = `اسمع واختر الكلمة: (${q.target.name})`;
      } else {
        promptLabel = `Find the word: "${q.target.word}"`;
      }

      currentQuestionSpeak = { text: spoken, lang };

      const stickerHtml = (q.showHintEmoji && q.target.emoji)
        ? `<div class="q-emoji-big">${q.target.emoji}</div>`
        : '';

      questionBoxEl.innerHTML = `
        ${stickerHtml}
        <div class="q-prompt">${promptLabel}</div>
        <div class="q-hint-tap">🔊 اضغط على السؤال لسماعه</div>
      `;
      speakCurrentQuestion();

      q.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.innerHTML = `<span>${opt.char}</span>`;
        btn.addEventListener('click', () => {
          const optSpeak = isAr ? opt.name : (opt.word && q.mode === 'word_choice' ? opt.word : opt.char);
          SoundEngine.speak(optSpeak, lang);
          handleChoice(btn, opt.char === q.target.char);
        });
        choicesGridEl.appendChild(btn);
      });
    } else if (q.type === 'math') {
      const isEn = save.mathLang === 'en';
      const aWord = SoundEngine.toArabicNumber(q.a);
      const bWord = SoundEngine.toArabicNumber(q.b);
      currentQuestionSpeak = isEn
        ? { text: q.op === '+' ? `What is ${q.a} plus ${q.b}?` : `What is ${q.a} minus ${q.b}?`, lang: 'en-US' }
        : { text: q.op === '+' ? `كم يساوي ${aWord} زائد ${bWord}؟` : `كم يساوي ${aWord} ناقص ${bWord}؟`, lang: 'ar-SA' };

      const promptEl = document.createElement('div');
      promptEl.className = 'q-prompt';
      promptEl.textContent = isEn
        ? (q.visual ? (q.op === '+' ? 'Move the balls to count! ⚽' : `Take out ${q.b} balls & count left!`) : (q.op === '+' ? 'Let\'s add! ➕' : 'Let\'s subtract! ➖'))
        : (q.visual ? (q.op === '+' ? 'أنزل الكرات في السلة وعدّها! ⚽' : `أخرج ${q.b} كرات وعدّ الباقي!`) : (q.op === '+' ? 'هيا نعدّ ونجمع! ➕' : 'كم تبقى معنا؟ ➖'));
      questionBoxEl.appendChild(promptEl);

      if (q.visual) {
        const area = document.createElement('div');
        area.className = 'math-baskets-area';
        area.addEventListener('click', (e) => e.stopPropagation());

        const ballColors = ['ball-a', 'ball-b', 'ball-c', 'ball-d', 'ball-e'];
        const cls1 = ballColors[currentQuestionIndex % ballColors.length];
        const cls2 = ballColors[(currentQuestionIndex + 1) % ballColors.length];

        if (q.op === '+') {
          let counted = 0;
          const row = document.createElement('div');
          row.className = 'math-baskets-row';

          const makeQuizBasket = (labelTxt, count, ballCls, boxCls) => {
            const box = document.createElement('div');
            box.className = `basket-box ${boxCls}`;
            const lbl = document.createElement('div');
            lbl.className = 'basket-label';
            lbl.textContent = `${labelTxt}: ${count}`;
            const holder = document.createElement('div');
            holder.className = 'balls-holder';
            for (let i = 0; i < count; i++) {
              const ball = document.createElement('button');
              ball.className = `ball-btn ${ballCls}`;
              ball.textContent = q.emoji;
              ball.draggable = true;
              ball.addEventListener('click', () => moveBallToTarget(ballCls, ball));
              ball.addEventListener('dragstart', (ev) => {
                window.__dragQuizBall = { ballCls, btn: ball };
                ev.dataTransfer.setData('text/plain', ballCls);
              });
              holder.appendChild(ball);
            }
            box.append(lbl, holder);
            return box;
          };

          const b1 = makeQuizBasket(isEn ? 'Basket 1' : 'الأولى', q.a, cls1, 'basket-warm');
          const opSpan = document.createElement('span');
          opSpan.className = 'math-op';
          opSpan.textContent = '+';
          const b2 = makeQuizBasket(isEn ? 'Basket 2' : 'الثانية', q.b, cls2, 'basket-cool');
          row.append(b1, opSpan, b2);

          const target = document.createElement('div');
          target.className = 'basket-target';
          const pill = document.createElement('div');
          pill.className = 'basket-count-pill';
          pill.textContent = '🧺 سلة العدّ: 0';
          const targetHolder = document.createElement('div');
          targetHolder.className = 'balls-holder';
          target.append(pill, targetHolder);

          target.addEventListener('dragover', (ev) => {
            ev.preventDefault();
            target.classList.add('drag-over');
          });
          target.addEventListener('dragleave', () => target.classList.remove('drag-over'));
          target.addEventListener('drop', (ev) => {
            ev.preventDefault();
            target.classList.remove('drag-over');
            if (window.__dragQuizBall) {
              const { ballCls, btn } = window.__dragQuizBall;
              window.__dragQuizBall = null;
              moveBallToTarget(ballCls, btn);
            }
          });

          function moveBallToTarget(ballCls, srcBtn) {
            if (srcBtn.disabled) return;
            srcBtn.disabled = true;
            srcBtn.classList.add('ball-removed');
            counted++;
            SoundEngine.playBallDrop(counted);
            SoundEngine.speakNumber(counted, save.mathLang);

            const dropped = document.createElement('span');
            dropped.className = `ball-btn ${ballCls}`;
            dropped.textContent = q.emoji;
            targetHolder.appendChild(dropped);
            pill.textContent = save.mathLang === 'en' ? `🧺 Count: ${counted}` : `🧺 سلة العدّ: ${counted}`;
          }

          area.append(row, target);
        } else {
          // Subtraction interactive basket
          let removed = 0;
          const mainBox = document.createElement('div');
          mainBox.className = 'basket-box basket-warm';
          const lbl = document.createElement('div');
          lbl.className = 'basket-label';
          lbl.textContent = isEn ? `${q.a} inside — tap ${q.b} to remove` : `في السلة ${q.a} — اضغط على ${q.b} لإخراجها`;
          const holder = document.createElement('div');
          holder.className = 'balls-holder';

          const outTarget = document.createElement('div');
          outTarget.className = 'basket-target';
          const outPill = document.createElement('div');
          outPill.className = 'basket-count-pill';
          outPill.textContent = `طلّعنا: 0 من ${q.b}`;
          const outHolder = document.createElement('div');
          outHolder.className = 'balls-holder';
          outTarget.append(outPill, outHolder);

          for (let i = 0; i < q.a; i++) {
            const ball = document.createElement('button');
            ball.className = `ball-btn ${cls1}`;
            ball.textContent = q.emoji;
            ball.addEventListener('click', () => {
              if (ball.disabled || removed >= q.b) return;
              ball.disabled = true;
              ball.classList.add('ball-removed');
              removed++;
              SoundEngine.playBallDrop(removed);
              SoundEngine.speakNumber(removed, save.mathLang);

              const outBall = document.createElement('span');
              outBall.className = `ball-btn ${cls2}`;
              outBall.textContent = q.emoji;
              outHolder.appendChild(outBall);
              outPill.textContent = save.mathLang === 'en' ? `Removed: ${removed} of ${q.b}` : `أخرجنا: ${removed} من ${q.b}`;
            });
            holder.appendChild(ball);
          }

          mainBox.append(lbl, holder);
          area.append(mainBox, outTarget);
        }

        questionBoxEl.appendChild(area);
      }

      const eqEl = document.createElement('div');
      eqEl.className = 'math-equation-text';
      eqEl.textContent = `${q.a} ${q.op} ${q.b} = ?`;
      questionBoxEl.appendChild(eqEl);

      const hintEl = document.createElement('div');
      hintEl.className = 'q-hint-tap';
      hintEl.textContent = save.mathLang === 'en' ? '🔊 Tap question to hear it' : '🔊 اضغط على السؤال لسماعه';
      questionBoxEl.appendChild(hintEl);

      speakCurrentQuestion();

      q.options.forEach((num) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = num;
        btn.addEventListener('click', () => {
          SoundEngine.speakNumber(num, save.mathLang);
          handleChoice(btn, num === q.answer);
        });
        choicesGridEl.appendChild(btn);
      });
    } else if (q.type === 'sequence' || q.type === 'type_word') {
      const isAr = q.category === 'arabic';
      const lang = isAr ? 'ar-EG' : 'en-US';
      currentQuestionSpeak = { text: q.targetText, lang };

      const titleText = q.type === 'type_word'
        ? (isAr ? `اكتب كلمة: ${q.targetText}` : `Type: ${q.targetText}`)
        : q.seqType === 'sentence'
          ? (isAr ? `رتّب الجملة: ${q.targetText}` : `Build: ${q.targetText}`)
          : (isAr ? `كوّن كلمة: ${q.targetText}` : `Build: ${q.targetText}`);

      questionBoxEl.innerHTML = `
        <div class="q-emoji-big">${q.emoji || '🌟'}</div>
        <div class="q-prompt">${titleText}</div>
        <div class="q-hint-tap">🔊 اضغط على السؤال لسماعه</div>
      `;
      speakCurrentQuestion();

      renderBuilderUI(q, lang);
    }
  }

  function renderBuilderUI(q, lang) {
    choicesGridEl.className = 'builder-wrap';
    const selected = []; // for sequence: array of { val, btn }; for type_word: array of val

    const slotsEl = document.createElement('div');
    slotsEl.className = 'word-slots';
    if (q.category === 'english') slotsEl.style.direction = 'ltr';

    const bankEl = document.createElement('div');
    bankEl.className = 'builder-bank';
    if (q.category === 'english') bankEl.style.direction = 'ltr';

    const controlsEl = document.createElement('div');
    controlsEl.className = 'builder-controls';

    const clearBtn = document.createElement('button');
    clearBtn.className = 'ctrl-btn ctrl-clear';
    clearBtn.textContent = '⌫ مسح';

    const checkBtn = document.createElement('button');
    checkBtn.className = 'ctrl-btn ctrl-check';
    checkBtn.textContent = '✔️ تأكيد';

    function redrawSlots(stateClass = '') {
      slotsEl.innerHTML = '';
      q.tokens.forEach((_, idx) => {
        const box = document.createElement('div');
        box.className = 'slot-box';
        const item = selected[idx];
        if (item !== undefined) {
          box.textContent = typeof item === 'object' ? item.val : item;
          box.classList.add('filled');
        }
        if (stateClass) box.classList.add(stateClass);
        slotsEl.appendChild(box);
      });
    }

    const itemsList = q.type === 'type_word' ? q.keyboard : q.bank;
    itemsList.forEach((token) => {
      const chip = document.createElement('button');
      chip.className = 'bank-chip';
      chip.textContent = token;
      chip.addEventListener('click', () => {
        if (isTransitioning || selected.length >= q.tokens.length) return;
        SoundEngine.speak(token, lang);
        if (q.type === 'sequence') {
          chip.disabled = true;
          selected.push({ val: token, btn: chip });
        } else {
          selected.push(token);
        }
        redrawSlots();
      });
      bankEl.appendChild(chip);
    });

    clearBtn.addEventListener('click', () => {
      if (isTransitioning || selected.length === 0) return;
      SoundEngine.playPop();
      const removed = selected.pop();
      if (q.type === 'sequence' && removed && removed.btn) {
        removed.btn.disabled = false;
      }
      redrawSlots();
    });

    checkBtn.addEventListener('click', () => {
      if (isTransitioning) return;
      if (selected.length < q.tokens.length) {
        feedbackBannerEl.textContent = 'أكمل كل الخانات أولاً! ✍️';
        feedbackBannerEl.classList.remove('hidden');
        return;
      }

      const answerArr = selected.map((x) => (typeof x === 'object' ? x.val : x));
      const isCorrect = answerArr.every((v, idx) => v === q.tokens[idx]);

      if (isCorrect) {
        isTransitioning = true;
        redrawSlots('correct');
        SoundEngine.playSuccess();
        SoundEngine.speak(q.targetText, lang);
        feedbackBannerEl.textContent = 'أحسنت يا بطل! ⭐';
        feedbackBannerEl.classList.remove('hidden');

        setTimeout(() => {
          currentQuestionIndex++;
          if (currentQuestionIndex >= currentQuestions.length) {
            finishLevel();
          } else {
            renderQuestion();
          }
        }, 1050);
      } else {
        mistakesInLevel++;
        redrawSlots('wrong');
        SoundEngine.playGentleTryAgain();
        feedbackBannerEl.textContent = 'حاول مرة أخرى! اضغط مسح ورتّبها بشكل صحيح 💪';
        feedbackBannerEl.classList.remove('hidden');
      }
    });

    controlsEl.append(clearBtn, checkBtn);
    choicesGridEl.append(slotsEl, bankEl, controlsEl);
    redrawSlots();
  }

  function handleChoice(btn, isCorrect) {
    if (isTransitioning) return;

    if (isCorrect) {
      isTransitioning = true;
      btn.classList.add('correct');
      SoundEngine.playSuccess();
      feedbackBannerEl.textContent = save.mathLang === 'en' && currentCategory === 'math' ? 'Great job! ⭐' : 'أحسنت يا بطل! ⭐';
      feedbackBannerEl.classList.remove('hidden');

      setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex >= currentQuestions.length) {
          finishLevel();
        } else {
          renderQuestion();
        }
      }, 900);
    } else {
      mistakesInLevel++;
      btn.classList.remove('wrong');
      void btn.offsetWidth;
      btn.classList.add('wrong');
      SoundEngine.playGentleTryAgain();
      feedbackBannerEl.textContent = save.mathLang === 'en' && currentCategory === 'math' ? 'Try again! 💪' : 'حاول مرة أخرى يا بطل! 💪';
      feedbackBannerEl.classList.remove('hidden');
    }
  }

  function finishLevel() {
    quizFillEl.style.width = '100%';
    SoundEngine.playWinFanfare();
    launchConfetti();

    const level = GAME_LEVELS[currentCategory][currentLevelIndex];
    const starsEarned = mistakesInLevel === 0 ? 3 : mistakesInLevel <= 2 ? 2 : 1;

    save.stars[level.id] = Math.max(save.stars[level.id] || 0, starsEarned);

    const levels = GAME_LEVELS[currentCategory];
    const hasNext = currentLevelIndex + 1 < levels.length;
    if (hasNext && (save.unlocked[currentCategory] || 0) <= currentLevelIndex) {
      save.unlocked[currentCategory] = currentLevelIndex + 1;
    }
    persistSave();

    winStarsEl.textContent = '⭐'.repeat(starsEarned) + '☆'.repeat(3 - starsEarned);
    winMessageEl.textContent = hasNext
      ? 'رائع! لقد فتحت المستوى التالي 🎉'
      : 'أنت بطل خارق! أنهيت كل مستويات هذا القسم 🏆';

    btnNextLevel.classList.toggle('hidden', !hasNext);
    showScreen('win');
  }

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#ff7b54', '#ffb703', '#4ea8de', '#52b788', '#ff4d6d'];
    const pieces = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.4,
      w: 8 + Math.random() * 8,
      h: 8 + Math.random() * 8,
      vy: 3 + Math.random() * 4,
      vx: (Math.random() - 0.5) * 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI
    }));

    let frames = 0;
    function tick() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 0.08;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frames < 95) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  document.querySelectorAll('.cat-card').forEach((card) => {
    card.addEventListener('click', () => openCategory(card.dataset.category));
  });

  btnBack.addEventListener('click', () => {
    SoundEngine.playPop();
    if (currentScreen === 'levels') {
      showScreen('home');
    } else if (currentScreen === 'learn' || currentScreen === 'play' || currentScreen === 'win') {
      renderLevels();
      showScreen('levels');
    }
  });

  btnLang.addEventListener('click', () => {
    SoundEngine.playPop();
    save.mathLang = save.mathLang === 'ar' ? 'en' : 'ar';
    persistSave();
    updateLangButton();
    if (currentCategory === 'math') {
      const level = GAME_LEVELS.math[currentLevelIndex];
      if (currentScreen === 'learn') {
        renderMathLearnScreen(level);
      } else if (currentScreen === 'play') {
        renderQuestion();
      }
    }
  });

  btnSound.addEventListener('click', () => {
    const mode = SoundEngine.toggle();
    btnSound.textContent = mode === 'all' ? '🔊' : mode === 'sfx' ? '🎵' : '🔇';
    if (mode !== 'mute') SoundEngine.playPop();
  });

  btnStartQuiz.addEventListener('click', () => {
    SoundEngine.playPop();
    beginQuiz();
  });

  btnNextLevel.addEventListener('click', () => startLevel(currentLevelIndex + 1));
  btnReplayLevel.addEventListener('click', () => beginQuiz());
  btnGoLevels.addEventListener('click', () => {
    SoundEngine.playPop();
    renderLevels();
    showScreen('levels');
  });

  let pressTimer = null;
  function startParentPress() {
    pressTimer = setTimeout(() => {
      save.parentUnlockAll = !save.parentUnlockAll;
      persistSave();
      updateHomeStats();
      SoundEngine.playSuccess();
    }, 1000);
  }
  function cancelParentPress() {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
  }
  btnParentUnlock.addEventListener('mousedown', startParentPress);
  btnParentUnlock.addEventListener('touchstart', startParentPress, { passive: true });
  ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach((ev) => {
    btnParentUnlock.addEventListener(ev, cancelParentPress);
  });

  updateHomeStats();
})();
