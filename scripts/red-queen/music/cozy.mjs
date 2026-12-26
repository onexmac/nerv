// How cheerful each song is, against the mark (press.mjs, "cozy"): node cozy.mjs
//   pulse: beats a minute · tune: its notes a second · top, mid: the lead's highest and middle note · drums: how hard they hit, a second · band: its notes a second
//   cheer: all of it in one number, as written and as the band is turned down to (the mark is press's MARK)
process.argv[2]??='x';process.argv[3]??='x';const {SCORE}=await import('./score.mjs'),P=await import('./press.mjs');
const N=['c','c#','d','d#','e','f','f#','g','g#','a','a#','b'],nm=m=>N[m%12]+(m/12-1|0);let bad=0;
for(const S of SCORE){const q=P.measure(S),g=P.measure(S,P.under(S,S.prog,1));if(g.cheer>P.MARK+.005)bad++;
 console.log(S.set.padEnd(7),S.id.padEnd(8),'pulse',q.pulse.toFixed(0).padStart(3),'tune',q.tune.toFixed(1),'top',nm(q.top).padEnd(3),'mid',nm(q.mid).padEnd(3),'drums',q.drums.toFixed(0).padStart(3),'band',q.band.toFixed(1).padStart(4),'cheer',q.cheer.toFixed(2),'->',g.cheer.toFixed(2),g.cheer>P.MARK+.005?'  OVER':'')}
console.log(bad?bad+' over the mark of '+P.MARK:'all within the mark of '+P.MARK);
