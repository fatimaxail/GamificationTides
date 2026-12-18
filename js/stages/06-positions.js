// المحطة ٦: مواقع الشمس والأرض والقمر

// Draws the Earth→Sun and Earth→Moon lines with the angle between them.
// Returns that angle in degrees (0 = moon toward the sun, 180 = behind the Earth).
function drawAlignment(o) {
  const { E, a } = o;
  const deg = Math.abs(toDeg(a));
  const moonX = E.x + o.R * Math.cos(a);
  const moonY = E.y + o.R * Math.sin(a);
  const square = Math.abs(deg - 90) <= 15;
  const status =
    deg >= 160
      ? 'استقامة واحدة — الأرض في الوسط'
      : deg <= 20
        ? 'استقامة واحدة — القمر في الوسط'
        : square
          ? 'زاوية قائمة (٩٠ درجة)'
          : '';

  const r = 62;
  const side = Math.sign(a);
  const corner = square
    ? `<path d="M${E.x + 30},${E.y} L${E.x + 30},${E.y + 30 * side} L${E.x},${E.y + 30 * side}" fill="none" stroke="#fff" stroke-width="3"/>`
    : `<path d="M${E.x + r},${E.y} A${r},${r} 0 0 ${a < 0 ? 0 : 1} ${E.x + r * Math.cos(a)},${E.y + r * Math.sin(a)}"
        fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>`;

  o.extra.html(`
    <line x1="${E.x}" y1="${E.y}" x2="890" y2="${E.y}" stroke="#ffe066" stroke-width="4"/>
    <line x1="${E.x}" y1="${E.y}" x2="${moonX}" y2="${moonY}" stroke="#5ee6ff" stroke-width="4"/>
    ${corner}
    ${svgText(E.x + 95, E.y + (a < 0 ? -18 : 34), '≈ ' + ar(Math.round(deg / 5) * 5) + ' درجة', { s: 17, st: '#0008' })}
    ${status ? svgText(E.x, E.y + o.R + 52, status, { s: 20, c: '#ffe066', st: '#0008' }) : ''}`);
  return deg;
}

const PIN_BUTTON = { id: 'pin', t: '✔ ثبّت القمر هنا' };

// Both missions: place the moon once, without the view window.
function placeMoonMission(ctx, kind) {
  const full = kind === 'full';
  let pinned = false;
  const o = moonOrbitScene(ctx, {
    seed: 35,
    ex: 400,
    ey: 265,
    r: 160,
    window: false,
    a0: full ? -0.4 : 2.6,
    locked: () => pinned,
  });
  orbitControls(ctx, o, PIN_BUTTON, { locked: () => pinned });
  ctx.hints([full ? 'في البدر تكون الأرض في الوسط.' : 'فكّر في شكل حرف L.']);

  $('#pin').onclick = () => {
    if (pinned) return;
    pinned = true;
    const deg = drawAlignment(o);
    const ok = full ? deg >= 158 : Math.abs(deg - 90) <= 20;
    const explain = full
      ? ok
        ? 'صحيح! الشمس والأرض والقمر على <b>استقامة واحدة</b> والأرض في الوسط: هذا هو البدر.'
        : 'في البدر يجب أن تكون الأجرام على <b>استقامة واحدة</b> والأرض في الوسط؛ أي القمر خلف الأرض في الجهة المقابلة للشمس. انظر إلى الخطّين الآن.'
      : ok
        ? 'صحيح! الخطّان من الأرض يصنعان <b>زاوية قائمة</b> تقريبًا: هذا وضع التربيع (المتعامد).'
        : 'في التربيع يصنع الخطّان من الأرض نحو الشمس ونحو القمر <b>زاوية قائمة (٩٠ درجة)</b>؛ أي يكون القمر فوق الأرض أو تحتها في الرسم. انظر إلى الزاوية الآن.';
    ctx.judge(ok, explain);
  };
}

