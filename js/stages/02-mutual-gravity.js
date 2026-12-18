// المحطة ٢: الجاذبية المتبادلة

STAGES.push({
  title: 'الجاذبية المتبادلة',
  short: 'جذب متبادل',
  icon: '🌍',
  bg: 'linear-gradient(160deg,#141e61,#3a2f8f,#5f4bb6)',
  exploreGoal: 'اجمع الصخور الفضائية باستخدام «مكبّر الجاذبية» 🔌',
  exploreSay: 'مركبتك فيها جهاز يكبّر الجاذبية بينها وبين الصخرة. شغّله وراقب جيدًا: مَن يتحرك نحو مَن؟ 👀',
  discover: [
    'المركبة شدّت الصخرة، <b>والصخرة شدّت المركبة</b>؛ تحرّك كلٌّ منهما نحو الآخر. الجاذبية <b>متبادلة</b>.',
    'وكذلك في السماء: الأرض تجذب القمر، <b>والقمر يجذب الأرض</b> أيضًا.',
    'الجاذبية موجودة بين <b>جميع الأجسام</b>، لكنها بين الأشياء الصغيرة ضعيفة جدًا؛ لذلك احتجنا إلى «المكبّر» لنراها!',
  ],
  discFig: () =>
    figure(
      600,
      220,
      starField(600, 220, 25, 6) +
        drawEarth(170, 105, 58) +
        drawMoon(450, 105, 32) +
        drawArrow(240, 82, 370, 82, '#5ee6ff') +
        drawArrow(410, 130, 250, 130, '#ffcf3f') +
        svgText(305, 62, 'القمر يجذب الأرض', { s: 16, c: '#5ee6ff' }) +
        svgText(330, 170, 'والأرض تجذب القمر', { s: 16, c: '#ffcf3f' }),
    ),
  key: 'الجاذبية بين <b>جميع الأجسام</b>، وهي <b>متبادلة</b>: إذا جذبت الأرض القمر فإن القمر يجذب الأرض أيضًا.',

  explore(ctx) {
    const scene = createScene(ctx.el, starField(1000, 560, 70, 2));
    const ROCKS = [
      { emoji: '💎', mass: 1, name: 'بلورة صغيرة' },
      { emoji: '🪨', mass: 3, name: 'صخرة كبيرة' },
      { emoji: '☄️', mass: 2, name: 'نيزك' },
    ];
    const PULL = 110;
    const goal = ctx.short ? 2 : 3;
    const ship = { x: 230, y: 280, vx: 0, vy: 0, obj: scene.add(drawRocket(0, 0, 1.2, 90)) };
    const beam = scene.add('');
    let rock = null;
    let collected = 0;
    let magnetOn = false;
    let onTime = 0;
    let explainedMutual = false;

    function spawnRock() {
      const kind = ROCKS[collected % ROCKS.length];
      let x;
      let y;
      let tries = 0;
      do {
        x = 150 + Math.random() * 700;
        y = 110 + Math.random() * 340;
        tries++;
      } while (Math.hypot(x - ship.x, y - ship.y) < 380 && tries < 60);
      const art =
        emojiSVG(kind.emoji, 30 + kind.mass * 10, 16) +
        svgText(0, kind.mass * 10 + 48, kind.name, { s: 16, st: '#0008' });
      rock = { ...kind, x, y, vx: 0, vy: 0, obj: scene.add(art, x, y) };
    }
    spawnRock();

    ctx.ctl.innerHTML = buttonsHTML([{ id: 'mag', t: '🔌 شغّل مكبّر الجاذبية' }]);
    const setMagnet = on => {
      magnetOn = on;
      $('#mag').textContent = on ? '⏸ أطفئ المكبّر' : '🔌 شغّل مكبّر الجاذبية';
      $('#mag').className = 'btn ' + (on ? 'pink' : '');
    };
    $('#mag').onclick = () => {
      sfx.click();
      setMagnet(!magnetOn);
    };

    ctx.progress(0, goal);
    ctx.hints(['شغّل المكبّر، ثم راقب المركبة والصخرة معًا.', 'هل تحرّكت المركبة وحدها؟ أم الصخرة وحدها؟ أم كلتاهما؟']);

    function catchRock() {
      const caught = rock;
      rock = null;
      beam.html('');
      setMagnet(false);
      ship.vx = ship.vy = 0;
      collected++;
      burstAt(caught.obj.g, 10);
      caught.obj.remove();
      const messages = [
        'أمسكتَ الصخرة! 🎉 كلٌّ منهما شدّ الآخر وتحرّك نحوه: الشدّ <b>متبادل</b>.',
        'رائع! حتى الصخرة الكبيرة شدّت المركبة، والمركبة شدّتها. الجذب يكون من الجهتين دائمًا.',
        'ممتاز! جمعتَ كل الصخور.',
      ];
      ctx.good(messages[Math.min(collected, 3) - 1]);
      ctx.advance(collected, goal, spawnRock, collected >= goal ? 1600 : 900);
    }

    loop(dt => {
      if (!rock) return;
      const dx = rock.x - ship.x;
      const dy = rock.y - ship.y;
      const dist = Math.hypot(dx, dy);
      const ux = dx / dist;
      const uy = dy / dist;

      if (magnetOn) {
        onTime += dt;
        ship.vx += ux * PULL * rock.mass * dt;
        ship.vy += uy * PULL * rock.mass * dt;
        rock.vx -= ux * PULL * dt;
        rock.vy -= uy * PULL * dt;
        beam.html(
          `<line x1="${ship.x}" y1="${ship.y}" x2="${rock.x}" y2="${rock.y}" stroke="#b48cff" stroke-width="3" stroke-dasharray="8 8" opacity=".7"/>` +
            drawArrow(ship.x + ux * 40, ship.y + uy * 40, ship.x + ux * 105, ship.y + uy * 105, '#ffcf3f', 7) +
            drawArrow(rock.x - ux * 40, rock.y - uy * 40, rock.x - ux * 105, rock.y - uy * 105, '#5ee6ff', 7),
        );
        if (onTime > 1 && !explainedMutual) {
          explainedMutual = true;
          ctx.say(
            'لاحظ! الصخرة تتحرك نحو مركبتك... <b>ومركبتك أيضًا تتحرك نحو الصخرة!</b> السهم الأصفر على المركبة والسهم الأزرق على الصخرة.',
            'think',
            'hint',
          );
        }
      } else {
        beam.html('');
        for (const body of [ship, rock]) {
          body.vx *= 0.94;
          body.vy *= 0.94;
        }
      }

      ship.x = clamp(ship.x + ship.vx * dt, 60, 940);
      ship.y = clamp(ship.y + ship.vy * dt, 60, 500);
      rock.x = clamp(rock.x + rock.vx * dt, 40, 960);
      rock.y = clamp(rock.y + rock.vy * dt, 40, 520);
      ship.obj.set(ship.x, ship.y, toDeg(Math.atan2(dy, dx)) + 90);
      rock.obj.set(rock.x, rock.y);

      if (dist < 62) catchRock();
    });
  },

  missions: [
    {
      title: 'أسهم الجاذبية بين الأرض والقمر',
      say: 'السهم الأصفر يعني: الأرض تجذب القمر. اضغط على الأسهم الباهتة لتشغيل ما تراه صحيحًا، ثم اضغط «شغّل الجاذبية».',
      play(ctx) {
        const scene = createScene(ctx.el, starField(1000, 560, 60, 5));
        const earth = scene.add(drawEarth(0, 0, 72), 300, 280);
        const moon = scene.add(drawMoon(0, 0, 38), 720, 280);
        const layer = scene.add('');
        // [from x, to x, colour]: pm = pull on moon, um = push moon, pe = pull on earth, ue = push earth
        const SLOTS = {
          pm: [680, 560, '#ffcf3f'],
          um: [762, 880, '#ff7a6b'],
          pe: [378, 500, '#5ee6ff'],
          ue: [222, 100, '#ff7a6b'],
        };
        const on = { pm: true, um: false, pe: false, ue: false };
        let ran = false;

        function draw() {
          const arrows = Object.entries(SLOTS).map(
            ([k, [from, to, color]]) => `<g class="clickable aslot" data-k="${k}">
              ${drawArrow(from, 280, to, 280, on[k] ? color : '#ffffff40', on[k] ? 10 : 7)}
              <rect x="${Math.min(from, to) - 8}" y="245" width="${Math.abs(to - from) + 16}" height="70" fill="transparent"/>
            </g>`,
          );
          layer.html(arrows.join('') + svgText(300, 395, 'الأرض', { s: 22 }) + svgText(720, 365, 'القمر', { s: 22 }));
          $$('.aslot', scene.svg).forEach(g =>
            g.addEventListener('click', () => {
              if (ran) return;
              const k = g.dataset.k;
              if (k === 'pm') {
                ctx.say('هذا السهم موجود: الأرض تجذب القمر. ماذا عن الأرض؟', 'happy', 'hint');
                return;
              }
              on[k] = !on[k];
              sfx.click();
              draw();
            }),
          );
        }
        draw();

        ctx.ctl.innerHTML = buttonsHTML([{ id: 'run', t: '▶ شغّل الجاذبية' }]);
        ctx.hints([
          'إذا كانت الأرض تجذب القمر، فماذا يفعل القمر بالأرض؟',
          'السهم يُرسم على الجسم المجذوب ويشير نحو الجسم الذي يجذبه.',
        ]);

        $('#run').onclick = () => {
          if (ran) return;
          ran = true;
          const ok = on.pe && !on.um && !on.ue;
          Object.assign(on, { pe: true, um: false, ue: false });
          draw();
          tween(
            1.6,
            k => {
              earth.set(300 + 18 * easeOut(k));
              moon.set(720 - 90 * easeOut(k));
            },
            () =>
              ctx.judge(
                ok,
                ok
                  ? 'أحسنت! الأرض تجذب القمر، <b>والقمر يجذب الأرض</b>؛ الجاذبية متبادلة. (تحرّكت الأرض قليلًا لأن كتلتها كبيرة جدًا.)'
                  : 'انظر إلى الأسهم الصحيحة: الأرض تجذب القمر، <b>والقمر يجذب الأرض أيضًا</b>. والسهم الذي يشير بعيدًا يعني دفعًا، أما الجاذبية فهي <b>شدّ</b> نحو الجسم الآخر.',
              ),
          );
        };
      },
    },
    {
      title: 'مستشعر الجاذبية',
      say: 'أيّ هذه الأجسام تجذب مركبتك؟ اضغط على كل جسم تعتقد أنه يجذبها، ثم شغّل المستشعر 📡',
      play(ctx) {
        const scene = createScene(ctx.el, starField(1000, 560, 60, 7));
        const SHIP = { x: 500, y: 280 };
        const bodies = [
          { x: 170, y: 140, art: drawPlanet(0, 0, 55, '#ff8f5a', true), name: 'كوكب' },
          { x: 840, y: 130, art: drawMoon(0, 0, 32), name: 'قمر' },
          { x: 190, y: 440, art: emojiSVG('🪨', 44, 14), name: 'صخرة صغيرة' },
          { x: 820, y: 430, art: emojiSVG('💎', 40, 12), name: 'بلورة' },
        ];
        const lines = scene.add('');
        scene.add(drawRocket(0, 0, 1.3), SHIP.x, SHIP.y);
        let ran = false;

        bodies.forEach(body => {
          body.obj = scene.add(
            `<g class="clickable"><circle r="78" fill="transparent"/>
              <circle class="ring" r="72" fill="none" stroke="#ffcf3f" stroke-width="5" stroke-dasharray="10 7" opacity="0"/>
              ${body.art}${svgText(0, 86, body.name, { s: 18, st: '#0008' })}</g>`,
            body.x,
            body.y,
          );
          body.obj.g.addEventListener('click', () => {
            if (ran) return;
            body.selected = !body.selected;
            body.obj.g.querySelector('.ring').setAttribute('opacity', body.selected ? 1 : 0);
            sfx.click();
          });
        });

        ctx.ctl.innerHTML = buttonsHTML([{ id: 'run', t: '📡 شغّل المستشعر' }]);
        ctx.hints(['تذكّر: الجاذبية بين «جميع» الأجسام.']);

        $('#run').onclick = () => {
          if (ran) return;
          ran = true;
          const ok = bodies.every(b => b.selected);
          lines.html(
            bodies
              .map(b => {
                const dx = b.x - SHIP.x;
                const dy = b.y - SHIP.y;
                const d = Math.hypot(dx, dy);
                const at = len => [SHIP.x + (dx / d) * len, SHIP.y + (dy / d) * len];
                return (
                  `<line x1="${SHIP.x}" y1="${SHIP.y}" x2="${b.x}" y2="${b.y}" stroke="#b48cff" stroke-width="2" stroke-dasharray="6 6"/>` +
                  drawArrow(...at(50), ...at(110), '#5ee6ff', 5)
                );
              })
              .join(''),
          );
          later(
            () =>
              ctx.judge(
                ok,
                ok
                  ? 'صحيح! كل هذه الأجسام تجذب المركبة، والمركبة تجذبها أيضًا؛ فالجاذبية بين <b>جميع الأجسام</b>.'
                  : 'المستشعر وجد جاذبية بين المركبة و<b>كل</b> الأجسام، حتى الصخرة الصغيرة والبلورة! الجاذبية بين جميع الأجسام، لكنها ضعيفة بين الأشياء الصغيرة.',
              ),
            900,
          );
        };
      },
    },
  ],
});
