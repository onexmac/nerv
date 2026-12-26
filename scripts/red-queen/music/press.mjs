// Records the songs of score.mjs: node press.mjs <samples dir> <out dir> [ids, by commas]
//   <id>.mp3    a click, then the band of every scene, each with its ring; then, whole, the ending of a won puzzle and the sigh of a lost one
//   <id>-l.mp3  a click, then the singer of every scene, at the same places; then the short things: the way into a scene, the way out of each
//               instrument, black's low line and the drums a block or a capture bring, a bar or a beat at a time
//   <id>.json   where everything is (list.mjs gathers them into songs/index.js)
// The players are MuseScore General's (MIT), whole: every note from its own recording, soft and loud ones apart. The tunes are the score's; what
// is here is how each band plays: four grooves that share nothing.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {SCORE} from './score.mjs';
const [FROM,OUT,ids]=[path.resolve(process.argv[2]??'.'),path.resolve(process.argv[3]??'.'),process.argv[4]?.split(',')];
const J=path.join(FROM,'jean/package/'),SR=44100,R=32000;let Synth,Loader,IDX;
const bank=p=>{const b=fs.readFileSync(J+IDX.files[p==='d'?IDX.drums:IDX.programs[p]].path);return Loader.fromArrayBuffer(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
// ABC to [at, length, pitch], in eighths
export function abc(s,where=''){const out=[];let x=0;for(const t of s.trim().split(/\s+/)){const q=/^([_^]?)([A-Ga-gz])([',]*)(\d*)(\/?)$/.exec(t);if(!q)throw Error(`${where}: ${t}`);const l=+(q[4]||1)/(q[5]?2:1);if(q[2]!=='z'){let m=60+PC[q[2].toUpperCase()]+(q[2]>='a'?12:0)+(q[1]==='^'?1:q[1]==='_'?-1:0);for(const c of q[3])m+=c==="'"?12:-12;out.push([x,l,m])}x+=l}return {out,x}}
const KIND={'':[0,4,7],m:[0,3,7],M7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10],m6:[0,3,7,9],'6':[0,4,7,9]};
export const pcs=(c,key=0)=>{const q=/^([A-G])(b?)(.*)$/.exec(c);return KIND[q[3]].map(i=>((PC[q[1]]-(q[2]?1:0)+i+key)%12+12)%12)};
const from=(ps,lo,n)=>{const o=[];for(let m=lo;o.length<n;m++)if(ps.includes(m%12))o.push(m);return o},near=(ps,m)=>{for(let d=0;;d++)for(const x of [m-d,m+d])if(ps.includes(x%12))return x},root=(ps,lo)=>{let m=lo;while(m%12!==ps[0])m++;return m};
const bars=(s,m,where)=>s.split('|').map((b,i)=>{const {out,x}=abc(b,where);if(Math.abs(x-m)>1e-6)throw Error(`${where} bar ${i+1} "${b}": ${x} eighths, not ${m}`);return out});
// ---- the four bands. Each lays a bar: put(who, at, length, pitch, how hard), d(drum, at, how hard). lv 0 a few, 1 the band, 2 everybody; thin: room for a low or a plucked singer
const BAND={
 waltz:{desk:{keys:[0,60,.12],bass:[32,66,0],harp:[46,54,-.35],horn:[60,44,-.2],bells:[9,40,.4],clar:[71,58,-.3]},
  bar(put,d,{c,next,i,lv,key}){const ch=from(c,57,3),r=root(c,36+(key>4?0:3));put('keys',0,1.9,r+12,lv*4);for(const b of [2,4])ch.forEach((m,k)=>put('keys',b+k*.03,1.1,m,-12+lv*4-(b===4?4:0)));
   if(lv){put('bass',0,4.4,r,0);if(i%2)put('bass',4,1.6,near(next,r+1),-10);from(c,60,6).forEach((m,k)=>put('harp',k,k<4?1.4:6-k,m,-6+lv*4));if(i%4===0)d(81,0,34)}
   if(lv===2){ch.forEach(m=>put('horn',0,5.8,m-(m>62?12:0),0));d(54,2,24);d(54,4,18);d(82,1,20);d(82,3,24);d(82,5,20)}}},
 jig:{desk:{strum:[25,66,.3],drone:[21,40,-.35],bass:[32,84,0],whis:[72,50,-.3],bells:[9,40,.4],pipe:[40,0,0]},
  bar(put,d,{c,i,lv,thin}){const r=root(c,38),ch=from(c,55,4);if(!thin)for(const [b,v,up] of [[0,0,0],[2,-14,1],[3,-4,0],[5,-14,1]])(up?[...ch].reverse():ch).slice(0,up?3:4).forEach((m,k)=>put('strum',b+k*.06,b%3?.8:1.7,m,v+lv*4));
   put('bass',0,2.6,r,thin?-10:0);if(lv||thin)put('bass',3,2.2,r+7>46?r-5:r+7,thin?-18:-8);if(lv||thin)from(c,57,3).slice(0,2).forEach(m=>put('drone',0,5.9,m,thin?-6:lv*5));
   if(lv){d(64,0,62);d(63,2,30);d(63,3,46);d(63,5,34);d(70,1,24);d(70,4,24)}else if(thin&&i%2)d(63,3,26);if(lv===2){d(54,3,44);d(54,5,24);d(41,0,56);if(i===7){d(43,3,60);d(43,4,66);d(41,5,72)}}}},
 bounce:{desk:{mar:[12,84,.35],pizz:[45,86,0],xyl:[13,62,-.4],brass:[61,52,-.2],bells:[9,46,.4],tpt:[56,60,-.25]},
  bar(put,d,{c,i,lv,thin}){const r=root(c,43),ch=from(c,62,4);[[1,0],[1.5,1],[3,2],[4.5,1],[5,0],[6,2],[7,1],[7.5,3]].forEach(([b,k])=>{if(!thin||b<4)put('mar',b,.6,ch[k]-(thin?0:0),-8+lv*4)});
   if(!thin){put('pizz',0,.8,r,0);put('pizz',2,.6,r+12,-14);put('pizz',3,.6,r+7,-10);put('pizz',4,.8,r,-4);put('pizz',6,.7,r+7,-8)}
   if(lv){for(let b=0;b<8;b+=.5)if(b%1||b%2)d(82,b,b%1?14:26);d(76,2,40);d(77,6,40);d(36,0,52);d(36,4.5,40)}else d(76,2,26);
   if(lv===2){ch.slice(0,3).forEach(m=>{put('brass',0,1.2,m,4);put('brass',3,.6,m,0);put('brass',4.5,1.2,m,2)});d(38,2,50);d(38,6,54);if(i===0)d(49,0,46);if(i===7)for(const [k,b] of [6,6.5,7,7.5].entries())d(38,b,40+k*8)}}},
 swing:{desk:{keys:[4,62,.15],bass:[32,92,0],pad:[52,0,0],vib:[11,54,.35],bells:[9,38,.4],bone:[57,46,-.3]},
  bar(put,d,{c,next,i,lv}){const r=root(c,37),ch=from([c[1],c[3],c[2]],56,4),n=root(next,37);(i%2?[[1,2.6],[4,1.4]]:[[0,2.6],[3,1.2]]).forEach(([b,l])=>ch.slice(0,3).forEach((m,k)=>put('keys',b+k*.03,l,m,lv*3-(b?6:0))));
   if(lv){const w=[r,near(c,r+4),near([c[2]],r+7),n>r?n-1:n+1];w.forEach((m,k)=>put('bass',k*2,1.8,m,k?-6:0))}else {put('bass',0,3.6,r,-8);put('bass',4,3.2,near([c[2]],r+6),-14)}
   if(lv){for(const b of [0,2,3,4,6,7])d(51,b,b%2?18:b%4?34:28);d(44,2,34);d(44,6,34)}else if(i%2)d(40,2,0+12);if(lv===2){d(40,2,34);d(40,6,36);ch.slice(0,3).forEach(m=>{put('bone',1,.7,m,0);put('bone',4,2.6,m,4)});d(36,0,34);d(36,5,28)}}}};
const HARD={};
export const eighth=S=>30/S.bpm/(S.beat===3?1.5:1);
// eight bars of band under a scene, and its singer apart
export function scene(S,name){const Z=S.scenes[name],G=BAND[S.groove],cs=S.prog[Z.on].split('|').map(c=>pcs(c,S.key)),band=[],lead=[],next=pcs(S.prog.A.split('|')[0],S.key);
 cs.forEach((c,i)=>G.bar((w,x,l,m,v)=>band.push([w,i*S.m+x,l,m,v]),(n,x,v)=>band.push(['d',i*S.m+x,.5,n,v]),{c,next:cs[i+1]??next,i,lv:Z.lv,thin:Z.thin,key:S.key}));
 if(Z.motif)bars(Z.motif,S.m,S.id+' '+name).forEach((b,i)=>b.forEach(([x,l,m])=>band.push(['bells',i*S.m+x,l*1.6,m+S.key+(m+S.key<76?12:0),6])));
 if(Z.tune)bars(Z.tune,S.m,S.id+' '+name).forEach((b,i)=>b.forEach(([x,l,m])=>{const p=m+S.key+(S.cast[Z.by][3]??0);lead.push([Z.by,i*S.m+x,l,p,x===0?5:x%S.beat?-5:0]);
  // everybody: the tune again an octave under or over, and bells on its long notes
  if(Z.lv===2){const o={waltz:['clar',-12],jig:['whis',12],bounce:['tpt',-12],swing:['vib',0]}[S.groove];band.push([o[0],i*S.m+x,l,p+o[1],0]);if(l>=2)band.push(['bells',i*S.m+x,3,p+12>100?p:p+12,8])}}));
 return {band,lead}}
export function whole(S,[chs,tune],full){const G=BAND[S.groove],cs=chs.split('|').map(c=>pcs(c,S.key)),ev=[];cs.forEach((c,i)=>{if(full&&i===cs.length-1){from(c,57,4).forEach((m,k)=>ev.push([Object.keys(G.desk)[0],i*S.m+k*.08,S.m,m,8]));ev.push([S.groove==='bounce'?'pizz':'bass',i*S.m,S.m*.9,root(c,36),6]);[0,1,2,3].forEach(k=>ev.push(['bells',i*S.m+k*.5,4,from(c,84,4)[k],6]));ev.push(['d',i*S.m,1,49,52]);return}
   G.bar((w,x,l,m,v)=>ev.push([w,i*S.m+x,l,m,v]),(n,x,v)=>ev.push(['d',i*S.m+x,.5,n,v]),{c,next:cs[i+1]??c,i,lv:full?2:0,key:S.key})});
 bars(tune,S.m,S.id+' ending').forEach((b,i)=>b.forEach(([x,l,m])=>{const t=m+S.key,p=t+(S.cast.p[3]??0);ev.push(['p',i*S.m+x,l,p,full?8:-8]);if(full){for(const w in S.cast)if(!['p','q','low'].includes(w))ev.push([w,i*S.m+x,l,t+(S.cast[w][3]??0),-2]);if(l>=2)ev.push(['bells',i*S.m+x,3,p+12>100?p:p+12,6])}}));return {ev,bars:cs.length}}
async function play(S,ev,sec,rate=SR){const G=BAND[S.groove],desk={...G.desk};for(const k in S.cast)desk[k]=[S.cast[k][0],S.cast[k][1],0];const who=[...new Set(ev.map(e=>e[0]).filter(w=>w!=='d'))],synth=new Synth(rate,{eventsEnabled:false}),E=eighth(S);await synth.processorInitialized;await synth.ready;
 [...new Set([...who.map(w=>desk[w][0]),'d'])].forEach(p=>synth.soundBankManager.addSoundBank(bank(p),'p'+p));const ch=w=>{const c=who.indexOf(w);return c>8?c+1:c};
 who.forEach(w=>{synth.programChange(ch(w),desk[w][0]);synth.controllerChange(ch(w),10,Math.round(64+desk[w][2]*63));synth.controllerChange(ch(w),91,34);synth.controllerChange(ch(w),93,0)});synth.controllerChange(9,91,22);
 const RING=new Set([0,4,8,9,11,12,13,24,25,45,46]),sw=x=>S.swing&&Math.abs(x%2-1)<.2?x+.3:x,q=[];for(const [w,x,l,m,v] of ev){const c=w==='d'?9:ch(w),t=Math.max(0,sw(x)*E+(w==='d'?0:Math.abs(rnd())*.01)),vel=w==='d'?v:desk[w][1]+v+rnd()*6;if(vel<8)continue;
  q.push([t,1,c,m,Math.max(12,Math.min(122,Math.round(vel)))],[t+l*E*(w==='d'?1:RING.has(desk[w][0])?1.15:l<=1?.8:.95),0,c,m])}
 q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const N=Math.ceil(sec*rate/128)*128,pcm=new Float32Array(N*2);let k=0;for(let i=0;i<N;i+=128){while(k<q.length&&q[k][0]*rate<=i){const e=q[k++];e[1]?synth.noteOn(e[2],e[3],e[4]):synth.noteOff(e[2],e[3])}const l=new Float32Array(128),r=new Float32Array(128);synth.process(l,r);for(let j=0;j<128;j++){pcm[2*(i+j)]=l[j];pcm[2*(i+j)+1]=r[j]}}
 return pcm}
const rms=(p,a=0,b=p.length)=>{let q=0;for(let i=a;i<b;i++)q+=p[i]*p[i];return Math.sqrt(q/(b-a||1))},scale=(p,k)=>{for(let i=0;i<p.length;i++)p[i]*=k;return p},mono=p=>{const o=new Float32Array(p.length/2);for(let i=0;i<o.length;i++)o[i]=(p[2*i]+p[2*i+1])/2;return o};
// a bar is cut from its line, with the ring after it and the last of the one before it faded in
export const DRUMS={waltz:{0:[[0,64,60],[2,63,46],[4,63,40],[5,62,30]],1:[[0,64,54],[2,63,44],[3,62,30],[4,63,48]],2:[[0,64,62],[1,54,30],[2,63,46],[3,54,30],[4,63,46],[5,54,34]],3:[[0,64,64],[2,63,54],[3,63,58],[4,64,64],[5,64,70]]},
 jig:{0:[[0,41,80],[2,43,50],[3,41,66],[5,43,54],[0,39,40]],1:[[0,41,76],[1,43,40],[2,43,52],[3,39,56],[5,43,54]],2:[[0,41,82],[2,43,52],[3,39,60],[4,43,46],[5,43,56]],3:[[0,41,84],[1,43,60],[2,43,66],[3,41,80],[4,41,70],[5,41,84]]},
 bounce:{0:[[0,36,84],[1.5,62,40],[2,39,56],[3,63,50],[4,36,70],[5,62,44],[6,39,58],[7,64,50]],1:[[0,36,80],[1,63,44],[2,39,56],[3.5,62,44],[4.5,36,66],[6,39,58],[7,63,50]],2:[[0,36,84],[1.5,56,40],[2,39,58],[3,56,40],[4,36,70],[5,63,50],[6,39,60],[7,62,50]],3:[[0,36,86],[2,39,60],[4,64,66],[4.5,64,56],[5,63,64],[6,62,66],[6.5,62,58],[7,63,74]]},
 swing:{0:[[0,64,58],[2,37,44],[3,63,36],[4,64,46],[6,37,48],[7,63,40]],1:[[0,64,54],[2,37,44],[4,63,44],[5,62,34],[6,37,48]],2:[[0,64,58],[1,75,34],[2,37,46],[3,75,34],[4,64,46],[6,37,48],[7,75,38]],3:[[0,64,60],[2,37,50],[3,63,44],[4,63,54],[5,62,48],[6,64,62],[7,64,56]]}};
async function record(S){const E=eighth(S),B=S.m*E,TAIL=1.6,names=Object.keys(S.scenes),slot=Math.ceil((8*B+TAIL)*1000)/1000;let peak=0;
 const bands=[],leads=[];for(const n of names){const {band,lead}=scene(S,n);bands.push(await play(S,band,slot));leads.push(lead.length?mono(await play(S,lead,slot)):new Float32Array(Math.ceil(slot*SR/128)*128))}
 // the singer stands over the band, the same in every scene; a scene with a few playing stays the quiet one, never fainter than the singer allows
 const full=Math.max(...bands.map(b=>rms(b)));bands.forEach((b,i)=>{const lv=S.scenes[names[i]].lv,want=[.056,.07,.092][lv];scale(b,want/rms(b))});leads.forEach((l,i)=>{const s=S.scenes[names[i]];if(s.tune)scale(l,(s.lv===2?.115:s.lv?.098:.09)/rms(l))});
 const W=whole(S,S.win,true),F=whole(S,S.fail,false),win=await play(S,W.ev,W.bars*B+1.8),fail=await play(S,F.ev,F.bars*B+.8);scale(win,.14/rms(win));scale(fail,.08/rms(fail));
 const lead0=.5,band=new Float32Array(2*Math.ceil((lead0+slot*names.length+win.length/2/SR+fail.length/2/SR+.2)*SR));let at=lead0;const place={};
 const lay=(p,t)=>{const o=2*Math.round(t*SR);for(let i=0;i<p.length&&o+i<band.length;i++)band[o+i]+=p[i]};names.forEach((n,i)=>{place[n]=+(at-lead0).toFixed(4);lay(bands[i].subarray(0,2*Math.round(slot*SR)),at);at+=slot});const end=[];for(const p of [win,fail]){end.push(+(at-lead0).toFixed(4));lay(p,at);at+=p.length/2/SR}
 for(let i=0;i<64;i+=2)band[2*Math.round(.1*SR)+i]=band[2*Math.round(.1*SR)+i+1]=i%4?-.75:.75;
 // ---- the short things
 const cuts=[],add=async(ev,sec,level,drums)=>{const p=mono(await play(S,ev,sec+.6));const k=drums?.2/p.reduce((a,v)=>Math.max(a,Math.abs(v)),0)*level:level/rms(p,0,Math.round(sec*SR));scale(p,k);for(let i=0;i<p.length;i++){const t=i/SR;if(t>sec)p[i]*=Math.max(0,1-(t-sec)/.55)}cuts.push(p);return cuts.length-1},ref={up:{},out:{},low:{},drums:[]},bl=S.beat*E;
 for(const n of names){const Z=S.scenes[n];if(!Z.up)continue;const {out,x}=abc(Z.up);if(x%S.beat)throw Error(`${S.id} ${n}: ${x} eighths lead in`);ref.up[n]=[];for(let b=0;b<x;b+=S.beat){const c=out.filter(q=>q[0]>=b&&q[0]<b+S.beat);ref.up[n].push(c.length?await add(c.map(([a,l,m])=>[Z.by,a-b,l,m+S.key+(S.cast[Z.by][3]??0),-2]),bl,.08):-1)}}
 // the way out: the instrument that was singing lands on the chord the next scene opens with, and steps down off it
 for(const w in S.cast){if(w==='low')continue;const ps=Object.values(S.scenes).filter(z=>z.by===w&&z.tune).flatMap(z=>bars(z.tune,S.m,'').flat().map(n=>n[2])),mid=ps.reduce((a,b)=>a+b,0)/ps.length+S.key+(S.cast[w][3]??0);ref.out[w]={};
  for(const g of ['A','B']){const c=pcs(S.prog[g].split('|')[0],S.key).slice(0,3),a=near(c,Math.round(mid)),b=near(c,a-3)===a?near(c,a-4):near(c,a-3),h=S.m/2;ref.out[w][g]=await add([[w,0,h,a,-14],[w,h,h*.9,b===a?a-12:b,-22]],B,.055)}}
 for(const g of ['A','B']){ref.low[g]=[];for(const b of bars(S.low[g],S.m,S.id+' low '+g))ref.low[g].push(await add(b.map(([x,l,m])=>['low',x,l,m+S.key+(S.cast.low[3]??0),x?-4:0]),B,.075))}
 for(const i of [0,1,2,3])ref.drums.push(await add(DRUMS[S.groove][i].map(([x,n,v])=>['d',x,.5,n,v]),B,1.5,true));
 let o=slot*names.length+lead0;const spots=cuts.map(p=>{const t=o;o=Math.ceil((o+p.length/SR+.05)*1000)/1000;return +(t-lead0).toFixed(4)}),solo=new Float32Array(Math.ceil((o+.2)*SR));leads.forEach((l,i)=>solo.set(l.subarray(0,Math.round(slot*SR)),Math.round((lead0+i*slot)*SR)));cuts.forEach((p,i)=>solo.set(p,Math.round((lead0+spots[i])*SR)));
 for(let i=0;i<32;i++)solo[Math.round(.1*SR)+i]=i%2?-.75:.75;
 const enc=(pcm,ch,br,name)=>execFileSync('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',SR,'-ac',ch,'-i','-','-af','alimiter=limit=.8:level=false','-ar',R,'-b:a',br,path.join(OUT,name)],{input:Buffer.from(pcm.buffer),maxBuffer:1e9});enc(band,2,'112k',S.id+'.mp3');enc(solo,1,'72k',S.id+'-l.mp3');
 const ch=Object.fromEntries(['A','B'].map(g=>[g,S.prog[g].split('|').map(c=>pcs(c,S.key))])),pick=l=>l.map(i=>i<0?-1:spots[i]);
 fs.writeFileSync(path.join(OUT,S.id+'.json'),JSON.stringify({id:S.id,name:S.name,line:S.line,e:+E.toFixed(6),m:S.m,beat:S.beat,key:S.key,...(S.swing?{swing:1}:{}),len:+(8*B).toFixed(5),order:S.order,by:Object.fromEntries(names.map(n=>[n,S.scenes[n].by??''])),on:Object.fromEntries(names.map(n=>[n,S.scenes[n].on])),then:Object.fromEntries(names.filter(n=>S.scenes[n].then).map(n=>[n,S.scenes[n].then])),at:place,win:end[0],winLen:+(W.bars*B).toFixed(3),fail:end[1],failLen:+(F.bars*B).toFixed(3),
  up:Object.fromEntries(Object.entries(ref.up).map(([n,l])=>[n,pick(l)])),out:Object.fromEntries(Object.entries(ref.out).map(([w,g])=>[w,{A:spots[g.A],B:spots[g.B]}])),low:{A:pick(ref.low.A),B:pick(ref.low.B)},drums:pick(ref.drums),ch}));
 console.log(S.id,names.length+' scenes of '+(8*B).toFixed(1)+' s, bar '+B.toFixed(2)+' s, file '+(band.length/2/SR).toFixed(0)+' s and '+(solo.length/SR).toFixed(0)+' s')}
if(process.argv[1]===new URL(import.meta.url).pathname){const m=await import(path.join(FROM,'node_modules/spessasynth_core/dist/index.js'));Synth=m.SpessaSynthProcessor;Loader=m.SoundBankLoader;IDX=JSON.parse(fs.readFileSync(J+'sounds.json'));fs.mkdirSync(OUT,{recursive:true});for(const S of SCORE)if(!ids||ids.includes(S.id))await record(S)}
