// أدوات عامة + حفظ التقدّم + الأصوات + سُهيل + الشريط العلوي + النوافذ المنبثقة

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const app = $('#app');

const escapeHTML = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Western digits -> Arabic-Indic digits.
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const randomInt = max => Math.floor(Math.random() * max);

const hoursLabel = h => (h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : ar(h) + ' ساعات');

// ---------- Saved progress ----------

const SAVE_KEY = 'mohimatInqathKawkabAlMarifa_v2';
const STAGE_COUNT = 10;
const DEFAULT_SUPPORT = 3;

const LEVEL = {
  m: { t: 'متقنة', c: 'lv-m', i: '🌟' },
  p: { t: 'متقنة جزئيًا', c: 'lv-p', i: '🌗' },
  r: { t: 'تحتاج إعادة تعلّم', c: 'lv-r', i: '🌱' },
  n: { t: 'لم تبدأ بعد', c: 'lv-n', i: '⏳' },
};

function freshState() {
  return {
    v: 2,
    name: '',
    points: 0,
    sound: true,
    started: false,
    finished: false,
    lastStage: 0,
    support: DEFAULT_SUPPORT,
    stages: Array.from({ length: STAGE_COUNT }, () => ({
      status: null,
      first: null,
      attempts: 0,
      history: [],
      mastered: false,
      explored: false,
    })),
    createdAt: Date.now(),
    finishedAt: null,
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved && saved.v === 2 && Array.isArray(saved.stages) && saved.stages.length === STAGE_COUNT) return saved;
  } catch {
    // corrupted save: start over
  }
  return freshState();
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // storage may be disabled (private mode); the game still works without it
  }
}

const masteredCount = () => state.stages.filter(s => s.mastered).length;
const allMastered = () => masteredCount() === STAGE_COUNT;
const isOpen = i => i === 0 || state.stages[i - 1].mastered;
const supportLevel = () => state.support || DEFAULT_SUPPORT;

function nextStageIndex() {
  const i = state.stages.findIndex(s => !s.mastered);
  return i < 0 ? STAGE_COUNT - 1 : i;
}

// ---------- Sound (generated, no audio files) ----------

let audioCtx = null;

function tone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  } catch {
    // no audio support
  }
}

const melody = (notes, duration, type, volume, gap) =>
  notes.forEach((f, i) => tone(f, duration, type, volume, i * gap));

const sfx = {
  click: () => tone(620, 0.07, 'triangle', 0.06),
  good() {
    tone(660, 0.14, 'sine', 0.13);
    tone(880, 0.2, 'sine', 0.13, 0.11);
  },
  bad() {
    tone(330, 0.16, 'triangle', 0.07);
    tone(277, 0.2, 'triangle', 0.06, 0.12);
  },
  done: () => melody([523, 659, 784], 0.2, 'sine', 0.12, 0.1),
  crystal: () => melody([523, 659, 784, 1047, 1319], 0.28, 'sine', 0.12, 0.11),
  win: () => melody([392, 523, 659, 784, 659, 784, 1047], 0.3, 'triangle', 0.11, 0.15),
};

const soundIcon = () => (state.sound ? '🔊' : '🔇');

function toggleSound() {
  state.sound = !state.sound;
  saveState();
  const btn = $('#sndBtn');
  if (btn) btn.textContent = soundIcon();
  if (state.sound) sfx.click();
}

// ---------- Page background & effects ----------

(function scatterStars() {
  let html = '';
  for (let i = 0; i < 70; i++) {
    const size = Math.random() * 2.5 + 1;
    html += `<i class="starDot" style="right:${Math.random() * 100}%;top:${Math.random() * 100}%;
      width:${size}px;height:${size}px;animation-delay:${Math.random() * 3}s"></i>`;
  }
  $('#stars').innerHTML = html;
})();

// Empty string falls back to the gradient defined in the stylesheet.
function setBackground(gradient = '') {
  document.body.style.backgroundImage = gradient;
}

