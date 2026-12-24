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
    all('.card').forEach((c) => { c.hidden = b.value !== 'All' && c.dataset.tag !== b.value; });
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
}
