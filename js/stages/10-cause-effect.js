// المحطة ١٠: السبب والنتيجة والعلاقة بين المتغيرات

const plantPixels = cm => 20 + cm * 15;
// Watered plants grow 2 cm per daily light hour (+1); dry plants wilt at 3 cm.
const plantHeight = pot => (pot.water ? 2 * pot.hours + 1 : 3);

function causeEffectBoxes(causeHTML, effectHTML) {
  return `<div class="cause-boxes">
    <div class="cbox cause"><h4>السبب (لماذا؟)</h4>${causeHTML}</div>
    <div class="arrow-big">←</div>
    <div class="cbox effect"><h4>النتيجة (ماذا حدث؟)</h4>${effectHTML}</div>
  </div>`;
}

// Three pots under lamps. draw(pots, grown) shows them before or after two weeks.
function greenhouse(ctx) {
  const xs = [790, 500, 210];
  const base = 410;
  const pillars = [0, 1, 2, 3, 4]
    .map(i => `<line x1="${i * 250}" y1="0" x2="${i * 250}" y2="560" stroke="#ffffff10" stroke-width="6"/>`)
    .join('');
  const scene = createScene(
    ctx.el,
    `<rect width="1000" height="560" fill="#123524"/>${pillars}<rect x="0" y="${base + 40}" width="1000" height="110" fill="#5c3b1e"/>`,
  );
  const lamps = scene.add('');
  const plants = xs.map(() => scene.add(''));
  const labels = scene.add('');

  function drawLamps(pots) {
    lamps.html(
      pots
        .map((pot, i) => {
          const x = xs[i];
          const rays = Array.from(
            { length: pot.hours },
            (_, j) =>
              `<line x1="${x - 50 + j * 20}" y1="80" x2="${x - 60 + j * 24}" y2="140" stroke="#ffe066" stroke-width="3" opacity=".55"/>`,
          ).join('');
          return `<g>${svgText(x, 60, '💡', { s: 40 })}${rays}
            ${svgText(x, base + 92, hoursLabel(pot.hours) + ' ضوء', { s: 17, c: '#ffe066' })}
            ${pot.water ? '' : svgText(x, base + 120, '🚱 بلا ماء', { s: 16, c: '#ff8a80' })}</g>`;
        })
        .join(''),
    );
  }

  return {
    scene,
    xs,
    base,
    draw(pots, grown) {
      drawLamps(pots);
      pots.forEach((pot, i) => {
        const wilted = grown && !pot.water;
        const cm = grown ? plantHeight(pot) : 1;
        // Grown plants start squashed and stretch up to their new height.
        plants[i].html(
          `<g class="stem" style="transform-box:fill-box;transform-origin:50% 100%;transition:transform 1.4s ease;transform:scaleY(${grown ? 0.08 : 1})">
            ${drawPlant(xs[i], base, plantPixels(cm), wilted, wilted ? '#a9a14b' : undefined)}
          </g>`,
        );
      });
      labels.html('');
      if (!grown) return;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => $$('.stem', scene.svg).forEach(s => (s.style.transform = 'scaleY(1)'))),
      );
      later(
        () =>
          labels.html(
            pots
              .map((pot, i) => {
                const cm = plantHeight(pot);
                const text = pot.water ? ar(cm) + ' سم' : 'ذبلت 🥀';
                return svgText(xs[i], base - plantPixels(cm) - 22, text, { s: 20, st: '#0008' });
              })
              .join(''),
          ),
        1400,
      );
    },
  };
}

