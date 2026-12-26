// Records the songs of score.mjs: node press.mjs <samples dir> <out dir> [ids, by commas]
//   <id>.mp3    a click, then the band, each with its ring: the vamp, the sixteen bars, the sixteen with everyone, the sixteen in blue; the run
//               into a crowning, the ending of a won puzzle, that of a lost one
//   <id>-l.mp3  a click, then every voice through the same sixteen bars: each singer with the tune, each with a second under it (its name and a 2),
//               and black's low line; then the drums a block or a capture bring, a bar at a time
//   <id>-y.mp3  a click, then the turn: what plays from a losing move to the blow that answers it
//   <id>.json   where everything is (list.mjs gathers them into songs/index.js)
// The players are MuseScore General's (MIT), whole: every note from its own recording, soft and loud ones apart. The tunes are the score's; what
// is here is how each band plays: grooves that share nothing, one to a song.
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
// ---- the bands. Each lays a bar: put(who, at, length, pitch, how hard), d(drum, at, how hard). lv 0 a few, 1 the band, 2 everybody; thin: room for a low or a plucked singer
const BAND={
 waltz:{desk:{keys:[0,60,.12],bass:[32,66,0],harp:[46,54,-.35],horn:[60,44,-.2],bells:[9,40,.4],clar:[71,58,-.3]},
  bar(put,d,{c,next,i,lv,key}){const ch=from(c,57,3),r=root(c,36+(key>4?0:3));put('keys',0,1.9,r+12,lv*4);for(const b of [2,4])ch.forEach((m,k)=>put('keys',b+k*.03,1.1,m,-12+lv*4-(b===4?4:0)));
   if(lv){put('bass',0,4.4,r,0);if(i%2)put('bass',4,1.6,near(next,r+1),-10);from(c,60,6).forEach((m,k)=>put('harp',k,k<4?1.4:6-k,m,-6+lv*4));if(i%4===0)d(81,0,34)}
   if(lv===2){ch.forEach(m=>put('horn',0,5.8,m-(m>62?12:0),0));d(54,2,24);d(54,4,18);d(82,1,20);d(82,3,24);d(82,5,20)}}},
 jig:{desk:{strum:[25,66,.3],drone:[21,40,-.35],bass:[32,84,0],whis:[72,50,-.3],bells:[9,40,.4],pipe:[40,0,0]},
  bar(put,d,{c,i,lv}){const thin=0,r=root(c,38),ch=from(c,55,4);if(!thin)for(const [b,v,up] of [[0,0,0],[2,-14,1],[3,-4,0],[5,-14,1]])(up?[...ch].reverse():ch).slice(0,up?3:4).forEach((m,k)=>put('strum',b+k*.06,b%3?.8:1.7,m,v+lv*4));
   put('bass',0,2.6,r,thin?-10:0);if(lv||thin)put('bass',3,2.2,r+7>46?r-5:r+7,thin?-18:-8);if(lv||thin)from(c,57,3).slice(0,2).forEach(m=>put('drone',0,5.9,m,thin?-6:lv*5));
   if(lv){d(64,0,62);d(63,2,30);d(63,3,46);d(63,5,34);d(70,1,24);d(70,4,24)}else if(thin&&i%2)d(63,3,26);if(lv===2){d(54,3,44);d(54,5,24);d(41,0,56);if(i===7){d(43,3,60);d(43,4,66);d(41,5,72)}}}},
 bounce:{desk:{mar:[12,84,.35],pizz:[45,86,0],xyl:[13,62,-.4],brass:[61,52,-.2],bells:[9,46,.4],tpt:[56,60,-.25]},
  bar(put,d,{c,i,lv}){const thin=0,r=root(c,43),ch=from(c,62,4);[[1,0],[1.5,1],[3,2],[4.5,1],[5,0],[6,2],[7,1],[7.5,3]].forEach(([b,k])=>{if(!thin||b<4)put('mar',b,.6,ch[k]-(thin?0:0),-8+lv*4)});
   if(!thin){put('pizz',0,.8,r,0);put('pizz',2,.6,r+12,-14);put('pizz',3,.6,r+7,-10);put('pizz',4,.8,r,-4);put('pizz',6,.7,r+7,-8)}
   if(lv){for(let b=0;b<8;b+=.5)if(b%1||b%2)d(82,b,b%1?14:26);d(76,2,40);d(77,6,40);d(36,0,52);d(36,4.5,40)}else d(76,2,26);
   if(lv===2){ch.slice(0,3).forEach(m=>{put('brass',0,1.2,m,4);put('brass',3,.6,m,0);put('brass',4.5,1.2,m,2)});d(38,2,50);d(38,6,54);if(i===0)d(49,0,46);if(i===7)for(const [k,b] of [6,6.5,7,7.5].entries())d(38,b,40+k*8)}}},
 swing:{desk:{keys:[4,62,.15],bass:[32,92,0],pad:[52,0,0],vib:[11,54,.35],bells:[9,38,.4],bone:[57,46,-.3]},
  bar(put,d,{c,next,i,lv}){const r=root(c,37),ch=from([c[1],c[3],c[2]],56,4),n=root(next,37);(i%2?[[1,2.6],[4,1.4]]:[[0,2.6],[3,1.2]]).forEach(([b,l])=>ch.slice(0,3).forEach((m,k)=>put('keys',b+k*.03,l,m,lv*3-(b?6:0))));
   if(lv){const w=[r,near(c,r+4),near([c[2]],r+7),n>r?n-1:n+1];w.forEach((m,k)=>put('bass',k*2,1.8,m,k?-6:0))}else {put('bass',0,3.6,r,-8);put('bass',4,3.2,near([c[2]],r+6),-14)}
   if(lv){for(const b of [0,2,3,4,6,7])d(51,b,b%2?18:b%4?34:28);d(44,2,34);d(44,6,34)}else if(i%2)d(40,2,0+12);if(lv===2){d(40,2,34);d(40,6,36);ch.slice(0,3).forEach(m=>{put('bone',1,.7,m,0);put('bone',4,2.6,m,4)});d(36,0,34);d(36,5,28)}}},
 // the market: guitar and accordion after the beat, a tambourine all through
 polka:{desk:{gtr:[24,70,.3],acc:[21,50,-.35],bass:[32,86,0],bells:[9,40,.4],whis:[72,50,-.3]},
  bar(put,d,{c,next,i,lv}){const r=root(c,38),ch=from(c,57,3);put('bass',0,1.7,r,0);put('bass',4,1.7,r+7>47?r-5:r+7,-6);if(lv&&i%4===3)put('bass',6,1.5,near(next,r+4),-10);
   for(const b of [2,6])ch.forEach((m,k)=>put('gtr',b+k*.05,1,m,lv*4));if(lv)for(const b of [2,3,6,7])ch.forEach(m=>put('acc',b,.6,m,b%2?-12:0));
   if(lv){for(let b=0;b<8;b++)d(54,b,b%4===2?46:b%2?18:26);d(36,0,48);d(36,4,42)}else if(i%2)d(54,6,22);if(lv===2){for(const b of [2,6]){d(39,b,44);d(38,b,46)}if(i===7)for(const [k,b] of [6,6.5,7,7.5].entries())d(38,b,44+k*8)}}},
 // the merry-go-round: a quick waltz on an accordion, the harp running round it
 carousel:{desk:{acc:[21,56,.3],bass:[32,88,0],harp:[46,58,-.35],bells:[9,42,.4],horn:[60,42,-.2]},
  bar(put,d,{c,next,i,lv}){const r=root(c,38),ch=from(c,58,3);put('bass',0,1.8,i%2&&r+7<=47?r+7:r,0);if(lv&&i%4===3)put('bass',4,1.5,near(next,r+3),-14);for(const b of [2,4])ch.forEach(m=>put('acc',b,1,m,lv*4-(b===4?6:0)));
   if(lv){const x=from(c,65,4);(i%2?[3,2,1,0]:[0,1,2,3]).forEach((k,n)=>put('harp',1+n,2,x[k],-6));if(i%2===0)d(81,0,26);d(54,2,24);d(54,4,18);d(36,0,38)}
   if(lv===2){ch.forEach(m=>put('horn',0,5.6,m,2));d(41,0,54);d(38,2,34);d(38,4,30);d(54,3,20);d(54,5,20);if(i%4===0)d(49,0,40)}}},
 // rain on the window: one piano, a hand going up and coming down again
 rain:{desk:{keys:[0,64,0],bass:[32,52,0],bells:[10,46,.4],fl:[73,52,-.3],hum:[52,34,-.2]},
  bar(put,d,{c,i,lv}){const r=root(c,36),x=from(c,57,3);if(!lv){put('keys',0,7.6,r,0);put('keys',2,5.6,r+12,-14);x.slice(0,2).forEach((m,k)=>put('keys',4+k*.06,3.6,m,-14));return}
   [r,r+7,r+12,...x.map(m=>m>r+12?m:m+12),r+12+7,r+12].forEach((m,k)=>{if(k<8)put('keys',k,8-k,m,k?-12+(k<6?k:0):2)});put('bass',0,7,r,-4);if(i%4===0)d(81,0,26);
   if(lv===2){x.forEach(m=>put('hum',0,7.6,m+(m<62?12:0),0));for(const b of [0,2,4,6])d(82,b,22);d(51,0,30);d(51,4,26)}}},
 // the windmill: the harp goes round and round, and there is room above it
 mill:{desk:{harp:[46,74,.2],bass:[32,72,0],hum:[52,36,-.3],bells:[9,40,.4],whis:[72,50,-.3]},
  bar(put,d,{c,i,lv}){const r=root(c,38),x=from(c,r+5,6);put('bass',0,5.4,r,-6);if(!lv){[0,1,2,3,2,1].forEach((k,b)=>put('harp',b,Math.min(3,6.7-b),x[k],b?-14:-4));return}
   [0,1,2,3,4,5,4,3,5,4,3,2].forEach((k,b)=>put('harp',b*.5,Math.min(2.6,6.7-b*.5),x[k],b%6?-12:0));if(i%2)put('bass',3,2.6,r+7>47?r-5:r+7,-12);from(c,55,3).forEach(m=>put('hum',0,5.8,m,0));d(54,3,16);d(70,0,20);d(70,1.5,12);d(70,3,18);d(70,4.5,12);
   if(lv===2){d(41,0,56);d(41,3,42);d(54,0,34);d(54,3,40);if(i===7)for(const [k,b] of [3,4,5,5.5].entries())d(43,b,48+k*8)}}},
 // the bakery: a boom and a chick, half asleep, brushes for the broom
 shuffle:{desk:{toy:[8,74,.25],pizz:[45,86,0],clar:[71,46,-.3],bells:[9,38,.4],bone:[57,42,-.3]},
  bar(put,d,{c,next,i,lv}){const r=root(c,41),ch=from(c.length>3?[c[1],c[2],c[3]]:c,67,3);put('pizz',0,1.2,r,0);put('pizz',4,1.2,r+7>50?r-5:r+7,-6);for(const b of [2,6])ch.forEach((m,k)=>put('toy',b+k*.04,.9,m,b-2?-6:0));
   if(lv){if(i%2){put('pizz',6,.8,near(next,r+3),-14);put('pizz',7,.6,near(next,r+1),-18)}put('toy',7,.5,ch[1]+12,-16);for(const b of [2,6])d(40,b,26);for(const b of [0,3,4,7])d(42,b,b%4?16:22);d(77,4,18)}else if(i%2)d(77,6,16);
   if(lv===2){ch.forEach(m=>{put('clar',1,.7,m-12,2);put('clar',4,2.4,m-12,4)});put('bone',0,3.4,r+12,0);d(36,0,42);d(36,4,38);d(54,2,28);d(54,6,30)}}},
 // sandy shoes: a calypso, three and three and two
 calypso:{desk:{gtr:[24,70,.35],bass:[32,94,0],mar:[12,60,-.35],bells:[9,38,.4],pan:[114,54,-.2],brass:[61,48,-.2]},
  bar(put,d,{c,i,lv}){const r=root(c,38),q=r+7>47?r-5:r+7,ch=from(c,60,3);put('bass',0,2.4,r,0);put('bass',3,2.4,q,-6);put('bass',6,1.6,r,-8);for(const b of lv?[1,2.5,4,5.5,7]:[2,6])ch.forEach((m,k)=>put('gtr',b+k*.04,.7,m,lv*3-(b%2?6:0)));
   if(lv){for(const [b,k] of [[0,0],[3,1],[6,2]])put('mar',b,.8,ch[k]+12,-8);for(let b=0;b<8;b++)d(70,b,b%2?16:28);d(37,0,30);d(37,3,34);d(37,6,34);d(64,2,34);d(63,6,34);d(63,7,40)}else d(70,4,22);
   if(lv===2){ch.forEach(m=>{put('brass',0,.8,m,4);put('brass',3,.8,m,2);put('brass',6,1.4,m,4)});d(36,0,56);d(36,4,48);d(39,4,40);if(i===7)for(const [k,b] of [5,6,6.5,7,7.5].entries())d(k<3?48:45,b,50+k*6)}}},
 // the clockmaker's: a harpsichord, plucked strings, and every clock in the shop
 clock:{desk:{hpsi:[6,60,.25],pizz:[45,80,0],xyl:[13,56,-.35],bells:[9,46,.4],reed2:[68,40,-.25]},
  bar(put,d,{c,i,lv}){const r=root(c,41),x=from(c,60,4);x.slice(0,3).forEach((m,k)=>put('hpsi',k*.12,1.6,m,0));for(const [b,k] of lv?[[3,1],[4,2],[5,3],[6,2]]:[[4,2]])put('hpsi',b,.8,x[k],-8);
   put('pizz',0,.8,r,0);put('pizz',4,.8,r+7>50?r-5:r+7,-6);d(76,0,lv?40:30);d(77,2,lv?32:22);d(76,4,lv?34:26);d(77,6,lv?32:22);if(lv){put('pizz',6,.6,r+12,-14);for(const b of [1,3,5,7])d(75,b,14);if(i%4===3)d(81,6,28)}
   if(lv===2){x.slice(0,3).forEach(m=>{put('reed2',0,2.6,m,4);put('reed2',4,2.6,m,2)});d(36,0,48);d(36,4,42);d(38,2,34);d(38,6,38);if(i%4===0)d(53,0,40)}}},
 // the road home: a guitar picked thumb and fingers, brushes for feet
 folk:{desk:{pick:[25,80,.25],bass:[32,78,0],acc:[21,36,-.35],bells:[9,36,.4]},
  bar(put,d,{c,i,lv}){const r=root(c,40),q=r+7,x=from(c,62,3);put('pick',0,2,r,0);put('pick',2,1.8,q,-10);put('pick',4,2,r+12>56?r:r+12,-6);put('pick',6,1.8,q,-10);for(const [b,k] of lv?[[0,2],[1,1],[3,2],[5,0],[6,2],[7,1]]:[[3,1],[7,2]])put('pick',b,1.4,x[k],b%2?-12:-4);
   if(lv){put('bass',0,3.4,r>47?r-12:r,-4);put('bass',4,3.2,q>47?q-12:q,-10);from(c,55,3).forEach(m=>put('acc',0,7.6,m,0));d(40,2,24);d(40,6,28);d(70,0,20);d(70,3,12);d(70,4,18);d(70,7,14)}
   if(lv===2){from(c,60,3).forEach(m=>{put('acc',2,1,m,16);put('acc',6,1,m,16)});d(36,0,52);d(36,4,46);d(36,5,34);d(38,2,40);d(38,6,46);d(54,2,30);d(54,6,34)}}},
 // the last one of a set: slow, a heart under it, and everything about to happen
 solemn:{desk:{keys:[0,60,.1],bass:[43,58,0],hum:[52,46,-.3],horn:[60,46,-.2],bells:[9,40,.4]},
  bar(put,d,{c,i,lv}){const r=root(c,36),x=from(c,55,3);put('keys',0,5.6,r,0);put('keys',0,5.6,r+12,-8);for(const b of [2,4])x.forEach((m,k)=>put('keys',b+k*.03,1.8,m,-16+lv*4));put('timp',0,1,root(c,41),-52+lv*8);put('timp',.66,1,root(c,41),-62+lv*8);
   if(lv){put('bass',0,5.7,r,0);x.forEach(m=>put('hum',0,5.9,m,0));if(i%2){put('keys',5,1,x[1],-16);put('timp',5,.8,root(c,41),-50)}}
   // the pawn crowned, and to the end: everything that was about to happen happens
   if(lv===2){x.forEach(m=>{put('horn',0,5.8,m,18);put('hum',0,5.8,m+12,16)});for(let b=0;b<6;b++){put('bass',b,.8,r+(b===5?7:0),b%2?4:18);put('keys',b,.8,r+(b%2?12:0),b%2?8:20)}
    for(const [b,v] of [[0,-6],[1.5,-20],[2,-14],[4,-10],[5,-16],[5.5,-12]])put('timp',b,.8,root(c,41),v);put('tbn',0,2.8,r+12,-16);put('tbn',3,2.6,near(c.slice(0,3),r+19),-22);
    d(36,0,92);d(41,2,70);d(36,3,74);d(41,4,76);for(const b of [0,1,1.5,2,3,3.5,4,5,5.5])d(38,b,b%1?40:54);if(i%2===0)d(49,0,82);if(i===7)for(const [k,b] of [4,4.5,5,5.25,5.5,5.75].entries())d(41,b,70+k*6)}}},
 // full sail: a gallop on two guitars, a horn far off
 sail:{desk:{gtr:[25,70,.3],nyl:[24,62,-.3],bass:[32,88,0],horn:[60,40,-.2],bells:[9,40,.4],whis:[72,50,-.35]},
  bar(put,d,{c,next,i,lv}){const r=root(c,38),q=r+7>47?r-5:r+7,ch=from(c,57,4);put('bass',0,2.8,r,0);put('bass',3,.8,r,-14);put('bass',4,2.6,q,-6);if(i%4===3)put('bass',7,.8,near(next,r+2),-12);
   for(const [b,v] of lv?[[0,2],[1,-14],[1.5,-10],[2,0],[3,-12],[4,0],[5,-14],[5.5,-10],[6,-2],[7,-12]]:[[0,0],[2,-6],[4,-2],[6,-6]])(b%2?[...ch].reverse():ch).slice(0,b%1||b%2?2:4).forEach((m,k)=>put('gtr',b+k*.05,.9,m,v));
   if(lv){ch.slice(0,3).forEach((m,k)=>put('nyl',[0,3,6][k],1.6,m+12,-8));put('horn',0,7.6,near([c[1]],58),0);put('horn',0,7.6,near([c[2]],64),-4);d(36,0,52);d(36,4,46);for(const [b,v] of [[2,34],[3,16],[3.5,20],[6,38],[7,18],[7.5,22]])d(38,b,v);d(54,2,24);d(54,6,28)}
   if(lv===2){for(let b=0;b<8;b++)d(54,b,b%2?22:36);d(38,2,60);d(38,6,64);if(i%4===0)d(49,0,58);if(i===7)for(const [k,b] of [5,5.5,6,6.5,7,7.5].entries())d(k<3?45:41,b,54+k*6);ch.slice(0,3).forEach(m=>put('horn',4,3.6,m,14))}}},
 // fireflies: a vibraphone blinking here and there in the dark
 glow:{desk:{vib:[11,64,.3],bass:[32,74,0],hum:[52,38,-.3],bells:[10,46,.4],kal:[108,70,-.35],cl:[71,46,.1]},
  bar(put,d,{c,i,lv}){const r=root(c,38),x=from(c,62,5);put('bass',0,5.6,r,0);for(const [b,k] of lv?(i%2?[[1,2],[2.5,4],[5,3],[6.5,1]]:[[0,1],[1.5,3],[4,4],[5.5,2],[7,3]]):[[2,i%2?3:1],[5,2]])put('vib',b,Math.min(3,7.6-b),x[k],b%1?-10:0);
   if(lv){put('bass',6,1.7,r+7>47?r-5:r+7,-14);from(c,55,3).forEach(m=>put('hum',0,7.7,m,0));put('kal',3,2,x[2]+12,-4);if(i%2)put('kal',7,1,x[1]+12,-12);for(const b of [1,3,5,7])d(82,b,18);d(75,i%2?6:2.5,16);d(75,i%2?6.5:3,10)}
   if(lv===2){x.slice(0,3).forEach(m=>{put('cl',0,3.6,m-12,6);put('cl',4,3.6,m-12,4)});d(36,0,44);d(36,3.5,32);d(37,4,34);for(let b=0;b<8;b++)d(82,b,b%2?18:28);d(81,0,30)}}},
 // the mail run: a train of brushes, boom and chick
 train:{desk:{gtr:[25,74,.3],bass:[32,90,0],nyl:[24,56,-.35],bells:[9,38,.4],hon:[3,58,-.2]},
  bar(put,d,{c,next,i,lv}){const r=root(c,38),q=r+7>47?r-5:r+7,ch=from(c,60,3);put('bass',0,1.6,r,0);put('bass',4,1.6,q,-4);if(lv&&i%2)put('bass',6,1.4,near(next,r+3),-12);put('gtr',0,1,r+12,0);put('gtr',4,1,q+12,-4);for(const b of [2,6])ch.forEach((m,k)=>put('gtr',b+k*.04,.7,m,-2));
   if(lv){for(const b of [1,3,5,7])put('nyl',b,.7,ch[(b>>1)%3]+12,-6);for(let b=0;b<8;b+=.5)d(40,b,b%2===0?(b%4===2?34:22):b%1?8:14);d(36,0,46);d(36,4,42)}else d(40,2,14);
   if(lv===2){for(const b of [2,3,6,7])ch.forEach(m=>put('hon',b,.6,m,b%2?-8:4));d(38,2,48);d(38,6,54);for(const b of [1,3,5,7])d(54,b,26);if(i%8===0)d(49,0,46);if(i===7)for(const [k,b] of [6,6.5,7,7.5].entries())d(38,b,48+k*8)}}},
 // paper lanterns: plucked and slow to answer, a skin drum down the street
 lantern:{desk:{harp:[46,70,.25],mar:[12,56,-.3],bass:[32,72,0],bells:[9,42,.4],koto:[107,54,-.4],hum:[52,34,.1]},
  bar(put,d,{c,i,lv}){const r=root(c,38),q=r+7>47?r-5:r+7,x=from(c,57,5);put('bass',0,3.4,r,0);put('bass',4,3.2,q,-10);for(const [b,k] of i%2?[[0,2],[3,1],[4,3],[6,2]]:[[0,0],[1,1],[2,2],[4,3],[6,1]])if(lv||b%4===0)put('harp',b,3,x[k],b?-8:0);
   if(lv){for(const [b,k] of [[3,3],[5,4],[7,2]])put('mar',b,.8,x[k],-6);if(i%4===3)[4,3,2,1].forEach((k,n)=>put('koto',6+n*.5,1.2,x[k]+12,-4));d(41,0,46);d(41,3,28);d(76,4,18);d(77,6,16);if(i%4===0)d(81,0,26)}
   if(lv===2){x.slice(0,3).forEach(m=>put('hum',0,7.6,m+(m<62?12:0),8));d(41,0,72);d(41,3,48);d(41,4,60);d(41,6,44);d(45,7,46);for(const b of [2,5,7])d(76,b,34);if(i%4===0)d(49,0,40);for(const [b,k] of [[0,0],[2,1],[4,2],[6,1]])put('koto',b,1.8,x[k]+12,6)}}},
 // the little parade: a drum, a tuba and too many children
 march:{desk:{horn:[60,50,-.3],tuba:[58,74,0],glo:[9,40,.35],bells:[9,42,.4],cla:[71,46,.25],pizz:[45,70,.1]},
  bar(put,d,{c,i,lv}){const r=root(c,36),q=r+7>46?r-5:r+7,ch=from(c,58,3);put('tuba',0,1.4,r,0);put('tuba',4,1.4,q,-4);for(const b of [2,6])ch.forEach(m=>{put('horn',b,.8,m,lv*4);if(lv)put('cla',b,.8,m+12,-4)});
   d(38,0,lv?36:24);d(38,2,lv?30:18);d(38,4,lv?34:24);d(38,6,lv?28:18);if(lv){d(36,0,50);d(36,4,46);for(const b of [3,3.5,7,7.5])d(38,b,18);d(42,2,20);d(42,6,20);if(i%4===3){put('glo',6,.8,ch[1]+24,0);put('glo',7,.8,ch[2]+24,0)}}
   if(lv===2){ch.forEach(m=>{put('horn',3,.6,m,6);put('horn',7,.6,m,6)});d(36,0,78);d(36,4,72);for(const b of [0,2,4,6])d(38,b,56);for(const b of [1,3,3.5,5,7,7.5])d(38,b,38);for(const b of [2,6])d(49,b,30);if(i%8===0)d(49,0,60)}}},
 // first snow: little bells, a celesta coming down
 snow:{desk:{harp:[46,54,.1],cel:[8,60,.3],pizz:[45,78,0],hum:[52,40,-.25],bells:[9,42,.4],cl:[71,44,-.35]},
  bar(put,d,{c,i,lv}){const r=root(c,43),x=from(c,69,5);put('pizz',0,1,r,0);put('pizz',4,1,r+7>50?r-5:r+7,-6);(lv?(i%2?[[0,4],[1,3],[2,2],[4,3],[5,2],[6,1]]:[[0,3],[2,4],[3,3],[4,2],[6,3]]):[[0,3],[4,2]]).forEach(([b,k])=>put('cel',b,1.6,x[k],b%2?-12:-4));
   if(lv){from(c,57,3).forEach(m=>put('hum',0,7.7,m,0));put('pizz',6,.8,r+12,-14);for(const b of [0,2,4,6])d(54,b,b%4?20:26);for(const b of [1,3,5,7])d(54,b,10);if(i%4===0)d(81,0,30)}else d(54,0,14);
   if(lv===2){from(c,57,3).forEach(m=>{put('cl',0,3.6,m,8);put('cl',4,3.6,m,8)});from(c,57,6).forEach((m,k)=>put('harp',k*.5,3,m,0));for(let b=0;b<8;b++)d(54,b,b%2?28:44);d(36,0,52);d(36,4,46);d(40,2,30);d(40,6,34)}}},
 // the harvest dance: a slip jig, three threes to a bar, a frame drum and stamping
 slip:{desk:{gtr:[25,72,.3],acc:[21,46,-.35],bass:[32,86,0],bells:[9,40,.4],whis:[72,52,-.2]},
  bar(put,d,{c,i,lv}){const r=root(c,38),q=r+7>47?r-5:r+7,ch=from(c,57,4);put('bass',0,2.6,r,0);put('bass',3,2.4,q,-8);put('bass',6,2.4,r+12>50?r:r+12,-6);for(const b of [0,3,6]){ch.forEach((m,k)=>put('gtr',b+k*.05,1.5,m,b?-6:0));if(lv)ch.slice(1,3).forEach(m=>put('gtr',b+2,.7,m,-14))}
   if(lv){from(c,57,3).slice(0,2).forEach(m=>put('acc',0,8.8,m,0));for(const [b,v] of [[0,60],[2,28],[3,44],[5,28],[6,50],[7,22],[8,32]])d(b%3?63:64,b,v);d(70,1,16);d(70,4,16);d(70,7,16)}else d(63,6,20);
   if(lv===2){for(const b of [0,3,6]){d(36,b,b?52:66);d(39,b,b===6?48:26)}for(const b of [2,5,8])d(54,b,30);from(c,57,3).forEach(m=>{put('acc',3,.8,m,22);put('acc',6,.8,m,24)});if(i%8===0)d(49,0,48);if(i===7)for(const [k,b] of [6,7,8,8.5].entries())d(43,b,56+k*8)}}},
 // the long evening before (a set's last puzzle, four in a bar): a piano tolling low, a harp answering, a drum like a heart; crowned, everything at once
 vigil:{desk:{keys:[0,62,.1],bass:[43,58,0],hum:[52,44,-.3],horn:[60,46,-.2],bells:[9,40,.4],harp:[46,58,.3]},
  bar(put,d,{c,i,lv}){const r=root(c,36),x=from(c,55,4);put('keys',0,7.6,r,0);put('keys',0,7.6,r+12,-8);put('timp',0,1,root(c,41),-52+lv*8);put('timp',.66,1,root(c,41),-62+lv*8);
   for(const [b,k] of i%2?[[2,1],[4,2],[6,1]]:[[2,0],[4,1],[6,2]])put('harp',b,2.4,x[k]+12,-12+lv*4);
   if(lv){put('bass',0,7.7,r,0);x.slice(0,3).forEach(m=>put('hum',0,7.9,m,0));put('keys',4,3,x[1],-18);if(i%2)put('timp',6,.8,root(c,41),-50)}
   if(lv===2){x.slice(0,3).forEach(m=>{put('horn',0,7.8,m,18);put('hum',0,7.8,m+12,16)});for(let b=0;b<8;b++){put('bass',b,.8,r+(b===7?7:0),b%2?4:18);put('keys',b,.8,r+(b%2?12:0),b%2?8:20)}
    for(const [b,v] of [[0,-6],[2,-14],[3,-20],[4,-10],[6,-14],[7,-12]])put('timp',b,.8,root(c,41),v);put('tbn',0,3.8,r+12,-16);put('tbn',4,3.6,near(c.slice(0,3),r+19),-22);
    d(36,0,92);d(41,2,66);d(36,4,78);d(41,6,70);for(const b of [0,2,3,4,6,7,7.5])d(38,b,b%1?40:b%2?44:54);if(i%2===0)d(49,0,82);if(i===7)for(const [k,b] of [6,6.5,7,7.25,7.5,7.75].entries())d(41,b,70+k*6)}}},
 // ---- six more, for the later sets. as: whose tables it borrows (the blue voice, the way down, the drums a capture brings, where they are not its own). lead: who doubles the tune when everybody plays
 // bossa: a nylon guitar a little off the beat, a thumb under it, a shaker like sand
 bossa:{as:'glow',lead:['fl',79],desk:{nyl:[24,72,.25],bass:[32,70,0],fl:[73,44,-.3],bells:[9,40,.4],ep:[4,40,-.2]},
  bar(put,d,{c,next,i,lv}){const r=root(c,38),q=r+7>47?r-5:r+7,ch=from(c,57,3);put('bass',0,2.6,r,0);put('bass',3,.9,q,-12);put('bass',4,2.6,q,-4);if(lv)put('bass',7,.9,near(next,r+2),-14);
   for(const [b,l] of i%2?[[1,1.6],[3,.9],[5,1.6],[6,1.6]]:[[0,1.6],[2,.9],[3,1.8],[6,1.6]])if(lv||b<5)ch.forEach((m,k)=>put('nyl',b+k*.03,l,m,(b%2?-6:0)+lv*3));
   if(lv){for(let b=0;b<8;b++)d(70,b,b%2?10:16);d(37,2,22);d(37,5,18);if(i%2)d(37,7,16)}
   if(lv===2){from(c,60,3).forEach(m=>put('ep',0,7.6,m,6));d(36,0,36);d(36,3,24);d(36,4,34);d(36,7,22);for(const b of [1,3,5,7])d(69,b,20)}}},
 // the boat song: six in a bar, rocking: a low note and two that lean on it
 lull:{as:'mill',lead:['ob',76],desk:{keys:[0,60,.1],bass:[32,62,0],hum:[52,34,-.3],bells:[9,40,.4],ob:[68,46,-.25]},
  bar(put,d,{c,i,lv}){const r=root(c,38),x=from(c,55,4);put('keys',0,2.8,r+12>55?r:r+12,-2);put('bass',0,5.6,r,-4);
   for(const [b,k] of [[1,1],[2,2],[3,0],[4,1],[5,2]])if(lv||b!==4)put('keys',b,b===2||b===5?1.6:1,x[k+(i%2&&b>3?1:0)],b===3?-8:-14+lv*3);
   if(lv){x.slice(0,3).forEach(m=>put('hum',0,5.8,m+(m<60?12:0),0));d(70,0,18);d(70,3,14);if(i%4===0)d(81,0,24)}
   if(lv===2){d(41,0,50);d(41,3,36);d(54,2,22);d(54,5,26);from(c,67,4).forEach((m,k)=>put('keys',k*1.5,2,m+12,-10))}}},
 // a music box: three in a bar, a comb of little notes going up and coming back, one plucked note under them
 box:{as:'waltz',lead:['cl',74],desk:{box:[10,66,.25],pizz:[45,70,0],hum:[52,36,-.25],bells:[9,40,.4],cl:[71,44,-.3],harp:[46,50,.1]},
  bar(put,d,{c,i,lv}){const r=root(c,43),x=from(c,67,5);put('pizz',0,1.6,r,0);if(lv)put('pizz',4,1,r+7>52?r-5:r+7,-12);
   (i%2?[2,3,4,3,2,1]:[0,1,2,3,2,1]).forEach((k,b)=>{if(lv||b%2===0)put('box',b,1.8,x[k],b?-12:-2)});
   if(lv){from(c,57,3).forEach(m=>put('hum',0,5.7,m,0));if(i%2===0)d(81,0,22);d(54,2,12);d(54,4,10)}
   if(lv===2){from(c,57,6).forEach((m,k)=>put('harp',k,2.5,m,0));d(41,0,44);d(54,2,30);d(54,4,26)}}},
 // the habanera: a bass that leans, long, short, long, long, and a guitar answering after it
 haba:{as:'lantern',lead:['cl',67],desk:{gtr:[24,70,.3],bass:[32,84,0],acc:[21,40,-.35],bells:[9,40,.4],cl:[71,46,-.2]},
  bar(put,d,{c,next,i,lv}){const r=root(c,38),q=r+7>47?r-5:r+7,ch=from(c,57,3);put('bass',0,2.8,r,0);put('bass',3,.9,near(c,r+3),-12);put('bass',4,1.8,q,-4);put('bass',6,1.8,i%4===3?near(next,r+2):near(c,r+4),-8);
   for(const b of lv?[2,5,6]:[2,6])ch.forEach((m,k)=>put('gtr',b+k*.04,b===5?.8:1.3,m,b===5?-12:-2+lv*3));
   if(lv){ch.slice(0,2).forEach(m=>put('acc',0,7.6,m,0));d(75,0,22);d(75,3,18);d(75,4,20);d(75,6,20);d(70,2,14);d(70,5,10);d(70,7,12)}
   if(lv===2){d(36,0,40);d(36,3,26);d(36,4,36);d(36,6,34);d(54,2,28);d(54,6,28);ch.forEach(m=>put('acc',4,3.4,m+12,10))}}},
 // twelve: four slow beats of three, a piano turning the chord over, a brush on two and four
 twelve:{as:'rain',lead:['cl',67],desk:{keys:[0,62,.1],bass:[32,60,0],hum:[52,34,-.25],bells:[9,40,.4],cl:[71,44,-.3]},
  drums:{0:[[0,41,60],[6,45,40],[9,45,32]],1:[[0,41,56],[3,45,34],[6,43,42]],2:[[0,41,62],[3,75,26],[6,45,42],[9,75,30],[11,45,30]],3:[[0,41,64],[6,45,44],[8,45,48],[9,43,54],[11,41,60]]},
  bar(put,d,{c,i,lv}){const r=root(c,36),x=from(c,57,4);put('bass',0,5.6,r,0);put('bass',6,5.4,r+7>46?r-5:r+7,-8);
   for(let b=0;b<12;b++){const k=(i%2?[0,1,2,1,2,3,2,1,2,3,2,1]:[0,1,2,1,2,3,0,1,2,3,2,1])[b];if(lv||b%3!==1)put('keys',b,1.7,x[k],b%3?-14+lv*3:-4)}
   if(lv){x.slice(0,3).forEach(m=>put('hum',0,11.6,m+(m<60?12:0),0));d(40,3,14);d(40,9,16);if(i%4===0)d(81,0,22)}
   if(lv===2){for(let b=0;b<12;b++)d(51,b,b%3?10:22);d(36,0,36);d(36,6,30);x.slice(0,3).forEach(m=>put('hum',0,11.4,m+12,6))}}},
 // five: five in a bar, three and two, a piano that limps and likes it
 five:{as:'swing',lead:['vib',79],desk:{keys:[0,60,.15],bass:[32,84,0],vib:[11,50,.35],bells:[9,38,.4]},
  drums:{0:[[0,64,58],[3,63,36],[4,37,44],[6,64,46],[8,37,48]],1:[[0,64,54],[2,37,40],[4,63,44],[6,37,48],[9,63,36]],2:[[0,64,58],[2,75,34],[4,37,46],[6,64,46],[7,75,34],[8,37,48]],3:[[0,64,60],[4,37,50],[6,63,54],[7,62,48],[8,64,62],[9,64,56]]},
  bar(put,d,{c,next,i,lv}){const r=root(c,37),q=r+7>47?r-5:r+7,ch=from(c,57,3);put('bass',0,5.6,r,0);put('bass',6,lv&&i%2?1.8:3.6,q,-6);if(lv&&i%2)put('bass',8,1.8,near(next,r+2),-10);
   for(const [b,l,v] of [[2,1.6,0],[4,.9,-10],[8,1.6,-4]])if(lv||b!==4)ch.forEach((m,k)=>put('keys',b+k*.03,l,m,v+lv*3));
   if(lv){for(const b of [0,2,4,6,8])d(51,b,b===0||b===6?26:16);d(44,4,24);d(44,8,26)}
   if(lv===2){ch.forEach(m=>put('vib',0,5.6,m+12,0));d(36,0,34);d(36,6,30);d(40,4,26);d(40,8,30)}}}};
