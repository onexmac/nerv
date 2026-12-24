// The loading screen's queen, spinning into a pawn and back (index.html). A worker draws it, so it turns evenly while the
// page is busy building the board; where a worker can't have the canvas, the page draws it itself
function makeSpin(cv, calm, up) {
  const cx = cv.getContext('2d'), INK = '#f3e9dc', K = cv.height / 100, one = self.OffscreenCanvas ? new OffscreenCanvas(cv.width, cv.height) : Object.assign(document.createElement('canvas'), {width: cv.width, height: cv.height}), o = one.getContext('2d');
  const sm = x => {x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10)};
  // The rulebook's two pieces (figurines.js), but as turned things: what is round looks the same however it turns, so
  // only her crown moves (solid, without the lines, as she is on the film), its points going round the ring they stand on. Face on they fall on the drawing's own five
  const PTS = [-90, -31, 0, 31, 90, 149, 180, 211].map(a => a * Math.PI / 180), BODY = 'M23 68h54l-3 6H26zM26 74h48l4 6H22zM20 80h60v9H20z';
  const PAWN = 'M39 42.5h22l-3 5.5H42zM42.5 48C42 61 35 71 28 80h44c-7-9-14-19-14.5-32zM22 80h56v9H22z';
  const p2 = s => new Path2D(s), body = p2(BODY), pawn = p2(PAWN);
  const solid = p => {o.fill(p); o.stroke(p)}, ball = (x, y, r) => {const p = new Path2D(); p.arc(x, y, r, 0, 7); solid(p)};
  const start = () => {o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, one.width, one.height); o.fillStyle = o.strokeStyle = INK; o.lineJoin = o.lineCap = 'round'; o.lineWidth = 3.6};
  // both stand on the line at 89, the middle of their foot; a lean turns them about it, and one is drawn as tall as the other
  // while they change places
  const stand = (lean, tall) => {o.setTransform(K, 0, 0, K, cv.width / 2, 89 * K); o.rotate(lean); o.scale(1, tall); o.translate(-50, -89)};
  const queen = (a, lean, tall, ring) => {start(); stand(lean, tall);
    const at = (f, r) => 50 + r * ring * Math.sin(f), up = f => Math.abs(Math.cos(f)), n = PTS.length;
    for (let i = 0; i < n; i++) {const f = PTS[i] + a, l = PTS[(i + n - 1) % n] - (i ? 0 : 2 * Math.PI), r = PTS[(i + 1) % n] + (i < n - 1 ? 0 : 2 * Math.PI), v = (l + PTS[i]) / 2 + a, w = (PTS[i] + r) / 2 + a, p = new Path2D();
      p.moveTo(at(f, 34), 29 - 13 * up(f)); p.lineTo(at(w, 25.8), 62.6 - 7.9 * up(w)); p.lineTo(at(w, 28), 68); p.lineTo(at(v, 28), 68); p.lineTo(at(v, 25.8), 62.6 - 7.9 * up(v)); p.closePath(); solid(p); ball(at(f, 35), 25 - 13 * up(f), 5)}
    solid(p2(`M${50 - 27 * ring} 62h${54 * ring}v6H${50 - 27 * ring}z`)); solid(body)};
  const pawnUp = (lean, tall) => {start(); stand(lean, tall); ball(50, 29, 11.5); solid(pawn)};
  // One frame is what a shutter open that long would have seen: the piece as it stood at many moments, laid over one
  // another. So the blur is the turning itself, and it is gone when the turning is
  const TURN = 1.5, STAY = [1.5, 1.1], OPEN = .05, ROUNDS = 3 * 2 * Math.PI, LEAN = .15;   // LEAN: how far she rocks, twice the first try's (Marcos, 23 Dec: "let's make the Queen shake a bit more")
  const shot = (t, back) => {   // t: seconds into a turn; back: the pawn going up into the queen
    // a moment every 3 degrees or so
    const moving = t > 0 && t < TURN, N = moving && !calm ? Math.max(2, Math.ceil(ROUNDS * (sm(t / TURN) - sm(Math.max(0, t - OPEN) / TURN)) / .05)) : 1; cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, cv.width, cv.height); cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {const s = Math.min(TURN, Math.max(0, t - (N > 1 ? OPEN * i / (N - 1) : 0))) / TURN, e = sm(s), m0 = sm((s - .39) / .22), m = back ? 1 - m0 : m0;
      const a = calm ? 0 : ROUNDS * e, lean = calm ? 0 : LEAN * Math.sin(Math.PI * s) * Math.sin(a), H = 82 - 8 * m;   // it rocks on its foot as it goes round, like a top
      if (m < 1) {queen(a, lean, H / 82, 1 - .5 * m); cx.globalAlpha = (1 - m) / N; cx.drawImage(one, 0, 0)}
      if (m > 0) {pawnUp(lean, H / 74); cx.globalAlpha = m / N; cx.drawImage(one, 0, 0)}}
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-in'; cx.fillStyle = INK; cx.fillRect(0, 0, cv.width, cv.height);   // many thin layers round off to a yellower white: only their cover is kept
  };
  let id = 0, timer = 0, back = false; shot(0, false);
  const turn = () => {let t0 = 0; const step = now => {t0 ||= now; const t = (now - t0) / 1000; shot(Math.min(t, TURN), back); if (t < TURN) id = requestAnimationFrame(step); else {back = !back; if (!back) up?.(); rest()}}; id = requestAnimationFrame(step)};
  const rest = () => {timer = setTimeout(turn, 1000 * STAY[back ? 1 : 0])};
  return {shot, TURN, start: () => {cancelAnimationFrame(id); clearTimeout(timer); back = false; shot(0, false); rest()}, stop: () => {cancelAnimationFrame(id); clearTimeout(timer)}, rest: () => {cancelAnimationFrame(id); clearTimeout(timer); back = false; shot(0, false)}};
}

if (typeof document === 'undefined') {let spin; onmessage = e => {if (e.data.canvas) spin = makeSpin(e.data.canvas, e.data.calm, () => postMessage('queen')); else spin[e.data]()}}
