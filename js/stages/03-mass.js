// المحطة ٣: أثر الكتلة في قوة الجاذبية

const MASS_PLANETS = {
  L: { x: 170, color: '#ff8f5a', name: 'البرتقالي' },
  R: { x: 830, color: '#7d6bff', name: 'البنفسجي' },
};
const MASS_Y = 280;
const massRadius = m => 22 + Math.sqrt(m) * 5.3;
const otherSide = side => (side === 'L' ? 'R' : 'L');

// Ship floating between two planets of adjustable mass.
function massScene(ctx, seed) {
  const scene = createScene(ctx.el, starField(1000, 560, 70, seed));
  const planets = { L: scene.add(''), R: scene.add('') };
  const ship = scene.add(drawRocket(0, 0, 1.2, 90), 500, MASS_Y);
  const arrows = scene.add('');
  const flag = scene.add('');

  const o = {
    scene,
    ship,
    showArrows: false,

    // opt: { target: 'L'|'R', clickable, colors: { L, R } }
    draw(masses, opt = {}) {
      for (const side of ['L', 'R']) {
        const m = masses[side];
        const r = massRadius(m);
        const color = (opt.colors && opt.colors[side]) || MASS_PLANETS[side].color;
        planets[side]
          .html(
            `<g class="clickable ${opt.clickable ? 'spot' : ''}" data-k="${side}">
              <circle r="${r + 18}" fill="transparent"/>${drawPlanet(0, 0, r, color)}
              ${svgText(0, -r - 14, `${ar(m)} كجم`, { s: 20, st: '#0008' })}
            </g>`,
          )
          .set(MASS_PLANETS[side].x, MASS_Y);
      }
      flag.html(
        opt.target
          ? svgText(MASS_PLANETS[opt.target].x, MASS_Y + massRadius(masses[opt.target]) + 52, '🏁 اهبط هنا', {
              s: 22,
              c: '#ffe066',
              w: 900,
            })
          : '',
      );
    },

    drawArrows(x, masses) {
      arrows.html(
        drawArrow(x - 30, 250, x - 30 - masses.L * 1.5, 250, MASS_PLANETS.L.color, 6) +
          drawArrow(x + 30, 310, x + 30 + masses.R * 1.5, 310, MASS_PLANETS.R.color, 6),
      );
    },

    // Engine off: the heavier planet wins. onLand(side | null when balanced).
    fly(masses, onLand) {
      const net = masses.R - masses.L;
      if (!net) return onLand(null);
      const leftStop = MASS_PLANETS.L.x + massRadius(masses.L) + 24;
      const rightStop = MASS_PLANETS.R.x - massRadius(masses.R) - 24;
      let x = 500;
      let v = 0;
      loop(dt => {
        v += 7 * net * dt;
        x += v * dt;
        ship.set(x, MASS_Y, net > 0 ? 90 : -90);
        if (o.showArrows) o.drawArrows(x, masses);
        if (x > leftStop && x < rightStop) return;
        ship.set(clamp(x, leftStop, rightStop));
        onLand(x <= leftStop ? 'L' : 'R');
        return false;
      });
    },

    resetShip() {
      ship.set(500, MASS_Y, 90);
    },
  };
  return o;
}