const kin=S=>BAND[S.groove].as??S.groove;
export const eighth=S=>30/S.bpm/(S.beat===3?1.5:1);
const all=(s,S,w)=>bars(s,S.m,S.id+' '+w).flatMap((b,i)=>b.map(([x,l,m])=>[i*S.m+x,l,m+S.key,i]));
export const tune=S=>all(S.tune,S,'tune');
// a singer has the tune in the octave its voice sits in
const mid=T=>[...T].map(n=>n[2]).sort((a,b)=>a-b)[T.length>>1];
export const sits=(T,at)=>12*Math.round((at-mid(T))/12);
// a singer's part: the tune, or a second under it, the nearest note of the chord a third to a sixth below
export function voice(S,w,second){if(second&&S.round?.[w]){const T=all(S.round[w],S,'round'),up=sits(T,S.cast[w][2]);return T.map(([x,l,m])=>[w,x,l*1.1,m+up,x%S.m===0?6:x%2?-6:0])}
 const T=tune(S),up=sits(T,S.cast[w][2]),ch=S.prog.split('|').map(c=>pcs(c,S.key));
 return T.map(([x,l,m,i])=>{let n=m;if(second){n=m-3;while(!ch[i].includes(n%12))n--}return [w,x,l,n+up,x%S.m===0?5:x%S.beat?-5:0]})}
