// المحطة ٤: أثر المسافة في قوة الجذب

const PULL_WORDS = ['', 'ضعيف جدًا', 'ضعيف', 'متوسط', 'قوي', 'قوي جدًا'];
const PULL_COLORS = ['#4cdb8a', '#a9e34b', '#ffd43b', '#ff922b', '#ff6b6b'];
const pullLevel = d => (d < 230 ? 5 : d < 340 ? 4 : d < 460 ? 3 : d < 600 ? 2 : 1);
const pullWord = d => PULL_WORDS[pullLevel(d)];

function pullMeter(level) {
  let bars = '';
  for (let i = 1; i <= 5; i++) {
    bars += `<rect x="${215 - (i - 1) * 42}" y="46" width="34" height="18" rx="5" fill="${i <= level ? PULL_COLORS[i - 1] : '#ffffff30'}"/>`;
  }
  return `<rect x="20" y="16" width="250" height="58" rx="14" fill="#0008"/>
    ${svgText(145, 38, 'مقياس شدّ النجم', { s: 15, c: '#ffe066' })}${bars}`;
}

STAGES.push({
  title: 'أثر المسافة في قوة الجذب',
  short: 'المسافة',
  icon: '📏',
  bg: 'linear-gradient(160deg,#0b3d3f,#11698e,#19a7ce)',
  exploreGoal: 'اجمع البلورات الثلاث، وراقب مقياس شدّ النجم ⭐',
  exploreSay: 'اسحب المركبة يمينًا ويسارًا لتجمع البلورات. راقب السهم الأصفر ومقياس الشدّ في الأعلى: متى يكبر؟ ومتى يصغر؟',
  discover: [
    'كلما <b>اقتربت</b> المركبة من النجم <b>زاد</b> شدّه لها (السهم أطول).',
    'وكلما <b>ابتعدت</b> عنه <b>قلّ</b> الشدّ.',
    'إذن: <b>كلما قلّت المسافة بين جسمين زادت قوة الجذب بينهما</b>.',
  ],
  discFig: () =>
    figure(
      600,
      200,
      starField(600, 200, 20, 15) +
        drawSun(530, 100, 55, true, false) +
        drawRocket(400, 100, 0.9, 90) +
        drawArrow(425, 140, 500, 140, '#ffcf3f', 7) +
        drawRocket(90, 100, 0.9, 90) +
        drawArrow(115, 140, 140, 140, '#ffcf3f', 5) +
        svgText(400, 185, 'قريبة: شدّ قوي', { s: 15 }) +
        svgText(100, 185, 'بعيدة: شدّ ضعيف', { s: 15 }),
    ),
  key: 'كلما <b>قلّت المسافة</b> بين جسمين <b>زادت قوة الجذب</b> بينهما، وكلما زادت المسافة قلّت.',

  explore(ctx) {
    const STAR_X = 880;
    const Y = 290;
    const MIN_X = 120;
    const MAX_X = 760;
    const scene = createScene(
      ctx.el,
      starField(1000, 560, 70, 16) +
        `<line x1="110" y1="${Y + 70}" x2="760" y2="${Y + 70}" stroke="#ffffff44" stroke-width="4" stroke-dasharray="6 10"/>`,
    );
    scene.add(drawSun(0, 0, 78), STAR_X, Y);

    const crystals = (ctx.short ? [740, 170] : [740, 450, 170]).map(x => ({
      x,
      got: false,
      obj: scene.add(emojiSVG('💎', 34, 12), x, Y - 80),
      label: scene.add(''),
    }));
    const meter = scene.add('');
    const arrow = scene.add('');
    const ship = scene.add(drawRocket(0, 0, 1.3, 90));
    let x = 300;
    let drifting = false;
    let speed = 0;
    let dir = 0;
    let phase = 'collect';

    function collect(c) {
      c.got = true;
      burstAt(c.obj.g, 8);
      c.obj.html(emojiSVG('💎', 34, 12, 'opacity=".35"'));
      c.label.html(svgText(c.x, Y - 130, 'شدّ ' + pullWord(STAR_X - c.x), { s: 18, c: '#ffe066', st: '#0008' }));
      const count = crystals.filter(q => q.got).length;
      ctx.progress(count, crystals.length);
      ctx.good(`جمعتَ بلورة! مقياس الشدّ هنا: <b>${pullWord(STAR_X - c.x)}</b>.`);
      if (count === crystals.length) later(askStrongest, 900);
    }

    function update() {
      ship.set(x, Y);
      const d = STAR_X - x;
      arrow.html(drawArrow(x + 36, Y + 40, x + 36 + Math.min(200, 16000 / d), Y + 40, '#ffcf3f', 7));
      meter.html(pullMeter(pullLevel(d)));
      if (phase === 'collect') crystals.filter(c => !c.got && Math.abs(c.x - x) < 26).forEach(collect);
    }

    function askStrongest() {
      phase = 'ask';
      ctx.say('سؤال للقائد: عند أي بلورة كان شدّ النجم <b>أقوى</b>؟ اضغط على مكانها.', 'think');
      scene.add(spotsSVG(crystals.map((c, i) => ({ k: String(i), x: c.x, y: Y - 80 }))));
      bindSpots(scene, key => {
        if (phase !== 'ask') return;
        // Crystal 0 is always the one nearest the star.
        if (key === '0') {
          phase = 'done';
          ctx.good('صحيح! البلورة <b>الأقرب</b> إلى النجم كان الشدّ عندها أقوى.');
          later(() => ctx.done(), 1400);
        } else {
          ctx.bad('هذه البلورة بعيدة عن النجم، والشدّ عندها كان أضعف. ابحث عن الأقرب.');
        }
      });
    }

    scene.drag(
      p => {
        if (!drifting) x = clamp(p.x, MIN_X, MAX_X);
        update();
      },
      () => (phase === 'ask' ? false : undefined),
    );

    ctx.ctl.innerHTML = buttonsHTML([
      { id: 'bl', t: '⬅ ابتعد', small: 1 },
      { id: 'free', t: '🎈 أفلت المركبة', c: 'pink', small: 1 },
      { id: 'br', t: 'اقترب ➡', small: 1 },
    ]);
    holdDirection($('#bl'), $('#br'), d => (dir = d));
    $('#free').onclick = () => {
      if (drifting) return;
      drifting = true;
      speed = 0;
      ctx.say('المركبة بلا محرك! لاحظ: كلما اقتربت من النجم تسارعت أكثر...', 'think', 'hint');
    };
    ctx.hints(['حرّك المركبة إلى كل بلورة.', 'قارن طول السهم الأصفر عند كل بلورة.']);
    ctx.progress(0, crystals.length);

    loop(dt => {
      if (dir) x = clamp(x + dir * 260 * dt, MIN_X, MAX_X);
      if (drifting) {
        const d = STAR_X - x;
        speed += (3.2e6 / (d * d)) * dt;
        x += speed * dt;
        if (x >= 780) {
          drifting = false;
          x = 200;
          ctx.say('اقتربتِ المركبة كثيرًا فأعدتُها إلى الخلف! هل لاحظت كيف ازدادت سرعتها قرب النجم؟');
        }
      }
      update();
    });
    update();
  },

  missions: [
    {
      title: 'أيّ الكوكبين يُشدّ أكثر؟',
      say: 'الكوكبان لهما الكتلة نفسها. اضغط على الكوكب الذي تتوقع أن يشدّه النجم بقوة أكبر!',
      play(ctx) {
        const CENTER = 500;
        const Y = 280;
        const nearOnLeft = ctx.variant % 2 === 0;
        const near = nearOnLeft ? 'A' : 'B';
        const scene = createScene(ctx.el, starField(1000, 560, 60, 17));
        scene.add(drawSun(0, 0, 62, true, false), CENTER, Y);

        const makePlanet = (key, label, color, x) => ({
          x,
          v: 0,
          obj: scene.add(
            `<g class="clickable spot" data-k="${key}"><circle r="44" fill="transparent"/>
              ${drawPlanet(0, 0, 30, color)}${svgText(0, -44, label, { s: 20 })}</g>`,
            x,
            Y,
          ),
        });
        const planets = [
          makePlanet('A', '(أ)', '#5ef2c2', CENTER + (nearOnLeft ? -130 : 320)),
          makePlanet('B', '(ب)', '#ff8fc7', CENTER + (nearOnLeft ? 320 : -130)),
        ];
        const arrows = scene.add('');
        ctx.hints(['قارن المسافة بين كل كوكب والنجم.']);

        chooseSpot(scene, near, (key, correct) => {
          let t = 0;
          loop(dt => {
            t += dt;
            arrows.html(
              planets
                .map(p => {
                  const d = Math.abs(p.x - CENTER);
                  const toward = Math.sign(CENTER - p.x);
                  if (d > 80) {
                    p.v += (2.6e6 / (d * d)) * dt;
                    p.x += toward * p.v * dt;
                  }
                  p.obj.set(p.x, Y);
                  return drawArrow(p.x, 330, p.x + toward * Math.min(160, 14000 / Math.max(d, 60)), 330, '#ffcf3f', 6);
                })
                .join(''),
            );
            if (t <= 1.6) return;
            ctx.judge(
              correct,
              'الكوكب <b>الأقرب</b> إلى النجم يشدّه النجم بقوة أكبر (سهمه أطول وتحرّك أسرع)؛ لأن المسافة الأقل تعني جذبًا أقوى، والكتلة نفسها.',
            );
            return false;
          });
        });
      },
    },
    {
      title: 'محطة الوقوف',
      play(ctx) {
        const strongest = ctx.variant % 2 === 1;
        ctx.say(
          `أوقف المركبة في المحطة التي يكون فيها شدّ النجم <b>${strongest ? 'أقوى' : 'أضعف'}</b>. اضغط على المحطة.`,
          'think',
        );
        const STAR_X = 900;
        const Y = 280;
        const scene = createScene(ctx.el, starField(1000, 560, 60, 18));
        scene.add(drawSun(0, 0, 72), STAR_X, Y);

        const pads = [
          { k: 'near', x: 700, name: 'القريبة' },
          { k: 'mid', x: 460, name: 'المتوسطة' },
          { k: 'far', x: 180, name: 'البعيدة' },
        ];
        pads.forEach(p => scene.add(`<rect x="-46" y="50" width="92" height="14" rx="7" fill="#9aa3c7"/>`, p.x, Y));
        scene.add(spotsSVG(pads.map((p, i) => ({ k: p.k, x: p.x, y: Y, lab: ar(i + 1) }))));
        const ship = scene.add(drawRocket(0, 0, 1.1, 90), 330, 470);
        const meter = scene.add('');
        ctx.hints([strongest ? 'الأقرب إلى النجم يُشدّ أكثر.' : 'الأبعد عن النجم يُشدّ أقل.']);

        chooseSpot(scene, strongest ? 'near' : 'far', (key, correct) => {
          const pad = pads.find(p => p.k === key);
          const d = STAR_X - pad.x;
          glideTo(ship, pad.x, Y, 1, () => {
            meter.html(pullMeter(pullLevel(d)));
            later(
              () =>
                ctx.judge(
                  correct,
                  `عند المحطة ${pad.name} كان الشدّ <b>${pullWord(d)}</b>. كلما قلّت المسافة زاد الجذب، وكلما زادت المسافة قلّ الجذب؛ لذلك الشدّ ${strongest ? 'الأقوى في المحطة الأقرب' : 'الأضعف في المحطة الأبعد'}.`,
                ),
              600,
            );
          });
        });
      },
    },
  ],
});
