// المحطة ٨: تفسير الأسهم في الرسوم العلمية

const BAYS = {
  near: { x: 670, name: 'المحطة القريبة' },
  far: { x: 845, name: 'المحطة البعيدة' },
  left: { x: 245, name: 'محطة اليسار' },
};
const BAY_TOLERANCE = 45;
const BOX_START = 500;
const BOX_Y = 300;

const crateSVG = (w, h) =>
  `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="#ffb347" stroke="#a8641a" stroke-width="3"/>`;

// A crate pushed by a thruster whose direction (dir) and length (len) the player sets.
function thrusterScene(ctx, seed) {
  const scene = createScene(
    ctx.el,
    starField(1000, 560, 60, seed) + `<line x1="40" y1="350" x2="960" y2="350" stroke="#ffffff44" stroke-width="4"/>`,
  );
  const bays = scene.add('');
  const arrow = scene.add('');
  const box = scene.add(crateSVG(80, 72) + emojiSVG('📦', 28, 9), BOX_START, BOX_Y);

  const o = {
    box,
    dir: 1,
    len: 2,

    drawBays(target, showAll) {
      const html = Object.entries(BAYS)
        .filter(([k]) => showAll || k === target)
        .map(([k, bay]) => {
          const isTarget = k === target;
          return `<rect x="${bay.x - 50}" y="250" width="100" height="100" rx="12"
              fill="${isTarget ? '#4cdb8a33' : '#ffffff10'}" stroke="${isTarget ? '#4cdb8a' : '#ffffff55'}"
              stroke-width="${isTarget ? 5 : 2}" stroke-dasharray="${isTarget ? '10 6' : ''}"/>
            ${svgText(bay.x, 385, bay.name, { s: 16, c: isTarget ? '#8ff0b8' : '#ddd' })}
            ${isTarget ? svgText(bay.x, 240, '🏁', { s: 28 }) : ''}`;
        });
      bays.html(html.join(''));
    },

    drawArrow() {
      const x = box.x + o.dir * 40;
      arrow.html(drawArrow(x, BOX_Y, x + o.dir * o.len * 45, BOX_Y, '#e63946', 10));
    },

    fire(onStop) {
      arrow.html('');
      const end = BOX_START + o.dir * o.len * 85;
      glideTo(box, end, BOX_Y, 1.2, () => onStop(end));
    },

    reset() {
      box.set(BOX_START, BOX_Y);
      o.drawArrow();
    },
  };
  o.drawArrow();
  return o;
}

function thrusterControls(ctx, o, onFire) {
  ctx.ctl.innerHTML = buttonsHTML([
    { id: 'dR', t: 'يمين ➡', small: 1 },
    { id: 'dL', t: '⬅ يسار', small: 1 },
    { id: 'lP', t: '➕ أطول', small: 1, c: 'pink' },
    { id: 'lM', t: '➖ أقصر', small: 1, c: 'pink' },
    { id: 'fire', t: '🔥 أشعل الدافع' },
  ]);
  const adjust = change => () => {
    change();
    sfx.click();
    o.drawArrow();
  };
  $('#dR').onclick = adjust(() => (o.dir = 1));
  $('#dL').onclick = adjust(() => (o.dir = -1));
  $('#lP').onclick = adjust(() => (o.len = Math.min(5, o.len + 1)));
  $('#lM').onclick = adjust(() => (o.len = Math.max(1, o.len - 1)));
  $('#fire').onclick = onFire;
}

const reachedBay = (x, bayKey) => Math.abs(x - BAYS[bayKey].x) <= BAY_TOLERANCE;

