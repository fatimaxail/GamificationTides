// المحطة ٥: أطوار القمر
// moonOrbitScene و orbitControls تُستخدمان أيضًا في المحطة ٦.

// Moon orbiting the Earth, sunlight coming from the right.
// opt: ex, ey, r (orbit), seed, a0 (start angle), window (false to hide), wx, wy, wr, locked(), onUpdate()
function moonOrbitScene(ctx, opt = {}) {
  const earth = { x: opt.ex || 290, y: opt.ey || 265 };
  const R = opt.r || 165;
  const rayX = 900;

  let bg = starField(1000, 560, 70, opt.seed || 19);
  bg += `<circle cx="1120" cy="${earth.y}" r="230" fill="#ffd23f" opacity=".95"/>`;
  for (let k = 0; k < 6; k++) {
    const y = earth.y - 150 + k * 60;
    bg += `<line x1="${rayX}" y1="${y}" x2="${rayX - 90}" y2="${y}" stroke="#ffe066" stroke-width="3" stroke-dasharray="10 8" opacity=".6"/>`;
  }
  bg += `<circle cx="${earth.x}" cy="${earth.y}" r="${R}" fill="none" stroke="#ffffff40" stroke-width="2" stroke-dasharray="6 8"/>`;

  const scene = createScene(ctx.el, bg);
  const extra = scene.add('');
  scene.add(drawEarth(0, 0, 40), earth.x, earth.y);
  const moon = scene.add(`<circle r="44" fill="transparent"/>${drawLitMoon(0, 0, 24)}`);
  const view = opt.window === false ? null : scene.add('');
  let angle = opt.a0 ?? -2.2;

  const o = {
    scene,
    E: earth,
    R,
    moon,
    extra,
    get a() {
      return angle;
    },
    set a(v) {
      angle = v;
      o.update();
    },
    // Phase fraction as seen from Earth (0 = new moon, .5 = full).
    phase: () => (((-angle / TWO_PI) % 1) + 1) % 1,
    setPhase(f) {
      o.a = -f * TWO_PI;
    },
    update() {
      moon.set(earth.x + R * Math.cos(angle), earth.y + R * Math.sin(angle));
      if (view) {
        const wx = opt.wx || 770;
        const wy = opt.wy || 190;
        const wr = opt.wr || 112;
        view.html(
          `<circle cx="${wx}" cy="${wy}" r="${wr}" fill="#0b0a24" stroke="#5ee6ff" stroke-width="4"/>` +
            drawPhase(wx, wy, wr * 0.8, o.phase()) +
            svgText(wx, wy + wr + 28, '👀 ما نراه من الأرض', { s: wr < 90 ? 15 : 18, c: '#5ee6ff' }),
        );
      }
      if (opt.onUpdate) opt.onUpdate(o);
    },
  };

  scene.drag(
    p => {
      angle = Math.atan2(p.y - earth.y, p.x - earth.x);
      o.update();
    },
    p => {
      if (opt.locked && opt.locked()) return false;
      const d = Math.hypot(p.x - earth.x, p.y - earth.y);
      return d < R + 70 && d > R - 70 ? undefined : false;
    },
  );

  o.update();
  return o;
}

// ↺ [middle button] ↻ — hold the arrows to turn the moon around the Earth.
function orbitControls(ctx, orbit, middle, opt = {}) {
  const [left, right] = opt.labels || ['↺', '↻'];
  ctx.ctl.innerHTML = buttonsHTML([{ id: 'ml', t: left, small: 1 }, middle, { id: 'mr', t: right, small: 1 }]);
  let dir = 0;
  holdDirection($('#ml'), $('#mr'), d => (dir = d));
  loop(dt => {
    if (dir && !(opt.locked && opt.locked())) orbit.a += dir * 1.2 * dt;
  });
}

