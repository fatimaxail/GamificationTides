// المحطة ١: مفهوم الجاذبية

const HOUSE = emojiSVG('🏠', 40);
const HOUSE_DONE = emojiSVG('🏡', 40) + emojiSVG('✅', 26, -44);

STAGES.push({
  title: 'مفهوم الجاذبية',
  short: 'الجاذبية',
  icon: '🍎',
  bg: 'linear-gradient(160deg,#0f2a5c,#1f4f9a,#3a7bd5)',
  exploreGoal: 'أوصل صناديق الطعام إلى بيوت سكان الكوكب 🏠',
  exploreSay: 'اسحب بإصبعك حول الكوكب (أو استخدم زرَّي «لِفّ») لتحريك المركبة. عندما تصبح فوق البيت اضغط «أفلت الصندوق» 📦',
  discover: [
    'بعد أن تُفلت الصندوق يتحرك <b>نحو الكوكب</b> دائمًا، من أي جهة أفلتّه!',
    'الكوكب <b>يشدّ</b> الصندوق نحوه. هذا الشدّ اسمه <b>الجاذبية</b>.',
    'الجاذبية <b>قوة شدّ (سحب) بين الأجسام</b>؛ لذلك إذا تركت سلمى الكرة من يدها تسقط نحو الأرض: الأرض تجذبها.',
  ],
  discFig() {
    const boxes = [-90, 0, 90, 180].map(deg => {
      const [c, s] = [Math.cos(toRad(deg)), Math.sin(toRad(deg))];
      return (
        `<g transform="translate(${300 + 135 * c},${130 + 118 * s})">${CARGO_BOX}</g>` +
        drawArrow(300 + 112 * c, 130 + 98 * s, 300 + 70 * c, 130 + 66 * s, '#ffcf3f', 6)
      );
    });
    return figure(600, 260, starField(600, 260, 25, 9) + drawEarth(300, 130, 60) + boxes.join(''));
  },
  key: 'الجاذبية قوة <b>شدّ (سحب)</b> بين الأجسام، والأرض تشدّ الأشياء نحوها؛ لذلك تسقط الأشياء نحو الأرض.',

  explore(ctx) {
    const planet = { x: 500, y: 285 };
    const R = 118;
    const ORBIT = 212;
    const GRAVITY = 430;

    const scene = createScene(ctx.el, starField(1000, 560, 70, 1));
    scene.add(drawEarth(0, 0, R), planet.x, planet.y);

    const homes = (ctx.short ? [-90, 110] : [-90, 15, 115]).map(deg => {
      const a = toRad(deg);
      const obj = scene.add(HOUSE, planet.x + (R - 2) * Math.cos(a), planet.y + (R - 2) * Math.sin(a), deg + 90);
      return { a, done: false, obj };
    });

    const ship = scene.add(drawRocket(0, 0, 1.25));
    const pullArrow = scene.add('');
    let angle = -Math.PI / 2 - 0.7;
    let target = angle;
    let spin = 0;
    let box = null;
    let delivered = 0;
    let explainedBottom = false;
    let firstDrop = true;

    const placeShip = () =>
      ship.set(planet.x + ORBIT * Math.cos(angle), planet.y + ORBIT * Math.sin(angle), toDeg(angle) + 90);
    placeShip();

    ctx.ctl.innerHTML = buttonsHTML([
      { id: 'bL', t: '↺ لِفّ', small: 1 },
      { id: 'drop', t: '📦 أفلت الصندوق' },
      { id: 'bR', t: 'لِفّ ↻', small: 1 },
    ]);
    holdDirection($('#bL'), $('#bR'), dir => (spin = dir));
    scene.drag(p => (target = Math.atan2(p.y - planet.y, p.x - planet.x)));

    listen(document, 'keydown', e => {
      if (e.key === 'ArrowLeft') spin = -1;
      else if (e.key === 'ArrowRight') spin = 1;
      else if (e.key === ' ') {
        e.preventDefault();
        drop();
      }
    });
    listen(document, 'keyup', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') spin = 0;
    });

    ctx.progress(0, homes.length);
    ctx.hints(['حرّك المركبة حتى تصبح فوق البيت تمامًا، ثم أفلت الصندوق.', 'راقب الصندوق بعد أن تُفلته: إلى أين يتحرك؟']);

    function drop() {
      if (box) return;
      sfx.click();
      box = { x: ship.x, y: ship.y, v: 0, obj: scene.add(CARGO_BOX, ship.x, ship.y) };
    }
    $('#drop').onclick = drop;

    function land(landAngle) {
      const landed = box;
      box = null;
      pullArrow.html('');
      later(() => landed.obj.remove(), 1400);

      const home = homes.find(h => !h.done && angleGap(h.a, landAngle) < 0.3);
      const fromBottom = landAngle > 0.5 && landAngle < 2.6;

      if (home) {
        home.done = true;
        home.obj.html(HOUSE_DONE);
        delivered++;
        ctx.progress(delivered, homes.length);
        burstAt(home.obj.g, 10);

        let msg =
          delivered === 1 ? 'وصل الصندوق! 🎉 لاحظ: بعد أن أفلتّه تحرّك <b>نحو الكوكب</b>.' : 'أحسنت! وصل صندوق آخر.';
        if (fromBottom && !explainedBottom) {
          explainedBottom = true;
          msg =
            'انظر! أفلتّ الصندوق من <b>أسفل</b> الكوكب، فتحرّك نحو الكوكب، أي إلى <b>الأعلى</b> في الشاشة! الكوكب يشدّ الأشياء نحوه من كل الجهات.';
        }
        ctx.good(msg);
        if (delivered === homes.length) later(() => ctx.done(), 1700);
      } else {
        const notice = firstDrop ? 'لاحظ: الصندوق سقط <b>نحو الكوكب</b>! ' : '';
        ctx.bad(notice + 'لكنه لم يصل إلى البيت. حرّك المركبة فوق البيت تمامًا ثم أفلت.');
      }
      firstDrop = false;
    }

    loop(dt => {
      if (spin) {
        angle += spin * 1.8 * dt;
        target = angle;
      } else {
        angle += clamp(wrapAngle(target - angle), -2.4 * dt, 2.4 * dt);
      }
      placeShip();

      if (!box) return;
      const dx = planet.x - box.x;
      const dy = planet.y - box.y;
      const dist = Math.hypot(dx, dy);
      const gap = dist - R - 12;
      box.v += GRAVITY * dt;
      const step = Math.min(box.v * dt, gap);
      box.x += (dx / dist) * step;
      box.y += (dy / dist) * step;
      box.obj.set(box.x, box.y, toDeg(Math.atan2(dy, dx)) - 90);
      if (ctx.guided) {
        const ux = dx / dist;
        const uy = dy / dist;
        pullArrow.html(drawArrow(box.x + ux * 20, box.y + uy * 20, box.x + ux * 82, box.y + uy * 82, '#ffcf3f', 6));
      }
      if (gap <= 0.5) land(Math.atan2(box.y - planet.y, box.x - planet.x));
    });
  },

  missions: [
    {
      title: 'أين ستذهب الكرة؟',
      say: 'ستفتح سلمى يدها وتترك الكرة. اضغط على المكان الذي تتوقع أن تذهب إليه الكرة، ثم شاهد ماذا يحدث!',
      play(ctx) {
        const apple = ctx.variant % 2 === 1;
        const thing = apple ? 'التفاحة' : 'الكرة';
        const scene = createScene(
          ctx.el,
          `<rect width="1000" height="560" fill="#bfe9ff"/>${drawSun(90, 80, 40)}${drawGround(1000, 470)}${drawGirl(330, 230)}`,
        );
        const obj = scene.add(apple ? drawApple(0, 0, 16) : drawBall(0, 0, 16), 392, 277);
        scene.add(
          spotsSVG([
            { k: 'down', x: 392, y: 440, lab: '١' },
            { k: 'up', x: 392, y: 90, lab: '٢' },
            { k: 'stay', x: 600, y: 277, lab: '٣', cap: 'تبقى في الهواء', capDy: 62, capC: '#3b2a8a' },
          ]),
        );
        ctx.hints(['فكّر: ماذا يحدث لأي شيء نتركه من أيدينا؟']);

        const explain = {
          down: `سقطت ${thing} إلى الأسفل نحو الأرض، لأن الأرض <b>تشدّها</b> بقوة الجاذبية.`,
          up: `${thing} لم تصعد! سقطت نحو الأرض لأن الأرض تشدّها بقوة الجاذبية (قوة شدّ).`,
          stay: `${thing} لا تبقى معلّقة؛ الأرض تشدّها فتسقط نحوها.`,
        };

        chooseSpot(scene, 'down', (key, correct) => {
          let v = 0;
          let y = 277;
          loop(dt => {
            v += 500 * dt;
            y = Math.min(452, y + v * dt);
            obj.set(392, y);
            if (y < 452) return;
            ctx.judge(correct, explain[key]);
            return false;
          });
        });
      },
    },
    {
      title: 'من الجهة الأخرى للكوكب',
      say: 'المركبة الآن في جهة أخرى من الكوكب. سنُفلت الصندوق من هنا. اضغط على المكان الذي سيذهب إليه الصندوق!',
      play(ctx) {
        const a = [Math.PI / 2, Math.PI, 0][ctx.variant % 3];
        const planet = { x: 500, y: 232 };
        const R = 100;
        const out = { x: Math.cos(a), y: Math.sin(a) };
        const side = { x: -out.y, y: out.x };
        const along = d => ({ x: planet.x + d * out.x, y: planet.y + d * out.y });

        const scene = createScene(ctx.el, starField(1000, 560, 60, 4));
        scene.add(drawEarth(0, 0, R), planet.x, planet.y);
        const shipPos = along(225);
        scene.add(drawRocket(0, 0, 1.1, toDeg(a) + 90), shipPos.x + 28 * out.x, shipPos.y + 28 * out.y);
        const box = scene.add(CARGO_BOX, shipPos.x, shipPos.y);

        const spots = shuffle([
          { k: 'toward', ...along(150) },
          { k: 'away', ...along(290) },
          { k: 'side', x: shipPos.x + 170 * side.x, y: shipPos.y + 170 * side.y },
        ]).map((s, i) => ({ ...s, lab: ar(i + 1) }));
        scene.add(spotsSVG(spots));
        ctx.hints(['تذكّر ما حدث للصناديق في اللعبة: إلى أين كانت تتحرك؟']);

        chooseSpot(scene, 'toward', (key, correct) => {
          let v = 0;
          let d = 225;
          loop(dt => {
            v += 420 * dt;
            d = Math.max(R + 14, d - v * dt);
            const p = along(d);
            box.set(p.x, p.y);
            if (d > R + 14) return;
            ctx.judge(
              correct,
              correct
                ? 'صحيح! الصندوق تحرّك <b>نحو الكوكب</b> حتى من هذه الجهة؛ فالكوكب يشدّ الأشياء نحوه من كل الجهات بقوة الجاذبية.'
                : 'انظر: الصندوق تحرّك <b>نحو الكوكب</b>، لا بعيدًا عنه ولا إلى الجانب. الجاذبية قوة <b>شدّ</b> تسحب الأشياء نحو الكوكب نفسه.',
            );
            return false;
          });
        });
      },
    },
  ],
});
