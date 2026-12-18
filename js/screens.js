// الشاشات: البداية، الاسم، القصة، الخريطة، مسار المحطة، النتيجة، التقرير، الشهادة

// Filled by the files in js/stages/, in order.
const STAGES = [];

const STEP_NAMES = { explore: 'العب واكتشف', m0: 'المهمة ١', m1: 'المهمة ٢' };
const MISSION_COUNT = 2;

// ---------- Planet of Knowledge ----------

function planetArt(energy, standalone = true) {
  const glow = energy / 10;
  const ringColor = energy ? '#ffcf3f' : '#8a85a8';
  const lit = energy > 0;

  let crystals = '';
  for (let i = 0; i < STAGE_COUNT; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = 200 + Math.cos(a) * 150;
    const y = 170 + Math.sin(a) * 130;
    crystals += `<g transform="translate(${x - 14},${y - 19})">${crystalIcon(CRYSTAL_COLORS[i], 28, i >= energy)}</g>`;
  }

  const body = `<defs>
      ${radialFill(
        'kp',
        [
          [0, lit ? '#fff5c9' : '#b9b4d6'],
          [0.55, lit ? '#9b7bff' : '#6c668f'],
          [1, lit ? '#4b2fc4' : '#3a3658'],
        ],
        '40%',
        '35%',
      )}
      <radialGradient id="kg">
        <stop offset="0" stop-color="#ffe98a" stop-opacity="${0.75 * glow}"/>
        <stop offset="1" stop-color="#ffe98a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="200" cy="170" r="${110 + 40 * glow}" fill="url(#kg)"/>
    <ellipse cx="200" cy="170" rx="120" ry="26" fill="none" stroke="${ringColor}" stroke-width="7" opacity=".8"/>
    <circle cx="200" cy="170" r="78" fill="url(#kp)"/>
    <path d="M128,182 A78,26 0 0 0 272,182" fill="none" stroke="${ringColor}" stroke-width="7"/>
    ${drawFace(200, 165, 58, lit ? 'happy' : 'sad')}${crystals}`;

  if (!standalone) return body;
  return `<svg viewBox="0 0 400 340" style="width:min(400px,86vw);height:auto" aria-hidden="true">${body}</svg>`;
}

// ---------- Title / name / story ----------

function showTitle() {
  stopLoop();
  setBackground();
  const returning = state.started && state.name;
  const greeting = returning
    ? `<p class="subtitle">مرحبًا بعودتك يا <b>${escapeHTML(state.name)}</b>! جمعتَ ${ar(masteredCount())} من ${ar(STAGE_COUNT)} بلورات.</p>`
    : '';
  const buttons = returning
    ? `<button class="btn" onclick="sfx.click();goMap()">▶ أكمل رحلتي</button>
       <button class="btn ghost" onclick="confirmReset()">↺ رحلة جديدة</button>`
    : `<button class="btn" onclick="sfx.click();showName()">ابدأ المغامرة 🚀</button>`;

  app.innerHTML = `<div class="title-wrap fade-in">
    <div class="float">${planetArt(returning ? masteredCount() : 0)}</div>
    <h1 class="game-title">مهمة إنقاذ كوكب المعرفة</h1>
    <p class="subtitle">قُد مركبتك الفضائية وتعلّم <b>الجاذبية وأطوار القمر</b> باللعب 🚀</p>
    ${greeting}
    <div class="row">
      ${buttons}
      <button class="iconbtn" id="sndBtn" onclick="toggleSound()" aria-label="الصوت">${soundIcon()}</button>
    </div>
  </div>`;
}

function showName() {
  stopLoop();
  setBackground();
  app.innerHTML = `<div class="title-wrap fade-in">
    ${mentorHTML('أهلًا! أنا <b>سُهيل</b>، مساعدك في المركبة. ما اسمك يا قائد المركبة؟')}
    <input class="name-input" id="nameIn" maxlength="30" placeholder="اكتب اسمك هنا" autocomplete="off"
      value="${escapeHTML(state.name || '')}">
    <div class="row"><button class="btn" id="nameGo">انطلق 🚀</button></div>
  </div>`;

  const input = $('#nameIn');
  input.focus();
  const submit = () => {
    const name = input.value.trim();
    if (!name) {
      say('اكتب اسمك أولًا لأكتبه على شهادتك ✍️', 'think', 'bad');
      flash(input, 'shake');
      sfx.bad();
      return;
    }
    state.name = name;
    state.started = true;
    saveState();
    sfx.good();
    showStory();
  };
  $('#nameGo').onclick = submit;
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') submit();
  });
}

