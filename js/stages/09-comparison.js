// المحطة ٩: المقارنة والاستنتاج

// n distinct values from lo..hi in the given step.
function randomValues(n, lo, hi, step) {
  const pool = [];
  for (let v = lo; v <= hi; v += step) pool.push(v);
  return shuffle(pool).slice(0, n);
}

// Indexes of values, sorted ascending (or descending).
const sortedIndexes = (values, ascending = true) =>
  values.map((v, i) => i).sort((a, b) => (ascending ? values[a] - values[b] : values[b] - values[a]));

// Row of clickable water tanks, plus a ship that can fly to any of them.
// opt: { show (water visible), unit, names, max, h, seed }
function tankScene(ctx, values, opt = {}) {
  const n = values.length;
  const w = 96;
  const gap = (1000 - n * w) / (n + 1);
  const base = 470;
  const h = opt.h || 250;
  const max = opt.max || Math.max(...values) * 1.15;
  const unit = opt.unit || 'م';
  const scene = createScene(
    ctx.el,
    starField(1000, 560, 60, opt.seed || 61) + `<rect x="0" y="${base}" width="1000" height="90" fill="#3b3f6b"/>`,
  );
  // Right-to-left, matching the reading direction.
  const xs = values.map((v, i) => 1000 - gap - (i + 1) * w - i * gap);

  scene.add(
    values
      .map(
        (v, i) => `<g class="clickable spot" data-k="${i}">
          ${drawTank(xs[i], base, w, h, v, max, ar(v) + ' ' + unit, opt.show !== false)}
          <rect x="${xs[i]}" y="${base - h - 44}" width="${w}" height="${h + 44}" fill="transparent"/>
          ${opt.names ? svgText(xs[i] + w / 2, base + 34, opt.names[i], { s: 18 }) : ''}
        </g>`,
      )
      .join(''),
  );
  const badges = scene.add('');
  const ship = scene.add(drawRocket(0, 0, 1.1, 180), 500, 70);

  return {
    scene,
    ship,
    badge(i, text) {
      const cx = xs[i] + w / 2;
      badges.g.insertAdjacentHTML(
        'beforeend',
        `<g><circle cx="${cx}" cy="${base - h - 66}" r="20" fill="#7a5cff" stroke="#fff" stroke-width="3"/>
          ${svgText(cx, base - h - 59, text, { s: 18 })}</g>`,
      );
    },
    flyTo(i, onArrive) {
      glideTo(ship, xs[i] + w / 2, base - h - 110, 0.9, onArrive);
    },
  };
}

