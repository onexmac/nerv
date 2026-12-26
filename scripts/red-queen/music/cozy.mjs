// How cheerful each song is, against the mark (press.mjs, "cozy"): node cozy.mjs
//   pulse: beats a minute · tune: its notes a second · top, mid: the lead's highest and middle note · drums: how hard they hit, a second · band: its notes a second
//   cheer: all of it in one number, as written and as the band is turned down to (the mark is press's MARK)
process.argv[2]??='x';process.argv[3]??='x';const {SCORE}=await import('./score.mjs'),P=await import('./press.mjs');
const N=['c','c#','d','d#','e','f','f#','g','g#','a','a#','b'],nm=m=>N[m%12]+(m/12-1|0);let bad=0;
for(const S of SCORE){const q=P.measure(S),g=P.measure(S,P.under(S,S.prog,1));if(g.cheer>P.MARK+.005)bad++;
 console.log(S.set.padEnd(7),S.id.padEnd(8),'pulse',q.pulse.toFixed(0).padStart(3),'tune',q.tune.toFixed(1),'top',nm(q.top).padEnd(3),'mid',nm(q.mid).padEnd(3),'drums',q.drums.toFixed(0).padStart(3),'band',q.band.toFixed(1).padStart(4),'cheer',q.cheer.toFixed(2),'->',g.cheer.toFixed(2),g.cheer>P.MARK+.005?'  OVER':'')}
console.log(bad?bad+' over the mark of '+P.MARK:'all within the mark of '+P.MARK);
// and the sets that play another's songs higher or lower, and that much quicker or slower (sound.js, WAYS): the most cheerful song each comes to
const W=/const WAYS = (\[[\s\S]*?\]);/.exec((await import('node:fs')).readFileSync(new URL('../../../public/kit/red-queen/sound.js',import.meta.url),'utf8'))[1].replace(/\/\/.*/g,'').replaceAll("'",'"');
JSON.parse(W).forEach(([id,up],i)=>{if(!up)return;const l=SCORE.filter(s=>s.set===id).map(s=>{const T={...s,bpm:s.bpm*2**(up/12),key:s.key+up};return [P.measure(T,P.under(s,s.prog,1).map(e=>e)).cheer,s.id]}).sort((a,b)=>b[0]-a[0])[0];
 console.log('set',String(i).padStart(2),id.padEnd(12),(up>0?'+':'')+up,'semitones, at most',l[0].toFixed(2),l[1],l[0]>P.MARK+.005?'  OVER':'')});