STAGES.push({
  title: 'السبب والنتيجة والعلاقة بين المتغيرات',
  short: 'السبب والنتيجة',
  icon: '🌱',
  bg: 'linear-gradient(160deg,#134e5e,#3c8d5a,#71b280)',
  exploreGoal: 'جرّب في الدفيئة الفضائية واكتشف ماذا يؤثر في النباتات 🌱',
  exploreSay: 'لكل نبتة: الماء (💧) وعدد ساعات الضوء (💡). غيّر ما تشاء، ثم اضغط «مرّ أسبوعان» وشاهد النتيجة!',
  discover: [
    'عندما <b>لم نسقِ</b> النبتة <b>ذبلت</b>: عدم السقي هو <b>السبب</b> (لماذا؟)، والذبول هو <b>النتيجة</b> (ماذا حدث؟).',
    'وعندما <b>زادت ساعات الضوء</b> <b>زاد طول النبات</b>: هذه علاقة بين متغيرين.',
    'نقول: <b>كلما زادت</b> ساعات الضوء <b>زاد</b> طول النبات.',
  ],
  discFig: () => causeEffectBoxes('<b>لم تُسقَ النبتة 🚱</b>', '<b>ذبلت النبتة 🥀</b>'),
  key: '<b>السبب</b> ما حدث أولًا وأدّى إلى شيء، و<b>النتيجة</b> ما حدث بسببه. والعلاقة بين متغيرين: <b>كلما زادت</b> ساعات الضوء <b>زاد</b> طول النبات.',

  explore(ctx) {
    const pots = [0, 1, 2].map(() => ({ water: true, hours: 3 }));
    const house = greenhouse(ctx);
    let sawWilt = false;
    let sawRelation = false;
    let busy = false;
    house.draw(pots, false);

    ctx.ctl.innerHTML = `<div class="pots-ctl">${pots
      .map(
        (p, i) => `<div class="pot-ctl">
          <b>النبتة ${ar(i + 1)}</b>
          <button class="btn small blue" data-w="${i}"></button>
          <div class="row">
            <button class="btn small pink" data-h="${i}" data-d="-1">➖</button>
            <span class="hv" data-hv="${i}"></span>
            <button class="btn small pink" data-h="${i}" data-d="1">➕</button>
          </div>
        </div>`,
      )
      .join('')}</div>
      <button class="btn" id="run">⏩ مرّ أسبوعان</button>`;

    const refresh = () => {
      pots.forEach((p, i) => {
        $(`[data-w="${i}"]`).textContent = p.water ? '💧 ماء: نعم' : '🚱 ماء: لا';
        $(`[data-hv="${i}"]`).textContent = '💡 ' + hoursLabel(p.hours);
      });
      if (!busy) house.draw(pots, false);
    };
    refresh();

    const onPotButton = (attr, change) =>
      $$(`[data-${attr}]`, ctx.ctl).forEach(btn => {
        btn.onclick = () => {
          if (busy) return;
          change(pots[+btn.dataset[attr]], btn);
          sfx.click();
          refresh();
        };
      });
    onPotButton('w', pot => (pot.water = !pot.water));
    onPotButton('h', (pot, btn) => (pot.hours = clamp(pot.hours + +btn.dataset.d, 1, 6)));

    ctx.progress(0, 2);
    ctx.hints(['جرّب أن تُطفئ الماء عن نبتة واحدة.', 'اجعل ساعات الضوء مختلفة للنباتات الثلاث، والماء للجميع.']);

    const sortedPots = () => pots.slice().sort((a, b) => a.hours - b.hours);

    function describeResult() {
      const someDry = pots.some(p => !p.water);
      const allWatered = !someDry;
      const distinctHours = new Set(pots.map(p => p.hours)).size;

      if (someDry && !sawWilt) {
        sawWilt = true;
        return 'ذبلت النبتة التي <b>لم تُسقَ</b>! لماذا ذبلت؟ لأنها لم تُسقَ. عدم السقي هو <b>السبب</b>، والذبول هو <b>النتيجة</b>.';
      }
      if (allWatered && distinctHours === 3 && !sawRelation) {
        sawRelation = true;
        const list = sortedPots().map(p => hoursLabel(p.hours) + ' ← ' + ar(plantHeight(p)) + ' سم');
        return `انظر! ${list.join('، ')}. <b>كلما زادت ساعات الضوء زاد طول النبات</b>.`;
      }
      if (allWatered && distinctHours === 1) {
        return 'النباتات متساوية الطول، لأنها أخذت الماء نفسه والضوء نفسه. غيّر شيئًا واحدًا وجرّب!';
      }
      if (!sawWilt) return 'جرّب أن تمنع الماء عن نبتة واحدة، وشاهد ماذا يحدث.';
      if (!sawRelation) return 'جرّب الآن: اسقِ النباتات كلها، واجعل ساعات الضوء مختلفة لكل نبتة.';
      return 'تجربة جميلة!';
    }

    $('#run').onclick = () => {
      if (busy) return;
      busy = true;
      sfx.click();
      house.draw(pots, true);
      later(() => {
        busy = false;
        const message = describeResult();
        const learnedBoth = sawWilt && sawRelation;
        ctx.say(message, learnedBoth ? 'cheer' : 'think', message.includes('<b>') ? 'good' : 'hint');
        ctx.progress(Number(sawWilt) + Number(sawRelation), 2);
        if (learnedBoth) later(() => ctx.done(), 2400);
      }, 1700);
    };
  },

  missions: [
    {
      title: 'سجل المركبة',
      say: 'اكتب في سجل المركبة: ضع كل بطاقة في مكانها، السبب أم النتيجة؟ ثم اضغط «تحقّق». لديك محاولة واحدة.',
      play(ctx) {
        const EVENTS = [
          {
            sentence: 'ذاب مكعب الثلج لأنه وُضع قرب محرك المركبة الساخن.',
            cause: 'وُضع مكعب الثلج قرب المحرك الساخن',
            effect: 'ذاب مكعب الثلج',
          },
          { sentence: 'ذبلت الوردة لأنها لم تُسقَ عدة أيام.', cause: 'لم تُسقَ الوردة عدة أيام', effect: 'ذبلت الوردة' },
          {
            sentence: 'سقطت الكرة على الأرض لأن الأرض جذبتها.',
            cause: 'جذبت الأرض الكرة',
            effect: 'سقطت الكرة على الأرض',
          },
        ];
        const event = EVENTS[ctx.variant % EVENTS.length];
        const sentence =
          ctx.support >= 2 ? `<div class="ex-q">📖 ${event.sentence.replace('لأن', '<b>لأن</b>')}</div>` : '';
        const cards = shuffle([
          ['c', event.cause],
          ['e', event.effect],
        ]).map(([id, text]) => tokenHTML(id, text));

        ctx.el.innerHTML = `<div class="logbook">${sentence}
          ${causeEffectBoxes('<span class="zone" data-z="c"></span>', '<span class="zone" data-z="e"></span>')}
          <div class="pool">${cards.join('')}</div>
        </div>`;
        ctx.hints(['ما الذي حدث أولًا؟ هذا هو السبب.']);

        sortingMission(
          ctx,
          'ضع البطاقتين أولًا 🙂',
          () => `السبب: «${event.cause}» (حدث أولًا، ويجيب عن: لماذا؟). النتيجة: «${event.effect}» (ما حدث بسببه).`,
        );
      },
    },
    {
      title: 'توقّع قبل التجربة',
      say: 'النباتات الثلاث متماثلة وكلها تُسقى، لكن ساعات الضوء مختلفة. اضغط على النبتة التي تتوقع أن تكون <b>الأطول</b> بعد أسبوعين!',
      play(ctx) {
        const hours = shuffle([1, 3, 5]);
        const pots = hours.map(h => ({ water: true, hours: h }));
        const house = greenhouse(ctx);
        house.draw(pots, false);
        house.scene.add(spotsSVG(house.xs.map((x, i) => ({ k: String(i), x, y: house.base - 70 }))));
        ctx.hints(['تذكّر تجربتك في الدفيئة: ماذا فعل الضوء بالنبات؟']);

        chooseSpot(house.scene, String(hours.indexOf(5)), (key, correct) => {
          later(() => {
            $$('.spot', house.scene.svg).forEach(s => s.remove());
            house.draw(pots, true);
            later(
              () =>
                ctx.judge(
                  correct,
                  `النبتة التي أخذت <b>${hoursLabel(5)}</b> ضوء صارت الأطول (١١ سم)، والتي أخذت ساعة واحدة الأقصر (٣ سم). الاستنتاج: <b>كلما زادت ساعات الضوء زاد طول النبات</b>.`,
                ),
              1700,
            );
          }, 400);
        });
      },
    },
  ],
});