export function lowLine(S){const L=all(S.low,S,'low'),up=sits(L,S.cast.low[2]);return L.map(([x,l,m])=>['low',x,l,m+up,x%S.m?-4:0])}
// the band under so many bars. lv 0 a few, 1 the band, 2 everybody, with the tune doubled an octave off and bells on its long notes
// ---- cozy. How cheerful a song is, in one number, from what the two Marcos liked first (Grandma's House, Rainy Window) have little of: speed, a busy tune,
// a high lead, drums, a thick band (26 Dec: "Some songs feel a tad too cheerful"). Those two are .8 and .6; the four first songs he passed reach 1.33, and
// that is the mark. A song over it is not recorded: its band is thinned and its drums turned down first, and what is left is the tempo's to fix, in the score
export const MARK=1.34;
export function measure(S,b=under(S,S.prog,1,null,false,true)){const E=eighth(S),T=tune(S),sec=S.prog.split('|').length*S.m*E,v=voice(S,'p').map(e=>e[3]).sort((a,b)=>a-b),d=b.filter(e=>e[0]==='d');
 const q={pulse:60/(S.beat*E),tune:T.length/sec,top:v.at(-1),mid:v[v.length>>1],drums:d.reduce((a,e)=>a+e[4],0)/sec,band:(b.length-d.length)/sec};
 return {...q,cheer:.35*q.pulse/110+.2*q.tune/2+.15*(q.mid-64)/12+.2*q.drums/100+.1*q.band/8}}
