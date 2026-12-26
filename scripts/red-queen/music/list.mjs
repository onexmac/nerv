// Gathers what press.mjs wrote beside each song into the one file the game reads: node list.mjs <press's out dir> <songs dir>
import fs from 'node:fs';import path from 'node:path';import {SCORE} from './score.mjs';
const [A,B]=process.argv.slice(2),all=SCORE.map(S=>({...JSON.parse(fs.readFileSync(path.join(A,S.id+'.json'))),fail:5.5}));
for(const s of all)for(const f of ['.mp3','-l.mp3','-p.mp3'])fs.copyFileSync(path.join(A,s.id+f),path.join(B,s.id+f));
fs.writeFileSync(path.join(B,'index.js'),`// Made by scripts/red-queen/music (score.mjs, press.mjs, list.mjs). For each song: e, seconds to an eighth; m, eighths to a bar; unit, eighths
// to a cut; from, where the song, its ending and its sigh start on <id>.mp3; count, its bars; chords, the chord at each cut by its place
// in names; where, each piece's steps over each chord (in, on, out) on <id>-p.mp3; loud, how loud the song is at each cut
export const SONGS=[\n${all.map(s=>JSON.stringify(s)).join(',\n')}\n];\n`);