function showStory() {
  setBackground();
  const lines = [
    `يا قائد المركبة <b>${escapeHTML(state.name)}</b>، كوكب المعرفة فقد طاقته! 😢 اختفت منه <b>عشر بلورات علمية</b>.`,
    'البلورات مخبّأة في عشر محطات فضائية. في كل محطة ستقود المركبة وتلعب، وتكتشف بنفسك سرًّا من أسرار الفضاء.',
    'عندما تُتقن سرّ المحطة تحصل على بلورتها 💎، وتُفتح المحطة التالية. وإذا احتجت مساعدة فأنا معك دائمًا.',
    'لا يوجد وقت محدّد ولا خسارة. جرّب كما تشاء، واطلب التلميح 💡 متى احتجت. هيا!',
  ];
  let line = 0;

  app.innerHTML = `${hudHTML()}<div class="panel fade-in center">
    <h2>قصة المهمة</h2>${planetArt(0)}${mentorHTML(lines[0])}
    <div class="row"><button class="btn" id="stNext">التالي ⬅</button></div>
  </div>`;

  $('#stNext').onclick = () => {
    sfx.click();
    line++;
    if (line >= lines.length) return goMap();
    const isLast = line === lines.length - 1;
    say(lines[line], isLast ? 'cheer' : 'happy');
    if (isLast) $('#stNext').textContent = 'إلى خريطة الرحلة 🗺️';
  };
}

// ---------- Map ----------

const NODE_POS = [
  [900, 110],
  [720, 80],
  [540, 100],
  [360, 85],
  [170, 140],
  [140, 390],
  [320, 450],
  [510, 420],
  [700, 460],
  [880, 410],
];

function mapNodeSVG(stage, i, current) {
  const [x, y] = NODE_POS[i];
  const progress = state.stages[i];
  const open = isOpen(i);
  const fill = progress.mastered ? CRYSTAL_COLORS[i] : open ? '#ffffff' : '#6c668f';
  const stroke = progress.mastered ? '#fff' : open ? '#ffcf3f' : '#8a85a8';
  const currentRing =
    i === current
      ? `<circle cx="${x}" cy="${y}" r="58" fill="none" stroke="#ffcf3f" stroke-width="5" stroke-dasharray="10 8"
          class="spin" style="animation-duration:12s"/>`
      : '';
  const crystal = progress.mastered
    ? `<g transform="translate(${x - 48},${y - 52})">${crystalIcon(CRYSTAL_COLORS[i], 24)}</g>`
    : '';

  return `<g class="node ${open ? '' : 'locked'}" data-i="${i}" role="button" tabindex="0"
      aria-label="المحطة ${i + 1}: ${stage.title}">
    ${currentRing}
    <circle cx="${x}" cy="${y}" r="46" fill="${fill}" stroke="${stroke}" stroke-width="5"/>
    <text x="${x}" y="${y + 12}" text-anchor="middle" font-size="34">${open ? stage.icon : '🔒'}</text>
    <circle cx="${x + 34}" cy="${y - 34}" r="15" fill="#3b2a8a" stroke="#fff" stroke-width="2"/>
    ${svgText(x + 34, y - 28, ar(i + 1), { s: 16, w: 900 })}
    ${crystal}
    ${svgText(x, y + 72, stage.short, { s: 17, st: '#1b1446' })}
  </g>`;
}