export function under(S,prog,lv,motif,blue,raw){const G=BAND[S.groove],cs=prog.split('|').map(c=>pcs(c,S.key)),band=[],first=pcs(S.prog.split('|')[0],S.key);
 cs.forEach((c,i)=>G.bar((w,x,l,m,v)=>band.push([w,i*S.m+x,l,m,v]),(n,x,v)=>band.push(['d',i*S.m+x,.5,n,v]),{c,next:cs[i+1]??first,i:i%8,lv,key:S.key}));
 if(motif)for(const [x,l,m] of all(motif,S,'motif'))band.push(['bells',x,l*1.6,m+(m<76?12:0),6]);
 // in blue: a few of the band, no drums to speak of, and one long note held in the middle of each chord
 if(blue){const w={waltz:'hrn',jig:'drone',bounce:'reed',swing:'tbn',carousel:'hrn',polka:'reed',rain:'tbn',mill:'hrn',shuffle:'reed',calypso:'tbn',clock:'reed',folk:'hrn',solemn:'tbn',sail:'hrn',glow:'tbn',train:'reed',lantern:'hrn',march:'tbn',snow:'reed',slip:'hrn',vigil:'hrn'}[kin(S)];cs.forEach((c,i)=>band.push([w,i*S.m,S.m*.97,from([c[1]],53,1)[0],{hrn:-34,drone:4,reed:-22,tbn:-42}[w]]))}
 // everybody: bells and harp running up and down the chord too, for the queen's first bars
 if(lv===2)cs.forEach((c,i)=>{const up=from(c.slice(0,3),72,6),l=[...up,...up.slice(1,-1).reverse()];for(let k=0;k<S.m*2;k++){band.push(['glk',i*S.m+k*.5,.5,l[k%l.length]+(k%2?12:0),k%4?-34:-22]);if(k%2===0)band.push(['harpy',i*S.m+k*.5,1.5,l[(k/2)%l.length],-8])}});
 if(lv===2){const T=tune(S),[who,at]=G.lead??{waltz:['clar',65],jig:['whis',88],bounce:['tpt',67],swing:['vib',79],polka:['whis',88],carousel:['horn',67],rain:['fl',79],mill:['whis',88],shuffle:['clar',65],calypso:['pan',84],clock:['xyl',84],folk:['acc',74],solemn:['t1',74],sail:['whis',88],glow:['cl',67],train:['hon',79],lantern:['koto',79],march:['glo',91],snow:['cl',74],slip:['whis',88],vigil:['t1',74]}[kin(S)],a=sits(T,at),b=sits(T,86);if(S.epic)for(const [x,l,m] of T)band.push(['hrn',x,l,m+sits(T,64),14]);for(const [x,l,m] of T){band.push([who,x,l,m+a,0]);if(l>=2)band.push(['bells',x,3,m+b,8])}}
 // the song itself, kept cozy: no thicker than fifteen notes a second (the soft ones off the beat go first), and the drums no harder than the mark allows
 if(lv===1&&!blue&&!raw){const sec=cs.length*S.m*eighth(S),nd=band.filter(e=>e[0]!=='d'),over=nd.length-Math.floor(15*sec);
  if(over>0){const gone=new Set(nd.filter(e=>e[1]%S.beat!==0).sort((a,b)=>a[4]-b[4]||b[1]-a[1]).slice(0,over));band.splice(0,band.length,...band.filter(e=>!gone.has(e)))}
  const q=measure(S,band);if(q.cheer>MARK&&q.drums>0){const k=Math.max(.5,1-(q.cheer-1.3)*500/q.drums);for(const e of band)if(e[0]==='d')e[4]*=k}}
 return band}
