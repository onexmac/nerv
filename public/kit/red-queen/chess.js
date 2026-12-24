// How to chess's own rules: chess as it is played, nothing of Red Queen's (Marcos, 21 Dec: "How to chess isn't around the
// pawn, it ought to work closer to standard chess puzzles ... first puzzles have passive blacks that react only if they
// can eat, then we teach them about turns, and then puzzles reinforce the ideas but with active black"; "Yes new code for
// how to chess. No red square"). The lessons stand on the closed tray's 4×4 (the ledge row is '_', no square at all),
// ranks 1 to 4 from the bottom, files a to d (e to h on castling's side).
// White K Q R B N P, black k q r b n p, '.' empty, '_' or '#' no square. White moves up the board.
// - Every piece moves as in chess; a pawn steps one forward, two from its first square through an empty one, takes one
//   diagonally forward and becomes a queen on the far rank. No en passant. Castling only where a lesson sets p.castle
//   ([king from, king to, rook from, rook to]): the board keeps no record of moves, so a lesson lets neither piece wander.
// - Your moves are offered as a piece can make them (pseudo): a king stepped into check, or one left in it, is taken by
//   black on its next move, and the card names the rule (Marcos, 21 Dec: "14 is hardware locked, it doesn't let my king
//   take and die"). Black's moves are always legal.
// - Black plays in one of two ways (p.black): 'eat', the first lessons', stands still and moves only to take whatever is
//   left in its reach (guarded or not), or to get its king out of check; 'play' answers every move as a chess player, a few moves deep.
// - A lesson is won by checkmate (p.mate), or when its win(board) holds with nothing of yours black can take.
const CROSS=[[1,0],[-1,0],[0,1],[0,-1]],DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]],ALL=[...CROSS,...DIAG],HORSE=[[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
export const VAL={P:1,N:3,B:3,R:5,Q:9,K:0};
export const isWhite=t=>/^[KQRBNP]$/.test(t), isBlack=t=>/^[kqrbnp]$/.test(t);
const off=t=>t==='_'||t==='#'||t===undefined;
const put=(b,i,t)=>b.slice(0,i)+t+b.slice(i+1);
const W=p=>p.n, R=p=>p.ranks||p.rows||p.n;
const mine=(t,side)=>side==='w'?isWhite(t):isBlack(t);
export const other=s=>s==='w'?'b':'w';
// a square's name, ranks counted from the bottom of the 4×4
export const sq=(i,p)=>(p.files||'abcd')[i%W(p)]+(R(p)-Math.floor(i/W(p)));
export const at=(s,p)=>(R(p)-+s[1])*W(p)+'abcdefgh'.indexOf(s[0])%4;

// where the piece on `from` can go, as it moves, its own king's safety aside
export function pseudo(b,p,from){
  const t=b[from];if(!t||t==='.'||off(t))return [];
  const side=isWhite(t)?'w':'b',type=t.toUpperCase(),n=W(p),h=R(p),x=from%n,y=Math.floor(from/n),out=[];
  const inside=(a,c)=>a>=0&&a<n&&c>=0&&c<h&&!off(b[c*n+a]);
  if(type==='P'){
    const dy=side==='w'?-1:1,home=side==='w'?h-2:1,one=(y+dy)*n+x;
    if(inside(x,y+dy)&&b[one]==='.'){out.push(one);const two=(y+2*dy)*n+x;if(y===home&&inside(x,y+2*dy)&&b[two]==='.')out.push(two)}
    for(const dx of [-1,1])if(inside(x+dx,y+dy)){const i=(y+dy)*n+x+dx;if(mine(b[i],other(side)))out.push(i)}
    return out;
  }
  const dirs=type==='N'?HORSE:type==='B'?DIAG:type==='R'?CROSS:ALL,far=type==='N'||type==='K'?1:Math.max(n,h);
  for(const [dx,dy] of dirs)for(let k=1;k<=far;k++){
    const a=x+k*dx,c=y+k*dy;if(!inside(a,c))break;
    const i=c*n+a;if(b[i]==='.'){out.push(i);continue}
    if(mine(b[i],other(side)))out.push(i);
    break;
  }
  if(type==='K'&&side==='w')for(const c of p.castle||[])if(c[0]===from&&!castleWhy(b,p,from,c[1]))out.push(c[1]);
  return out;
}
// is `square` attacked by `side`'s pieces
export function attackedBy(b,p,square,side){
  const n=W(p),h=R(p),x=square%n,y=Math.floor(square/n);
  const is=(a,c,ts)=>a>=0&&a<n&&c>=0&&c<h&&ts.includes(b[c*n+a]);
  const S=side==='w'?{p:'P',n:'N',b:'B',r:'R',q:'Q',k:'K'}:{p:'p',n:'n',b:'b',r:'r',q:'q',k:'k'};
  // a pawn takes toward the side it moves: white's from below, black's from above
  const pdy=side==='w'?1:-1;if(is(x-1,y+pdy,S.p)||is(x+1,y+pdy,S.p))return true;
  for(const [dx,dy] of HORSE)if(is(x+dx,y+dy,S.n))return true;
  for(const [dx,dy] of ALL){
    for(let k=1;k<Math.max(n,h);k++){
      const a=x+k*dx,c=y+k*dy;if(a<0||a>=n||c<0||c>=h)break;
      const t=b[c*n+a];if(off(t))break;if(t==='.')continue;
      if(t===S.q||(dx&&dy?t===S.b:t===S.r)||(t===S.k&&k===1))return true;
      break;
    }
  }
  return false;
}
// black's watch, line by line, for the board's red marks: each piece's reach in each direction it moves, a pawn's
// two forward diagonals
export function lines(b,p){
  const n=W(p),h=R(p),out=[];
  for(let from=0;from<b.length;from++){
    const t=b[from];if(!isBlack(t))continue;
    const x=from%n,y=Math.floor(from/n);
    if(t==='p'){for(const dx of [-1,1]){const a=x+dx,c=y+1;if(a>=0&&a<n&&c<h&&!off(b[c*n+a]))out.push({from,squares:[c*n+a]})}continue}
    const dirs=t==='n'?HORSE:t==='b'?DIAG:t==='r'?CROSS:ALL,far=t==='n'||t==='k'?1:Math.max(n,h);
    for(const [dx,dy] of dirs){const sq=[];
      for(let k=1;k<=far;k++){const a=x+k*dx,c=y+k*dy;if(a<0||a>=n||c<0||c>=h||off(b[c*n+a]))break;sq.push(c*n+a);if(b[c*n+a]!=='.')break}
      if(sq.length)out.push({from,squares:sq})}
  }
  return out;
}
export const kingAt=(b,side)=>b.indexOf(side==='w'?'K':'k');
// the pieces of `side` that attack `square`
export function attackers(b,p,square,side){
  const n=W(p),h=R(p),x=square%n,y=Math.floor(square/n),out=[];
  const S=side==='w'?{p:'P',n:'N',b:'B',r:'R',q:'Q',k:'K'}:{p:'p',n:'n',b:'b',r:'r',q:'q',k:'k'};
  const sq=(a,c)=>a>=0&&a<n&&c>=0&&c<h?c*n+a:-1;
  const pdy=side==='w'?1:-1;for(const dx of [-1,1]){const i=sq(x+dx,y+pdy);if(i>=0&&b[i]===S.p)out.push(i)}
  for(const [dx,dy] of HORSE){const i=sq(x+dx,y+dy);if(i>=0&&b[i]===S.n)out.push(i)}
  for(const [dx,dy] of ALL)for(let k=1;k<Math.max(n,h);k++){
    const i=sq(x+k*dx,y+k*dy);if(i<0)break;const t=b[i];if(off(t))break;if(t==='.')continue;
    if(t===S.q||(dx&&dy?t===S.b:t===S.r)||(t===S.k&&k===1))out.push(i);
    break;
  }
  return out;
}
// the check on `side`'s king, for the board's red: each checking piece's line, square by square up to the king
export function checkLines(b,p,side){
  const K=kingAt(b,side),n=W(p);if(K<0)return [];
  return attackers(b,p,K,other(side)).map(f=>{
    if(/[NPK]/i.test(b[f]))return {from:f,squares:[K]};
    const dx=Math.sign(K%n-f%n),dy=Math.sign(Math.floor(K/n)-Math.floor(f/n)),sq=[];
    for(let i=f+dy*n+dx;;i+=dy*n+dx){sq.push(i);if(i===K)break}
    return {from:f,squares:sq};
  });
}
// the squares round `side`'s king he could step to but for the watch, each with the pieces that watch it (seen with the
// king off his square, so the line he stands on runs on past him), in turn round him
export function escapes(b,p,side){
  const K=kingAt(b,side),n=W(p),h=R(p);if(K<0)return [];
  const x=K%n,y=Math.floor(K/n),bare=put(b,K,'.'),out=[];
  for(const [dx,dy] of [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]]){
    const a=x+dx,c=y+dy;if(a<0||a>=n||c<0||c>=h)continue;const i=c*n+a;
    if(off(b[i])||mine(b[i],side))continue;
    out.push({to:i,by:attackers(bare,p,i,other(side))});
  }
  return out;
}
export function inCheck(b,p,side){const k=kingAt(b,side);return k>=0&&attackedBy(b,p,k,other(side))}
// why the white king can't castle to `to` now, or null when he can (null too when `to` is no castling square)
export function castleWhy(b,p,from,to){
  const c=(p.castle||[]).find(c=>c[0]===from&&c[1]===to);if(!c)return null;
  const [kf,kt,rf]=c,s=Math.sign(rf-kf);
  if(b[kf]!=='K'||b[rf]!=='R')return 'moved';
  for(let i=kf+s;i!==rf;i+=s)if(b[i]!=='.')return 'between';
  if(attackedBy(b,p,kf,'b'))return 'check';
  for(let i=kf+s;i!==kt+s;i+=s)if(attackedBy(b,p,i,'b'))return i===kt?'onto':'through';
  return null;
}
// the board after a move: a pawn on the far rank becomes a queen, castling brings the rook over the king
export function play(b,p,from,to){
  let t=b[from];const n=W(p),y=Math.floor(to/n);
  if(t==='P'&&y===0)t='Q';else if(t==='p'&&y===R(p)-1)t='q';
  let nb=put(put(b,to,t),from,'.');
  const c=t==='K'&&(p.castle||[]).find(c=>c[0]===from&&c[1]===to);if(c)nb=put(put(nb,c[3],'R'),c[2],'.');
  return nb;
}
// the moves `side` may make: its pieces' moves that leave its own king safe
export function legal(b,p,side){
  const out=[];
  for(let f=0;f<b.length;f++){if(!mine(b[f],side))continue;for(const to of pseudo(b,p,f)){if(b[to]===(side==='w'?'k':'K'))continue;const nb=play(b,p,f,to);if(!inCheck(nb,p,side))out.push([f,to])}}
  return out;
}
// mate: `side` to move, in check, nothing legal; stalemate: not in check, nothing legal
export function status(b,p,side){if(kingAt(b,side)<0)return null;if(legal(b,p,side).length)return null;return inCheck(b,p,side)?'mate':'stalemate'}
const worth=(b,side)=>{let v=0;for(const t of b)if(mine(t,side))v+=VAL[t.toUpperCase()]||0;return v};
// material, yours less black's
export const ahead=b=>worth(b,'w')-worth(b,'b');
// the lesson is won: by checkmate, any lesson, as soon as it is given; or, where the lesson has a win of its own (material,
// a piece taken), once black has answered your move and win(board) holds, so what black takes back is counted
// never with your own king left where black can take him (Marcos, 22 Dec, lesson 20: "King is mating king here. This is
// an error"): a king beside a king watches him, but walking him there is your mistake, and black's king takes yours first
export const mated=(b,p)=>!kingHangs(b,p)&&status(b,p,'b')==='mate';
export const won=(b,p)=>!p.mate&&!!p.win&&p.win(b);
// your king taken (only where the lesson gave you one)
export const kingLost=(b,p)=>p.start.includes('K')&&kingAt(b,'w')<0;
export function kingHangs(b,p){const k=kingAt(b,'w');return k>=0&&attackedBy(b,p,k,'b')}

// black's answer, or null when it stands. {b, from, to, took}
export function answer(b,p){
  const K=kingAt(b,'w');
  // your king left where it can be taken is taken: whatever takes him, the nearest
  if(K>=0&&attackedBy(b,p,K,'b')){
    for(let f=0;f<b.length;f++)if(isBlack(b[f])&&pseudo(b,p,f).includes(K))return {b:play(b,p,f,K),from:f,to:K,took:'K'};
  }
  const moves=legal(b,p,'b');if(!moves.length)return null;
  if((p.black||'eat')==='eat'&&!inCheck(b,p,'b')){
    // it takes whatever you leave in its reach, as the lessons say it does, even guarded (Marcos, 21 Dec: "Rook ought to
    // take my knight here"): of what it can take, what wins most, less what it would lose to your answer
    let best=null,bv=-Infinity;
    for(const [f,to] of moves){
      const v=b[to];if(!isWhite(v))continue;
      const nb=play(b,p,f,to),back=attackedBy(nb,p,to,'w')?VAL[b[f].toUpperCase()]||0:0,g=(VAL[v]||0)-back;
      if(g>bv||g===bv&&best&&VAL[v]>VAL[b[best[1]]]){bv=g;best=[f,to]}
    }
    return best&&{b:play(b,p,best[0],best[1]),from:best[0],to:best[1],took:b[best[1]]};
  }
  const [f,to]=think(b,p,4);
  return {b:play(b,p,f,to),from:f,to,took:isWhite(b[to])?b[to]:''};
}
// a chess player's move: the best of a short search, material and mate, the first of equals in board order
const MATE=10000;
function think(b,p,depth){
  let best=null,bv=-Infinity;
  for(const m of order(b,p,legal(b,p,'b'))){
    const v=-search(play(b,p,m[0],m[1]),p,'w',depth-1,-Infinity,-bv);
    if(v>bv){bv=v;best=m}
  }
  return best;
}
function order(b,p,ms){return ms.map(m=>[m,isWhite(b[m[1]])||isBlack(b[m[1]])?10*(VAL[b[m[1]].toUpperCase()]||0)-(VAL[b[m[0]].toUpperCase()]||0):-99]).sort((a,c)=>c[1]-a[1]).map(x=>x[0])}
function search(b,p,side,depth,alpha,beta){
  const ms=legal(b,p,side);
  if(!ms.length)return inCheck(b,p,side)?-MATE-depth:0;
  if(depth<=0)return side==='w'?ahead(b):-ahead(b);
  for(const m of order(b,p,ms)){
    const v=-search(play(b,p,m[0],m[1]),p,other(side),depth-1,-beta,-alpha);
    if(v>alpha)alpha=v;if(alpha>=beta)break;
  }
  return alpha;
}
// can you still force the win within `left` moves of yours: black plays as the lesson has it ('eat': its one answer;
// 'play': every answer it has). Too wide to tell, it says yes and lets the game go on.
export function forcible(b,p,left){
  const memo=new Map();let nodes=0;
  const go=(b,d)=>{
    const key=b+d;if(memo.has(key))return memo.get(key);
    if(++nodes>60000)return true;
    let ok=false;
    for(const [f,to] of legal(b,p,'w')){
      const nb=play(b,p,f,to),st=status(nb,p,'b');
      if(st==='mate'){ok=true;break}
      if(st)continue;
      const rs=(p.black||'eat')==='eat'?[answer(nb,p)?.b||nb]:legal(nb,p,'b').map(([a,c])=>play(nb,p,a,c));
      if(rs.every(r=>!kingLost(r,p)&&(won(r,p)||d>1&&go(r,d-1)))){ok=true;break}
    }
    memo.set(key,ok);return ok;
  };
  return won(b,p)||go(b,left);
}
