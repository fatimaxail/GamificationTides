// رسومات SVG المشتركة: كل دالة ترجع نص SVG جاهزًا للإدراج.

const CRYSTAL_COLORS = [
  '#ff6b9d',
  '#ffb347',
  '#ffe066',
  '#7ee081',
  '#4dd6ff',
  '#6f8bff',
  '#b48cff',
  '#ff8fc7',
  '#5ef2c2',
  '#ff7a6b',
];

const BODY_NAME = { sun: 'الشمس', earth: 'الأرض', moon: 'القمر' };

const PHASES = [
  { n: 'المحاق', f: 0, d: 'لا نرى فيه القمر تقريبًا (مظلم)' },
  { n: 'الهلال', f: 0.125, d: 'جزء مضيء صغير على شكل قوس' },
  { n: 'التربيع الأول', f: 0.25, d: 'نصف دائرة مضيئة' },
  { n: 'الأحدب', f: 0.375, d: 'أكثر من نصف الدائرة مضيء' },
  { n: 'البدر', f: 0.5, d: 'دائرة كاملة مضيئة' },
  { n: 'الأحدب المتناقص', f: 0.625, d: 'أكثر من النصف مضيء، والضوء يتناقص' },
  { n: 'التربيع الأخير', f: 0.75, d: 'نصف دائرة مضيئة من الجهة الأخرى' },
  { n: 'الهلال المتناقص', f: 0.875, d: 'قوس صغير مضيء من الجهة الأخرى' },
];

const MOON_DARK = '#2b2f4a';
const MOON_LIT = '#fff4c2';

let idCounter = 0;
const uniqueId = prefix => prefix + ++idCounter;

// ---------- Basic building blocks ----------

const figure = (w, h, inner) => `<svg class="figure" viewBox="0 0 ${w} ${h}" role="img">${inner}</svg>`;

function svgText(x, y, text, opt = {}) {
  const outline = opt.st ? `stroke="${opt.st}" stroke-width="4" paint-order="stroke"` : '';
  return `<text x="${x}" y="${y}" text-anchor="${opt.a || 'middle'}" font-size="${opt.s || 18}"
    font-weight="${opt.w || 800}" fill="${opt.c || '#fff'}" ${outline}>${text}</text>`;
}

function radialFill(id, stops, cx = '38%', cy = '32%') {
  const s = stops.map(([offset, color, extra = '']) => `<stop offset="${offset}" stop-color="${color}" ${extra}/>`);
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}">${s.join('')}</radialGradient>`;
}

function emojiSVG(emoji, size, y = 0, extra = '') {
  return `<text y="${y}" text-anchor="middle" font-size="${size}" ${extra}>${emoji}</text>`;
}

// Seeded so the same scene always gets the same stars.
function starField(w, h, count, seed = 7) {
  let k = seed;
  const rnd = () => {
    k = (k * 9301 + 49297) % 233280;
    return k / 233280;
  };
  let out = '';
  for (let i = 0; i < count; i++) {
    out += `<circle cx="${rnd() * w}" cy="${rnd() * h}" r="${rnd() * 1.8 + 0.4}" fill="#fff" opacity="${0.3 + rnd() * 0.7}"/>`;
  }
  return out;
}

function drawArrow(x1, y1, x2, y2, color, width = 8) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const headLen = width * 2.6;
  const headHalf = width * 1.8;
  const bx = x2 - Math.cos(angle) * headLen;
  const by = y2 - Math.sin(angle) * headLen;
  const nx = Math.cos(angle + Math.PI / 2) * headHalf;
  const ny = Math.sin(angle + Math.PI / 2) * headHalf;
  return `<g>
    <line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>
    <polygon points="${x2},${y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}" fill="${color}" stroke="${color}"
      stroke-linejoin="round" stroke-width="2"/>
  </g>`;
}

function drawLabelBox(x, y, text, opt = {}) {
  const w = opt.w || 90;
  const h = opt.h || 34;
  return `<g>
    <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="10" fill="${opt.fill || '#fff'}"
      stroke="${opt.stroke || '#7a5cff'}" stroke-width="2.5"/>
    ${svgText(x, y + 6, text, { s: opt.fs || 17, c: opt.color || '#3b2a8a' })}
  </g>`;
}

