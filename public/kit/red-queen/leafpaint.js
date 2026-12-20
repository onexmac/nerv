// A leaf of the rulebook, painted once (Hunny's snap.ts, made for this book's own print). The turning sheet
// (curl.js, Hunny's curl.ts) carries the leaving page as a picture, and the picture has to lie exactly on the page it
// replaces, so swapping one for the other shows nothing. It is painted from the browser's own layout: every box where
// the DOM has it (its paper, its rules, its hatching), every drawing (the figurines, the arrow, the queen) from its
// own SVG with the page's inks put in, and the words a word at a time where the DOM set them, in their computed type.
// What it cannot paint at once (a drawing not yet decoded) it fetches, and says so: paintLeaf answers false.

const imgs = new Map();   // src → {im, ok, p}
function img(src) {
  let e = imgs.get(src);
  if (!e) {
    const im = new Image(); e = {im, ok: false};
    e.p = new Promise(r => {im.onload = () => {e.ok = true; r()}; im.onerror = () => r()});
    im.decoding = 'async'; im.src = src; imgs.set(src, e);
    if (imgs.size > 400) imgs.delete(imgs.keys().next().value);
  }
  return e;
}

const SVGNS = 'http://www.w3.org/2000/svg';
const PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'fill-opacity', 'stroke-opacity'];
// an inline SVG as a picture: its CSS put on its own elements, the page's inks for its var()s, drawn at device size
function svgSrc(svg, w, h, dpr) {
  const c = svg.cloneNode(true), a = [svg, ...svg.querySelectorAll('*')], b = [c, ...c.querySelectorAll('*')];
  a.forEach((el, i) => {
    const st = getComputedStyle(el), o = b[i];
    for (const p of PROPS) {const v = st.getPropertyValue(p); if (v) o.style.setProperty(p, v)}
    for (const at of [...o.attributes]) if (/var\(/.test(at.value)) o.setAttribute(at.name, at.value.replace(/var\((--[\w-]+)\)/g, (_, v) => st.getPropertyValue(v).trim() || '#000'));
  });
  // a halo the page draws round a piece (its drop-shadow in the paper), drawn into the picture as a wider outline
  const sh = /drop-shadow\([^)]*?(rgba?\([^)]*\)|#\w+)[^)]*?([\d.]+)px\)/.exec(getComputedStyle(svg).filter || '');
  const g = c.querySelector('g');
  if (sh && g) {
    const vb = svg.viewBox?.baseVal, k = vb && vb.width ? vb.width / w : 1, halo = g.cloneNode(true);
    halo.removeAttribute('style');
    halo.setAttribute('fill', sh[1]); halo.setAttribute('stroke', sh[1]); halo.setAttribute('stroke-width', String(3.6 + 2.6 * +sh[2] * k)); halo.setAttribute('stroke-linejoin', 'round');
    c.insertBefore(halo, g);
  }
  c.removeAttribute('class'); c.removeAttribute('style');
  c.setAttribute('xmlns', SVGNS); c.setAttribute('width', Math.max(1, Math.round(w * dpr))); c.setAttribute('height', Math.max(1, Math.round(h * dpr)));
  c.style.overflow = 'visible';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(c.outerHTML);
}

// a url() as the browser gives it back: quoted when it holds brackets of its own (the felt's filter)
const cssUrl = v => {const m = /url\((?:"((?:[^"\\]|\\.)*)"|'([^']*)'|([^)]*))\)/.exec(v || ''); return m ? (m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1') : undefined};
const alphaOf = c => {const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c); return m ? +m[1] : c === 'transparent' ? 0 : 1};

/** Paint the leaf's face into `cv` at `dpr`, with the paper's grain tile under it. False if a drawing it needs is
 *  still coming (it is fetched: call again once `ready(face)` settles). */
