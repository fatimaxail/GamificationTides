// محرّك اللعب: حلقة الرسم، المشاهد، الأزرار، وأدوات الحركة المشتركة بين المحطات

const SVG_NS = 'http://www.w3.org/2000/svg';
const TWO_PI = Math.PI * 2;

// ---------- Frame loop & cleanup ----------
// Everything registered through loop / listen / later is torn down by stopLoop()
// whenever the screen changes, so stages never leak timers or listeners.

let rafId = null;
let lastFrame = 0;
let cleanups = [];
const tickers = new Set();

function stopLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  tickers.clear();
  cleanups.forEach(fn => {
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  });
  cleanups = [];
}

function frame(now) {
  const dt = clamp((now - lastFrame) / 1000, 0, 0.05);
  lastFrame = now;
  for (const tick of [...tickers]) {
    let keep;
    try {
      keep = tick(dt);
    } catch (e) {
      console.error(e);
      keep = false;
    }
    if (keep === false) tickers.delete(tick);
  }
  rafId = tickers.size ? requestAnimationFrame(frame) : null;
}

// Run fn(dt) every frame until it returns false.
function loop(fn) {
  tickers.add(fn);
  if (!rafId) {
    lastFrame = performance.now();
    rafId = requestAnimationFrame(frame);
  }
  return fn;
}

function listen(target, event, fn, options) {
  target.addEventListener(event, fn, options);
  cleanups.push(() => target.removeEventListener(event, fn, options));
}

function later(fn, ms) {
  const id = setTimeout(fn, ms);
  cleanups.push(() => clearTimeout(id));
  return id;
}

const easeOut = t => 1 - Math.pow(1 - t, 3);

function tween(duration, onStep, onDone) {
  let elapsed = 0;
  loop(dt => {
    elapsed += dt;
    const k = Math.min(1, elapsed / duration);
    onStep(k);
    if (k >= 1) {
      if (onDone) onDone();
      return false;
    }
  });
}

// Glide a scene object to (x, y).
function glideTo(obj, x, y, duration, onDone) {
  const x0 = obj.x;
  const y0 = obj.y;
  tween(duration, t => obj.set(x0 + (x - x0) * easeOut(t), y0 + (y - y0) * easeOut(t)), onDone);
}

// ---------- Angles & moon phases ----------

// Signed difference in (-PI, PI].
function wrapAngle(a) {
  let d = a % TWO_PI;
  if (d > Math.PI) d -= TWO_PI;
  if (d < -Math.PI) d += TWO_PI;
  return d;
}

const angleGap = (a, b) => Math.abs(wrapAngle(a - b));
const toRad = deg => (deg * Math.PI) / 180;
const toDeg = rad => (rad * 180) / Math.PI;

// Distance between two phase fractions on the monthly cycle.
function phaseGap(f1, f2) {
  const d = Math.abs(f1 - f2);
  return Math.min(d, 1 - d);
}

const closestPhase = f => PHASES.reduce((best, p) => (phaseGap(p.f, f) < phaseGap(best.f, f) ? p : best));

// ---------- Scenes ----------

function svgPoint(svg, e) {
  const p = svg.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}

// A 1000 x h SVG stage. scene.add() returns a movable object.
function createScene(container, background, height = 560) {
  container.innerHTML = `<div class="gamebox">
    <svg class="gsvg" viewBox="0 0 1000 ${height}">${background}<g class="lay"></g></svg>
  </div>`;
  const svg = $('svg', container);
  const layer = $('.lay', container);

  const scene = {
    svg,
    height,
    add(html, x = 0, y = 0, rotation = 0) {
      const g = document.createElementNS(SVG_NS, 'g');
      g.innerHTML = html;
      layer.appendChild(g);
      const obj = {
        g,
        x,
        y,
        r: rotation,
        s: 1,
        set(nx, ny, nr, ns) {
          if (nx != null) this.x = nx;
          if (ny != null) this.y = ny;
          if (nr != null) this.r = nr;
          if (ns != null) this.s = ns;
          g.setAttribute('transform', `translate(${this.x},${this.y}) rotate(${this.r}) scale(${this.s})`);
          return this;
        },
        html(markup) {
          g.innerHTML = markup;
          return this;
        },
        remove() {
          g.remove();
        },
      };
      return obj.set();
    },
    point: e => svgPoint(svg, e),
    // onDown may return false to ignore the press.
    drag(onMove, onDown, onUp) {
      let active = false;
      listen(svg, 'pointerdown', e => {
        if (onDown && onDown(scene.point(e), e) === false) return;
        active = true;
        try {
          svg.setPointerCapture(e.pointerId);
        } catch {
          // pointer capture is optional
        }
        onMove(scene.point(e));
        e.preventDefault();
      });
      listen(svg, 'pointermove', e => {
        if (active) onMove(scene.point(e));
      });
      const release = e => {
        if (!active) return;
        active = false;
        if (onUp) onUp(scene.point(e));
      };
      listen(svg, 'pointerup', release);
      listen(svg, 'pointercancel', release);
    },
  };
  return scene;
}

// ---------- Answer spots ----------

function spotsSVG(list) {
  return list
    .map(s => {
      const caption = s.cap
        ? svgText(s.x, s.y + (s.capDy || 58), s.cap, {
            s: 17,
            c: s.capC || '#fff',
            st: s.capC ? '#ffffffdd' : '#0008',
          })
        : '';
      return `<g class="clickable spot" data-k="${s.k}">
        <circle cx="${s.x}" cy="${s.y}" r="${s.r || 32}" fill="#ffffff26" stroke="#ffcf3f" stroke-width="4" stroke-dasharray="8 6"/>
        ${svgText(s.x, s.y + 9, s.lab || '؟', { s: 26, c: '#ffcf3f', st: '#0006' })}${caption}
      </g>`;
    })
    .join('');
}

function bindSpots(scene, onTap) {
  $$('.spot', scene.svg).forEach(g => g.addEventListener('click', () => onTap(g.dataset.k, g)));
}

function markSpot(spot, correct) {
  const circle = spot.querySelector('circle');
  if (!circle) return;
  circle.setAttribute('stroke', correct ? '#4cdb8a' : '#ff7a6b');
  circle.setAttribute('stroke-dasharray', '');
  circle.setAttribute('fill', correct ? '#4cdb8a44' : '#ff7a6b44');
}

// One-shot prediction: the first tapped spot is marked right/wrong and reported.
function chooseSpot(scene, answer, onPick) {
  let picked = false;
  bindSpots(scene, (key, spot) => {
    if (picked) return;
    picked = true;
    markSpot(spot, key === answer);
    onPick(key, key === answer);
  });
}

// ---------- Control buttons ----------

function buttonsHTML(buttons) {
  return buttons
    .map(b => `<button class="btn ${b.c || 'blue'} ${b.small ? 'small' : ''}" id="${b.id}">${b.t}</button>`)
    .join('');
}

function holdButton(el, onPress, onRelease) {
  listen(el, 'pointerdown', e => {
    e.preventDefault();
    onPress();
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => listen(el, ev, onRelease));
}

// Two hold-buttons that steer in a direction: setDir(-1 | 0 | 1).
function holdDirection(leftEl, rightEl, setDir) {
  holdButton(
    leftEl,
    () => setDir(-1),
    () => setDir(0),
  );
  holdButton(
    rightEl,
    () => setDir(1),
    () => setDir(0),
  );
}
