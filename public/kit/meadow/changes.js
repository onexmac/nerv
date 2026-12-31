// The version, quiet at the frame's bottom right, and the list of changes a tap on it opens (docs/changelog.md in the
// repo). Loaded after canyon.js, which lays the frame. The list is fetched the first time it opens; an artifact
// carries it in the page.
// With the phone sideways (html.tv) the version is out of the picture: four small squares above the slider hold the
// same list, and open into half the screen by 2xpop (docs/ux-playbook.md): one box that slides out to its width, then
// pops to its height, and folds the other way round. Its squares turn into the cross that closes it.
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
  const open = (on, quiet) => { dim.classList.toggle('open', on); sheet.inert = !on; if (quiet) return; if (on) { sheet.prepend(scroll); load(); shut.focus({ preventScroll: true }); } else ver.focus({ preventScroll: true }); };
  ver.onclick = () => open(true); shut.onclick = () => open(false); dim.onclick = e => { if (e.target === dim) open(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && dim.classList.contains('open')) { e.preventDefault(); open(false); } });

  // the four squares and the half screen they open into: the same box
  const tv = () => document.documentElement.classList.contains('tv'), menu = el('div', 'menu'), ground = el('i', 'menu-ground'), key = el('button', 'menu-key'), title = el('h2', '', 'Changes'), body = el('div', 'menu-body'), out = el('div', 'menu-out');
  const sq = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(d => { const q = el('i'); q.d = d; key.append(q); return q; });
  key.type = 'button'; key.setAttribute('aria-label', 'List of changes'); key.setAttribute('aria-expanded', 'false'); title.setAttribute('aria-hidden', 'true'); body.inert = true; menu.append(ground, title, body, key); frame.append(out, menu);
  const mix = (a, b, t) => a + (b - a) * t, still = matchMedia('(prefers-reduced-motion:reduce)');
  const W = { x: 0, v: 0, to: 0 }, H = { x: 0, v: 0, to: 0 }; let up = false, at = 0, last = 0, going = false;
  const spring = (o, k, c, dt) => { for (let n = Math.ceil(dt / .004), h = dt / n; n--;) { o.v += (k * (o.to - o.x) - c * o.v) * h; o.x += o.v * h; } if (Math.abs(o.to - o.x) < .0008 && Math.abs(o.v) < .01) { o.x = o.to; o.v = 0; } };
  const lay = () => { const cs = getComputedStyle(menu), n = k => parseFloat(cs.getPropertyValue(k)) || 0, F = frame.getBoundingClientRect(), side = F.width > F.height, sl = n('scroll-margin-left'), sb = n('scroll-margin-bottom'), dh = Math.min(340, F.height - 110), g = 8;
    const A = [sl + 10, F.height / 2 + 22 - dh / 2 - 36, 44, 44], P = side ? [sl + g, g, F.width / 2 - sl - g, F.height - 2 * g - sb] : [g, g + n('scroll-margin-top'), F.width - 2 * g, F.height / 2 - g];     // on its side, the left half; upright, the top half
    const w = W.x, h = H.x, st = menu.style; st.left = mix(A[0], P[0], w) + 'px'; st.width = mix(44, P[2], w) + 'px'; st.top = mix(A[1], P[1], h) + 'px'; st.height = mix(44, P[3], h) + 'px'; st.borderRadius = mix(12, 20, Math.min(1, w)) + 'px'; ground.style.opacity = Math.max(0, Math.min(1, w * 6)); title.style.opacity = Math.max(0, Math.min(1, (w - .35) * 3)); body.style.width = P[2] + 'px'; body.style.height = P[3] - 44 + 'px';
    const c = Math.max(0, Math.min(1.1, h)); for (const q of sq) { const [a, b] = q.d, o = mix(4.75, 3, c); q.style.width = mix(7.5, 9.4, c) + 'px'; q.style.height = mix(7.5, 1.5, c) + 'px'; q.style.borderRadius = mix(2.4, .75, Math.min(1, c)) + 'px'; q.style.transform = `translate(-50%,-50%) translate(${a * o}px,${b * o}px) rotate(${a * b * 45 * c}deg)`; } };
  const step2 = t => { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; at += dt; if (up) { W.to = 1; if (at > .18) H.to = 1; spring(W, 280, 30, dt); spring(H, 340, 26, dt); } else { H.to = 0; if (at > .12) W.to = 0; spring(H, 300, 34, dt); spring(W, 280, 30, dt); } lay(); going = !(W.x === W.to && H.x === H.to && W.to === (up ? 1 : 0) && H.to === W.to); if (going) requestAnimationFrame(step2); else if (!up) menu.classList.remove('moved'); };
  const pop = (on, now) => { if (on === up && !now) return; up = on; at = 0; menu.classList.toggle('open', on); out.classList.toggle('on', on); key.setAttribute('aria-expanded', on); key.setAttribute('aria-label', on ? 'Close the list of changes' : 'List of changes'); body.inert = !on; if (on) { menu.classList.add('moved'); body.append(scroll); scroll.scrollTop = 0; load(); }
    if (now || still.matches) { W.x = W.to = H.x = H.to = on ? 1 : 0; W.v = H.v = 0; lay(); if (!on) menu.classList.remove('moved'); return; } if (!going) { going = true; last = performance.now(); requestAnimationFrame(step2); } };
  let since = 0; key.onclick = () => { const t = performance.now(); if (t - since < 320) return; since = t; pop(!up); }; out.onclick = () => pop(false);      // a second tap of a double tap chooses nothing; a tap outside only closes
  addEventListener('keydown', e => { if (e.key === 'Escape' && up) { e.preventDefault(); pop(false); } });
  let was = tv(); new MutationObserver(() => { if (tv() === was) return; was = tv(); pop(false, true); open(false, true); lay(); }).observe(document.documentElement, { attributeFilter: ['class'] }); new ResizeObserver(lay).observe(frame); lay();

  // pull down from its top, slide right, or push on past its end: it follows the finger, and closes past a mark
  const pull = (sheet, shut_) => { let g = null; const settle = () => { sheet.style.transition = ''; sheet.style.translate = ''; };
  sheet.addEventListener('touchstart', e => { if (g) { settle(); g = null; return; } const t = e.touches[0]; if (sheet === menu && !up) return; g = { id: t.identifier, x: t.clientX, y: t.clientY, top: scroll.scrollTop <= 0, end: scroll.scrollTop >= scroll.scrollHeight - scroll.clientHeight - 1, mode: '', d: 0 }; }, { passive: true });
  sheet.addEventListener('touchmove', e => { if (!g) return; const t = [...e.touches].find(x => x.identifier === g.id); if (!t) return; const dx = t.clientX - g.x, dy = t.clientY - g.y; if (!g.mode) { if (Math.hypot(dx, dy) < 8) return; g.mode = dx > Math.abs(dy) ? 'side' : g.top && dy > 0 ? 'down' : g.end && dy < 0 ? 'past' : 'scroll'; }
    if (g.mode === 'scroll') return; if (e.cancelable) e.preventDefault(); else { g.mode = 'scroll'; settle(); return; } g.d = Math.max(0, g.mode === 'side' ? dx : g.mode === 'down' ? dy : -dy); sheet.style.transition = 'none'; sheet.style.translate = g.mode === 'side' ? `${g.d}px 0` : g.mode === 'down' ? `0 ${g.d * .7}px` : `0 ${-Math.min(48, g.d * .25)}px`; }, { passive: false });
  const end = e => { if (!g || ![...e.changedTouches].some(x => x.identifier === g.id)) return; const go = e.type === 'touchend' && g.mode && g.mode !== 'scroll' && g.d > (g.mode === 'past' ? 110 : 80); settle(); if (go) shut_(); g = null; };
  sheet.addEventListener('touchend', end); sheet.addEventListener('touchcancel', end); };
  pull(sheet, () => open(false)); pull(menu, () => { if (up) pop(false); });
}
}
