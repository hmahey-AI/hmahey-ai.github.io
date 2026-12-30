{
  const all = (s, el = document) => [...el.querySelectorAll(s)];

  // Questions on the home page
  const tabs = all('.qs button'), panels = all('.a');
  const show = (i, focus) => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.hidden = k !== i; });
    if (focus) tabs[i].focus();
  };
  if (tabs.length) {
    show(0);
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', (e) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (step) { e.preventDefault(); show((i + step + tabs.length) % tabs.length, true); }
      });
    });
  }

  // Case study filters
  const filters = all('.tabs button');
  filters.forEach((b) => b.addEventListener('click', () => {
    filters.forEach((x) => x.setAttribute('aria-pressed', x === b));
    all('.card, .feature').forEach((c) => { c.hidden = b.value !== 'All' && c.dataset.tag !== b.value; });
  }));

  // AEO Scorecard: each score times its weight, added up, divided by 70, out of 100
  all('.play').forEach((box) => {
    const inputs = all('input', box);
    const update = () => {
      const s = inputs.reduce((t, i) => t + i.value * i.dataset.w, 0) / 70 * 100;
      inputs.forEach((i) => { i.nextElementSibling.textContent = i.value; });
      box.querySelector('output').textContent = Math.round(s);
      box.querySelector('.out b').textContent =
        s >= 85 ? 'Exceptional' : s >= 70 ? 'Strong, ready to publish' : s >= 55 ? 'Adequate, needs fixes' : s >= 40 ? 'Developing, needs work' : 'Not ready for AI search';
    };
    inputs.forEach((i) => i.addEventListener('input', update));
    update();
  });

  // Case study: choose a phase to highlight it on the graph
  all('.phases').forEach((box) => {
    const btn = all('.pb button', box), txt = all('.pt p', box), band = box.querySelector('.band-y');
    const pick = (i) => {
      btn.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      txt.forEach((t, k) => { t.hidden = k !== i; });
      const { x, w } = btn[i].dataset;
      band.setAttribute('d', `M${x},10h${w}v310h-${w}z`);
    };
    btn.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    pick(0);
  });

  // Case study: before and after slider
  all('.cmp').forEach((box) => {
    const move = (e) => box.style.setProperty('--x', e.target.value + '%');
    box.querySelector('input').addEventListener('input', move);
  });

  // Case study: click-through story
  const slides = all('.slide');
  if (slides.length) {
    const dots = all('.dots button'), back = document.querySelector('.back'), fwd = document.querySelector('.fwd'), bar = document.querySelector('.sbar');
    let at = 0;
    const go = (i, move = true) => {
      at = Math.max(0, Math.min(slides.length - 1, i));
      slides.forEach((s, k) => { s.hidden = k !== at; });
      dots.forEach((d, k) => { d.classList.toggle('on', k <= at); d.setAttribute('aria-current', k === at ? 'step' : 'false'); });
      back.disabled = at === 0;
      fwd.disabled = at === slides.length - 1;
      document.querySelector('.ctl span').textContent = `${at + 1} of ${slides.length}`;
      if (move && bar.getBoundingClientRect().top < 0) bar.scrollIntoView();
    };
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    back.addEventListener('click', () => go(at - 1));
    fwd.addEventListener('click', () => go(at + 1));
    all('[data-go]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
    document.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') go(at + 1);
      if (e.key === 'ArrowLeft') go(at - 1);
    });
    const opt = all('.quiz button'), rep = all('.reply p');
    const choose = (n) => {
      opt.forEach((o, k) => o.setAttribute('aria-pressed', k === n));
      rep.forEach((r, k) => { r.hidden = k !== n; });
    };
    opt.forEach((o, i) => o.addEventListener('click', () => choose(i)));
    choose(-1);
    go(0, false);
  }

  // Keyword positions: tick boxes, and a box that follows the pointer or arrow keys
  all('.kwplot').forEach((plot) => {
    const rows = JSON.parse(plot.dataset.rows), box = plot.closest('.kwbox');
    const checks = all('.kwtop input', box), paths = all('path', plot), area = plot.querySelector('.area');
    const hair = plot.querySelector('.hair'), tip = plot.querySelector('.tip'), say = box.querySelector('[aria-live]'), ys = plot.querySelector('.ys');
    const names = checks.map((c) => c.parentNode.textContent.trim()), last = rows.length - 1;
    let at = last;
    const el = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };
    const draw = () => {
      const on = checks.map((c) => c.checked);
      const max = Math.max(1, ...rows.flatMap((r) => r.slice(1).filter((_, k) => on[k])));
      const step = [250, 500, 1000, 2000, 2500, 5000].find((s) => s * 5 >= max) || 5000;
      const top = Math.ceil(max / step) * step;
      paths.forEach((p, k) => {
        p.style.display = on[k] ? '' : 'none';
        p.setAttribute('d', 'M' + rows.map((r, i) => `${i / last * 100},${100 - r[k + 1] / top * 100}`).join('L'));
      });
      ys.replaceChildren();
      for (let v = 0; v <= top; v += step) {
        const t = el('span', v >= 1000 ? v / 1000 + 'K' : v);
        t.style.bottom = v / top * 100 + '%';
        ys.append(t);
      }
    };
    const show = (i, speak) => {
      at = Math.max(0, Math.min(last, i));
      const w = area.clientWidth, x = at / last * w;
      hair.hidden = tip.hidden = false;
      hair.style.left = x + 'px';
      tip.replaceChildren(el('b', rows[at][0]));
      const said = [];
      names.forEach((n, k) => {
        if (!checks[k].checked) return;
        const d = el('div'), key = el('i');
        key.style.background = paths[k].getAttribute('stroke');
        d.append(key, el('span', n), el('b', rows[at][k + 1].toLocaleString('en-US')));
        tip.append(d);
        said.push(`${n}: ${rows[at][k + 1]}`);
      });
      const tw = tip.offsetWidth;
      tip.style.left = Math.max(-30, x + 14 + tw > w ? x - tw - 14 : x + 14) + 'px';
      if (speak) say.textContent = `${rows[at][0]}. ${said.join(', ')}`;
    };
    const hide = () => { hair.hidden = tip.hidden = true; };
    const point = (e) => { const b = area.getBoundingClientRect(); show(Math.round((e.clientX - b.left) / b.width * last)); };
    area.addEventListener('pointermove', point);
    area.addEventListener('pointerdown', point);
    area.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
    plot.addEventListener('blur', hide);
    plot.addEventListener('keydown', (e) => {
      const go = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[e.key];
      if (go === undefined) return;
      e.preventDefault();
      show(tip.hidden ? (e.key === 'ArrowRight' ? 0 : last) : go, true);
    });
    checks.forEach((c) => c.addEventListener('change', () => {
      if (!checks.some((x) => x.checked)) c.checked = true;
      hide();
      draw();
    }));
    draw();
  });
}