// ---------- Characters & sky bodies ----------

function drawFace(x, y, r, mood) {
  const eyeGap = r * 0.28;
  const eyeY = y - r * 0.12;
  const eyeR = Math.max(1.6, r * 0.09);
  const lineW = Math.max(1.5, r * 0.07);
  const mouth =
    mood === 'sad'
      ? `M${x - r * 0.28},${y + r * 0.38} Q${x},${y + r * 0.18} ${x + r * 0.28},${y + r * 0.38}`
      : `M${x - r * 0.3},${y + r * 0.2} Q${x},${y + r * 0.52} ${x + r * 0.3},${y + r * 0.2}`;
  const cheek = dx => `<circle cx="${x + dx}" cy="${y + r * 0.12}" r="${r * 0.1}" fill="#ff8fa3" opacity=".55"/>`;
  return `<g>
    <circle cx="${x - eyeGap}" cy="${eyeY}" r="${eyeR}" fill="#3b2a3a"/>
    <circle cx="${x + eyeGap}" cy="${eyeY}" r="${eyeR}" fill="#3b2a3a"/>
    ${cheek(-eyeGap - r * 0.12)}${cheek(eyeGap + r * 0.12)}
    <path d="${mouth}" stroke="#3b2a3a" stroke-width="${lineW}" fill="none" stroke-linecap="round"/>
  </g>`;
}

function drawSun(x, y, r, withFace = true, withRays = true) {
  const id = uniqueId('sun');
  let rays = '';
  if (withRays) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      rays += `<line x1="${x + c * r * 1.12}" y1="${y + s * r * 1.12}" x2="${x + c * r * 1.42}" y2="${y + s * r * 1.42}"
        stroke="#ffb300" stroke-width="${r * 0.13}" stroke-linecap="round"/>`;
    }
    rays = `<g class="spin">${rays}</g>`;
  }
  const gradient = radialFill(
    id,
    [
      [0, '#fff6a8'],
      [0.6, '#ffd23f'],
      [1, '#ff9f1c'],
    ],
    '40%',
    '35%',
  );
  return `<g><defs>${gradient}</defs>${rays}
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>${withFace ? drawFace(x, y, r) : ''}</g>`;
}

function drawEarth(x, y, r, withFace = true) {
  const id = uniqueId('earth');
  const clip = uniqueId('earthClip');
  const land = [
    [-0.45, -0.35, 0.42, 0.28],
    [0.5, 0.15, 0.35, 0.45],
    [-0.3, 0.65, 0.38, 0.2],
  ]
    .map(([dx, dy, rx, ry]) => `<ellipse cx="${x + r * dx}" cy="${y + r * dy}" rx="${r * rx}" ry="${r * ry}"/>`)
    .join('');
  return `<g>
    <defs>${radialFill(id, [
      [0, '#8fe3ff'],
      [1, '#1f7ae0'],
    ])}
      <clipPath id="${clip}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>
    <g clip-path="url(#${clip})" fill="#4cc96a">${land}</g>
    <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#bfefff" stroke-width="${Math.max(1, r * 0.05)}" opacity=".6"/>
    ${withFace ? drawFace(x, y + r * 0.05, r * 0.8) : ''}
  </g>`;
}

function drawMoon(x, y, r, withFace = true) {
  const id = uniqueId('moon');
  const crater = (dx, dy, size) =>
    `<circle cx="${x + r * dx}" cy="${y + r * dy}" r="${r * size}" fill="#a3a9bf" opacity=".7"/>`;
  return `<g>
    <defs>${radialFill(id, [
      [0, '#ffffff'],
      [1, '#b9bed1'],
    ])}</defs>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>
    ${crater(0.35, -0.35, 0.16)}${crater(-0.45, 0.4, 0.12)}
    ${withFace ? drawFace(x, y + r * 0.05, r * 0.8) : ''}
  </g>`;
}

// Moon lit from the right (the sun is always on the right in our scenes).
function drawLitMoon(x, y, r) {
  return `<g>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${MOON_DARK}" stroke="#7a7fa0" stroke-width="2"/>
    <path d="M${x},${y - r} A${r},${r} 0 0 1 ${x},${y + r}Z" fill="${MOON_LIT}"/>
  </g>`;
}