export function paintLeaf(face, cv, dpr, grain) {
  const R = face.getBoundingClientRect(), W = R.width, H = R.height;
  const want = [], styles = new Map();
  const cs = el => {let s = styles.get(el); if (!s) styles.set(el, s = getComputedStyle(el)); return s};
  // first, every picture it will need, decoded
  const walk0 = el => {
    for (const c of el.children) {
      const st = cs(c); if (st.display === 'none') continue;
      if (c instanceof SVGSVGElement) {const r = c.getBoundingClientRect(); if (r.width && r.height) want.push([c, svgSrc(c, r.width, r.height, dpr)]); continue}
      const m = cssUrl(st.maskImage || st.webkitMaskImage); if (m) want.push([c, m]);
      const u = cssUrl(st.backgroundImage); if (u) want.push([c, u]);
      if (c.classList.contains('rb-board')) {const f = cssUrl(getComputedStyle(c, '::after').backgroundImage); if (f) want.push([c, f])}
      walk0(c);
    }
  };
  walk0(face);
  const pics = new Map(); let missing = false;
  for (const [el, src] of want) {const e = img(src); if (!e.ok) missing = true; else (pics.get(el) || pics.set(el, []).get(el)).push(e.im)}
  // and the faces its words are set in, loaded (a page painted in a fallback face turns as another page)
  const fonts = document.fonts && document.fonts.status !== 'loaded';
  face._wait = missing || fonts ? Promise.all([...want.map(([, s]) => img(s).p), fonts && document.fonts.ready]) : null;
  if (missing || fonts) return false;

  const Wd = Math.round(W * dpr), Hd = Math.round(H * dpr);
  if (cv.width !== Wd) cv.width = Wd; if (cv.height !== Hd) cv.height = Hd;
  const ctx = cv.getContext('2d', {alpha: false});
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const fst = cs(face);
  ctx.fillStyle = fst.backgroundColor; ctx.fillRect(0, 0, Wd, Hd);
  if (grain) {ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, Wd, Hd)}
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // the shade at the head of the leaf, by the binding
  const sh = ctx.createLinearGradient(0, 0, 0, 14); sh.addColorStop(0, 'rgba(0,0,0,.078)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh; ctx.fillRect(0, 0, W, 14);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const ox = -R.left, oy = -R.top, range = document.createRange(), faces = new Map();
  const spaced = 'letterSpacing' in ctx;
  const faceOf = st => {
    const font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    let f = faces.get(font);
    if (!f) {ctx.font = font; const m = ctx.measureText('Hg'); f = {font, asc: m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent, desc: m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent}; faces.set(font, f)}
    return f;
  };
  const cased = (s, tt) => tt === 'uppercase' ? s.toUpperCase() : tt === 'lowercase' ? s.toLowerCase() : s;
  const rect = el => {const r = el.getBoundingClientRect(); return {x: r.left + ox, y: r.top + oy, w: r.width, h: r.height}};

  function text(node, st, a) {
    if (st.visibility === 'hidden' || !node.data.trim()) return;
    const f = faceOf(st), ls = parseFloat(st.letterSpacing) || 0, tt = st.textTransform, re = /\S+/g;
    ctx.font = f.font; ctx.fillStyle = st.color; ctx.globalAlpha = a;
    if (spaced) ctx.letterSpacing = ls + 'px';
    let m;
    while ((m = re.exec(node.data))) {
      // a word in one box, or broken over lines: then letter by letter
      range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
      const rs = [...range.getClientRects()].filter(r => r.width > .01);
      const put = (s, r) => {
        const A = Math.round(f.asc), y = r.top + oy + (r.height - (A + Math.round(f.desc))) / 2 + A;
        if (spaced || !ls) ctx.fillText(s, r.left + ox, y);
        else {let x = r.left + ox; for (const ch of s) {ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + ls}}
      };
      // a word in one box, unless its type is tracked: that is set a letter at a time where the page put each letter, not
      // by the canvas's own spacing (Safari's is not the page's, and without it the letters lose their kerning)
      if (rs.length === 1 && !ls) {put(cased(m[0], tt), rs[0]); continue}
      // (a word hyphenated over a line: the hyphen the browser adds is no letter of the text, so it is drawn where the
      // line breaks)
      let last = null;
      for (let i = 0; i < m[0].length; i++) {
        range.setStart(node, m.index + i); range.setEnd(node, m.index + i + 1);
        const r = range.getClientRects()[0]; if (!r) continue;
        if (last && r.top > last.bottom - 2 && st.hyphens === 'auto' && /\w/.test(m[0][i - 1])) put('-', {left: last.right, top: last.top, height: last.height});
        put(cased(m[0][i], tt), r); last = r;
      }
    }
    if (spaced) ctx.letterSpacing = '0px';
  }
  // a repeating linear gradient in two stops, ink and nothing: the hatching of a dark square, laid as the browser lays it
  function hatch(r, bg, a) {
    const ang = /repeating-linear-gradient\((-?[\d.]+)deg/.exec(bg), stops = [...bg.matchAll(/(rgba?\([^)]*\)|#\w+|transparent)\s+(-?[\d.]+)px/g)];
    if (!ang || stops.length < 2) return;
    const ink = stops[0][1], cut = stops.find(x => x[1] !== ink);
    const th = +ang[1] * Math.PI / 180, dx = Math.sin(th), dy = -Math.cos(th), L = Math.abs(r.w * dx) + Math.abs(r.h * dy);
    // the browser lays a hairline stripe on whole device pixels: so does the picture
    const lw = Math.max(1, Math.round((cut ? +cut[2] : +stops[1][2]) * dpr)) / dpr, P = +stops[stops.length - 1][2], g = [0, 0, ink];
    if (!(P > 0)) return;
    const sx = r.x + r.w / 2 - dx * L / 2, sy = r.y + r.h / 2 - dy * L / 2, nx = -dy, ny = dx, big = r.w + r.h;
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    ctx.fillStyle = g[2]; ctx.globalAlpha = a; ctx.beginPath();
    for (let t = 0; t < L + P; t += P) {
      const x0 = sx + dx * t, y0 = sy + dy * t, x1 = x0 + dx * lw, y1 = y0 + dy * lw;
      ctx.moveTo(x0 - nx * big, y0 - ny * big); ctx.lineTo(x0 + nx * big, y0 + ny * big); ctx.lineTo(x1 + nx * big, y1 + ny * big); ctx.lineTo(x1 - nx * big, y1 - ny * big); ctx.closePath();
    }
    ctx.fill(); ctx.restore();
  }
  function borders(r, st, a) {
    for (const [side, x0, y0, x1, y1, inX, inY] of [['Top', r.x, r.y, r.x + r.w, r.y, 0, 1], ['Bottom', r.x, r.y + r.h, r.x + r.w, r.y + r.h, 0, -1], ['Left', r.x, r.y, r.x, r.y + r.h, 1, 0], ['Right', r.x + r.w, r.y, r.x + r.w, r.y + r.h, -1, 0]]) {
      const w = parseFloat(st['border' + side + 'Width']) || 0, s = st['border' + side + 'Style'], c = st['border' + side + 'Color'];
      if (!w || s === 'none' || s === 'hidden' || !alphaOf(c)) continue;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.setLineDash(s === 'dotted' ? [w, w] : s === 'dashed' ? [w * 3, w * 2] : []);
      ctx.beginPath(); ctx.moveTo(x0 + inX * w / 2, y0 + inY * w / 2); ctx.lineTo(x1 + inX * w / 2, y1 + inY * w / 2); ctx.stroke(); ctx.restore();
    }
  }
  function walk(el, a) {
    for (const c of el.childNodes) {
      if (c.nodeType === 3) {text(c, cs(el), a); continue}
      if (c.nodeType !== 1) continue;
      const st = cs(c); if (st.display === 'none') continue;
      const ca = a * (parseFloat(st.opacity) || 0); if (!ca) continue;
      const r = rect(c), pic = pics.get(c);
      if (c instanceof SVGSVGElement) {if (pic && st.visibility !== 'hidden') {ctx.globalAlpha = ca; ctx.drawImage(pic[0], r.x, r.y, r.w, r.h)} continue}
      if (st.visibility !== 'hidden') {
        if (cssUrl(st.maskImage || st.webkitMaskImage) && pic) {
          // a shape cut from its colour (the queen on the title leaf): the drawing, contained and centred, in that colour
          const im = pic[0], k = Math.min(r.w / im.naturalWidth, r.h / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
          const t = document.createElement('canvas'); t.width = Math.ceil(w * dpr); t.height = Math.ceil(h * dpr);
          const x = t.getContext('2d'); x.drawImage(im, 0, 0, t.width, t.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = st.backgroundColor; x.fillRect(0, 0, t.width, t.height);
          ctx.globalAlpha = ca; ctx.drawImage(t, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
        } else {
          if (alphaOf(st.backgroundColor) && c !== face) {ctx.globalAlpha = ca; ctx.fillStyle = st.backgroundColor; ctx.fillRect(r.x, r.y, r.w, r.h)}
          if (/repeating-linear-gradient/.test(st.backgroundImage)) hatch(r, st.backgroundImage, ca);
          else if (pic && cssUrl(st.backgroundImage)) {
            // a tiled picture (the squiggle under a part's title), at its background size, from its left, centred
            const im = pic[0], [bw, bh] = st.backgroundSize.split(' ').map(parseFloat);
            ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.globalAlpha = ca;
            for (let x = r.x; x < r.x + r.w; x += bw) ctx.drawImage(im, x, r.y + (r.h - bh) / 2, bw, bh);
            ctx.restore();
          }
          borders(r, st, ca);
        }
      }
      walk(c, ca);
      // the felt pressed into the printed board (its ::after): the tooth of the paper, multiplied in
      if (c.classList.contains('rb-board') && pic) {
        const s = getComputedStyle(c, '::after'), im = pic[pic.length - 1], bw = parseFloat(s.backgroundSize) || 180;
        ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.globalAlpha = ca * (parseFloat(s.opacity) || 0); ctx.globalCompositeOperation = 'multiply';
        for (let y = r.y; y < r.y + r.h; y += bw) for (let x = r.x; x < r.x + r.w; x += bw) ctx.drawImage(im, x, y, bw, bw);
        ctx.restore();
      }
      // the ink cross in a ticked box (drawn by the page as its ::after)
      if (c.classList.contains('rb-box') && c.closest('[aria-pressed="true"]')) {
        const s = getComputedStyle(c, '::after'), x = r.x - 2, y = r.y - 5, w = 15;
        ctx.save(); ctx.globalAlpha = ca; ctx.strokeStyle = [...s.backgroundImage.matchAll(/rgba?\([^)]*\)/g)].map(m => m[0]).find(c => alphaOf(c)) || '#b4231b'; ctx.lineWidth = w * .12 * Math.SQRT2 / 1.4; ctx.lineCap = 'butt';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + w); ctx.moveTo(x + w, y); ctx.lineTo(x, y + w); ctx.stroke(); ctx.restore();
      }
    }
  }
  walk(face, 1);
  ctx.globalAlpha = 1;
  return true;
}

/** Once the drawings a failed paint asked for are in. */
export const ready = face => face._wait || Promise.resolve();