// the ending of a won puzzle, a celebration on the same tune: a beat of drum roll and a run up to it, then the tune's first bars in the brass, two trumpets
// and horns, a flute over them, the pieces' own instruments all with them and the song's band under, to a long last chord with the bells coming down
const FAN={t1:[56,104,-.15],t2:[56,90,.2],hrn:[60,84,-.35],tbn:[57,92,.3],timp:[47,104,0],picc:[72,84,.35],glk:[9,72,.4],reed:[68,66,-.2],harpy:[46,62,-.4]};
// the run into a crowning: two beats, up the key's five notes, harp and bells, on a roll that opens into a crash
function runUp(S){const five=[0,2,4,7,9].map(x=>(x+S.key)%12),N=S.beat*4,top=from(five,84,1)[0],l=[];for(let n=top;l.length<N;n--)if(five.includes(((n%12)+12)%12))l.unshift(n);const ev=[],T=S.beat*2;
 l.forEach((n,k)=>{ev.push(['harpy',k*.5,2.5,n,-6+k*30/N],['glk',k*.5,1,n+12,-34+k*30/N]);if(k>=N/2)ev.push(['picc',k*.5,.45,n,-26+k*22/N])});for(let k=0;k<S.beat*8;k++)ev.push(['d',k*.25,.25,38,18+k*56/(S.beat*8)]);
 ev.push(['d',T,4,49,96],['d',T,.5,36,100],['timp',T,3,root([S.key%12],41),4]);from([S.key%12,(S.key+4)%12,(S.key+7)%12],84,5).reverse().forEach((n,k)=>ev.push(['glk',T+k*.5,3,n,-6-k*4]));return ev}
// the way down into it, as the last piece is taken: a hit, and drums falling away slower and slower while the bass walks down from the key into its minor, so
// the change is played and not a cut. Each band its own: [drum, how hard] a stroke. DOWN: when each falls, in eighths; the last is where the tune comes in
const DOWN=[0,1,2,3.1,4.4,5.9,7.6],FALL={waltz:[[41,104],[45,70],[45,60],[43,64],[43,52],[41,56]],jig:[[64,112],[63,78],[64,66],[64,74],[41,60],[41,66]],bounce:[[41,104],[77,84],[48,62],[77,72],[45,58],[41,60]],swing:[[36,100],[38,56],[48,58],[45,58],[43,54],[41,56]],
 carousel:[[41,104],[54,74],[45,62],[54,56],[43,54],[41,56]],polka:[[41,104],[54,78],[45,62],[54,60],[43,54],[41,58]],rain:[[41,92],[45,56],[45,50],[43,52],[43,46],[41,50]],mill:[[41,100],[47,64],[45,60],[54,50],[43,54],[41,56]],shuffle:[[36,100],[77,76],[40,54],[77,64],[43,54],[41,56]],
 calypso:[[64,112],[63,80],[48,62],[64,72],[45,58],[41,62]],clock:[[41,100],[76,84],[77,72],[76,62],[77,54],[41,56]],folk:[[36,104],[40,64],[45,62],[40,52],[43,54],[41,56]],solemn:[[41,112],[41,74],[43,64],[41,66],[43,54],[41,60]],
 sail:[[36,106],[38,70],[45,66],[38,56],[43,56],[41,60]],glow:[[41,94],[75,60],[45,52],[75,48],[43,48],[41,52]],train:[[36,102],[40,70],[45,62],[40,54],[43,54],[41,56]],lantern:[[41,106],[76,68],[45,60],[77,58],[43,52],[41,58]],
 march:[[36,106],[38,74],[38,62],[45,60],[38,50],[41,58]],snow:[[41,96],[54,64],[45,54],[54,50],[43,48],[41,52]],slip:[[64,112],[63,78],[45,64],[63,64],[43,56],[41,62]],vigil:[[41,112],[41,74],[43,64],[41,66],[43,54],[41,60]]};