STAGES.push({
  title: 'أثر الكتلة في قوة الجاذبية',
  short: 'الكتلة',
  icon: '⚖️',
  bg: 'linear-gradient(160deg,#2b1055,#5b3c99,#7597de)',
  exploreGoal: 'اهبط بالمركبة على الكوكب الذي عليه العلم 🏁',
  exploreSay:
    'محرك المركبة سيتوقف، وسيشدّها الكوكبان. غيّر <b>كتلة</b> الكوكبين بالأزرار (الكتلة: مقدار ما في الجسم من مادة)، ثم اضغط «أطفئ المحرك».',
  discover: [
    'الكوكب الذي <b>كتلته أكبر</b> شدّ المركبة بقوة أكبر، فهبطت عليه.',
    'عندما تساوت الكتلتان تساوى الشدّ، فبقيت المركبة في مكانها.',
    'إذن: <b>كلما زادت كتلة الجسم زادت قوة جاذبيته</b> (إذا كانت المسافة نفسها).',
  ],
  discFig: () =>
    figure(
      600,
      220,
      starField(600, 220, 20, 12) +
        drawPlanet(110, 110, 70, '#ff8f5a') +
        drawPlanet(500, 110, 30, '#7d6bff') +
        drawBall(300, 110, 12, '#ffcf3f') +
        drawArrow(285, 95, 175, 95, '#ff8f5a', 7) +
        drawArrow(315, 125, 355, 125, '#7d6bff', 7) +
        svgText(110, 205, 'كتلة كبيرة', { s: 16 }) +
        svgText(500, 170, 'كتلة صغيرة', { s: 16 }),
    ),
  key: 'كلما <b>زادت كتلة</b> الجسم <b>زادت قوة جاذبيته</b> عندما تكون المسافة نفسها.',

  explore(ctx) {
    const o = massScene(ctx, 3);
    o.showArrows = true;
    const targets = ctx.short ? ['R', 'L'] : ['R', 'L', 'R'];
    const masses = { L: 0, R: 0 };
    let landed = 0;
    let busy = false;

    const redraw = () => {
      o.draw(masses, { target: targets[landed] });
      o.drawArrows(500, masses);
    };
    const setup = () => {
      // Start with the flagged planet lighter, so the player has to fix it.
      const target = targets[landed];
      masses[target] = 10 + 10 * randomInt(2);
      masses[otherSide(target)] = 50 + 10 * randomInt(2);
      o.resetShip();
      redraw();
      busy = false;
    };

    ctx.ctl.innerHTML = buttonsHTML([
      { id: 'rp', t: '➕ 🟣', small: 1 },
      { id: 'rm', t: '➖ 🟣', small: 1 },
      { id: 'go', t: '🔋 أطفئ المحرك' },
      { id: 'lp', t: '➕ 🟠', small: 1 },
      { id: 'lm', t: '➖ 🟠', small: 1 },
    ]);
    const change = (side, delta) => {
      if (busy) return;
      sfx.click();
      masses[side] = clamp(masses[side] + delta, 10, 100);
      redraw();
    };
    $('#rp').onclick = () => change('R', 10);
    $('#rm').onclick = () => change('R', -10);
    $('#lp').onclick = () => change('L', 10);
    $('#lm').onclick = () => change('L', -10);

    ctx.progress(0, targets.length);
    ctx.hints(['راقب السهمين على المركبة: أيّهما أطول؟', 'اجعل كتلة الكوكب الذي عليه العلم أكبر من كتلة الآخر.']);

    $('#go').onclick = () => {
      if (busy) return;
      busy = true;
      sfx.click();
      o.fly(masses, side => {
        if (!side) {
          ctx.say('الكتلتان متساويتان! فالشدّ متساوٍ من الجهتين، وبقيت المركبة في مكانها. ⚖️', 'think', 'hint');
          busy = false;
          return;
        }
        const name = MASS_PLANETS[side].name;
        if (side === targets[landed]) {
          landed++;
          ctx.good(`هبطتَ بنجاح! 🎉 الكوكب ${name} كتلته <b>أكبر</b>، فشدّ المركبة أقوى.`, o.ship.g);
          ctx.advance(landed, targets.length, setup, 1500);
        } else {
          ctx.bad(
            `انجذبت المركبة إلى الكوكب ${name} لأن كتلته أكبر! غيّر الكتلتين ليكون الكوكب الذي عليه العلم هو الأكبر كتلة.`,
          );
          later(() => {
            busy = false;
            o.resetShip();
            redraw();
          }, 1500);
        }
      });
    };
    setup();
  },

  missions: [
    {
      title: 'إلى أين ستنجذب المركبة؟',
      say: 'المركبة على المسافة نفسها من الجسمين، ومحركها سيتوقف. اضغط على الجسم الذي تتوقع أن تنجذب إليه المركبة!',
      play(ctx) {
        const [L, R] = [
          [100, 10],
          [30, 90],
          [80, 20],
          [15, 60],
        ][ctx.variant % 4];
        const masses = { L, R };
        const heavier = L > R ? 'L' : 'R';
        const o = massScene(ctx, 13);
        o.draw(masses, { clickable: true });
        ctx.hints(['قارن الرقمين.']);

        chooseSpot(o.scene, heavier, (key, correct) => {
          o.showArrows = true;
          o.drawArrows(500, masses);
          const lighterNote = correct ? '' : ` أما الجسم الذي كتلته ${ar(Math.min(L, R))} كجم فجذبه أضعف.`;
          later(
            () =>
              o.fly(masses, () =>
                ctx.judge(
                  correct,
                  `انجذبت المركبة إلى الجسم الذي كتلته ${ar(Math.max(L, R))} كجم؛ لأن <b>الكتلة الأكبر جاذبيتها أقوى</b> عندما تكون المسافة نفسها.${lighterNote}`,
                ),
              ),
            500,
          );
        });
      },
    },
    {
      title: 'اهبط على الكوكب الأخضر',
      say: 'تحكّم في <b>كتلة الكوكب الأخضر</b> بالأزرار، حتى تهبط المركبة عليه عندما يتوقف المحرك. لديك محاولة واحدة!',
      play(ctx) {
        const green = ctx.variant % 2 ? 'L' : 'R';
        const masses = { [green]: 20, [otherSide(green)]: 50 };
        const o = massScene(ctx, 14);
        let launched = false;
        const draw = () => o.draw(masses, { target: green, colors: { [green]: '#40c057' } });
        draw();

        ctx.ctl.innerHTML = buttonsHTML([
          { id: 'gp', t: '➕ كتلة الأخضر', small: 1 },
          { id: 'gm', t: '➖ كتلة الأخضر', small: 1 },
          { id: 'go', t: '🔋 أطفئ المحرك' },
        ]);
        const change = delta => {
          if (launched) return;
          masses[green] = clamp(masses[green] + delta, 10, 100);
          sfx.click();
          draw();
        };
        $('#gp').onclick = () => change(10);
        $('#gm').onclick = () => change(-10);
        ctx.hints(['أيّ كوكب يشدّ أكثر: الأكبر كتلة أم الأصغر؟']);

        $('#go').onclick = () => {
          if (launched) return;
          launched = true;
          const mine = masses[green];
          const theirs = masses[otherSide(green)];
          const ok = mine > theirs;
          o.showArrows = true;
          o.fly(masses, side =>
            ctx.judge(
              ok,
              !side
                ? 'الكتلتان متساويتان، فتساوى الشدّ وبقيت المركبة مكانها. كان يجب أن تكون كتلة الأخضر <b>أكبر</b>.'
                : ok
                  ? `ممتاز! جعلتَ كتلة الأخضر ${ar(mine)} كجم، أكبر من ${ar(theirs)} كجم، فأصبح جذبه أقوى وهبطت المركبة عليه.`
                  : `كتلة الأخضر ${ar(mine)} كجم أقل من ${ar(theirs)} كجم، فشدّ الكوكبُ الآخر المركبةَ أقوى. الكتلة الأكبر = جاذبية أقوى.`,
            ),
          );
        };
      },
    },
  ],
});
