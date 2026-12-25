// Red Queen's music, judged without a speaker: node scripts/red-queen/music/judge.mjs [sound.js] [from] [to]
// Plays every puzzle's song with moves, black's replies, wins and losses over it, writes down every note, and counts the
// ones that fight the song: a half step rubbing against it for a tenth of a second or more, and a note off the clock
// (its thirty-seconds). Run it after any change to sound.js (Marcos, 25 Dec: "they need to play together").
import fs from 'node:fs';import vm from 'node:vm';
export function rig(file,seed=1){
 let src=fs.readFileSync(file,'utf8').replace(/^export (const|function|let)/gm,'$1').replace(/^import .*$/gm,'');
 const INS=['piano','flute','celesta','pluck','shush','clack','timpani','fiddle','harp','whistle','horn'];
 for(const n of INS)src=src.replace(new RegExp(`^function ${n}\\(`,'m'),`function ${n}(...a){__rec('${n}',a);} function __${n}(`);
 src=src.replace(/^function hiss\(/m,'function hiss(){} function __hiss(');
 let s=seed;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const P=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
 const node=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='connect'?(x=>x):k==='start'||k==='stop'?()=>{}:(o[k]=P()),set:(o,k,v)=>(o[k]=v,true)});
 class AC{constructor(){this.currentTime=0;this.state='running';this.sampleRate=8000;this.destination={}}createBuffer(){return{getChannelData:()=>new Float32Array(8)}}}
 for(const k of ['DynamicsCompressor','Convolver','Gain','BiquadFilter','Oscillator','BufferSource','StereoPanner','Delay'])AC.prototype['create'+k]=node;
 const notes=[];let tick=null;const M={};for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=rnd;
 const w={AudioContext:AC},g={window:w,Math:M,localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},hidden:false},addEventListener(){},setInterval:f=>(tick=f,1),clearInterval(){},console,
  __rec:(n,a)=>notes.push({n,t:a[0],m:a[1],a})};
 vm.createContext(g);
 vm.runInContext(src+`;globalThis.__x={get ctx(){return ctx},get musBus(){return musBus},get fxBus(){return fxBus},get song(){return song},get S16(){return S16},get step(){return step},get stepT(){return stepT},get bar(){return bar},chordAt,get bar0(){return typeof bar0==='undefined'?null:bar0},fan:()=>typeof lastFan==='undefined'?null:lastFan,makeSong,wake,setSong,setScene,mood,down,kick,pick,hold,brush,back,undo,fanfare,resign,promote,gather,key,rise,slam,FAN:typeof FANFARES==='undefined'?null:FANFARES,E:()=>Ev,energy:v=>{E=Ev=v}}`,g);
 const x=g.__x;x.wake();
 const run=sec=>{const end=x.ctx.currentTime+sec;while(x.ctx.currentTime<end){x.ctx.currentTime+=.025;tick()}};
 // a note as {n, t, m, dur, vel, mus}
 const norm=()=>notes.map(({n,t,m,a})=>{let dur,vel,bus=a[4];if(n==='piano'){vel=a[2];dur=a[3]}else if(n==='flute'||n==='whistle'||n==='fiddle'||n==='horn'){dur=a[2];vel=a[3]}else if(n==='celesta'){vel=a[2];dur=a[3]??1.1}else if(n==='pluck'||n==='harp'){vel=a[2];bus=a[3];dur=a[4]??.35}else if(n==='shush'){vel=a[2];dur=a[3]}else{vel=a[2];dur=.1}return{n,t,m,dur,vel,mus:bus===x.musBus}});
 return{x,run,notes,norm};
}
const pct = (a, b) => (b ? a / b * 100 : 0).toFixed(1) + '%', rub = (a, b) => {const d = Math.abs(a - b); return d < 26 && (d % 12 === 1 || d % 12 === 11)};
const RINGS = ['flute', 'whistle', 'fiddle', 'horn'], held = n => RINGS.includes(n.n) ? n.dur : Math.min(n.dur, .5);
const over = (a, b) => Math.min(a.t + held(a), b.t + held(b)) - Math.max(a.t, b.t);
const PITCHED = n => !['timpani', 'shush'].includes(n.n);
// what is played over the song, one after another: each event, and how long to wait after it
const SCRIPT = [['move', .7], ['reply', 1.2], ['take', .8], ['replyTake', 1.5], ['move', .4], ['move', 1.1], ['rise', 1.6], ['tense'], ['move', .8], ['reply', 1.4], ['undo', 1.1], ['away'], ['move', .7], ['replyTake', 1.7], ['calm'], ['take', 1.6], ['promote', 2.2], ['move', .7], ['reply', 2.4], ['gather', 1.6]];
const DO = {move: x => x.down(false, .12), reply: x => x.down(true, .1), take: x => {x.down(false); x.kick(.12)}, replyTake: x => {x.down(true, .25); x.kick(.35)}, rise: x => x.rise(), undo: x => x.undo(), promote: x => x.promote(.78), gather: x => x.gather(),
  tense: x => x.mood({tense: true}), away: x => x.mood({away: true}), calm: x => x.mood()};
