// The version, quiet at the frame's bottom right, and the list of changes a tap on it opens (docs/changelog.md in the
// repo). Loaded after canyon.js, which lays the frame. The list is fetched the first time it opens; an artifact
// carries it in the page.
{
const V = document.documentElement.dataset.version, frame = document.querySelector('.frame');
if (V && frame) {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ver = el('button', 'ver', V); ver.type = 'button'; ver.setAttribute('aria-label', `Version ${V}: list of changes`);
  const dim = el('div', 'log-dim'), sheet = el('div', 'log'), scroll = el('div', 'log-scroll'), foot = el('div', 'log-foot'), shut = el('button', 'log-close', 'Close');
  shut.type = 'button'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Changes'); sheet.inert = true;
  foot.append(shut); sheet.append(scroll, foot); dim.append(sheet); frame.append(ver, dim);
  const head = () => scroll.replaceChildren(el('h2', '', 'Changes'));

  // the entry format of docs/changelog.md: `## x.y.z · date`, Claude's line, then what Marcos said (an ask or a bug)
  const parse = md => { const out = []; let cur = null; for (const l of md.split('\n')) { let m; if ((m = /^## (\d+\.\d+\.\d+) · (.+)$/.exec(l))) { cur = { ver: m[1], date: m[2], said: [], line: '' }; out.push(cur); } else if (/^## /.test(l)) cur = null; else if (!cur) continue;
    else if ((m = /^\*\*Claude:\*\*\s*(.*)$/.exec(l))) cur.line = m[1]; else if ((m = /^Asked by Marcos,? (.*?): "(.*)"\s*$/.exec(l))) cur.said.push(['Input', m[2]]); else if ((m = /^- \*\*Bug fix\.\*\* Marcos,? (.*?): "(.*)"\s*$/.exec(l))) cur.said.push(['Input · bug', m[2]]); } return out; };
  const fill = md => { head(); parse(md).forEach((e, i) => { const rel = el('article', 'rel'), h = el('h3'), fold = el('div', 'fold'), inner = el('div'); h.append(el('span', '', e.ver)); if (!i) h.append(el('time', '', e.date));
    for (const [k, t] of e.said) { const p = el('p', 'said'); p.append(el('b', '', k), t); inner.append(p); } fold.append(inner); fold.setAttribute('aria-hidden', 'true');
    const line = el(e.said.length ? 'button' : 'p', 'line'); line.append(el('b', '', 'Output'), e.line); if (e.said.length) { line.type = 'button'; line.setAttribute('aria-expanded', 'false'); line.onclick = () => { const on = rel.classList.toggle('on'); line.setAttribute('aria-expanded', on); fold.setAttribute('aria-hidden', !on); }; }
    rel.append(h, fold, line); scroll.append(rel); }); };
  let got = false; const load = () => { if (got) return; got = true; head(); if (window.MEADOW_CHANGELOG) return fill(window.MEADOW_CHANGELOG); const note = el('p', 'note', 'Loading'); scroll.append(note); fetch('/kit/meadow/changelog').then(r => r.ok ? r.text() : Promise.reject(r.status)).then(fill).catch(() => { got = false; note.textContent = "The list didn't load. Close it and try again."; }); };
  const open = on => { dim.classList.toggle('open', on); sheet.inert = !on; if (on) { load(); shut.focus({ preventScroll: true }); } else ver.focus({ preventScroll: true }); };
  ver.onclick = () => open(true); shut.onclick = () => open(false); dim.onclick = e => { if (e.target === dim) open(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && dim.classList.contains('open')) { e.preventDefault(); open(false); } });

  // pull down from its top, slide right, or push on past its end: it follows the finger, and closes past a mark
  let g = null; const settle = () => { sheet.style.transition = ''; sheet.style.translate = ''; };
  sheet.addEventListener('touchstart', e => { if (g) { settle(); g = null; return; } const t = e.touches[0]; g = { id: t.identifier, x: t.clientX, y: t.clientY, top: scroll.scrollTop <= 0, end: scroll.scrollTop >= scroll.scrollHeight - scroll.clientHeight - 1, mode: '', d: 0 }; }, { passive: true });
  sheet.addEventListener('touchmove', e => { if (!g) return; const t = [...e.touches].find(x => x.identifier === g.id); if (!t) return; const dx = t.clientX - g.x, dy = t.clientY - g.y; if (!g.mode) { if (Math.hypot(dx, dy) < 8) return; g.mode = dx > Math.abs(dy) ? 'side' : g.top && dy > 0 ? 'down' : g.end && dy < 0 ? 'past' : 'scroll'; }
    if (g.mode === 'scroll') return; if (e.cancelable) e.preventDefault(); else { g.mode = 'scroll'; settle(); return; } g.d = Math.max(0, g.mode === 'side' ? dx : g.mode === 'down' ? dy : -dy); sheet.style.transition = 'none'; sheet.style.translate = g.mode === 'side' ? `${g.d}px 0` : g.mode === 'down' ? `0 ${g.d * .7}px` : `0 ${-Math.min(48, g.d * .25)}px`; }, { passive: false });
  const end = e => { if (!g || ![...e.changedTouches].some(x => x.identifier === g.id)) return; const go = e.type === 'touchend' && g.mode && g.mode !== 'scroll' && g.d > (g.mode === 'past' ? 110 : 80); settle(); if (go) open(false); g = null; };
  sheet.addEventListener('touchend', end); sheet.addEventListener('touchcancel', end);
}
}
