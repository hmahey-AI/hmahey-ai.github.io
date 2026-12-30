/* A looping walkthrough of the workflow. It plays a recorded example and sends nothing. */
document.querySelectorAll('.wt').forEach(box => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FIELDS = [['Tool page link', 'aerosend.io/tools/deliverability-checker'], ['What people search for', 'free email deliverability checker'], ['Google country', 'United States', 1], ['After people click, what happens?', 'The answer is sent by email', 1]];
  const CHECKS = [['Searching Google', '19 results found'], ['Finding your position', 'Not in the top 19'], ['Checking what ranks', '2 tools, 7 articles'], ['Opening your page', 'Page loaded'], ['Scoring the layout', '7 checks done']];
  const FIXES = [['Check that Google has indexed the page', 'Ranking'], ['Check the search phrase before you rebuild', 'Ranking'], ['Ask for the email and API key after the first result', '+22 points'], ['Show the answer on the page', '+12 points']];
  const NAMES = ['Add details', 'Run checks', 'See results', 'Get fixes'];

  const tabs = el('div', 'wt-tabs'), stage = el('div', 'wt-stage'), bar = el('div', 'wt-foot'), play = el('button', 'wt-play'), note = el('span', '', 'Example: Aerosend’s checker, 30 December 2026');
  tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Steps in the walkthrough'); play.type = 'button'; stage.setAttribute('role', 'group');
  const buttons = NAMES.map((n, i) => { const b = el('button', '', n); b.type = 'button'; b.addEventListener('click', () => { if (paused) { draw(i, true); } else run(i); }); tabs.append(b); return b; });
  bar.append(note, play); box.replaceChildren(tabs, stage, bar);

  let run_ = 0, paused = still, seen = true, at = 0;
  const label = () => { play.textContent = paused ? 'Play' : 'Pause'; };
  const stop = {};
  const wait = async (ms, id) => { for (let t = 0; t < ms;) { if (id !== run_) throw stop; await new Promise(r => setTimeout(r, 40)); if (!paused && seen && !document.hidden) t += 40; } if (id !== run_) throw stop; };
  const type = async (node, text, id) => { for (let i = 1; i <= text.length; i++) { node.textContent = text.slice(0, i); await wait(32, id); } };

  function scene(i) { at = i; buttons.forEach((b, k) => { b.setAttribute('aria-current', k === i ? 'step' : 'false'); }); stage.setAttribute('aria-label', NAMES[i]); stage.replaceChildren(); }
  const PLAY = [
    async (id, now) => {
      const vals = FIELDS.map(([name, , pick]) => { const f = el('div', 'wt-field' + (pick ? ' wt-pick' : '')), v = el('span', 'wt-val'); f.append(el('b', '', name), v); stage.append(f); return v; });
      const go = el('div', 'wt-go', 'Check my ranking and page'); stage.append(go);
      if (now) { FIELDS.forEach((f, k) => { vals[k].textContent = f[1]; }); return; }
      await wait(500, id);
      for (let k = 0; k < FIELDS.length; k++) { vals[k].classList.add('on'); if (FIELDS[k][2]) { await wait(350, id); vals[k].textContent = FIELDS[k][1]; } else await type(vals[k], FIELDS[k][1], id); await wait(300, id); vals[k].classList.remove('on'); }
      await wait(250, id); go.classList.add('press'); await wait(550, id);
    },
    async (id, now) => {
      const rows = CHECKS.map(([name]) => { const r = el('div', 'wt-check'), s = el('small'); r.append(el('i'), el('b', '', name), s); stage.append(r); return r; });
      for (let k = 0; k < rows.length; k++) { if (!now) { rows[k].classList.add('busy'); await wait(850, id); rows[k].classList.remove('busy'); } rows[k].classList.add('done'); rows[k].lastChild.textContent = CHECKS[k][1]; }
      if (!now) await wait(700, id);
    },
    async (id, now) => {
      const card = (h, b, p) => { const c = el('div', 'wt-card'), v = el('strong', '', b); c.append(el('b', '', h), v, el('span', '', p)); stage.append(c); return v; };
      card('Google position', 'Not in the top 19', 'Across the first two pages'); if (!now) await wait(900, id);
      card('Page one', '2 tools, 7 articles', 'Mostly articles for this phrase'); if (!now) await wait(900, id);
      const n = card('Layout score', now ? '56/100' : '0/100', 'Something important is in the way'), m = el('div', 'wt-m'), f = el('i'); m.append(f); n.after(m);
      if (now) { f.style.width = '56%'; return; }
      for (let v = 0; v <= 56; v += 2) { n.textContent = v + '/100'; f.style.width = v + '%'; await wait(40, id); }
      await wait(2200, id);
    },
    async (id, now) => {
      for (const [k, [text, tag]] of FIXES.entries()) { const r = el('div', 'wt-fix'); r.append(el('i', '', String(k + 1)), el('b', '', text), el('small', '', tag)); stage.append(r); if (!now) await wait(950, id); }
      stage.append(el('div', 'wt-end', 'You choose what to build. Claude Code makes the changes on a branch.'));
      if (!now) await wait(4200, id);
    }
  ];
  function draw(i) { run_++; scene(i); PLAY[i](run_, true); }
  async function run(i) { const id = ++run_; try { for (let k = i; ; k = (k + 1) % 4) { scene(k); await PLAY[k](id, false); } } catch (e) { if (e !== stop) throw e; } }

  play.addEventListener('click', () => { paused = !paused; label(); if (!paused && still && !box.dataset.ran) { box.dataset.ran = 1; run(0); } else if (!paused && box.dataset.drawn) { run(at); } delete box.dataset.drawn; });
  buttons.forEach(b => b.addEventListener('click', () => { if (paused) box.dataset.drawn = 1; }));
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }, { threshold: 0.2 }).observe(box);
  label(); if (still) draw(0); else run(0);
});