export function judge(file, from, to) {
  const T = {by: {}, wins: 0, winRubs: 0, sighs: 0, sighRubs: 0, names: {}, band: {n: 0, bad: 0}};
  for (let i = from; i < to; i++) {
    let r = rig(file, i + 1), x = r.x, seen = new Map(), last = 0, kind = ''; x.setScene('play'); x.setSong(i); r.run(1.2);
    for (const [what, wait] of SCRIPT) {
      if (wait) kind = what; DO[what](x);
      for (let q = 0; q < (wait || 0); q += .025) {r.run(.02); for (; last < r.notes.length; last++) {const z = r.notes[last], st = (z.t - x.stepT) / x.S16; seen.set(z, [kind, Math.abs(st * 2 - Math.round(st * 2)) < .12])}}
    }
    const N = r.norm(), so = N.filter(n => n.mus && PITCHED(n));
    N.forEach((m, j) => {
      const q = seen.get(r.notes[j]); if (!q || !PITCHED(m) || m.vel < .07) return;
      if (m.mus) {T.band.n++; if (so.some(o => o !== m && rub(m.m, o.m) && over(m, o) > .1)) T.band.bad++; return}
      const B = T.by[q[0]] ??= {n: 0, rub: 0, off: 0}; B.n++; if (!q[1]) B.off++; if (so.some(o => rub(m.m, o.m) && over(m, o) > .1)) B.rub++;
    });
    for (const what of ['fanfare', 'resign']) {
      r = rig(file, i + 3); x = r.x; x.setScene('play'); x.setSong(i); r.run(2); x.down(false, .1); r.run(1.1 + i % 7 * .13); const a = x.ctx.currentTime; x[what](); r.run(3.5);
      const n = r.norm().filter(z => z.t >= a && z.vel > .05 && PITCHED(z) && z.n !== 'celesta' && z.n !== 'clack'), bad = n.some(m => !m.mus && n.some(o => o.mus && rub(m.m, o.m) && over(m, o) > .1));
      if (what === 'fanfare') {T.wins++; if (bad) T.winRubs++; const f = x.fan?.(); if (f) T.names[f] = (T.names[f] || 0) + 1} else {T.sighs++; if (bad) T.sighRubs++}
    }
  }
  return T;
}
if (process.argv[1]?.endsWith('judge.mjs')) {
  const file = process.argv[2] || new URL('../../../public/kit/red-queen/sound.js', import.meta.url).pathname, T = judge(file, +(process.argv[3] || 0), +(process.argv[4] || 280));
  for (const [k, b] of Object.entries(T.by)) console.log(k.padEnd(10), String(b.n).padStart(6), 'notes  rub', pct(b.rub, b.n).padStart(6), ' off the clock', pct(b.off, b.n).padStart(6));
  console.log(`the band itself rubs ${pct(T.band.bad, T.band.n)} of ${T.band.n}; wins rubbing ${T.winRubs} of ${T.wins}, losses ${T.sighRubs} of ${T.sighs}`, Object.keys(T.names).length + ' fanfares heard');
}