function burstAt(el, count = 10) {
  let x = innerWidth / 2;
  let y = innerHeight / 2;
  if (el && el.getBoundingClientRect) {
    const r = el.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height / 2;
  }
  const emojis = ['✨', '⭐', '🌟', '💫', '💎'];
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 90;
    s.className = 'burst';
    s.textContent = emojis[i % emojis.length];
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    s.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}

// Restart a CSS animation class on an element.
function flash(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// ---------- Mentor (Suhail) ----------

let mentorMood = 'happy';

function mentorHTML(text, mood = 'happy', cls = '') {
  mentorMood = mood;
  return `<div class="mentor-box" id="mentorBox">
    <div id="mentorArt">${mentorIcon(mood)}</div>
    <div class="bubble ${cls}" id="mentorBubble" aria-live="polite">
      <span class="mentor-name">سُهيل</span><span id="mentorText">${text}</span>
    </div>
  </div>`;
}

function say(text, mood = 'happy', cls = '') {
  const bubble = $('#mentorBubble');
  const textEl = $('#mentorText');
  if (!bubble || !textEl) return;
  textEl.innerHTML = text;
  bubble.className = 'bubble ' + cls;
  flash(bubble, 'pop');
  if (mood !== mentorMood) {
    mentorMood = mood;
    $('#mentorArt').innerHTML = mentorIcon(mood);
  }
}

// ---------- HUD ----------

function hudHTML() {
  const pct = masteredCount() * 10;
  return `<div class="hud no-print" id="hud">
    <span class="pill" title="البلورات">💎 <span id="hudCr">${ar(masteredCount())}</span>/${ar(STAGE_COUNT)}</span>
    <span class="pill" title="النقاط">⭐ <span id="hudPts">${ar(state.points)}</span></span>
    <div class="grow">
      <div class="progress-label">طاقة كوكب المعرفة: <b id="hudPct">${ar(pct)}٪</b></div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
        <i id="hudBar" style="width:${pct}%"></i>
      </div>
    </div>
    <button class="iconbtn" onclick="goMap()" title="الخريطة" aria-label="الخريطة">🗺️</button>
    <button class="iconbtn" onclick="showReport()" title="تقريري" aria-label="تقرير الإتقان">📊</button>
    <button class="iconbtn" id="sndBtn" onclick="toggleSound()" title="الصوت" aria-label="تشغيل أو كتم الصوت">${soundIcon()}</button>
  </div>`;
}

function updateHUD() {
  if (!$('#hud')) return;
  const pct = masteredCount() * 10;
  $('#hudCr').textContent = ar(masteredCount());
  $('#hudPts').textContent = ar(state.points);
  $('#hudPct').textContent = ar(pct) + '٪';
  $('#hudBar').style.width = pct + '%';
}

function addPoints(n) {
  state.points += n;
  saveState();
  updateHUD();
  const pts = $('#hudPts');
  if (pts) flash(pts.parentElement, 'pop');
}

// ---------- Modal ----------

function modal(html) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal pop">${html}</div>`;
  bg.addEventListener('click', e => {
    if (e.target === bg) bg.remove();
  });
  document.body.appendChild(bg);
  return bg;
}

function closeModal() {
  $$('.modal-bg').forEach(m => m.remove());
}

function confirmReset() {
  modal(`<h2>بدء رحلة جديدة؟</h2>
    <p class="lead">سيُحذف تقدّمك الحالي: البلورات والنقاط والتقرير.</p>
    <div class="row">
      <button class="btn pink" onclick="resetGame()">نعم، ابدأ من جديد</button>
      <button class="btn blue" onclick="closeModal()">لا، أكمل رحلتي</button>
    </div>`);
}

function resetGame() {
  const sound = state.sound;
  state = freshState();
  state.sound = sound;
  saveState();
  closeModal();
  showName();
}