function drawBody(kind, x, y) {
  if (kind === 'sun') return drawSun(x, y, 48, true, false);
  if (kind === 'earth') return drawEarth(x, y, 32, true);
  return drawLitMoon(x, y, 20);
}

function bodyIcon(kind, size = 34) {
  const c = size / 2;
  const art = {
    sun: () => drawSun(c, c, c * 0.62, false, true),
    earth: () => drawEarth(c, c, c * 0.85, false),
    moon: () => drawMoon(c, c, c * 0.7, false),
  }[kind]();
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">${art}</svg>`;
}

function drawPlanet(x, y, r, color, ring) {
  const id = uniqueId('planet');
  const gradient = radialFill(id, [
    [0, '#fff', 'stop-opacity=".7"'],
    [0.35, color],
    [1, color, 'stop-opacity=".85"'],
  ]);
  const ringSVG = ring
    ? `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r * 0.38}" fill="none" stroke="#ffe7a8" stroke-width="${r * 0.12}" opacity=".9"/>`
    : '';
  return `<g><defs>${gradient}</defs>${ringSVG}<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/></g>`;
}

function drawStar(x, y, r, color = '#ffe066') {
  let points = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const len = i % 2 ? r * 0.45 : r;
    points += `${x + Math.cos(a) * len},${y + Math.sin(a) * len} `;
  }
  return `<polygon points="${points}" fill="${color}"/>`;
}

function drawRocket(x, y, scale, rotation = 0) {
  return `<g transform="translate(${x},${y}) rotate(${rotation}) scale(${scale})">
    <path d="M0,-30 C14,-18 14,10 10,20 L-10,20 C-14,10 -14,-18 0,-30Z" fill="#f2f4ff" stroke="#6f6aa8" stroke-width="2"/>
    <circle cx="0" cy="-6" r="6" fill="#5ee6ff" stroke="#6f6aa8" stroke-width="2"/>
    <path d="M-10,8 L-18,22 L-9,20Z M10,8 L18,22 L9,20Z" fill="#ff6b9d"/>
    <path d="M-6,20 Q0,36 6,20Z" fill="#ffb347"/>
  </g>`;
}

const CARGO_BOX = `
  <rect x="-13" y="-13" width="26" height="26" rx="4" fill="#ffb347" stroke="#a8641a" stroke-width="2.5"/>
  <line x1="-13" y1="0" x2="13" y2="0" stroke="#a8641a" stroke-width="2"/>
  <line x1="0" y1="-13" x2="0" y2="13" stroke="#a8641a" stroke-width="2"/>`;

function drawBall(x, y, r, color = '#ff6b6b') {
  return `<g>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>
    <path d="M${x - r},${y} Q${x},${y - r * 0.6} ${x + r},${y}" stroke="#fff" stroke-width="${r * 0.18}" fill="none"/>
    <circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.22}" fill="#fff" opacity=".5"/>
  </g>`;
}

function drawApple(x, y, r) {
  return `<g>
    <circle cx="${x - r * 0.35}" cy="${y}" r="${r * 0.75}" fill="#e63946"/>
    <circle cx="${x + r * 0.35}" cy="${y}" r="${r * 0.75}" fill="#e63946"/>
    <rect x="${x - 1.5}" y="${y - r * 1.1}" width="3" height="${r * 0.5}" fill="#6b3e1f"/>
    <ellipse cx="${x + r * 0.35}" cy="${y - r * 0.95}" rx="${r * 0.35}" ry="${r * 0.15}" fill="#4cc96a"/>
  </g>`;
}

function drawGirl(x, y) {
  return `<g>
    <rect x="${x - 20}" y="${y + 22}" width="40" height="70" rx="16" fill="#ff8fc7"/>
    <rect x="${x - 14}" y="${y + 88}" width="9" height="34" rx="4" fill="#5b3a29"/>
    <rect x="${x + 5}" y="${y + 88}" width="9" height="34" rx="4" fill="#5b3a29"/>
    <path d="M${x + 16},${y + 36} L${x + 58},${y + 46}" stroke="#ff8fc7" stroke-width="11" stroke-linecap="round"/>
    <circle cx="${x + 60}" cy="${y + 47}" r="7" fill="#f3c89a"/>
    <path d="M${x - 30},${y + 4} Q${x},${y - 44} ${x + 30},${y + 4} L${x + 28},${y + 30} Q${x},${y + 40} ${x - 28},${y + 30}Z" fill="#7a3fb0"/>
    <circle cx="${x}" cy="${y + 2}" r="20" fill="#f3c89a"/>${drawFace(x, y + 2, 20)}
  </g>`;
}

