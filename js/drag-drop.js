// سحب البطاقات وإفلاتها في الخانات (يعمل أيضًا بالنقر: انقر البطاقة ثم الخانة)

function tokenHTML(id, label, cls = '') {
  return `<span class="tok ${cls}" data-id="${id}">${label}</span>`;
}

function enableDragDrop(root, pool) {
  let drag = null;
  let selected = null;

  const clearSelection = () => {
    if (!selected) return;
    selected.classList.remove('sel');
    selected = null;
  };

  const zoneAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const zone = el && el.closest('.zone,.pool');
    return zone && root.contains(zone) ? zone : null;
  };

  const place = (tok, zone) => {
    if (!zone || tok.classList.contains('locked')) return;
    if (zone.classList.contains('pool')) {
      pool.appendChild(tok);
    } else {
      if (zone.classList.contains('locked')) return;
      const current = zone.querySelector('.tok');
      if (current && current !== tok) {
        if (current.classList.contains('locked')) return;
        pool.appendChild(current);
      }
      zone.appendChild(tok);
    }
    $$('.zone', root).forEach(z => z.classList.remove('no'));
    $$('.tok', root).forEach(t => t.classList.remove('badtok'));
    sfx.click();
  };

  const startGhost = e => {
    const rect = drag.tok.getBoundingClientRect();
    const ghost = drag.tok.cloneNode(true);
    ghost.classList.add('dnd-ghost');
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    drag.offsetX = e.clientX - rect.left;
    drag.offsetY = e.clientY - rect.top;
    drag.tok.classList.add('dragging');
  };

  root.addEventListener('pointerdown', e => {
    const tok = e.target.closest('.tok');
    if (!tok || !root.contains(tok) || tok.classList.contains('locked')) return;
    e.preventDefault();
    drag = { tok, startX: e.clientX, startY: e.clientY, moved: false, ghost: null, over: null };
    try {
      tok.setPointerCapture(e.pointerId);
    } catch {
      // pointer capture is optional
    }
  });

  root.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 8) {
      drag.moved = true;
      clearSelection();
      startGhost(e);
    }
    if (!drag.ghost) return;
    drag.ghost.style.left = e.clientX - drag.offsetX + 'px';
    drag.ghost.style.top = e.clientY - drag.offsetY + 'px';
    const zone = zoneAt(e.clientX, e.clientY);
    if (drag.over && drag.over !== zone) drag.over.classList.remove('over');
    if (zone) zone.classList.add('over');
    drag.over = zone;
  });

  const finish = (e, cancelled) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.over) d.over.classList.remove('over');

    if (d.moved) {
      d.ghost.remove();
      d.tok.classList.remove('dragging');
      if (!cancelled) place(d.tok, zoneAt(e.clientX, e.clientY));
      return;
    }
    if (cancelled) return;

    // A plain tap: send a placed card back, or toggle selection.
    const inZone = d.tok.parentElement && d.tok.parentElement.classList.contains('zone');
    const wasSelected = selected === d.tok;
    clearSelection();
    if (inZone) {
      place(d.tok, pool);
    } else if (!wasSelected) {
      selected = d.tok;
      selected.classList.add('sel');
      sfx.click();
    }
  };

  root.addEventListener('pointerup', e => finish(e, false));
  root.addEventListener('pointercancel', e => finish(e, true));

  root.addEventListener('click', e => {
    if (e.target.closest('.tok')) return;
    const zone = e.target.closest('.zone');
    if (zone && root.contains(zone) && selected) {
      const tok = selected;
      clearSelection();
      place(tok, zone);
    }
  });
}

// Shared "sort the cards then press Check" mission.
// Each zone's data-z must equal the data-id of the card that belongs there.
function sortingMission(ctx, emptyMessage, explain) {
  enableDragDrop(ctx.el, $('.pool', ctx.el));
  ctx.ctl.innerHTML = buttonsHTML([{ id: 'chk', t: '✔ تحقّق', c: 'green' }]);

  let checked = false;
  $('#chk').onclick = () => {
    const zones = $$('.zone[data-z]', ctx.el);
    if (zones.some(z => !z.querySelector('.tok'))) {
      ctx.bad(emptyMessage);
      return;
    }
    if (checked) return;
    checked = true;

    let allRight = true;
    zones.forEach(zone => {
      const tok = zone.querySelector('.tok');
      const right = tok.dataset.id === zone.dataset.z;
      zone.classList.add(right ? 'ok' : 'no');
      tok.classList.add('locked');
      if (!right) allRight = false;
    });
    ctx.judge(allRight, explain(allRight));
  };
}
