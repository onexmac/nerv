// Records the songs of songs.mjs, each to a plain mp3: node record.mjs <samples dir> <out dir> [id]
// MuseScore General's players (MIT, see public/kit/red-queen/songs/LICENSE.txt), the bank and its room as they come: nothing bent, nothing looped here.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {SONGS} from './songs.mjs';import {VILLAGE,BASE,TAPS,TAPBAND} from './village.mjs';
const main=process.argv[1]===new URL(import.meta.url).pathname,[FROM,OUT,only]=[path.resolve(process.argv[2]??'.'),path.resolve(process.argv[3]??'.'),process.argv[4]],{SpessaSynthProcessor,SoundBankLoader}=await import(path.join(FROM,'node_modules/spessasynth_core/dist/index.js'));
const J=path.join(FROM,'jean/package/'),IDX=JSON.parse(fs.readFileSync(J+'sounds.json')),bank=p=>{const b=fs.readFileSync(J+IDX.files[p==='d'?IDX.drums:IDX.programs[p]].path);return SoundBankLoader.fromArrayBuffer(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const SR=44100,PC={c:0,d:2,e:4,f:5,g:7,a:9,b:11},midi=n=>{const m=/^([a-g])(#?)(\d)$/.exec(n);if(!m)throw Error('note '+n);return PC[m[1]]+(m[2]?1:0)+12*(+m[3]+1)};
const DRUM={shaker:[82,34],tamb:[54,34],brush:[40,20],wood:[76,34],tom:[47,46]};
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
export function notes(S){const out=[],B=S.beats;let bar=0;
 for(const part of S.form){const cs=S.bars[part].split('|');
  const read=(who,p)=>{let t=S.lines[who]?.[p];if(!t)return null;if(t==='=tune')return S.lines.tune[p];return t[0]==='='?read(who,t.slice(1)):t};
  for(const who of ['tune','second','bells']){const t=read(who,part);if(!t)continue;const bs=t.split('|');if(bs.length!==cs.length)throw Error(`${S.id} ${who} ${part}: ${bs.length} bars`);
   bs.forEach((b,i)=>{let x=0;for(const tok of b.trim().split(/\s+/)){const [n,d='1']=tok.split('*');if(n!=='r')out.push({who,x:(bar+i)*B+x,l:+d,m:midi(n),v:(x===0?6:x%1?-5:0)});x+=+d}if(Math.abs(x-B)>1e-6)throw Error(`${S.id} ${who} ${part} bar ${i+1}: ${x} beats`)})}
  cs.forEach((c,i)=>{const names=c.trim().split(' '),at=b=>S.chords[names[names.length>1&&b>=B/2?1:0]];
   for(const b of S.strum.bass){const [lo]=at(b);out.push({who:'bass',x:(bar+i)*B+b,l:S.strum.bass.length>1?1.7:B-.2,m:midi(lo),v:b?-6:0})}
   for(const b of S.strum.keys)at(b)[1].split(' ').forEach((n,k)=>out.push({who:'keys',x:(bar+i)*B+b+k*.018,l:.8,m:midi(n),v:b%1?-10:0}))
   if(S.form.indexOf(S.from.drums)<=S.form.indexOf(part)&&S.from.drums)for(const [d,on] of Object.entries(S.drums))for(const b of on.split(' '))out.push({who:'drums',x:(bar+i)*B+ +b,l:.3,m:DRUM[d][0],v:DRUM[d][1]-(b%1?8:0),drum:1})});
  bar+=cs.length}
 return {out,bars:bar}}
// a song laid out in parts, each saying who plays (village.mjs)
export function parts(S){const out=[],B=S.beats,at=[];let bar=0;
 for(const P of S.parts){const cs=P.bars.split('|');at.push([bar*B*60/S.bpm,P.name]);
  for(const who in S.band)if(typeof P[who]==='string'){const bs=P[who].split('|');if(bs.length!==cs.length)throw Error(`${who} in "${P.name}": ${bs.length} bars`);
   bs.forEach((b,i)=>{let x=0;for(const tok of b.trim().split(/\s+/)){const [n,d='1']=tok.split('*');if(n!=='r')out.push({who,x:(bar+i)*B+x,l:+d,m:midi(n),v:P.soft+(x===0?5:x%1?-4:0)});x+=+d}if(Math.abs(x-B)>1e-6)throw Error(`${who} in "${P.name}" bar ${i+1}: ${x} beats`)})}
  cs.forEach((c,i)=>{const names=c.trim().split(' '),on=b=>S.chords[names[names.length>1&&b>=B/2?1:0]],last=P===S.parts.at(-1)&&i===cs.length-1;
   for(const b of P.bass??[])out.push({who:'bass',x:(bar+i)*B+b,l:b===1.5?.45:1.4,m:midi(on(b)[0]),v:P.soft+(b%1?-14:b?-6:0)});
   for(const b of P.left??[])if(!last||!b)out.push({who:'keys',x:(bar+i)*B+b,l:last?4:1.9,m:midi(on(b)[0])+12,v:P.soft+2});
   for(const b of P.keys)if(!last||b===1)on(b)[1].split(' ').forEach((n,k)=>out.push({who:'keys',x:(bar+i)*B+b+k*.02,l:last?3:P.left?1:.7,m:midi(n),v:P.soft-(b%1?10:0)}));
   for(const d in DRUM)if(P[d]){const t=P[d].includes('|')?P[d].split('|')[i]:P[d];if(t!=='r')for(const b of t.split(' '))out.push({who:'drums',x:(bar+i)*B+ +b,l:.3,m:DRUM[d][0],v:DRUM[d][1]-(b%1?6:0)+(d==='tom'?+b*5:0),drum:1})}});
  bar+=cs.length}
 return {out,bars:bar,at}}
// the pieces' tunes, cut at every half bar, each different half recorded once with its own ring, end to end on one file after a click
// that says where the file really starts (a phone may add a little silence in front of an mp3)
export function halves(){const cuts=[],where={},seen={};
 for(const who in TAPS){where[who]=[];TAPS[who].forEach((bar,i)=>{let x=0;const h=[[],[]];for(const tok of bar.trim().split(/\s+/)){const [n,d='1']=tok.split('*'),k=x<2?0:1;if(n!=='r')h[k].push([x-k*2,+d,midi(n)]);x+=+d;if(!k&&x>2)throw Error(`${who} bar ${i+1} crosses the half`)}if(x!==4)throw Error(`${who} bar ${i+1}: ${x} beats`);
  for(const c of h){if(!c.length||c[0][0])throw Error(`${who} bar ${i+1}: nothing starts the half`);const k=who+JSON.stringify(c);if(!(k in seen)){seen[k]=cuts.length;cuts.push({who,c})}where[who].push(seen[k])}})}
 return {cuts,where}}
async function taps(){const R=32000,bt=60/VILLAGE.bpm,LEN=2*bt+.85,{cuts,where}=halves(),step=Math.ceil(LEN*R/128)*128,lead=R/2,pcm=new Float32Array(lead+cuts.length*step+R/4);for(let i=0;i<32;i++)pcm[3200+i]=i%2?-.9:.9;
 await Promise.all(Object.keys(TAPS).map(async who=>{const [p,vel]=TAPBAND[who],mine=cuts.map((c,i)=>[c,i]).filter(([c])=>c.who===who);
  for(const [{c},i] of mine){const s=new SpessaSynthProcessor(R,{eventsEnabled:false});await s.processorInitialized;await s.ready;s.soundBankManager.addSoundBank(bank(p),'p');s.programChange(0,p);s.controllerChange(0,91,34);s.controllerChange(0,93,0);
   const ev=[];for(const [x,d,m] of c)ev.push([x*bt,1,m,x===0?vel:vel-6],[(x+d*(who==='pawn'||who==='knight'?1.4:.97))*bt,0,m]);ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let k=0;
   for(let t=0;t<step;t+=128){while(k<ev.length&&ev[k][0]*R<=t){const e=ev[k++];e[1]?s.noteOn(0,e[2],e[3]):s.noteOff(0,e[2])}const l=new Float32Array(128),r=new Float32Array(128);s.process(l,r);for(let j=0;j<128;j++)pcm[lead+i*step+t+j]=(l[j]+r[j])/2*Math.min(1,(step-t-j)/(R*.12))}}}));
 // each piece's loudness is set against the song in the page, from here: the middle loudness of its halves is made the same
 for(const who in TAPS){const l=[];cuts.forEach((c,i)=>{if(c.who===who){let q=0;for(let j=0;j<2*bt*R;j++)q+=pcm[lead+i*step+j]**2;l.push(Math.sqrt(q/(2*bt*R)))}});l.sort((a,b)=>a-b);const g=.1/l[l.length>>1];cuts.forEach((c,i)=>{if(c.who===who)for(let j=0;j<step;j++)pcm[lead+i*step+j]*=g})}
 let pk=0;for(let i=lead;i<pcm.length;i++)pk=Math.max(pk,Math.abs(pcm[i]));const down=Math.min(1,.89/pk);for(let i=lead;i<pcm.length;i++)pcm[i]*=down;
 execFileSync('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',R,'-ac','1','-i','-','-b:a','96k',path.join(OUT,'taps.mp3')],{input:Buffer.from(pcm.buffer),maxBuffer:1e9});
 fs.writeFileSync(path.join(OUT,'taps.js'),`// made by music/hand/record.mjs: where each half bar of each piece's tune is on taps.mp3\nwindow.TAPS=${JSON.stringify({bpm:VILLAGE.bpm,bars:TAPS.pawn.length,click:.1,from:.5,step:step/R,up:+(1/down).toFixed(3),pan:Object.fromEntries(Object.entries(TAPBAND).map(([k,v])=>[k,v[2]])),where})};\n`);
 console.log('taps',cuts.length+' halves',(pcm.length/R).toFixed(0)+' s','turned down by',(1/down).toFixed(2))}
// a song in parts is set to one level and no more, so its quiet parts stay quiet
// Hometown's own sound, for ../press.mjs: only the players it asks for, and from the first beat (the .05 s in front is taken off, or
// the pieces would come in ahead of the song)
export const pcmOf=async(S,Synth,b,who)=>(await record(S,Synth,b,who)).subarray(2*Math.round(.05*SR));
async function record(S,Synth=SpessaSynthProcessor,b=bank,only=()=>true){const {out:all,bars,at}=S.parts?parts(S):notes(S),out=all.filter(n=>only(n.drum?'d':n.who)),bt=60/S.bpm,sec=bars*S.beats*bt+2.6,synth=new Synth(SR,{eventsEnabled:false});await synth.processorInitialized;await synth.ready;
 const who=Object.keys(S.band),ch=c=>c>8?c+1:c;[...new Set(who.map(w=>S.band[w][0]))].forEach(p=>synth.soundBankManager.addSoundBank(b(p),'p'+p));synth.soundBankManager.addSoundBank(b('d'),'drums');
 who.forEach((w,c)=>{const [p,,pan]=S.band[w];c=ch(c);synth.programChange(c,p);synth.controllerChange(c,10,Math.round(64+pan*63));synth.controllerChange(c,91,34);synth.controllerChange(c,93,0)});synth.controllerChange(9,91,20);
 const ev=[];for(const n of out){const c=n.drum?9:ch(who.indexOf(n.who)),late=(n.drum?0:rnd()*.012),t=Math.max(0,n.x*bt+late+.05),vel=Math.max(12,Math.min(120,Math.round((n.drum?0:S.band[n.who][1])+n.v+rnd()*7))),held=n.who==='bells'||n.who==='pawn'?1.4:n.who==='bass'||n.who==='keys'?1:.95;
  ev.push([t,1,c,n.m,vel],[t+n.l*bt*held,0,c,n.m])}ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const N=Math.ceil(sec*SR/128)*128,pcm=new Float32Array(N*2);let k=0,pk=0;
 for(let i=0;i<N;i+=128){while(k<ev.length&&ev[k][0]*SR<=i){const e=ev[k++];e[1]?synth.noteOn(e[2],e[3],e[4]):synth.noteOff(e[2],e[3])}const l=new Float32Array(128),r=new Float32Array(128);synth.process(l,r);for(let j=0;j<128;j++){pcm[2*(i+j)]=l[j];pcm[2*(i+j)+1]=r[j]}}
 if(b!==bank)return pcm;
 for(const v of pcm)pk=Math.max(pk,Math.abs(v));if(!pk)throw Error(S.id+' is silent');
 fs.mkdirSync(OUT,{recursive:true});execFileSync('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',SR,'-ac','2','-i','-','-af',S.parts?`volume=${(.115/Math.sqrt(pcm.reduce((q,v)=>q+v*v,0)/pcm.length)).toFixed(4)},alimiter=limit=.8:level=false`:'loudnorm=I=-17:TP=-1.5:LRA=9,aresample=44100','-b:a','128k',path.join(OUT,S.id+'.mp3')],{input:Buffer.from(pcm.buffer),maxBuffer:1e9});
 console.log(S.id,sec.toFixed(1)+' s',out.length+' notes');for(const [t,n] of at??[])console.log(`${t/60|0}:${String(Math.round(t%60)).padStart(2,'0')} ${n}`)}
if(main)for(const S of [VILLAGE,BASE,...SONGS])if(!only||S.id===only)await record(S);
if(main&&only==='taps')await taps();