function phaseStrip(iconSize) {
  return PHASES.map(p => `<span class="center phase-item">${phaseIcon(p.f, iconSize)}<br>${p.n}</span>`);
}

STAGES.push({
  title: 'أطوار القمر',
  short: 'أطوار القمر',
  icon: '🌙',
  bg: 'linear-gradient(160deg,#0a0a2e,#1d1b5e,#3e2a7a)',
  exploreGoal: 'صوّر القمر في كل أطواره لألبوم الشهر 📸',
  exploreSay:
    'اسحب القمر حول الأرض (أو استخدم الأزرار)، وراقب نافذة «ما نراه من الأرض». عندما يصبح القمر مثل الطور المطلوب اضغط 📸.',
  discover: [
    'القمر <b>لا يُضيء بنفسه</b>؛ الشمس تُضيء نصفه دائمًا، وعندما يدور حول الأرض نرى من الجزء المضيء جزءًا أكبر أو أصغر.',
    'هذه الأشكال اسمها <b>أطوار القمر</b>.',
    'بالترتيب من أول الشهر: المحاق ← الهلال ← التربيع الأول ← الأحدب ← <b>البدر</b> ← الأحدب المتناقص ← التربيع الأخير ← الهلال المتناقص.',
  ],
  discFig: () => `<div class="row phase-strip">${phaseStrip(46).join('<span class="sep">←</span>')}</div>`,
  key: 'الأطوار بالترتيب من <b>المحاق</b>: الهلال، التربيع الأول، الأحدب، <b>البدر</b>، الأحدب المتناقص، التربيع الأخير، الهلال المتناقص.',

  explore(ctx) {
    const wanted = ctx.short ? [0, 2, 4, 6] : [0, 1, 2, 3, 4, 5, 6, 7];
    let taken = 0;
    const o = moonOrbitScene(ctx, { seed: 20, ey: 240, r: 150, wy: 180 });
    const album = o.scene.add('');
    const slotX = i => 935 - i * 124;

    function drawAlbum() {
      const slots = PHASES.map((p, i) => {
        const x = slotX(i);
        const pos = wanted.indexOf(i);
        const got = pos > -1 && pos < taken;
        const current = wanted[taken] === i;
        const stroke = current ? '#ffcf3f' : got ? '#4cdb8a' : '#ffffff40';
        const picture = got
          ? drawPhase(x, 488, 26, p.f)
          : current && ctx.guided
            ? `<g opacity=".3">${drawPhase(x, 488, 26, p.f)}</g>`
            : svgText(x, 498, '؟', { s: 26, c: '#ffffff55' });
        return `<g>
          <rect x="${x - 52}" y="448" width="104" height="98" rx="12" fill="${got ? '#2b2350' : '#ffffff10'}"
            stroke="${stroke}" stroke-width="${current ? 5 : 2}" ${current ? 'stroke-dasharray="8 5"' : ''}/>
          ${picture}
          ${svgText(x, 538, p.n, { s: p.n.length > 9 ? 13 : 16, c: current ? '#ffe066' : '#fff' })}
        </g>`;
      });
      album.html(`<rect x="10" y="440" width="980" height="114" rx="16" fill="#0009"/>` + slots.join(''));
    }

    const askNext = () => {
      const p = PHASES[wanted[taken]];
      ctx.say(`الصورة التالية: <b>«${p.n}»</b> — ${p.d}. حرّك القمر حتى تراه هكذا في النافذة، ثم اضغط 📸`);
    };

    orbitControls(ctx, o, { id: 'snap', t: '📸 التقط صورة' }, { labels: ['↺ حرّك القمر', 'حرّك القمر ↻'] });

    $('#snap').onclick = () => {
      if (taken >= wanted.length) return;
      const p = PHASES[wanted[taken]];
      const f = o.phase();
      if (phaseGap(f, p.f) > 0.06) {
        ctx.bad(`هذه الصورة تشبه «${closestPhase(f).n}». نحتاج «${p.n}»: ${p.d}. حرّك القمر قليلًا.`);
        return;
      }
      taken++;
      burstAt($('#snap'), 8);
      drawAlbum();
      if (taken >= wanted.length) {
        ctx.good('اكتمل ألبوم الشهر! 🎉 انظر إلى الألبوم: الضوء يكبر من المحاق حتى البدر، ثم يصغر.');
      } else {
        ctx.good(`صورة رائعة لـ«${p.n}»! 📸`);
      }
      ctx.advance(taken, wanted.length, askNext, taken >= wanted.length ? 2000 : 1300);
    };

    ctx.hints(['القمر بين الأرض والشمس = محاق، وخلف الأرض = بدر.', 'حرّك القمر ببطء وراقب النافذة.']);
    drawAlbum();
    ctx.progress(0, wanted.length);
    askNext();
  },

  missions: [
    {
      title: 'صوّر الطور المطلوب',
      play(ctx) {
        const target = PHASES[[4, 2, 1, 6, 5, 3, 7][ctx.variant % 7]];
        ctx.say(`المطلوب صورة القمر في طور <b>«${target.n}»</b>. حرّك القمر واضغط 📸 مرة واحدة.`, 'think');
        const o = moonOrbitScene(ctx, { seed: 21, ey: 265, a0: -0.4 });
        let taken = false;
        orbitControls(ctx, o, { id: 'snap', t: '📸 التقط صورة' }, { locked: () => taken });
        ctx.hints(['تذكّر شكل كل طور، واسمه.']);

        $('#snap').onclick = () => {
          if (taken) return;
          taken = true;
          const f = o.phase();
          const ok = phaseGap(f, target.f) <= 0.07;
          ctx.judge(
            ok,
            ok
              ? `صحيح! هذا هو «${target.n}»: ${target.d}. ${phaseIcon(target.f, 40)}`
              : `الصورة التي التقطتها تشبه «${closestPhase(f).n}» ${phaseIcon(f, 36)}. أما «${target.n}» فهو: ${target.d} ${phaseIcon(target.f, 36)}`,
          );
        };
      },
    },
    {
      title: 'رتّب ألبوم الشهر',
      say: 'اختلطت صور الألبوم! رتّبها من أول الشهر (الخانة ١ على اليمين)، ثم اضغط «تحقّق». لديك محاولة واحدة.',
      play(ctx) {
        const placeFirst = ctx.support >= 3;
        const showNames = ctx.support >= 2;
        const card = (p, i, cls = 'phase-tok') =>
          tokenHTML(String(i), phaseIcon(p.f, 64) + (showNames || cls.includes('locked') ? p.n : ''), cls);

        const slots = PHASES.map(
          (p, i) => `<span class="zone slot ${i === 0 && placeFirst ? 'ok locked' : ''}" data-z="${i}">
            <span class="sn">${ar(i + 1)}</span>${i === 0 && placeFirst ? card(p, i, 'phase-tok locked') : ''}
          </span>`,
        );
        const cards = shuffle(PHASES.map((p, i) => ({ p, i })))
          .filter(c => !(placeFirst && c.i === 0))
          .map(c => card(c.p, c.i));

        ctx.el.innerHTML = `<div class="album-wrap">
          <div class="slots">${slots.join('')}</div>
          <div class="pool">${cards.join('')}</div>
        </div>`;
        ctx.hints(['ابدأ بالمحاق المظلم، ثم أضف الضوء قليلًا قليلًا حتى البدر.']);

        sortingMission(ctx, 'ضع صورة في كل خانة أولًا 🙂', ok =>
          ok
            ? 'ممتاز! رتّبتَ الأطوار الثمانية ترتيبًا صحيحًا.'
            : `بعض الصور ليست في مكانها. الترتيب الصحيح:<div class="row phase-answer">${phaseStrip(34).join('')}</div>`,
        );
      },
    },
  ],
});