// the turn: black's answer is known the moment the move lands, so the song starts to go before the blow (Marcos, 26 Dec: "from the moment a player makes a move
// we already know black upcoming dead blow before it happens"). The band stops; over a roll that grows, the bass climbs the last steps to the key, and the hit
// that starts the way down is its next beat. Played from as far back as there is time for, so it always ends there
export const turnLen=S=>Math.ceil(1.75/(S.beat*eighth(S)))*S.beat;
function turn(S){const L=turnLen(S),N=L/S.beat,ev=[],key=Object.keys(BAND[S.groove].desk)[0],home=root([S.key%12],43),V=[7,11,2].map(x=>(x+S.key)%12),ch=from(V,57,3),stk=FALL[kin(S)][1][0],h=S.beat/2;
 for(let i=0;i<N;i++){const left=N-i,x=i*S.beat,n=home+(left>3?-5:[0,-1,-3,-5][left]),v=-Math.min(5,left)*5;ev.push([key,x,S.beat*.9,n,16+v],[key,x,S.beat*.9,n+12,10+v],['timp',x,S.beat*.8,n,v]);ch.forEach(m=>ev.push(['hrn',x,S.beat*.95,m,v-6]));ch.forEach(m=>ev.push([key,x+h,h*.7,m,v+2]))}
 for(let k=0;k<L*4;k++)ev.push(['d',k/4,.25,38,12+46*(k/(L*4))**2]);for(let k=0;k<L;k++)ev.push(['d',k,.5,stk,28+44*k/L]);return ev}
// a lost puzzle: the tune's own first bars, in the minor and slow, one singer left, the band's keys or strings opening a chord under it, one to a bar
const SLOW=1.4;
function mourn(S){const [chs,t,w]=S.fail,cs=chs.split('|').map(c=>pcs(c,S.key)),ev=[],key=Object.keys(BAND[S.groove].desk)[0],T=all(t,S,'lost'),up=sits(T,Math.min(70,S.cast[w][2]));for(const [x,l,n] of T)ev.push([w,x*SLOW,l*SLOW,n+up,x%S.m?-14:-6]);
 const D=DOWN[6],low=root([S.key%12],40);for(const e of ev)e[1]+=D;FALL[kin(S)].forEach(([n,v],k)=>ev.push(['d',DOWN[k],1,n,v]));ev.push(['d',0,4,49,52],['timp',0,2,low,-6]);
 for(let k=0;k<14;k++)ev.push(['timp',4.4+k*.23,.3,low-5,-66+k*2]);
 [[0,2,0],[2,2.4,-2],[4.4,1.5,-4],[5.9,1.7,-5]].forEach(([x,l,d],k)=>{ev.push([key,x,l,low+d,2-k*4]);ev.push([key,x,l,low+d+12,-4-k*4])});
 cs.forEach((c,i)=>{const x=D+i*S.m*SLOW,L=S.m*SLOW;ev.push([key,x,L*.95,root(c,38),-14]);from(c.slice(0,3),52,4).forEach((n,k)=>ev.push([key,x+(k+1)*(i===cs.length-1?.7:S.beat*SLOW/2),L*.7,n,-20-k*2]))});return {ev,len:D+cs.length*S.m*SLOW,from:D}}
export function whole(S,[chs,t]){const G=BAND[S.groove],cs=chs.split('|').map(c=>pcs(c,S.key)),ev=[],m=S.m,b0=S.beat,N=cs.length,T=all(t,S,'ending').map(([x,l,n,i])=>[x+b0,l,n,i]),end=b0+(N-1)*m;
 cs.forEach((c,i)=>{if(i===N-1)return;G.bar((w,x,l,n,v)=>ev.push([w,b0+i*m+x,l,n,v]),(n,x,v)=>ev.push(['d',b0+i*m+x,.5,n,v]),{c,next:cs[i+1]??c,i,lv:2,key:S.key})});
 const up=w=>sits(T,S.cast[w][2]);
 const a=sits(T,S.top??76),hi=sits(T,90),bell=sits(T,86),timp=c=>root(c,41);
 // the way in: up the chord, a sixteenth each, to the first note, over a roll
 {const top=T[0][2]+a,run=[];for(let n=top-1;run.length<S.beat*2;n--)if(cs[0].includes(n%12))run.unshift(n);run.forEach((n,k)=>{if(n>53)ev.push(['t1',k*.5,.45,n,-22+k*4]);ev.push(['picc',k*.5,.45,n+12,-16+k*4]);ev.push(['timp',k*.5,.5,timp(cs[0]),-46+k*9])});for(let k=0;k<S.beat*4;k++)ev.push(['d',k*.25,.25,38,Math.min(92,34+k*(S.beat===3?5:8))])}
 for(const [x,l,n,i] of T){let two=n-3;while(!cs[i].includes(two%12))two--;const last=i===N-1&&l>=4,L=last?m*1.15:l;ev.push(['t1',x,L,n+a,(x-b0)%m===0?8:0],['t2',x,L,two+a,0],['picc',x,L,n+hi,0]);for(const w in S.cast)if(w!=='low')ev.push([w,x,L,n+up(w),2]);if(l>=1)ev.push(['glk',x,Math.max(1,l*.85),n+bell,0])}
 cs.forEach((c,i)=>{const x=b0+i*m,h=S.beat===3?3:m===6?4:4,ch=from(c.slice(0,3),55,3),last=i===N-1;ch.forEach(n=>ev.push(['hrn',x,last?m*1.15:m*.95,n,0]));for(const [y,l] of last?[[0,m*1.15]]:[[0,1.4],[h,1.4]]){ev.push(['tbn',x+y,l,root(c,46),0],['tbn',x+y,l,near(c.slice(0,3),root(c,46)+7),-6])}
  ev.push(['timp',x,2,timp(c),4]);if(!last){ev.push(['timp',x+h,1.5,near([c[2]],timp(c)+7),-10]);for(let y=0;y<m;y+=S.beat){ev.push(['d',x+y,.5,38,y?74:88]);ev.push(['d',x+y+S.beat/2+(S.beat===3?.5:0),.5,38,50])}ev.push(['d',x,.5,36,92])}
  if(i===0||i===N-2)ev.push(['d',x,3,49,88])});
 // the last chord: crash, a roll dying away under it, the band's own keys or strings, and bells coming down two octaves
 ev.push(['d',end,4,49,104],['d',end,4,57,84],['d',end,.5,36,104]);for(let k=0;k<m*2;k++)ev.push(['timp',end+k*.5,.5,timp(cs[N-1]),k?-14-k*3:6]);from(cs[N-1],57,4).forEach((n,k)=>ev.push([Object.keys(G.desk)[0],end+k*.08,m,n,14]));ev.push([G.desk.bass?'bass':'pizz',end,m*.9,root(cs[N-1],36),8]);
 // then the set's own few notes on the set's own instrument, the same after every song of it; where a set has none, bells coming down
 const tag=[];if(S.tag){const up=72+S.key<78?12:0;for(const [x,l,n] of abc(S.tag,S.id+' tag').out)tag.push(['tagv',end+S.beat+x,l+2,n+S.key+up,x?0:6])}else from(cs[N-1].slice(0,3),76,7).reverse().forEach((n,k)=>ev.push(['glk',end+1+k*.5,4,n,-2-k*2]));
 return {ev,len:b0+N*m,tag}}
// the ending of a set's last puzzle, once it has been epic all the way there: no brass, no drums. The tune slows down in the major, one singer and then two over a
// harp and a piano, and is let go (Marcos, 26 Dec: "fanfare for final puzzles actually becomes soothing")
function calm(S){const [chs,t]=S.win,cs=chs.split('|').map(c=>pcs(c,S.key)),K=1.18,m=S.m*K,ev=[],T=all(t,S,'ending'),N=cs.length,up=w=>sits(T,S.cast[w][2]),half=N/2*S.m,B=Object.keys(S.cast).find(w=>w!=='p'&&w!=='low');
 for(const [x,l,n,i] of T){let two=n-3;while(!cs[i].includes(two%12))two--;const L=i===N-1?l*1.8:l;ev.push(['p',x*K,L*K,n+up('p'),-10]);if(x>=half){ev.push([B,x*K,L*K,two+up(B),-14]);if(l>=2)ev.push(['glk',x*K,3,n+sits(T,86),-34])}}
 cs.forEach((c,i)=>{const x=i*m,last=i===N-1,r=root(c,36),h=from(c.slice(0,3),r+12,6);ev.push(['keys',x,m*(last?1.8:1),r,-8],['bass',x,m*(last?1.8:1),r,-16]);h.forEach((n,k)=>ev.push(['harpy',x+k*(last?.7:1)*K,4,n,-14-(last?k*3:0)]));from(c.slice(0,3),55,3).forEach(n=>ev.push(['hum',x,m*(last?1.8:1),n,-6]));if(last)from(c.slice(0,3),72,5).forEach((n,k)=>ev.push(['glk',x+3+k*.8,4,n,-36-k*3]))});
 ev.push(['d',0,4,49,30]);return {ev,len:N*m}}