STAGES.push({
  title: 'المقارنة والاستنتاج',
  short: 'المقارنة',
  icon: '💧',
  bg: 'linear-gradient(160deg,#03396c,#005b96,#6497b1)',
  exploreGoal: 'زوّد المركبة بالماء من خزانات القاعدة 💧',
  exploreSay:
    'الأرقام فوق الخزانات تبيّن ارتفاع الماء بالأمتار. اقرأها جيدًا، ثم اضغط على الخزان المطلوب لتطير المركبة إليه.',
  discover: [
    'نقارن بين قيمتين بكلمتي <b>أعلى</b> و<b>أقل</b>: الرقم الأكبر = أعلى، والرقم الأصغر = أقل.',
    'لنرتّب من <b>الأقل إلى الأعلى</b>: نبدأ بأصغر رقم، ثم الذي يليه... حتى الأكبر. ومن <b>الأعلى إلى الأقل</b> نبدأ بالأكبر.',
    'ونقارن الأرقام عندما تكون بالوحدة نفسها (متر مع متر، سم مع سم).',
  ],
  discFig: () =>
    figure(
      600,
      220,
      `<rect width="600" height="220" fill="#e9f6ff" rx="12"/>` +
        drawTank(130, 200, 90, 140, 3, 6, '٣ م', true) +
        drawTank(380, 200, 90, 140, 5, 6, '٥ م', true) +
        svgText(175, 60, 'أقل', { s: 18, c: '#9c2b1a' }) +
        svgText(425, 30, 'أعلى', { s: 18, c: '#11683a' }),
    ),
  key: 'الرقم الأكبر = <b>أعلى</b>، والأصغر = <b>أقل</b>. للترتيب من الأقل إلى الأعلى نبدأ بأصغر رقم ثم الذي يليه حتى الأكبر.',

  explore(ctx) {
    const tasks = ctx.short ? ['hi', 'order'] : ['hi', 'lo', 'order'];
    const PROMPTS = {
      hi: 'المركبة تحتاج الماء من الخزان الذي مستوى الماء فيه <b>أعلى</b>. اضغط عليه.',
      lo: 'الآن خذ الماء من الخزان الذي مستوى الماء فيه <b>أقل</b>.',
      order: 'رحلة التزوّد: زُر الخزانات بالترتيب <b>من الأقل إلى الأعلى</b>. اضغط عليها واحدًا تلو الآخر.',
    };
    let done = 0;
    let busy = false;
    let values;
    let tanks;
    let visited;

    function setup() {
      busy = false;
      values = randomValues(4, 2, 9, 1);
      tanks = tankScene(ctx, values, { show: ctx.guided, seed: 61 + done });
      visited = [];
      bindSpots(tanks.scene, key => tap(+key));
      ctx.say(PROMPTS[tasks[done]]);
    }

    const finishTask = () => {
      busy = true;
      done++;
      ctx.advance(done, tasks.length, setup, done >= tasks.length ? 1600 : 1700);
    };

    function pickExtreme(i, highest) {
      const want = highest ? Math.max(...values) : Math.min(...values);
      busy = true;
      tanks.flyTo(i, () => {
        if (values[i] === want) {
          ctx.good(
            `صحيح! ${ar(values[i])} م هو ${highest ? 'الأكبر، فالماء فيه أعلى' : 'الأصغر، فالماء فيه أقل'}.`,
            tanks.ship.g,
          );
          finishTask();
        } else {
          ctx.bad(
            `هذا الخزان فيه ${ar(values[i])} م. يوجد خزان رقمه ${highest ? 'أكبر' : 'أصغر'}: ${ar(want)} م. الرقم ${highest ? 'الأكبر = أعلى' : 'الأصغر = أقل'}.`,
          );
          later(() => (busy = false), 600);
        }
      });
    }

    function visitInOrder(i) {
      if (visited.includes(i)) return;
      const order = sortedIndexes(values);
      if (i !== order[visited.length]) {
        ctx.bad(`انتبه: ${ar(values[i])} م ليس الأصغر بين الخزانات الباقية. ابحث عن أصغر رقم لم تزره بعد.`);
        return;
      }
      visited.push(i);
      tanks.badge(i, ar(visited.length));
      sfx.good();
      busy = true;
      tanks.flyTo(i, () => {
        busy = false;
        if (visited.length < values.length) return;
        say(`رتّبتها! ${order.map(j => ar(values[j])).join(' ← ')} — من الأقل إلى الأعلى.`, 'cheer', 'good');
        finishTask();
      });
    }

    function tap(i) {
      if (busy) return;
      const task = tasks[done];
      if (task === 'order') visitInOrder(i);
      else pickExtreme(i, task === 'hi');
    }

    ctx.hints(['اقرأ الأرقام فوق الخزانات وقارن بينها.', 'الرقم الأكبر = أعلى، والأصغر = أقل.']);
    ctx.progress(0, tasks.length);
    setup();
  },

  missions: [
    {
      title: 'الخزان المطلوب',
      play(ctx) {
        const highest = ctx.variant % 2 === 0;
        const values = randomValues(2, 2, 9, 1);
        const [big, small] = [Math.max(...values), Math.min(...values)];
        const tanks = tankScene(ctx, values, {
          show: ctx.support >= 2,
          names: ['الخزان (أ)', 'الخزان (ب)'],
          max: 11,
          seed: 63,
        });
        ctx.say(
          `زوّد المركبة من الخزان الذي مستوى الماء فيه <b>${highest ? 'أعلى' : 'أقل'}</b>. لديك محاولة واحدة.`,
          'think',
        );
        ctx.hints([highest ? 'الرقم الأكبر = أعلى.' : 'الرقم الأصغر = أقل.']);

        const answer = String(values.indexOf(highest ? big : small));
        chooseSpot(tanks.scene, answer, (key, correct) =>
          tanks.flyTo(+key, () =>
            ctx.judge(
              correct,
              `${ar(big)} م أكبر من ${ar(small)} م؛ لذلك الخزان الذي فيه ${ar(big)} م مستواه <b>أعلى</b>، والذي فيه ${ar(small)} م مستواه <b>أقل</b>.`,
            ),
          ),
        );
      },
    },
    {
      title: 'رحلة البرك',
      play(ctx) {
        const ascending = ctx.variant % 2 === 0;
        const values = randomValues(3, 20, 75, 5);
        const tanks = tankScene(ctx, values, {
          show: ctx.support >= 2,
          unit: 'سم',
          names: ['البركة الأولى', 'البركة الثانية', 'البركة الثالثة'],
          seed: 64,
        });
        const direction = ascending ? 'من الأقل إلى الأعلى' : 'من الأعلى إلى الأقل';
        ctx.say(
          `زُر البرك الثلاث بالترتيب <b>${ascending ? 'من الأقل ارتفاعًا إلى الأعلى' : 'من الأعلى إلى الأقل ارتفاعًا'}</b>. اضغط عليها واحدةً تلو الأخرى. لديك محاولة واحدة.`,
          'think',
        );
        ctx.hints([ascending ? 'ابدأ بأصغر رقم.' : 'ابدأ بأكبر رقم.']);

        const order = sortedIndexes(values, ascending);
        const visited = [];
        let busy = false;

        bindSpots(tanks.scene, key => {
          const i = +key;
          if (busy || visited.includes(i) || visited.length >= values.length) return;
          visited.push(i);
          tanks.badge(i, ar(visited.length));
          sfx.click();
          busy = true;
          tanks.flyTo(i, () => {
            busy = false;
            if (visited.length < values.length) return;
            const ok = visited.every((v, j) => v === order[j]);
            const tip = ok ? '' : ` نبدأ دائمًا ب${ascending ? 'أصغر' : 'أكبر'} رقم، ثم الذي يليه.`;
            ctx.judge(ok, `الترتيب الصحيح ${direction}: ${order.map(j => ar(values[j]) + ' سم').join(' ← ')}.${tip}`);
          });
        });
      },
    },
  ],
});