function drawGround(width, y) {
  return `<rect x="0" y="${y}" width="${width}" height="80" fill="#7fd46b"/>
    <rect x="0" y="${y}" width="${width}" height="8" fill="#5cb54a"/>`;
}

function drawTank(x, base, w, h, value, max, label, filled, color = '#4dabf7') {
  const level = filled ? (h * value) / max : 0;
  const water = filled
    ? `<rect x="${x + 3}" y="${base - level}" width="${w - 6}" height="${level - 3}" rx="5" fill="${color}" opacity=".9"/>
       <path d="M${x + 3},${base - level} q${(w - 6) / 4},-6 ${(w - 6) / 2},0 t${(w - 6) / 2},0" fill="#9fd4ff"/>`
    : '';
  return `<g>
    <rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="8" fill="${filled ? '#eef9ff' : '#cfd3e6'}" stroke="#4b6584" stroke-width="3"/>
    ${water}
    <rect x="${x + w / 2 - 34}" y="${base - h - 40}" width="68" height="32" rx="10" fill="#fff" stroke="#4b6584" stroke-width="2"/>
    ${svgText(x + w / 2, base - h - 17, label, { s: 18, c: '#21325a' })}
  </g>`;
}

function drawPlant(x, base, h, wilted, color) {
  const top = base - h;
  const pot = `<path d="M${x - 30},${base} L${x + 30},${base} L${x + 22},${base + 40} L${x - 22},${base + 40}Z" fill="#c0703b"/>`;

  if (wilted) {
    const tipX = x + 46;
    const tipY = top + h * 0.45;
    const leafY = top + h * 0.35;
    return `<g>${pot}
      <path d="M${x},${base} Q${x + 4},${top} ${tipX},${tipY}" stroke="${color}" stroke-width="6" fill="none"/>
      <ellipse cx="${tipX - 4}" cy="${tipY + 16}" rx="7" ry="16" fill="${color}"/>
      <ellipse cx="${x + 18}" cy="${leafY}" rx="6" ry="15" fill="${color}" transform="rotate(25 ${x + 18} ${leafY})"/>
    </g>`;
  }

  const leaf = (dx, angle) =>
    `<ellipse cx="${x + dx}" cy="${top + 6}" rx="16" ry="7" fill="#40c057" transform="rotate(${angle} ${x + dx} ${top + 6})"/>`;
  return `<g>${pot}
    <path d="M${x},${base} Q${x},${top + h / 2} ${x},${top}" stroke="#2f9e44" stroke-width="6" fill="none"/>
    ${leaf(-14, -25)}${leaf(14, 25)}
  </g>`;
}

// ---------- Moon phases ----------

// f in [0,1): 0 new moon, .25 first quarter, .5 full, .75 last quarter.
function drawPhase(cx, cy, r, f) {
  const disc = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${MOON_DARK}" stroke="#5a5f80" stroke-width="2"/>`;
  if (Math.abs(f) < 0.01) return disc;
  if (Math.abs(f - 0.5) < 0.01) return disc + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${MOON_LIT}"/>`;

  const rx = Math.abs(Math.cos(2 * Math.PI * f)) * r;
  const top = `${cx},${cy - r}`;
  const bottom = `${cx},${cy + r}`;
  const waxing = f < 0.5;
  const outerSweep = waxing ? 1 : 0;
  const innerSweep = (waxing ? f >= 0.25 : f >= 0.75) ? 1 : 0;
  const d = `M${top} A${r},${r} 0 0 ${outerSweep} ${bottom} A${rx},${r} 0 0 ${innerSweep} ${top}Z`;
  return disc + `<path d="${d}" fill="${MOON_LIT}"/>`;
}

function phaseIcon(f, size = 70) {
  return `<svg viewBox="0 0 70 70" width="${size}" height="${size}" aria-hidden="true">${drawPhase(35, 35, 30, f)}</svg>`;
}

// ---------- Crystals & mentor ----------

