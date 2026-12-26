// Records the songs of score.mjs: node press.mjs <samples dir> <out dir> [ids, by commas]
//   <id>.mp3    a click, the band once round with its ring, then, whole, the ending of a won puzzle and the sigh of a lost one
//   <id>-l.mp3  a click, then the singers over that band, to be let in and out
//   <id>-p.mp3  a click, then the pieces' tunes, one harmony after another, each with its own ring; and the threat under each
//   <id>.json   where everything is (list.mjs gathers them into songs/index.js)
// The players are MuseScore General's (MIT), whole: every note from its own recording, soft and loud ones apart. Nothing is made up here
// but the backing a hand would strum: the chords, the bass, and a second voice a chord note under the long notes of the tune.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {SCORE} from './score.mjs';import {BASE} from './hand/village.mjs';
const [FROM,OUT,ids]=[path.resolve(process.argv[2]??'.'),path.resolve(process.argv[3]??'.'),process.argv[4]?.split(',')];
const J=path.join(FROM,'jean/package/'),SR=44100;let Synth,Loader,IDX;
const bank=p=>{const b=fs.readFileSync(J+IDX.files[p==='d'?IDX.drums:IDX.programs[p]].path);return Loader.fromArrayBuffer(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
// ABC to [at, length, pitch], in eighths
export function abc(s,where=''){const out=[];let x=0;for(const t of s.trim().split(/\s+/)){const q=/^([_^]?)([A-Ga-gz])([',]*)(\d*)$/.exec(t);if(!q)throw Error(`${where}: ${t}`);const l=+(q[4]||1);if(q[2]!=='z'){let m=60+PC[q[2].toUpperCase()]+(q[2]>='a'?12:0)+(q[1]==='^'?1:q[1]==='_'?-1:0);for(const c of q[3])m+=c==="'"?12:-12;out.push([x,l,m])}x+=l}return {out,x}}
export const CH={C:[0,4,7],F:[5,9,0],G:[7,11,2],Am:[9,0,4],Dm:[2,5,9],Em:[4,7,11],Fm:[5,8,0]};
const at=(label,x,m)=>{const n=label.split(' ');return n[n.length>1&&x>=m/2?1:0]};
const PIECES=['pawn','knight','bishop','rook','queen'],PLAY={pawn:[8,96,1.4],knight:[12,112,1.4],bishop:[71,92,.97],rook:[42,94,.98],queen:[68,96,.96],threat:[42,84,.98]};
const STEP={8:{pawn:[1,1,2],knight:[1.5,.5,2],bishop:[1,1,1,1],rook:[4],queen:[3,1]},6:{pawn:[1,1,4],knight:[1.5,.5,4],bishop:[1,1,1,1,2],rook:[6],queen:[3,1,2]},j:{pawn:[1,1,4],knight:[2,1,3],bishop:[1,1,1,1,2],rook:[6],queen:[3,1,2]}};
// each piece's part over every chord, a step at a time: in, (on), out. The octave is one for the whole song, so no piece jumps when the
// chord turns. The last note is let go before its step is over: nobody lingers
export const steps=S=>Object.values(S.say)[0][0].length;
export function sayings(S){const out={},U=S.m===8?4:6,all=i=>Object.values(S.say).flatMap(v=>v[i].flatMap(t=>abc(t).out.map(n=>n[2]+S.key))),up=PIECES.map((p,i)=>p==='pawn'&&Math.max(...all(i))<80?12:p==='rook'&&Math.max(...all(i))>62?-12:0);
 for(const [c,five] of Object.entries(S.say)){out[c]={};PIECES.forEach((p,i)=>{out[c][p]=five[i].map((t,j)=>{let ns=abc(t,`${S.id} ${c} ${p}`).out.map(n=>n[2]);const last=j===five[i].length-1;if(p==='knight'&&!last)ns=[ns[0],...ns];const st=last?[U*(p==='rook'||p==='queen'||p==='bishop'?.8:.9)]:STEP[S.m===8?8:S.beat===3?'j':6][p];
   if(ns.length!==st.length)throw Error(`${S.id} ${c} ${p}: ${ns.length} notes, not ${st.length}`);let x=0;return ns.map((m,k)=>{const n=[x,st[k],m+S.key+up[i]];x+=st[k];return n})})});
  // black after the pawn or the queen: the chord's root, low, and a half step leaning on its fifth
  const r=36+(CH[c][0]+S.key+120)%12;out[c].threat=[[[0,U/2,r+8],[U/2,U/2,r+7],[0,U,r]]]}
 return out}
const fit=(pcs,lo)=>{const o=[];for(let m=lo;o.length<4;m++)if(pcs.some(p=>(p-m)%12===0))o.push(m);return o};
// a stretch of song: parts of [chords, tune, how many play, who leads]
export function arrange(S,parts,closing=false){const ev=[],E=30/S.bpm/(S.beat===3&&S.m===6?1.5:1)*1,labels=[];let bar=0;
 const put=(who,x,l,m,v)=>ev.push([who,x,l,m,v]);
 for(const [chs,tune,lv,by] of parts){const cs=chs.split('|'),bs=tune.split('|');if(cs.length!==bs.length)throw Error(`${S.id}: ${cs.length} bars of chords, ${bs.length} of tune`);
  const loud=[-9,-2,7][lv],lead=by==='b'?'lead2':'lead',other=by==='b'?'lead':'lead2',prog=S[lead],oct=(S.up??0)+(S.low8&&prog===70?-12:0)+(prog===10||prog===9?0:0);
  cs.forEach((c,i)=>{const X=(bar+i)*S.m,last=closing&&i===cs.length-1,{out,x}=abc(bs[i],`${S.id} ${chs} ${i+1}`);if(x!==S.m)throw Error(`${S.id} "${bs[i]}": ${x} eighths, not ${S.m}`);labels.push(c);
   for(const [a,l,m] of out){const p=m+S.key+oct;put(lead,X+a,l*(S.low===70&&l<=2?.7:.95),p,loud+(a===0?6:a%2?-5:0));
    if(lv===2&&l>=2){const t=CH[at(c,a,S.m)].map(q=>q+S.key);let u=p-3;while(!t.some(q=>(q-u)%12===0))u--;put(other,X+a,l*.95,u,loud-14)}
    if(lv===2&&a===0&&i%2===0&&!CH[at(c,0,S.m)].some(q=>[1,11].includes(((q+S.key-p)%12+12)%12)))put('bells',X,S.m,p+12>100?p:p+12,-4)}
   const chord=b=>fit(CH[at(c,b,S.m)].map(q=>q+S.key+120),53+Math.max(-3,Math.min(3,S.key>5?S.key-12:S.key))),root=b=>{let r=36+(CH[at(c,b,S.m)][0]+S.key+120)%12;return r<38?r+12:r};
   if(last){const ch=chord(0);ch.slice(0,3).forEach((m,k)=>put('comp',X+k*.06,S.m,m,loud-4));put('bass',X,S.m*.9,root(0),loud);[0,1,2,3].forEach(k=>put('bells',X+1+k*.5,4,fit(CH[c].map(q=>q+S.key+120),84)[k],loud-6-k*3));return}
   [...S.comp[1]].forEach((k,b)=>{if(k==='x')chord(b).slice(0,3).forEach((m,j)=>put('comp',X+b+j*.05,S.calm?1.8:1.1,m,loud-(b%S.beat?10:4)));else if(k>='1'&&k<='4')put('comp',X+b,S.m-b,chord(b)[+k-1],loud-3);else if(k==='b'&&lv===0)put('comp',X+b,S.m*.45,root(b)+(root(b)<43?12:0),loud)});
   if(lv===0){if(!S.comp[1].includes('b')){put('comp',X,S.m*.45,root(0)+12,loud);if(S.m===8)put('comp',X+4,3.4,root(4)+12,loud-4)}}
   else if(S.walk){const r=root(0),q=CH[at(c,0,S.m)];[r,r+((q[1]-q[0]+12)%12),r+7,r+9].forEach((m,k)=>put('bass',X+k*2,1.8,m,loud-(k?5:0)))}
   else if(S.m===8){put('bass',X,2.8,root(0),loud);put('bass',X+4,2.8,c.includes(' ')?root(4):root(0)+(root(0)>43?-5:7),loud-5);if(lv===2&&!S.calm)put('bass',X+3,.8,root(0),loud-14)}
   else {put('bass',X,S.beat===3?2.6:4.6,root(0),loud);if(S.beat===3)put('bass',X+3,2.4,root(0)+(root(0)>43?-5:7),loud-6)}
   const d=(n,b,v)=>put('d',X+b,.5,n,v+(lv-1)*5);
   if(lv){const off=S.m===8?[1,3,5,7]:S.beat===3?[2,5]:[2,4],back=S.m===8?[2,6]:S.beat===3?[3]:[];
    if(S.shaker||S.tamb||S.brush||lv===2&&!S.calm)for(const b of off)d(82,b,30);
    if(S.tamb)for(const b of back)d(54,b,30);if(S.brush)for(const b of back)d(40,b,20);if(S.wood)for(const b of [0,4])d(76,b,30);if(S.timp&&i%2===0)put('timp',X,4,root(0)>46?root(0)-12:root(0),-22)}
  });bar+=cs.length}
 return {ev,E,labels,bars:bar}}
const DESK={lead:[92,0],lead2:[88,-.3],comp:[62,.2],bass:[78,0],bells:[44,.4],timp:[70,-.2]},HARD={10:14,11:8,9:-14,59:-8,21:-14,0:-2,12:6,60:-10,75:4,79:-2};
const SINGS=new Set(['lead','lead2','bells','flute','queen','king','right']);
async function play(S,{ev,E,bars},tail,only=()=>true){ev=ev.filter(e=>only(e[0]));const who=['lead','lead2','comp','bass','bells','timp'],prog={lead:S.lead,lead2:S.lead2,comp:S.comp[0],bass:S.low,bells:9,timp:47},synth=new Synth(SR,{eventsEnabled:false});await synth.processorInitialized;await synth.ready;
 [...new Set([...Object.values(prog),'d'])].forEach(p=>synth.soundBankManager.addSoundBank(bank(p),'p'+p));
 who.forEach((w,c)=>{synth.programChange(c,prog[w]);synth.controllerChange(c,10,Math.round(64+DESK[w][1]*63));synth.controllerChange(c,91,34);synth.controllerChange(c,93,0)});synth.controllerChange(9,91,20);
 const q=[],sw=x=>S.swing&&x%2===1?x+.28:x;for(const [w,x,l,m,v] of ev){const c=w==='d'?9:who.indexOf(w),t=Math.max(0,sw(x)*E+(c===9?0:rnd()*.012)),vel=c===9?v:DESK[w][0]+(HARD[prog[w]]??0)+v+rnd()*7;q.push([t,1,c,m,Math.max(12,Math.min(122,Math.round(vel)))],[t+l*E,0,c,m])}
 return run(synth,q,Math.ceil((bars*S.m*E+tail)*SR/128)*128)}
function run(synth,q,N){q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const pcm=new Float32Array(N*2);let k=0;for(let i=0;i<N;i+=128){while(k<q.length&&q[k][0]*SR<=i){const e=q[k++];e[1]?synth.noteOn(e[2],e[3],e[4]):synth.noteOff(e[2],e[3])}const l=new Float32Array(128),r=new Float32Array(128);synth.process(l,r);for(let j=0;j<128;j++){pcm[2*(i+j)]=l[j];pcm[2*(i+j)+1]=r[j]}}return pcm}
const rms=(p,a=0,b=p.length)=>{let q=0;for(let i=a;i<b;i++)q+=p[i]*p[i];return Math.sqrt(q/(b-a||1))};
// a part with few playing stays the quiet one, but never fainter than two thirds of the song
function level(p,len,part,both){const n=Math.round(len/part),of=i=>rms(p,2*Math.round(i*part*SR),2*Math.round(Math.min(len,(i+1)*part)*SR)),all=rms(p,0,2*Math.round(len*SR)),k=Array.from({length:n},(_,i)=>Math.max(1,Math.min(2,.72*all/of(i))));
 for(const p of both)for(let i=0;i<p.length/2;i++){const t=i/SR/part,j=Math.min(n-1,t|0),d=Math.min(1,(t-j)*part/.35),a=k[Math.max(0,j-1)],v=j?a+(k[j]-a)*d:k[0];p[2*i]*=v;p[2*i+1]*=v}}
export const laid=S=>arrange(S,S.form.split(' ').map(f=>[...S[f[0]],+f[1],f[2]]));
// Hometown is laid out by hand, part by part (hand/village.mjs); the queen's own player is the oboe, so there a recorder sings for her
const VPARTS=[0,1,3,4,5,9],TO={F:'C',Fa:'C',Bb:'F',Dm:'Am',Gm:'Dm',C:'G',Am:'Em'};
export const village=()=>{const parts=VPARTS.map(i=>BASE.parts[i]);return {S:{...BASE,id:'x',parts,band:{...BASE.band,queen:[74,66,.2]}},labels:parts.flatMap(p=>p.bars.split('|').map(b=>b.split(' ').map(c=>TO[c]).join(' ')))}};
async function record(S){const E=30/S.bpm/(S.beat===3&&S.m===6?1.5:1);let song,sung,labels,bars;const band=w=>!SINGS.has(w),sings=w=>SINGS.has(w);
 if(S.village){const v=village(),f=path.join(OUT,'.v.f32');process.env.NO_MAIN='1';const {pcmOf}=await import('./hand/record.mjs');song=await pcmOf(v.S,Synth,bank,band);sung=await pcmOf(v.S,Synth,bank,sings);labels=v.labels;bars=labels.length}else {const a=laid(S);song=await play(S,a,2.5,band);sung=await play(S,a,2.5,sings);labels=a.labels;bars=a.bars}
 const w=arrange({...S,up:S.up??0},[[...S.win,2,'a']],true),win=await play(S,w,2.2),F={...S,m:8,beat:2,bpm:92,comp:[0,'x...x...'],lead:[10,9,11,12].includes(S.lead)?71:S.lead,up:S.up===12?0:S.up===-12?-12:0,swing:0},f=arrange(F,[['F Fm|C',S.up===-12?"c''2 a'2 _a'4|g'8":"c'2 a2 _a4|g8",0,'a']],true),fail=await play(F,f,1.2);
 const both=song.map((v,i)=>v+(sung[i]??0));level(both,bars*S.m*E,8*S.m*E,[both,song,sung]);for(const [p,k] of [[win,1.1],[fail,.75]]){const q=k*rms(both)/rms(p);for(let i=0;i<p.length;i++)p[i]*=q}
 const len=bars*S.m*E,g=.115/rms(both),lead=SR/2,out=new Float32Array(2*lead+song.length+win.length+fail.length);for(let i=0;i<64;i+=2)out[2*Math.round(.1*SR)+i]=out[2*Math.round(.1*SR)+i+1]=i%4?-.75:.75;
 let o=2*lead;const from=[];for(const p of [song,win,fail]){from.push(+(o/2/SR).toFixed(4));for(let i=0;i<p.length;i++)out[o+i]=p[i]*g;o+=p.length}
 const enc=(pcm,ch,sr,br,name,af)=>execFileSync('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',sr,'-ac',ch,'-i','-',...(af?['-af',af]:[]),'-b:a',br,path.join(OUT,name)],{input:Buffer.from(pcm.buffer),maxBuffer:1e9});
 enc(out,2,SR,'96k',S.id+'.mp3','alimiter=limit=.8:level=false');
 const solo=new Float32Array(lead+sung.length/2);for(let i=0;i<sung.length/2;i++)solo[lead+i]=(sung[2*i]+sung[2*i+1])/2*g;for(let i=0;i<32;i++)solo[Math.round(.1*SR)+i]=i%2?-.75:.75;enc(solo,1,SR,'64k',S.id+'-l.mp3','alimiter=limit=.8:level=false');
 // the pieces, cut where a tap can bring them in: every half bar in 8, every bar in 6
 const U=S.m===8?4:6,says=sayings(S),names=Object.keys(says),R=32000,cuts=[],seen={},where={},step=Math.ceil((U*E+.5)*R/128)*128;
 // where[piece][chord] is its steps, in, (on), out: each different one recorded once
 for(const p of [...PIECES,'threat'])where[p]=names.map(n=>says[n][p].map(c=>{const k=p+JSON.stringify(c);if(!(k in seen)){seen[k]=cuts.length;cuts.push([p,c])}return seen[k]}));
 const pp=new Float32Array(R/2+cuts.length*step+R/4),lv={};
 for(const [i,[p,c]] of cuts.entries()){const s=new Synth(R,{eventsEnabled:false});await s.processorInitialized;await s.ready;s.soundBankManager.addSoundBank(bank(PLAY[p][0]),'p');s.programChange(0,PLAY[p][0]);s.controllerChange(0,91,34);s.controllerChange(0,93,0);if(p==='threat'){s.soundBankManager.addSoundBank(bank(47),'t');s.programChange(1,47)}
  const q=[];c.forEach(([x,l,m],j)=>{q.push([x*E,1,0,m,PLAY[p][1]-(x?6:0)],[(x+l*PLAY[p][2])*E,0,0,m])});if(p==='threat'){const r=Math.min(...c.map(n=>n[2]));q.push([0,1,1,r+12,74],[E,1,1,r+12,50])}
  q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let k=0;const b=R/2+i*step;for(let t=0;t<step;t+=128){while(k<q.length&&q[k][0]*R<=t){const e=q[k++];e[1]?s.noteOn(e[2],e[3],e[4]):s.noteOff(e[2],e[3])}const l=new Float32Array(128),r=new Float32Array(128);s.process(l,r);for(let j=0;j<128;j++)pp[b+t+j]=(l[j]+r[j])/2*Math.min(1,(step-t-j)/(R*.2))}
  (lv[p]??=[]).push(rms(pp,b,b+Math.round(U*E*R)))}
 for(const p in lv){const l=[...lv[p]].sort((a,b)=>a-b),k=.1/l[l.length>>1];cuts.forEach(([q],i)=>{if(q===p)for(let j=0;j<step;j++)pp[R/2+i*step+j]*=k})}
 for(let i=0;i<32;i++)pp[Math.round(.1*R)+i]=i%2?-.75:.75;
 enc(pp,1,R,'56k',S.id+'-p.mp3','alimiter=limit=.85:level=false');
 // how loud the song is at each place, so a piece is always a little over it
 const n=labels.length*S.m/U,chords=labels.flatMap(l=>{const c=l.split(' ');return U===4?[c[0],c.at(-1)]:[c[0]]}),loud=Array.from({length:n},(_,i)=>+(rms(both,2*Math.round(i*U*E*SR),2*Math.round((i+1)*U*E*SR))*g/.1).toFixed(2));
 fs.writeFileSync(path.join(OUT,S.id+'.json'),JSON.stringify({id:S.id,name:S.name,...(S.last?{last:1}:{}),e:+E.toFixed(6),m:S.m,beat:S.beat,unit:U,len:+len.toFixed(5),key:S.key,from,win:+(4*S.m*E).toFixed(3),names,count:labels.length,steps:steps(S),chords:chords.map(l=>names.indexOf(l)),step:step/R,where,loud}));
 if(chords.some(l=>!names.includes(l)))throw Error(`${S.id}: no tunes for ${[...new Set(chords.filter(l=>!names.includes(l)))]}`);
 console.log(S.id,len.toFixed(0)+' s',cuts.length+' cuts','pieces '+(pp.length/R).toFixed(0)+' s')}
if(process.argv[1]===new URL(import.meta.url).pathname){const m=await import(path.join(FROM,'node_modules/spessasynth_core/dist/index.js'));Synth=m.SpessaSynthProcessor;Loader=m.SoundBankLoader;IDX=JSON.parse(fs.readFileSync(J+'sounds.json'));fs.mkdirSync(OUT,{recursive:true});for(const S of SCORE)if(!ids||ids.includes(S.id))await record(S)}
