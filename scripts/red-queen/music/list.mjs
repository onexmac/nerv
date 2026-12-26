// Gathers what press.mjs wrote beside each song into the one file the game reads: node list.mjs <press's out dir> <songs dir>
import fs from 'node:fs';import path from 'node:path';import {SCORE} from './score.mjs';
const [A,B]=process.argv.slice(2),all=SCORE.map(S=>({...JSON.parse(fs.readFileSync(path.join(A,S.id+'.json')))}));
for(const s of all)for(const f of ['.mp3','-l.mp3'])fs.copyFileSync(path.join(A,s.id+f),path.join(B,s.id+f));
fs.writeFileSync(path.join(B,'index.js'),`// Made by scripts/red-queen/music (score.mjs, press.mjs, list.mjs). For each song: e, seconds to an eighth; m, eighths to a bar; len, how long a
// scene is; order, each piece's scenes, in the order its moves bring them; by, on, then: who sings a scene, over which chords, what follows it; at, where
// it is on <id>.mp3 and on <id>-l.mp3, in seconds; up, out, low, drums: the short things on <id>-l.mp3; ch, the chord of every bar
export const SONGS=[\n${all.map(s=>JSON.stringify(s)).join(',\n')}\n];\n`);