function crystalIcon(color, size = 60, dim = false) {
  const id = uniqueId('crystal');
  return `<svg viewBox="0 0 60 80" width="${size}" height="${size * 1.33}" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff"/>
      <stop offset=".45" stop-color="${dim ? '#8d8aa8' : color}"/>
      <stop offset="1" stop-color="${dim ? '#55516e' : color}" stop-opacity=".8"/>
    </linearGradient></defs>
    <polygon points="30,2 54,26 30,78 6,26" fill="url(#${id})" stroke="${dim ? '#6e6a8a' : '#fff'}" stroke-width="2" opacity="${dim ? 0.5 : 1}"/>
    <polyline points="6,26 30,34 54,26" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
    <line x1="30" y1="2" x2="30" y2="34" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>
  </svg>`;
}

// سُهيل: روبوت رائد الفضاء الصغير
function mentorIcon(mood, className = 'mentor-svg float') {
  const glow = '#5ee6ff';
  const mouths = {
    think: `<path d="M40,64 L52,62" stroke="${glow}" stroke-width="3" stroke-linecap="round"/>`,
    cheer: `<path d="M36,60 Q46,74 56,60 Z" fill="${glow}"/>`,
    happy: `<path d="M37,61 Q46,69 55,61" stroke="${glow}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  };
  const wavingArm = (shoulderY, handY) => `<g class="mentor-wave">
      <path d="M74,${shoulderY} L90,${handY + 1}" stroke="#e8e6ff" stroke-width="9" stroke-linecap="round"/>
      <circle cx="91" cy="${handY}" r="6" fill="#ffcf3f"/>
    </g>`;
  const arms = {
    think: `<path d="M74,84 Q86,78 70,64" stroke="#e8e6ff" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    cheer: wavingArm(82, 56),
    happy: wavingArm(84, 69),
  };
  const mouth = mouths[mood] || mouths.happy;
  const arm = arms[mood] || arms.happy;

  return `<svg class="${className}" viewBox="0 0 100 120" aria-label="سهيل">
    <line x1="46" y1="16" x2="46" y2="4" stroke="#b48cff" stroke-width="3"/>${drawStar(46, 5, 7, '#ffcf3f')}
    <rect x="24" y="82" width="44" height="30" rx="12" fill="#e8e6ff" stroke="#8a7fd1" stroke-width="2"/>
    <circle cx="46" cy="96" r="6" fill="#ff6b9d"/>
    <path d="M24,86 L8,96" stroke="#e8e6ff" stroke-width="9" stroke-linecap="round"/>${arm}
    <circle cx="46" cy="50" r="34" fill="#f5f3ff" stroke="#8a7fd1" stroke-width="3"/>
    <rect x="20" y="32" width="52" height="38" rx="19" fill="#2b2350"/>
    <g id="mentorEyes">
      <ellipse cx="36" cy="48" rx="5" ry="6" fill="${glow}"/><ellipse cx="56" cy="48" rx="5" ry="6" fill="${glow}"/>
    </g>
    <g transform="translate(0,-4)">${mouth}</g>
    <circle cx="28" cy="38" r="4" fill="#fff" opacity=".35"/>
  </svg>`;
}

// ---------- Ready-made figures ----------

// Labelled diagram of sun / earth / moon with animated leader lines.
function labelDiagram(order) {
  const xs = [480, 300, 120];
  const bodyY = 215;
  const labelY = 95;
  let s = starField(600, 300, 20, 41);
  s += `<rect x="130" y="10" width="340" height="38" rx="10" fill="#ffffff22"/>`;
  s += svgText(300, 36, 'رسم يوضح مواقع الشمس والأرض والقمر', { s: 17, c: '#ffe066' });
  order.forEach((kind, i) => {
    const x = xs[i];
    s += `<line x1="${x}" y1="${labelY + 18}" x2="${x}" y2="${bodyY - (kind === 'sun' ? 52 : 36)}"
      stroke="#fff" stroke-width="2.5" stroke-dasharray="6 6">
      <animate attributeName="stroke-dashoffset" values="24;0" dur="1s" repeatCount="indefinite"/></line>`;
    s += drawLabelBox(x, labelY, BODY_NAME[kind]);
    s += drawBody(kind, x, bodyY);
  });
  return figure(600, 300, s);
}
