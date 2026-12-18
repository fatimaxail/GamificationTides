// المحطة ٧: قراءة الرسوم العلمية

const BODY_KINDS = ['sun', 'earth', 'moon'];

// Navigation map (labelled diagram) on the right, foggy window on the left.
function navScene(ctx, seed) {
  const MAP_X = [880, 753, 626];
  const WIN_X = [410, 259, 108];
  const HOME = { x: 259, y: 490 };
  const scene = createScene(
    ctx.el,
    starField(1000, 560, 60, seed) +
      `<rect x="520" y="16" width="466" height="420" rx="18" fill="#f4f1ff"/>
       <rect x="14" y="16" width="490" height="420" rx="18" fill="#ffffff10" stroke="#ffffff40"/>` +
      svgText(753, 48, '🗺️ خريطة الملاحة', { s: 20, c: '#3b2a8a' }) +
      svgText(259, 48, '🔭 النافذة: الضباب يخفي ألوان الأجرام', { s: 18, c: '#ffe066' }),
  );
  const map = scene.add('');
  const view = scene.add('');
  const ship = scene.add(drawRocket(0, 0, 1.1), HOME.x, HOME.y);

  const o = {
    ship,
    order: shuffle(BODY_KINDS),
    onTap: null,

    // opt: { highlight: index on the map, reveal: index in the window }
    draw(opt = {}) {
      const title = `<g data-k="title" class="clickable">
        <rect x="560" y="66" width="386" height="36" rx="10" fill="#e1d9ff"/>
        ${svgText(753, 91, 'رسم يوضح مواقع الشمس والأرض والقمر', { s: 16, c: '#3b2a8a' })}</g>`;
      const mapBodies = o.order.map((kind, i) => {
        const x = MAP_X[i];
        const ring =
          opt.highlight === i
            ? `<circle cx="${x}" cy="295" r="52" fill="none" stroke="#e8590c" stroke-width="5" stroke-dasharray="8 6"/>`
            : '';
        return `<line x1="${x}" y1="160" x2="${x}" y2="${290 - (kind === 'sun' ? 46 : 32)}" stroke="#3b2a8a" stroke-width="2.5"/>
          <g data-k="label-${i}" class="clickable">${drawLabelBox(x, 145, BODY_NAME[kind], { w: 100, h: 36 })}</g>
          <g data-k="mbody-${i}" class="clickable">${drawBody(kind, x, 295)}<circle cx="${x}" cy="295" r="54" fill="transparent"/></g>
          ${ring}`;
      });
      map.html(title + mapBodies.join(''));

      const windowBodies = o.order.map((kind, i) => {
        const x = WIN_X[i];
        const shown = opt.reveal === i;
        const art = shown
          ? drawBody(kind, x, 230) + svgText(x, 300, BODY_NAME[kind], { s: 18 })
          : `<circle cx="${x}" cy="230" r="38" fill="#9aa3c7" stroke="#fff" stroke-width="2" opacity=".9"/>`;
        return `<g data-k="wbody-${i}" class="clickable">${art}<circle cx="${x}" cy="230" r="60" fill="transparent"/></g>`;
      });
      view.html(windowBodies.join(''));
    },

    flyTo(i, onArrive) {
      glideTo(ship, WIN_X[i], 310, 1, onArrive);
    },

    home() {
      ship.set(HOME.x, HOME.y);
    },
  };

  listen(scene.svg, 'click', e => {
    const target = e.target.closest('[data-k]');
    if (target && o.onTap) o.onTap(target.dataset.k);
  });
  return o;
}

const windowIndex = key => (key.startsWith('wbody-') ? +key.split('-')[1] : -1);