STAGES.push({
  title: 'مواقع الشمس والأرض والقمر',
  short: 'المواقع',
  icon: '☀️',
  bg: 'linear-gradient(160deg,#3a0f2e,#8a3b12,#e2852e)',
  exploreGoal: 'ضع القمر في المواقع التي يطلبها المصوّر الفلكي 🔭',
  exploreSay:
    'اسحب القمر حول الأرض. راقب الخطّين الخارجين من الأرض: الأصفر نحو الشمس، والأزرق نحو القمر، وراقب النافذة الصغيرة.',
  discover: [
    'في طور <b>البدر</b> تكون الشمس والأرض والقمر على <b>استقامة واحدة</b> بالترتيب: الشمس، الأرض، القمر (الأرض في الوسط).',
    'في <b>التربيع الأول</b> و<b>التربيع الأخير</b> يصنع الخطّان من الأرض نحو الشمس ونحو القمر <b>زاوية قائمة (٩٠ درجة تقريبًا)</b>؛ أي يكونان متعامدين.',
    'وفي المحاق يكون القمر في الوسط بين الشمس والأرض.',
  ],
  discFig: () =>
    figure(
      600,
      200,
      starField(600, 200, 20, 33) +
        drawSun(540, 70, 40, false, false) +
        `<line x1="90" y1="70" x2="500" y2="70" stroke="#ffe066" stroke-width="3" stroke-dasharray="8 6"/>` +
        drawEarth(300, 70, 26, false) +
        drawLitMoon(90, 70, 16) +
        svgText(300, 120, 'البدر: خط واحد والأرض في الوسط', { s: 15 }) +
        drawEarth(160, 165, 18, false) +
        `<line x1="160" y1="165" x2="300" y2="165" stroke="#ffe066" stroke-width="3"/>
         <line x1="160" y1="165" x2="160" y2="125" stroke="#5ee6ff" stroke-width="3"/>` +
        svgText(420, 172, 'التربيع: زاوية قائمة', { s: 15 }),
    ),
  key: 'في <b>البدر</b>: الشمس، الأرض، القمر على <b>استقامة واحدة</b> والأرض في الوسط. في <b>التربيع</b>: الخطّان من الأرض نحو الشمس ونحو القمر يصنعان زاوية <b>٩٠ درجة</b> تقريبًا.',

  explore(ctx) {
    const tasks = ctx.short ? ['full', 'q1'] : ['full', 'q1', 'q3'];
    const TASK_TEXT = {
      full: 'اجعل القمر <b>بدرًا</b> (دائرة كاملة في النافذة)',
      q1: 'اجعل القمر في <b>التربيع الأول</b> (نصف دائرة مضيئة من اليمين)',
      q3: 'اجعل القمر في <b>التربيع الأخير</b> (نصف دائرة مضيئة من اليسار)',
    };
    let done = 0;

    const o = moonOrbitScene(ctx, {
      seed: 34,
      ex: 400,
      ey: 265,
      r: 160,
      wx: 95,
      wy: 95,
      wr: 72,
      a0: -0.5,
      onUpdate: drawAlignment,
    });
    const askNext = () => ctx.say(TASK_TEXT[tasks[done]] + '، ثم اضغط «ثبّت القمر هنا».');
    orbitControls(ctx, o, PIN_BUTTON);

    $('#pin').onclick = () => {
      const task = tasks[done];
      const signed = toDeg(o.a);
      const deg = Math.abs(signed);
      const ok =
        task === 'full' ? deg >= 160 : task === 'q1' ? signed <= -70 && signed >= -110 : signed >= 70 && signed <= 110;

      if (ok) {
        done++;
        burstAt(o.moon.g, 10);
        ctx.good(
          task === 'full'
            ? 'انظر! الخطّان صارا خطًّا واحدًا: الشمس والأرض والقمر على <b>استقامة واحدة</b>، والأرض في الوسط.'
            : 'لاحظ الخطّين: يصنعان <b>زاوية قائمة (٩٠ درجة)</b> مثل حرف L. هذا وضع التربيع.',
        );
        ctx.advance(done, tasks.length, askNext, 1900);
        return;
      }
      const hint =
        deg <= 20
          ? 'هنا يكون القمر في الوسط بين الشمس والأرض: هذا <b>محاق</b>. '
          : Math.abs(deg - 90) <= 20
            ? 'هذا وضع تربيع، لكن انظر إلى المطلوب جيدًا. '
            : deg >= 160
              ? 'هذا بدر! '
              : '';
      ctx.bad(hint + 'راقب النافذة والخطّين، وحرّك القمر قليلًا.');
    };

    ctx.hints([
      'في البدر يكون القمر خلف الأرض، في الجهة المقابلة للشمس.',
      'في التربيع يكون القمر فوق الأرض أو تحتها في الرسم.',
    ]);
    ctx.progress(0, tasks.length);
    askNext();
  },

  missions: [
    {
      title: 'أين يكون البدر؟',
      say: 'المصوّر أطفأ النافذة والخطوط! ضع القمر حيث يكون <b>بدرًا</b>، ثم اضغط «ثبّت». لديك محاولة واحدة.',
      play: ctx => placeMoonMission(ctx, 'full'),
    },
    {
      title: 'أين يكون التربيع؟',
      say: 'ضع القمر في وضع <b>التربيع</b>: حيث يصنع الخطّان من الأرض نحو الشمس ونحو القمر زاوية قائمة. ثم اضغط «ثبّت».',
      play: ctx => placeMoonMission(ctx, 'quarter'),
    },
  ],
});
