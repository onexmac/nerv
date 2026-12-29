// Cheat's hint runs here, off the page's thread, so the board keeps moving while it searches. Black answers her lines from
// the same solved game the page uses (redfish.js).
import {material} from './solve.js';
import {teach} from './redfish.js';
onmessage=e=>{const {start,p,fish}=e.data;let r=null;try{if(fish)teach(p,fish);r=material(start,p,900000)}catch{}postMessage(r&&r.path.length?{move:r.path[0],left:r.moves,taken:r.taken,lost:r.lost}:{move:null})};