STAGES.push({
  title: 'قراءة الرسوم العلمية',
  short: 'الرسوم',
  icon: '🔍',
  bg: 'linear-gradient(160deg,#0b2447,#19376d,#576cbc)',
  exploreGoal: 'استخدم خريطة الملاحة لتصل إلى الأجرام في الضباب 🌫️',
  exploreSay: 'في النافذة لا نرى ألوان الأجرام بسبب الضباب. الخريطة رسم علمي يخبرك بمكان كل جرم واسمه. اقرأها جيدًا!',
  discover: [
    'الرسم العلمي له <b>عنوان</b> يخبرنا بموضوعه.',
    'واسم كل جزء نقرؤه في <b>المسمّى</b>: بطاقة مكتوبة بجانبه، يصل إليها <b>خط</b> من الجزء نفسه.',
    'ولنعرف الجسم الواقع <b>بين</b> جسمين: نجد الجسمين على الطرفين، ثم نختار الجسم الذي <b>في الوسط</b>.',
  ],
  discFig: () => labelDiagram(BODY_KINDS),
  key: 'أسماء أجزاء الرسم في <b>المسمّيات</b> المتصلة بها بخط، والعنوان يخبرنا بموضوع الرسم. والجسم الواقع بين جسمين هو الذي <b>في الوسط</b>.',

  explore(ctx) {
    const tasks = ctx.short ? ['go', 'between'] : ['where', 'go', 'between'];
    const o = navScene(ctx, 42);
    const name = i => BODY_NAME[o.order[i]];
    let done = 0;
    let busy = false;
    let highlighted = -1;
    let destination = null;

    function setup() {
      busy = false;
      o.order = shuffle(BODY_KINDS);
      o.home();
      const task = tasks[done];
      if (task === 'where') {
        highlighted = randomInt(3);
        o.draw({ highlight: highlighted });
        ctx.say('في <b>الخريطة</b>: الجرم المحاط بالدائرة البرتقالية، أين نقرأ اسمه؟ اضغط على ذلك المكان في الخريطة.');
      } else if (task === 'go') {
        destination = BODY_KINDS[randomInt(3)];
        o.draw();
        ctx.say(
          `سافر إلى <b>«${BODY_NAME[destination]}»</b>: ابحث عن اسمه في الخريطة، ثم اضغط على الجرم في <b>النافذة</b> الذي في المكان نفسه.`,
        );
      } else {
        o.draw();
        ctx.say(`سافر إلى الجرم الواقع <b>بين «${name(0)}» و«${name(2)}»</b>. اضغط عليه في النافذة.`);
      }
    }

    const finishTask = () => {
      done++;
      ctx.advance(done, tasks.length, setup, done >= tasks.length ? 1500 : 1700);
    };

    function answerWhere(key) {
      if (key === 'label-' + highlighted) {
        busy = true;
        ctx.good(`أحسنت! تتبّعتَ <b>الخط</b> من الجرم حتى <b>البطاقة</b> وقرأتَ اسمه: «${name(highlighted)}».`);
        finishTask();
      } else if (key === 'title') {
        ctx.bad('هذا <b>العنوان</b>؛ يخبرنا بموضوع الرسم كله، لا باسم جزء واحد. اتبع الخط الخارج من الجرم المحاط.');
      } else if (key.startsWith('label-')) {
        ctx.bad('هذه البطاقة متصلة بخط بجرم آخر. ابدأ من الجرم المحاط واتبع خطه.');
      } else if (key.startsWith('mbody')) {
        ctx.bad('هذا الجرم نفسه، واسمه ليس مكتوبًا عليه. اتبع الخط منه إلى البطاقة.');
      }
    }

    function travel(i, task) {
      busy = true;
      o.flyTo(i, () => {
        o.draw({ reveal: i });
        const ok = task === 'go' ? o.order[i] === destination : i === 1;
        if (ok) {
          ctx.good(
            task === 'go'
              ? `وصلتَ إلى «${BODY_NAME[destination]}»! قرأتَ المسمّى في الخريطة وعرفتَ مكانه.`
              : `ممتاز! «${name(1)}» في الوسط بين الطرفين.`,
            o.ship.g,
          );
          finishTask();
          return;
        }
        ctx.bad(
          task === 'go'
            ? `هذا «${name(i)}». اقرأ الخريطة مرة أخرى: أين البطاقة المكتوب فيها «${BODY_NAME[destination]}»؟`
            : 'هذا الجرم على أحد الطرفين. الجرم المطلوب هو الذي <b>في الوسط</b> بين الجرمين المذكورين.',
        );
        later(() => {
          busy = false;
          o.home();
          o.draw();
        }, 1700);
      });
    }

    o.onTap = key => {
      if (busy) return;
      const task = tasks[done];
      if (task === 'where') return answerWhere(key);
      const i = windowIndex(key);
      if (i < 0) return ctx.say('اضغط على الجرم في <b>النافذة</b> (يسار الشاشة).', 'happy', 'hint');
      travel(i, task);
    };

    ctx.hints(['في الخريطة: كل بطاقة متصلة بخط بجرمها.', 'الترتيب في النافذة مثل الترتيب في الخريطة تمامًا.']);
    ctx.progress(0, tasks.length);
    setup();
  },

  missions: [
    {
      title: 'أصلح خريطة الملاحة',
      say: 'سقطت أسماء الأجرام من الخريطة! ضع كل اسم في البطاقة المتصلة بجرمه، ثم اضغط «تحقّق». لديك محاولة واحدة.',
      play(ctx) {
        const ICON_SIZE = { sun: 110, earth: 80, moon: 60 };
        const columns = shuffle(BODY_KINDS).map(
          kind => `<div class="label-column">
            <span class="zone" data-z="${kind}"></span><div class="label-line"></div>${bodyIcon(kind, ICON_SIZE[kind])}
          </div>`,
        );
        ctx.el.innerHTML = `<div class="fig-wrap">
            <div class="center" style="font-weight:900;color:#3b2a8a">رسم يوضح مواقع الشمس والأرض والقمر</div>
            <div class="row label-diagram">${columns.join('')}</div>
          </div>
          <div class="pool">${shuffle(BODY_KINDS)
            .map(kind => tokenHTML(kind, BODY_NAME[kind]))
            .join('')}</div>`;
        ctx.hints(['الشمس صفراء كبيرة، والأرض زرقاء وخضراء، والقمر رمادي صغير.']);

        sortingMission(ctx, 'ضع اسمًا في كل بطاقة أولًا 🙂', ok =>
          ok
            ? 'أحسنت! كل اسم في <b>المسمّى</b> المتصل بخط بجرمه. هكذا نقرأ أسماء أجزاء الرسم.'
            : 'بعض الأسماء ليست في مكانها. تذكّر: المسمّى يُكتب في البطاقة المتصلة بخط بالجزء نفسه. الشمس هي الصفراء الكبيرة، والأرض الزرقاء، والقمر الرمادي الصغير.',
        );
      },
    },
    {
      title: 'رحلة بين جرمين',
      play(ctx) {
        const o = navScene(ctx, 43);
        const name = i => BODY_NAME[o.order[i]];
        o.draw();
        ctx.say(
          `اقرأ الخريطة، ثم سافر إلى الجرم الواقع <b>بين «${name(0)}» و«${name(2)}»</b>. اضغط عليه في النافذة. لديك محاولة واحدة.`,
          'think',
        );
        ctx.hints(['ابحث عن الاسمين في الخريطة، ثم انظر إلى ما بينهما.']);

        let travelled = false;
        o.onTap = key => {
          const i = windowIndex(key);
          if (travelled || i < 0) return;
          travelled = true;
          o.flyTo(i, () => {
            o.draw({ reveal: i });
            ctx.judge(
              i === 1,
              i === 1
                ? `صحيح! «${name(1)}» يقع في الوسط بين «${name(0)}» و«${name(2)}».`
                : `هذا «${name(i)}» وهو على أحد الطرفين. الجرم الواقع بينهما هو الذي في الوسط: «${name(1)}».`,
            );
          });
        };
      },
    },
  ],
});