async function play(S,ev,sec,rate=SR){const G=BAND[S.groove],desk={...G.desk,...FAN,...(S.band??{})};if(S.sig){desk.bells=[S.sig[0],S.sig[1],.4];desk.tagv=[S.sig[0],S.sig[2],.25]}for(const k in S.cast)desk[k]=[S.cast[k][0],S.cast[k][1],0];const who=[...new Set(ev.map(e=>e[0]).filter(w=>w!=='d'))],synth=new Synth(rate,{eventsEnabled:false}),E=eighth(S);await synth.processorInitialized;await synth.ready;
 [...new Set([...who.map(w=>desk[w][0]),'d'])].forEach(p=>synth.soundBankManager.addSoundBank(bank(p),'p'+p));const ch=w=>{const c=who.indexOf(w);return c>8?c+1:c};
 who.forEach(w=>{synth.programChange(ch(w),desk[w][0]);synth.controllerChange(ch(w),10,Math.round(64+desk[w][2]*63));synth.controllerChange(ch(w),91,34);synth.controllerChange(ch(w),93,0)});synth.controllerChange(9,91,22);
 const RING=new Set([0,4,6,8,9,10,11,12,13,15,24,25,45,46,105,107,108,114]),sw=x=>S.swing&&Math.abs(x%2-1)<.2?x+.3:x,q=[];for(const [w,x,l,m,v] of ev){const c=w==='d'?9:ch(w),t=Math.max(0,sw(x)*E+(w==='d'?0:Math.abs(rnd())*.01)),vel=w==='d'?v:desk[w][1]+v+rnd()*6;if(vel<8)continue;
  q.push([t,1,c,m,Math.max(12,Math.min(122,Math.round(vel)))],[t+l*E*(w==='d'?1:RING.has(desk[w][0])?1.15:l<=1?.8:.95),0,c,m])}
 q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const N=Math.ceil(sec*rate/128)*128,pcm=new Float32Array(N*2);let k=0;for(let i=0;i<N;i+=128){while(k<q.length&&q[k][0]*rate<=i){const e=q[k++];e[1]?synth.noteOn(e[2],e[3],e[4]):synth.noteOff(e[2],e[3])}const l=new Float32Array(128),r=new Float32Array(128);synth.process(l,r);for(let j=0;j<128;j++){pcm[2*(i+j)]=l[j];pcm[2*(i+j)+1]=r[j]}}
 return pcm}
const rms=(p,a=0,b=p.length)=>{let q=0;for(let i=a;i<b;i++)q+=p[i]*p[i];return Math.sqrt(q/(b-a||1))},scale=(p,k)=>{for(let i=0;i<p.length;i++)p[i]*=k;return p},mono=p=>{const o=new Float32Array(p.length/2);for(let i=0;i<o.length;i++)o[i]=(p[2*i]+p[2*i+1])/2;return o};
// a bar is cut from its line, with the ring after it and the last of the one before it faded in
export const DRUMS={waltz:{0:[[0,64,60],[2,63,46],[4,63,40],[5,62,30]],1:[[0,64,54],[2,63,44],[3,62,30],[4,63,48]],2:[[0,64,62],[1,54,30],[2,63,46],[3,54,30],[4,63,46],[5,54,34]],3:[[0,64,64],[2,63,54],[3,63,58],[4,64,64],[5,64,70]]},
 jig:{0:[[0,41,80],[2,43,50],[3,41,66],[5,43,54],[0,39,40]],1:[[0,41,76],[1,43,40],[2,43,52],[3,39,56],[5,43,54]],2:[[0,41,82],[2,43,52],[3,39,60],[4,43,46],[5,43,56]],3:[[0,41,84],[1,43,60],[2,43,66],[3,41,80],[4,41,70],[5,41,84]]},
 bounce:{0:[[0,36,84],[1.5,62,40],[2,39,56],[3,63,50],[4,36,70],[5,62,44],[6,39,58],[7,64,50]],1:[[0,36,80],[1,63,44],[2,39,56],[3.5,62,44],[4.5,36,66],[6,39,58],[7,63,50]],2:[[0,36,84],[1.5,56,40],[2,39,58],[3,56,40],[4,36,70],[5,63,50],[6,39,60],[7,62,50]],3:[[0,36,86],[2,39,60],[4,64,66],[4.5,64,56],[5,63,64],[6,62,66],[6.5,62,58],[7,63,74]]},
 swing:{0:[[0,64,58],[2,37,44],[3,63,36],[4,64,46],[6,37,48],[7,63,40]],1:[[0,64,54],[2,37,44],[4,63,44],[5,62,34],[6,37,48]],2:[[0,64,58],[1,75,34],[2,37,46],[3,75,34],[4,64,46],[6,37,48],[7,75,38]],3:[[0,64,60],[2,37,50],[3,63,44],[4,63,54],[5,62,48],[6,64,62],[7,64,56]]},
 polka:{0:[[0,41,76],[2,38,46],[3,38,30],[4,41,64],[6,38,50],[7,54,40]],1:[[0,41,74],[1,54,34],[2,38,46],[4,41,62],[5,38,32],[6,38,50]],2:[[0,41,78],[2,39,54],[3,54,40],[4,41,64],[6,39,58],[7,38,40]],3:[[0,41,80],[2,38,54],[4,38,52],[4.5,38,46],[5,38,58],[6,38,66],[6.5,38,60],[7,41,80]]},
 carousel:{0:[[0,41,76],[2,54,44],[3,38,30],[4,54,48],[5,38,34]],1:[[0,41,72],[2,45,44],[4,54,50],[5,54,34]],2:[[0,41,78],[1,54,34],[2,38,44],[4,38,50],[5,54,40]],3:[[0,41,80],[2,38,52],[3,38,46],[4,45,62],[5,43,72]]},
 rain:{0:[[0,41,60],[4,45,40],[6,45,32]],1:[[0,41,56],[3,45,34],[4,43,42]],2:[[0,41,62],[2,75,26],[4,45,42],[6,75,30],[7,45,30]],3:[[0,41,64],[4,45,44],[5,45,48],[6,43,54],[7,41,60]]},
 mill:{0:[[0,41,72],[3,45,48],[5,45,38]],1:[[0,41,68],[2,45,36],[3,43,50],[4.5,45,34]],2:[[0,41,74],[2,54,34],[3,45,52],[5,54,40]],3:[[0,41,76],[2,45,54],[3,43,62],[4,43,66],[5,41,76]]},
 shuffle:{0:[[0,36,72],[2,40,44],[3,77,40],[4,36,58],[6,40,50],[7,76,42]],1:[[0,36,70],[1,77,34],[2,40,44],[4,36,56],[6,40,48]],2:[[0,36,74],[2,40,46],[3,76,40],[4,77,44],[5,76,36],[6,40,52],[7,77,46]],3:[[0,36,76],[2,40,50],[4,76,52],[5,76,46],[6,77,58],[7,77,62]]},
 calypso:{0:[[0,64,76],[1.5,63,44],[3,63,60],[4,64,54],[6,62,62],[7,63,46]],1:[[0,64,72],[2,56,34],[3,63,58],[5,62,40],[6,64,60]],2:[[0,64,78],[1.5,56,38],[3,63,62],[4.5,56,36],[6,62,64],[7,56,42]],3:[[0,64,80],[2,65,58],[3,65,64],[4,66,66],[5,65,60],[6,66,72],[7,66,78]]},
 clock:{0:[[0,41,70],[1,75,38],[2,76,50],[3,75,34],[4,45,56],[6,77,52],[7,75,42]],1:[[0,41,66],[2,76,48],[3,77,38],[4,45,54],[5,75,34],[6,76,50]],2:[[0,41,72],[1,76,40],[2,77,50],[4,45,58],[5,76,42],[6,77,54],[7,76,46]],3:[[0,41,76],[2,76,54],[3,76,48],[4,77,58],[5,77,52],[6,45,64],[7,41,74]]},
 folk:{0:[[0,36,78],[2,40,50],[3,40,32],[4,36,62],[5,36,46],[6,40,56]],1:[[0,36,74],[2,40,48],[4,36,60],[6,40,52],[7,40,38]],2:[[0,36,80],[2,39,52],[3,54,36],[4,36,62],[5,54,34],[6,39,56],[7,40,40]],3:[[0,36,82],[2,40,54],[4,45,60],[5,45,56],[6,43,68],[7,41,76]]},
 solemn:{0:[[0,41,84],[2,43,44],[4,41,58]],1:[[0,41,78],[1,41,46],[4,43,54]],2:[[0,41,88],[2,38,34],[3,43,46],[4,41,62],[5,38,38]],3:[[0,41,90],[2,43,60],[3,43,56],[4,41,72],[5,41,82]]},
 sail:{0:[[0,41,80],[2,38,50],[3,38,30],[3.5,38,36],[4,41,68],[6,38,56]],1:[[0,41,76],[1.5,43,38],[2,38,48],[4,41,64],[6,38,54],[7,43,42]],2:[[0,41,82],[2,38,52],[2.5,54,36],[4,41,70],[6,38,58],[7,54,42]],3:[[0,41,84],[2,43,56],[3,43,58],[4,41,70],[5,41,72],[6,41,80],[7,38,72]]},
 glow:{0:[[0,41,60],[2,75,30],[4,45,42],[6.5,75,34]],1:[[0,41,56],[3,64,32],[4,63,38],[7,64,34]],2:[[0,41,62],[1,75,28],[4,45,44],[5,75,32],[7,64,36]],3:[[0,41,64],[3,45,40],[4,45,46],[6,43,52],[7,41,58]]},
 train:{0:[[0,36,78],[2,38,50],[3,38,32],[4,36,64],[6,38,54],[7,38,36]],1:[[0,36,74],[1,54,34],[2,38,48],[4,36,62],[6,38,52]],2:[[0,36,80],[2,39,50],[3,54,38],[4,36,66],[6,39,56],[7,54,42]],3:[[0,36,82],[2,38,54],[4,38,54],[4.5,38,48],[5,38,58],[6,38,66],[6.5,38,60],[7,41,80]]},
 lantern:{0:[[0,41,82],[3,41,50],[4,76,44],[6,77,46]],1:[[0,41,76],[2,76,38],[3,41,48],[6,45,52]],2:[[0,41,84],[2,76,42],[3,77,40],[4,41,60],[6,76,48],[7,77,44]],3:[[0,41,86],[3,41,60],[4,45,58],[5,45,62],[6,41,74],[7,41,82]]},
 march:{0:[[0,36,82],[1,38,40],[2,38,58],[3,38,40],[3.5,38,42],[4,36,72],[6,38,60]],1:[[0,36,78],[2,38,54],[4,36,68],[5,38,40],[5.5,38,40],[6,38,58]],2:[[0,36,84],[2,38,58],[2.5,38,42],[3,38,48],[4,36,74],[6,38,62],[7,38,48]],3:[[0,36,86],[2,38,60],[3,38,54],[4,38,62],[4.5,38,56],[5,38,64],[6,38,74],[7,36,82]]},
 snow:{0:[[0,41,64],[2,54,44],[4,45,46],[6,54,48],[7,54,30]],1:[[0,41,60],[1,54,30],[2,54,40],[4,45,44],[6,54,46]],2:[[0,41,66],[2,54,46],[3,81,34],[4,45,48],[6,54,50]],3:[[0,41,68],[2,54,48],[4,45,52],[5,45,54],[6,43,60],[7,41,66]]},
 slip:{0:[[0,64,80],[2,63,42],[3,64,58],[5,63,42],[6,41,70],[8,63,48]],1:[[0,64,76],[3,63,54],[4,63,36],[6,64,64],[8,62,44]],2:[[0,64,82],[2,54,40],[3,64,60],[5,54,42],[6,39,60],[8,63,52]],3:[[0,41,86],[3,43,62],[4,43,56],[5,43,64],[6,41,76],[7,41,72],[8,41,84]]},
 vigil:{0:[[0,41,84],[2,43,44],[4,41,58],[6,43,40]],1:[[0,41,78],[1,41,46],[4,43,54],[6,41,44]],2:[[0,41,84],[3,43,46],[4,41,60],[7,43,44]],3:[[0,41,86],[2,43,50],[4,41,62],[5,43,54],[6,41,70],[7,41,78]]}};
