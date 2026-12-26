// Gathers what press.mjs wrote beside each song into the one file the game reads: node list.mjs <press's out dir> <songs dir>
import fs from 'node:fs';import {createHash} from 'node:crypto';import path from 'node:path';import {SCORE} from './score.mjs';
const [A,B]=process.argv.slice(2),all=SCORE.map(S=>({...JSON.parse(fs.readFileSync(path.join(A,S.id+'.json')))}));
// a new recording gets a new name (f), so a phone that kept an old one never plays it with the new places; the old one goes
for(const s of all){const T=['.mp3','-l.mp3'],h=createHash('sha256');for(const f of T)h.update(fs.readFileSync(path.join(A,s.id+f)));s.f=s.id+'-'+h.digest('hex').slice(0,6);
 for(const f of fs.readdirSync(B))if(new RegExp(`^${s.id}(-[0-9a-f]{6})?(-l)?\\.mp3$`).test(f))fs.rmSync(path.join(B,f));for(const f of T)fs.copyFileSync(path.join(A,s.id+f),path.join(B,s.f+f));
 s.y=s.id+'-y-'+createHash('sha256').update(fs.readFileSync(path.join(A,s.id+'-y.mp3'))).digest('hex').slice(0,6);for(const f of fs.readdirSync(B))if(new RegExp(`^${s.id}-y-[0-9a-f]{6}\\.mp3$`).test(f))fs.rmSync(path.join(B,f));fs.copyFileSync(path.join(A,s.id+'-y.mp3'),path.join(B,s.y+'.mp3'))}
fs.writeFileSync(path.join(B,'index.js'),`// Made by scripts/red-queen/music (score.mjs, press.mjs, list.mjs). For each song: f, its files' name, and y, that of the turn before a blow, turn seconds long; e, seconds to an eighth; m, eighths to a bar; vamp and len,
// how long the vamp and the sixteen bars are; line, who sings in the order the three-star moves bring them; at, where things are on <id>.mp3 (V the vamp,
// S the band, F everyone, B in blue, G the run into a crowning, W the ending, X a lost puzzle's) and to, on <id>-l.mp3 (a piece's letter, the tune; with a 2, the second under it; low, black's
// line; D0 to D3, drums), in seconds; set, the set it belongs to, ten songs to a set and in its order; pair, two that keep singing together once the pawn is crowned; epic, everyone from the crowning to the end; on and lows, the notes a voice may come in on, in eighths; chV, ch and chB, the chord of every bar
export const SONGS=[\n${all.map(s=>JSON.stringify(s)).join(',\n')}\n];\n`);