function goMap() {
  closeModal();
  stopLoop();
  setBackground();
  flow = null;
  if (!state.name) return showName();

  const done = allMastered();
  const current = done ? -1 : nextStageIndex();
  const name = `<b>${escapeHTML(state.name)}</b>`;
  const message = done
    ? `أنجزتَ المهمة كلها يا ${name}! اضغط زر النهاية لتستلم شهادتك 🏆`
    : masteredCount() === 0
      ? `هذه خريطة رحلتنا يا ${name}. انطلق إلى المحطة الأولى المضيئة ✨`
      : `أحسنت يا ${name}! المحطة التالية: <b>${STAGES[current].title}</b>.`;
  const mainButton = done
    ? `<button class="btn pulse" onclick="showFinal()">🏆 شاشة الإنجاز والشهادة</button>`
    : `<button class="btn pulse" onclick="startStage(${current})">▶ انطلق إلى المحطة ${ar(current + 1)}</button>`;
  const path = 'M' + NODE_POS.map(p => p.join(',')).join(' L');

  app.innerHTML = `${hudHTML()}<div class="fade-in">
    ${mentorHTML(message, done ? 'cheer' : 'happy')}
    <div class="map-card">
      <svg class="map-svg" viewBox="0 0 1000 540" aria-label="خريطة المراحل العشر">
        ${starField(1000, 540, 60, 3)}
        <path d="${path}" fill="none" stroke="#ffffff55" stroke-width="8" stroke-dasharray="4 16" stroke-linecap="round"/>
        <g transform="translate(400,180) scale(.55)">${planetArt(masteredCount(), false)}</g>
        ${STAGES.map((stage, i) => mapNodeSVG(stage, i, current)).join('')}
      </svg>
      <div class="map-legend"><span>🔒 تُفتح بعد إتقان ما قبلها</span><span>💎 بلورة مُستعادة</span></div>
    </div>
    <div class="row" style="margin-top:14px">
      ${mainButton}
      <button class="btn ghost small" onclick="showReport()">📊 تقرير الإتقان</button>
      <button class="btn ghost small" onclick="confirmReset()">↺ إعادة اللعبة من البداية</button>
    </div>
  </div>`;

  $$('.node').forEach(node => {
    const i = +node.dataset.i;
    const open = () => {
      if (!isOpen(i)) {
        sfx.bad();
        say(`هذه المحطة مغلقة 🔒 أتقِن المحطة ${ar(i)} أولًا لتفتحها.`, 'think', 'bad');
        return;
      }
      sfx.click();
      startStage(i);
    };
    node.addEventListener('click', open);
    node.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') open();
    });
  });
}

// ---------- Station flow: explore -> mission 1 -> mission 2 -> result ----------
// mode: 'normal' | 'retrain' (after one mission passed) | 'relearn' (after none passed)

let flow = null;

function newFlow(index, mode = 'normal') {
  return { index, mode, steps: ['explore', 'm0', 'm1'], step: 0, results: [] };
}

const currentStage = () => STAGES[flow.index];
const currentProgress = () => state.stages[flow.index];
const flowSupport = () => (flow.mode === 'normal' ? supportLevel() : DEFAULT_SUPPORT);

function startStage(i) {
  if (!isOpen(i)) return;
  flow = newFlow(i);
  state.lastStage = i;
  saveState();
  renderStep();
}