async function record(S){{const q=measure(S,under(S,S.prog,1));if(q.cheer>MARK+.005)throw Error(`${S.id} is too cheerful: ${q.cheer.toFixed(2)}, the mark is ${MARK} (node cozy.mjs)`)}
const E=eighth(S),B=S.m*E,TAIL=1.6,ms=t=>Math.ceil(t*1000)/1000,N=S.prog.split('|').length,len=N*B,lead0=.5;
 const loud=(b,to)=>scale(b,to/rms(b)),W=S.epic?calm(S):whole(S,S.win),F=mourn(S);
 const both=async W=>{const sec=W.len*E+(S.epic?4:1.8),a=await play(S,W.ev,sec);if(W.tag?.length){const b=await play(S,W.tag,sec);for(let i=0;i<a.length&&i<b.length;i++)a[i]+=b[i]}return a};   // the tag is recorded apart and laid over: an ending has all sixteen channels at work already
 const parts=[['V',loud(await play(S,under(S,S.vamp[0],0,S.vamp[1]),4*B+TAIL),.052)],['S',loud(await play(S,under(S,S.prog,1),len+TAIL),.062)],['F',loud(await play(S,under(S,S.prog,2),len+TAIL),S.epic?.118:.088)],['B',loud(await play(S,under(S,S.blue,0,null,true),len+TAIL),.054)],['G',loud(await play(S,runUp(S),2*S.beat*E+2.2),.085)],['W',loud(await both(W),S.epic?.085:.135)],['X',await play(S,F.ev,F.len*E+1.6)]];
 {const x=parts.at(-1)[1],at=2*Math.round(F.from*E*SR);scale(x,.072/rms(x,at));   // as loud as its tune asks: the drums don't count
  const w=rms(x,0,at),k=Math.min(1,.085/w),f=.35*SR*2;console.log(S.id,'the way down',w.toFixed(3));if(k<1)for(let i=0;i<at;i++)x[i]*=i>at-f?1-(1-k)*(at-i)/f:k}   // and the way down into it never louder than the song it leaves
 // the voices stand over the band, the low ones a little more: the ear hears them fainter
 const sing=[];for(const w in S.cast){if(w==='low'){sing.push(['low',loud(mono(await play(S,lowLine(S),len+TAIL)),.058)]);continue}const k=S.cast[w][2]<66?1.18:1;sing.push([w,loud(mono(await play(S,voice(S,w),len+TAIL)),.098*k)],[w+'2',loud(mono(await play(S,voice(S,w,true),len+TAIL)),.062*k)])}
 for(const i of [0,1,2,3]){const p=mono(await play(S,(BAND[S.groove].drums??DRUMS[kin(S)])[i].map(([x,n,v])=>['d',x,.5,n,v]),B+.6)),k=.3/p.reduce((a,v)=>Math.max(a,Math.abs(v)),0);for(let j=0;j<p.length;j++)p[j]*=k*Math.min(1,Math.max(0,1-(j/SR-B)/.55));sing.push(['D'+i,p])}
 const tape=(list,ch)=>{const at={};let t=0;for(const [n,p] of list){at[n]=t;t=ms(t+p.length/ch/SR+.05)}const out=new Float32Array(ch*Math.ceil((lead0+t+.2)*SR));for(let i=0;i<32*ch;i++)out[ch*Math.round(.1*SR)+i]=(i/ch|0)%2?-.75:.75;for(const [n,p] of list)out.set(p,ch*Math.round((lead0+at[n])*SR));return [out,at]};
 // a variable rate (quality 5, some 85 kb/s): the silences between a voice's notes cost next to nothing. Seventy songs have to fit in the 256 MB an artifact may hold
 const [band,at]=tape(parts,2),[solo,to]=tape(sing,1),enc=(pcm,ch,br,name)=>execFileSync('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',SR,'-ac',ch,'-i','-','-af','alimiter=limit=.8:level=false','-ar',R,...(/k$/.test(br)?['-b:a',br]:['-q:a',br]),path.join(OUT,name)],{input:Buffer.from(pcm.buffer),maxBuffer:1e9});enc(band,2,'5',S.id+'.mp3');enc(solo,1,'5',S.id+'-l.mp3');
 // where a voice may come in: the notes that start on a beat
 const on=[...new Set(tune(S).map(n=>n[0]).filter(x=>x%S.beat===0))],lows=lowLine(S).map(n=>n[1]).filter(x=>x%S.beat===0),wait=Math.max(...on.map((x,i)=>(on[i+1]??N*S.m)-x))*E;
 fs.writeFileSync(path.join(OUT,S.id+'.json'),JSON.stringify({id:S.id,name:S.name,line:S.line.split(' '),e:+E.toFixed(6),m:S.m,beat:S.beat,key:S.key,set:S.set,...(S.pair?{pair:S.pair}:{}),...(S.epic?{epic:1}:{}),vamp:+(4*B).toFixed(5),len:+len.toFixed(5),winLen:+(W.len*E).toFixed(3),failLen:+(F.len*E).toFixed(3),turn:+(turnLen(S)*E).toFixed(5),at,to,on,lows,chV:S.vamp[0].split('|').map(c=>pcs(c,S.key)),ch:S.prog.split('|').map(c=>pcs(c,S.key)),chB:S.blue.split('|').map(c=>pcs(c,S.key))}));
 {const b=await play(S,turn(S),turnLen(S)*E+.7);const [y]=tape([['Y',loud(b,.1)]],2);enc(y,2,'96k',S.id+'-y.mp3')}
 console.log(S.id,'bar',B.toFixed(2),'s, sixteen',len.toFixed(1),'s, longest wait to come in',wait.toFixed(2),'s, files',(band.length/2/SR).toFixed(0),'+',(solo.length/SR).toFixed(0),'s')}
if(process.argv[1]===new URL(import.meta.url).pathname){const m=await import(path.join(FROM,'node_modules/spessasynth_core/dist/index.js'));Synth=m.SpessaSynthProcessor;Loader=m.SoundBankLoader;IDX=JSON.parse(fs.readFileSync(J+'sounds.json'));fs.mkdirSync(OUT,{recursive:true});for(const S of SCORE)if(!ids||ids.includes(S.id))await record(S)}
