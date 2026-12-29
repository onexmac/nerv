// name|1. a4 d6 2. b4 ...  →  name|28-20 7-15 ...   (the board's own numbering), by the app's own rules and notation
import {initial, legal, play} from '/home/user/nerv/public/kit/red-queen/tall-rules.js';
import {note} from '/home/user/nerv/public/kit/red-queen/review.js';
import fs from 'node:fs';
const PR = {n: 2, b: 3, r: 4, q: 5};
for (const l of fs.readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const [name, line] = l.split('|'); let S = initial(); const out = [];
  for (const tok of line.trim().split(/\s+/)) {if (/^\d+\.+$/.test(tok)) continue; const want = tok.replace(/[+#?!]/g, '');
    const m = legal(S).find(x => note(S, x).replace(/[+#?!]/g, '') === want); if (!m) {console.error('no move', name, tok, legal(S).map(x => note(S, x)).join(' ')); process.exit(1)}
    out.push(m.from + '-' + m.to + (m.promo ? '-' + (PR[String(m.promo).toLowerCase()] || m.promo) : '')); S = play(S, m)}
  console.log(name + '|' + out.join(' '));
}