STAGES.push({
  title: 'تفسير الأسهم في الرسوم العلمية',
  short: 'الأسهم',
  icon: '➡️',
  bg: 'linear-gradient(160deg,#3d0e3a,#8e2157,#e25f80)',
  exploreGoal: 'أوصل صناديق الشحن إلى محطاتها بالدافع النفّاث 🔥',
  exploreSay:
    'السهم الأحمر هو الدافع الذي سيؤثر في الصندوق. غيّر <b>اتجاهه</b> و<b>طوله</b> بالأزرار، ثم أشعل الدافع، وراقب ماذا يحدث!',
  discover: [
    'الصندوق تحرّك دائمًا في الجهة التي يشير إليها <b>رأس السهم</b>: رأس السهم يدل على <b>اتجاه القوة</b>.',
    'السهم <b>الطويل</b> دفع الصندوق بعيدًا، والقصير دفعه قليلًا: <b>طول السهم</b> يدل على <b>مقدار القوة</b>.',
    'إذن في الرسوم العلمية: السهم يمثّل القوة؛ وإذا كان سهمان في الاتجاه نفسه فالأطول قوته أكبر.',
  ],
  discFig: () =>
    figure(
      600,
      170,
      `<rect width="600" height="170" fill="#fff" rx="12"/><rect x="200" y="45" width="90" height="80" rx="12" fill="#ffb347"/>` +
        drawArrow(290, 67, 500, 67, '#e63946', 9) +
        drawArrow(290, 103, 360, 103, '#1c7ed6', 9) +
        svgText(400, 52, 'قوة كبيرة', { s: 15, c: '#e63946' }) +
        svgText(330, 140, 'قوة صغيرة', { s: 15, c: '#1c7ed6' }),
    ),
  key: '<b>رأس السهم</b> يدل على <b>اتجاه القوة</b>، و<b>طول السهم</b> يدل على <b>مقدارها</b>: السهم الأطول = قوة أكبر.',

  explore(ctx) {
    const route = ctx.short ? ['far', 'left'] : ['near', 'far', 'left'];
    const o = thrusterScene(ctx, 51);
    let delivered = 0;
    let busy = false;

    const reminder = ctx.mode === 'normal' ? ' 🏁' : '. تذكّر: رأس السهم = الاتجاه، والطول = مقدار الدفع.';
    o.drawBays(route[0], true);
    ctx.say(`أوصل الصندوق إلى <b>${BAYS[route[0]].name}</b>${reminder}`);

    const nextDelivery = () => {
      busy = false;
      o.reset();
      o.drawBays(route[delivered], true);
      ctx.say(`الآن أوصل الصندوق إلى <b>${BAYS[route[delivered]].name}</b> 🏁`);
    };

    thrusterControls(ctx, o, () => {
      if (busy) return;
      busy = true;
      sfx.click();
      const bay = route[delivered];
      o.fire(x => {
        if (reachedBay(x, bay)) {
          delivered++;
          burstAt(o.box.g, 10);
          ctx.good('وصل! 🎉 رأس السهم حدّد <b>الاتجاه</b>، وطوله حدّد <b>مقدار</b> الدفع.');
          ctx.advance(delivered, route.length, nextDelivery, delivered >= route.length ? 1600 : 1700);
          return;
        }
        const target = BAYS[bay].x;
        const wrongWay = Math.sign(x - BOX_START) !== Math.sign(target - BOX_START);
        const tooShort = Math.abs(x - BOX_START) < Math.abs(target - BOX_START);
        ctx.bad(
          wrongWay
            ? 'انطلق الصندوق في اتجاه <b>رأس السهم</b>! المحطة في الجهة الأخرى، فاقلب اتجاه السهم.'
            : tooShort
              ? 'السهم القصير = دفع صغير، فلم يصل الصندوق. اجعل السهم <b>أطول</b>.'
              : 'السهم الطويل = دفع كبير، فتجاوز الصندوق المحطة. اجعل السهم <b>أقصر</b>.',
        );
        later(() => {
          busy = false;
          o.reset();
        }, 1500);
      });
    });

    ctx.hints(['زرّا «يمين» و«يسار» يغيّران اتجاه رأس السهم.', 'كل زيادة في طول السهم تدفع الصندوق أبعد.']);
    ctx.progress(0, route.length);
  },

  missions: [
    {
      title: 'سباق الصناديق',
      play(ctx) {
        const farthest = ctx.variant % 2 === 0;
        const dir = ctx.variant % 3 === 1 ? -1 : 1;
        const [lenA, lenB] = [
          [4, 2],
          [5, 3],
          [2, 5],
          [1, 3],
        ][ctx.variant % 4];
        ctx.say(
          `لكل صندوق دافع (سهم) في الاتجاه نفسه. اضغط على الصندوق الذي تتوقع أن يصل <b>${farthest ? 'أبعد' : 'أقرب'}</b>!`,
          'think',
        );

        const scene = createScene(ctx.el, starField(1000, 560, 60, 52));
        const startX = dir > 0 ? 150 : 850;
        const crates = [
          { y: 170, color: '#e63946', len: lenA },
          { y: 390, color: '#1c7ed6', len: lenB },
        ];
        crates.forEach((c, i) => {
          c.obj = scene.add(
            `<g class="clickable spot" data-k="${i}"><circle r="60" fill="transparent"/>${crateSVG(72, 64)}</g>`,
            startX,
            c.y,
          );
          c.arrow = scene.add(drawArrow(startX + dir * 36, c.y, startX + dir * (36 + c.len * 45), c.y, c.color, 10));
          scene.add(`<line x1="40" y1="${c.y + 45}" x2="960" y2="${c.y + 45}" stroke="#ffffff33" stroke-width="3"/>`);
        });

        const longerIsA = lenA > lenB;
        const answer = farthest === longerIsA ? '0' : '1';
        ctx.hints(['السهمان في الاتجاه نفسه، فقارن الطول فقط.']);

        chooseSpot(scene, answer, (key, correct) => {
          crates.forEach(c => c.arrow.html(''));
          tween(
            1.4,
            t => crates.forEach(c => c.obj.set(startX + dir * c.len * 120 * easeOut(t))),
            () =>
              ctx.judge(
                correct,
                `الصندوق صاحب السهم <b>الأطول</b> وصل أبعد، لأن طول السهم يدل على مقدار القوة: سهم أطول = قوة أكبر. ${farthest ? '' : 'والصندوق صاحب السهم الأقصر وصل أقرب.'}`,
              ),
          );
        });
      },
    },
    {
      title: 'شحنة واحدة',
      play(ctx) {
        const bay = ['far', 'left', 'near'][ctx.variant % 3];
        const o = thrusterScene(ctx, 53);
        o.drawBays(bay, false);
        ctx.say(
          `أوصل الصندوق إلى <b>${BAYS[bay].name}</b>. اضبط اتجاه السهم وطوله، ثم أشعل الدافع. لديك محاولة واحدة.`,
          'think',
        );

        let fired = false;
        thrusterControls(ctx, o, () => {
          if (fired) return;
          fired = true;
          o.fire(x => {
            const ok = reachedBay(x, bay);
            ctx.judge(
              ok,
              ok
                ? 'ممتاز! اخترتَ <b>اتجاه</b> السهم نحو المحطة، و<b>طولًا</b> مناسبًا لمقدار الدفع.'
                : 'لم يصل الصندوق. تذكّر: <b>رأس السهم</b> يحدّد الاتجاه، و<b>طول السهم</b> يحدّد مقدار القوة (الأطول يدفع أبعد).',
            );
          });
        });
        ctx.hints(['المحطة القريبة تحتاج سهمًا قصيرًا، والبعيدة سهمًا طويلًا.']);
      },
    },
  ],
});