function nextStep() {
  sfx.click();
  flow.step++;
  renderStep();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderStep() {
  const step = flow.steps[flow.step];
  if (step === 'explore') renderExplore();
  else renderMission(+step[1]);
}

function stageFrame(inner) {
  stopLoop();
  closeModal();
  const stage = currentStage();
  setBackground(stage.bg);

  const steps = flow.steps
    .map((s, j) => {
      const cls = j < flow.step ? 'done' : j === flow.step ? 'on' : '';
      return `<span class="${cls}">${j < flow.step ? '✓ ' : ''}${STEP_NAMES[s]}</span>`;
    })
    .join('');
  const modeTag = {
    normal: '',
    retrain: '<span class="stage-badge retrain">تدريب إضافي</span>',
    relearn: '<span class="stage-badge relearn">نلعبها مرة أخرى مع مساعدة</span>',
  }[flow.mode];

  app.innerHTML = `${hudHTML()}
    <div class="stage-head">
      <span class="stage-badge">${stage.icon} المحطة ${ar(flow.index + 1)}: ${stage.title}</span>
      ${modeTag}<div class="steps">${steps}</div>
    </div>
    <div class="panel fade-in" id="stagePanel">${inner}</div>`;
}

// Builds the play screen and returns the ctx object every stage receives.
function playFrame(goalText) {
  stageFrame(`<div class="goalbar"><span>🎯</span><span>${goalText}</span><span class="goal-prog" id="goalProg"></span></div>
    ${mentorHTML('')}
    <div class="rotate-tip">📱↔️ لتجربة لعب أفضل على الهاتف أدِر الجهاز أفقيًا</div>
    <div id="play"></div>
    <div class="gctl" id="gctl"></div>
    <div id="fbBox"></div>
    <div class="navbar">
      <button class="btn pink small" id="hintBtn">💡 أحتاج تلميحًا</button>
      <button class="btn" id="stepNext" style="display:none">التالي ⬅</button>
    </div>`);

  let hints = [];
  let hintIndex = 0;
  $('#hintBtn').onclick = () => {
    if (!hints.length) return say('جرّب واستكشف! لا يوجد خطأ في التجريب 😊', 'happy', 'hint');
    sfx.click();
    say('💡 ' + hints[hintIndex], 'think', 'hint');
    hintIndex = Math.min(hintIndex + 1, hints.length - 1);
  };

  return {
    el: $('#play'),
    ctl: $('#gctl'),
    say,
    good(text, el) {
      sfx.good();
      say(text, 'cheer', 'good');
      if (el) burstAt(el, 8);
    },
    bad(text, el) {
      sfx.bad();
      say(text, 'think', 'bad');
      if (el) flash(el, 'shake');
    },
    hints(list) {
      hints = list;
      hintIndex = 0;
    },
    progress(done, total) {
      $('#goalProg').textContent = `${ar(done)} / ${ar(total)}`;
    },
    // Explore helper: update progress, then either finish or run next().
    advance(done, total, next, delay = 1600) {
      this.progress(done, total);
      if (done >= total) later(() => this.done(), delay);
      else if (next) later(next, delay);
    },
  };
}

function renderExplore() {
  const stage = currentStage();
  const support = flowSupport();
  const ctx = playFrame(stage.exploreGoal);

  Object.assign(ctx, {
    support,
    guided: support >= 2,
    short: flow.mode === 'retrain',
    mode: flow.mode,
    done() {
      stopLoop();
      sfx.done();
      const progress = currentProgress();
      if (!progress.explored) {
        progress.explored = true;
        addPoints(20);
      }
      burstAt($('#play'), 16);
      modal(`<div class="center">
        <div class="modal-icon">🔭</div>
        <h2>اكتشفتَ سرًّا جديدًا!</h2>
        <div class="disc-fig">${stage.discFig ? stage.discFig() : ''}</div>
        <div class="disc-lines">${stage.discover.map(line => `<p>✨ ${line}</p>`).join('')}</div>
        <div class="row"><button class="btn" id="discGo">إلى المهمة الأولى 🚀</button></div>
      </div>`);
      $('#discGo').onclick = () => {
        closeModal();
        nextStep();
      };
    },
  });

  const intro = flow.mode === 'relearn' ? 'هيا نلعبها مرة أخرى معًا، وسأريك ما يحدث خطوة بخطوة 🤝 ' : '';
  ctx.say(intro + stage.exploreSay);
  stage.explore(ctx);
}

function renderMission(m) {
  const stage = currentStage();
  const mission = stage.missions[m];
  const support = flowSupport();
  const ctx = playFrame(`المهمة ${ar(m + 1)} من ${ar(MISSION_COUNT)}: ${mission.title}`);
  let judged = false;

  Object.assign(ctx, {
    support,
    guided: support >= 3,
    variant: currentProgress().attempts,
    judge(ok, explanation) {
      if (judged) return;
      judged = true;
      // Only the first try of a mission counts toward mastery.
      if (flow.results[m] === undefined) {
        flow.results[m] = !!ok;
        if (ok && !currentProgress().mastered) addPoints(10);
      }
      if (ok) {
        sfx.good();
        say('أحسنت! 🌟', 'cheer', 'good');
        burstAt($('#play'), 12);
      } else {
        sfx.bad();
        say('لا بأس! انظر ماذا حدث، وتعلّم منه 💛', 'think', 'bad');
      }

      const box = $('#fbBox');
      box.innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'} fade-in">
        <span class="t">${ok ? '✔ نجحت المهمة!' : 'لنفكّر معًا 🤔'}</span>${explanation}
      </div>`;

      const isLast = m === MISSION_COUNT - 1;
      const next = $('#stepNext');
      next.style.display = '';
      next.textContent = isLast ? 'اعرض نتيجتي ⬅' : 'المهمة التالية ⬅';
      next.onclick = isLast ? showResult : nextStep;

      if (!ok) {
        $('#hintBtn').outerHTML = `<button class="btn blue small" id="retryBtn">🔁 جرّب مرة أخرى للتدريب</button>`;
        $('#retryBtn').onclick = () => {
          sfx.click();
          renderMission(m);
        };
      }
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
  });

  if (mission.say) ctx.say(mission.say, 'think');
  mission.play(ctx);
}

// ---------- Result ----------

const levelFromScore = score => (score === MISSION_COUNT ? 'm' : score === 1 ? 'p' : 'r');

function nextSupportLevel(progress) {
  const current = supportLevel();
  if (progress.attempts === 1) return Math.max(1, current - 1);
  if (progress.first === 'r') return Math.min(3, current + 1);
  return current;
}

function showResult() {
  const stage = currentStage();
  const progress = currentProgress();
  const level = levelFromScore(flow.results.filter(Boolean).length);

  progress.attempts++;
  progress.history.push(level);
  if (progress.first === null) progress.first = level;

  if (level === 'm') showMastered(stage, progress);
  else showRetry(stage, progress, level);
}

function showMastered(stage, progress) {
  if (!progress.mastered) {
    addPoints(50);
    state.support = nextSupportLevel(progress);
  }
  progress.mastered = true;
  progress.status = 'm';

  const finished = allMastered();
  if (finished && !state.finishedAt) {
    state.finishedAt = Date.now();
    state.finished = true;
  }
  saveState();
  updateHUD();
  sfx.crystal();

  const buttons = finished
    ? `<button class="btn pulse" onclick="showFinal()">🏆 شاشة الإنجاز</button>`
    : `<button class="btn" onclick="startStage(${flow.index + 1})">المحطة التالية ⬅</button>
       <button class="btn blue" onclick="goMap()">🗺️ الخريطة</button>`;
  const message = finished
    ? 'جمعتَ البلورات العشر! كوكب المعرفة يتوهّج من جديد ✨'
    : 'الطاقة تعود إلى كوكب المعرفة! هيا إلى المحطة التالية 🚀';

  stageFrame(`<div class="result">
    <div class="crystal-anim">${crystalIcon(CRYSTAL_COLORS[flow.index], 90)}</div>
    <div class="big" style="color:#11683a">رائع يا ${escapeHTML(state.name)}! استعدتَ البلورة رقم ${ar(flow.index + 1)} 💎</div>
    <p class="lead">نجحتَ في المهمتين. المهارة: <span class="level-badge lv-m">🌟 متقنة</span></p>
    <div class="keybox">🧠 ${stage.key}</div>
    ${mentorHTML(message, 'cheer', 'good')}
    <div class="row">${buttons}</div>
  </div>`);
  later(() => burstAt($('.crystal-anim'), 20), 300);
}

function showRetry(stage, progress, level) {
  progress.status = level;
  saveState();

  const partial = level === 'p';
  const text = partial
    ? {
        icon: '🌗',
        color: '#8a5a00',
        title: 'اقتربتَ كثيرًا! نجحتَ في مهمة واحدة',
        mentor: 'سنلعب جولة تدريب قصيرة مع مساعدة إضافية، ثم مهمتين جديدتين 💪',
        button: '🔁 جولة تدريب',
      }
    : {
        icon: '🌱',
        color: '#9c2b1a',
        title: 'لا بأس أبدًا! كل رائد فضاء يتعلّم من المحاولة',
        mentor: 'سنعود إلى اللعب، وهذه المرة سأريك الأسهم والأدلة وأرافقك خطوة بخطوة، ثم نجرّب مهمتين جديدتين 💛',
        button: '🔄 نلعبها مرة أخرى',
      };

  stageFrame(`<div class="result">
    <div class="result-icon">${text.icon}</div>
    <div class="big" style="color:${text.color}">${text.title}</div>
    <p class="lead">المهارة الآن: <span class="level-badge ${LEVEL[level].c}">${LEVEL[level].t}</span></p>
    <div class="keybox">🧠 ${stage.key}</div>
    ${mentorHTML(text.mentor)}
    <div class="row"><button class="btn" id="goRetry">${text.button}</button></div>
  </div>`);

  $('#goRetry').onclick = () => {
    sfx.click();
    flow = newFlow(flow.index, partial ? 'retrain' : 'relearn');
    renderStep();
    window.scrollTo({ top: 0 });
  };
}

// ---------- Report / final / certificate ----------

const levelBadge = (key, withIcon) =>
  `<span class="level-badge ${LEVEL[key].c}">${withIcon ? LEVEL[key].i + ' ' : ''}${LEVEL[key].t}</span>`;

function reportTable() {
  const rows = STAGES.map((stage, i) => {
    const s = state.stages[i];
    const current = s.mastered ? 'm' : s.status || 'n';
    return `<tr>
      <td>${ar(i + 1)}. ${stage.title}</td>
      <td>${levelBadge(s.first || 'n')}</td>
      <td>${levelBadge(current, true)}</td>
      <td>${ar(s.attempts)}</td>
    </tr>`;
  }).join('');
  return `<div class="table-scroll"><table class="report">
    <thead><tr><th>المهارة</th><th>أول محاولة في اللعب</th><th>المستوى الحالي</th><th>المحاولات</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`;
}

function showReport() {
  modal(`<h2>📊 تقرير الإتقان${state.name ? ' — ' + escapeHTML(state.name) : ''}</h2>
    <p style="margin:4px 0">البلورات: <b>${ar(masteredCount())}/${ar(STAGE_COUNT)}</b> — النقاط: <b>${ar(state.points)}</b></p>
    ${reportTable()}
    <p class="report-note">المسار الأول: المهارات الفرعية العشر كلها فاقد تعليمي تعالجه اللعبة.
      الإتقان: النجاح في المهمتين = متقنة، مهمة واحدة = متقنة جزئيًا (جولة تدريب)،
      لا شيء = إعادة تعلّم باللعب مع دعم أكبر.</p>
    <div class="row"><button class="btn blue" onclick="closeModal()">إغلاق</button></div>`);
}

function showFinal() {
  if (!allMastered()) return goMap();
  stopLoop();
  setBackground('linear-gradient(160deg,#2b1466,#6a2fa0,#ff8fc7)');
  flow = null;
  sfx.win();

  const firstTry = state.stages.filter(s => s.first === 'm').length;
  const badge = (cls, text) => `<span class="level-badge large ${cls}">${text}</span>`;

  app.innerHTML = `${hudHTML()}<div class="panel fade-in center">
    <h2 style="font-size:32px">🏆 أنقذتَ كوكب المعرفة!</h2>
    <div class="float">${planetArt(STAGE_COUNT)}</div>
    ${mentorHTML(`شكرًا يا <b>${escapeHTML(state.name)}</b>! بفضلك عادت البلورات العشر وأضاء الكوكب من جديد. أنت قائد مركبة وعالِم فضاء حقيقي! 🌟`, 'cheer', 'good')}
    <div class="row" style="margin:10px 0">
      ${badge('lv-m', `💎 ${ar(STAGE_COUNT)} بلورات`)}
      ${badge('lv-p', `⭐ ${ar(state.points)} نقطة`)}
      ${badge('lv-n', '🩹 عالجنا المهارات العشر')}
      ${badge('lv-n', `🎯 ${ar(firstTry)} أُتقنت من أول محاولة`)}
    </div>
    <h3>تقرير المهارات العشر</h3>
    ${reportTable()}
    <div class="row" style="margin-top:16px">
      <button class="btn pulse" onclick="showCertificate()">📜 شهادتي</button>
      <button class="btn blue" onclick="goMap()">🗺️ الخريطة</button>
      <button class="btn ghost on-light" onclick="confirmReset()">↺ إعادة اللعبة من البداية</button>
    </div>
  </div>`;

  setTimeout(() => {
    burstAt(null, 24);
    setTimeout(() => burstAt(null, 24), 500);
  }, 300);
}

function formatDate(time) {
  const d = new Date(time);
  try {
    return d.toLocaleDateString('ar-BH', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return d.toDateString();
  }
}

function showCertificate() {
  setBackground();
  app.innerHTML = `<div class="no-print row" style="margin:6px 0 14px">
      <button class="btn" onclick="window.print()">🖨️ طباعة / حفظ PDF</button>
      <button class="btn blue" onclick="showFinal()">⬅ رجوع</button>
    </div>
    <div class="cert fade-in">
      <div class="emoji">🚀🌙⭐</div>
      <h1>شهادة إنجاز</h1>
      <p>تشهد قيادة رحلة <b>«مهمة إنقاذ كوكب المعرفة»</b> بأن قائد/قائدة المركبة</p>
      <div class="who">${escapeHTML(state.name)}</div>
      <p>قد أتمّ/أتمّت المحطات العشر في درس <b>الجاذبية وأطوار القمر</b>،<br>واستعاد/استعادت البلورات العلمية العشر بإتقان.</p>
      <div class="row crystals">${CRYSTAL_COLORS.map(c => crystalIcon(c, 30)).join('')}</div>
      <p>النقاط: <b>${ar(state.points)}</b> — التاريخ: <b>${formatDate(state.finishedAt || Date.now())}</b></p>
      <p style="margin-top:16px">المرشد الفضائي: <b>سُهيل</b> 🤖</p>
      <div class="seal">${mentorIcon('cheer', '')}</div>
    </div>`;
}
