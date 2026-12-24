import numpy as np,sys
F=sys.argv[1]   # python3 pawnstudy.py <kept games> [centre]
d=np.fromfile(F,np.uint8);d=d[:len(d)//22*22].reshape(-1,22)
B=np.empty((len(d),36),np.uint8);B[:,0::2]=d[:,:18]&15;B[:,1::2]=d[:,:18]>>4
turn=d[:,18].astype(int);res=d[:,19].astype(np.int8).astype(float);v=d[:,20:22].copy().view(np.int16)[:,0].astype(float)
n=(B>0).sum(1);game=np.cumsum(np.r_[True,n[1:]>n[:-1]])
# all from the mover's side: his pawns go up the board (row 0 is his far end)
flip=np.array([(8-s//4)*4+s%4 for s in range(36)])
W=np.where(turn[:,None]==1,np.where(B[:,flip]>0,B[:,flip]^8,0),B)
row=np.arange(36)//4;fil=np.arange(36)%4
def feats(X):   # for the side whose men are 1..6 and who goes up
  p=(X==1);q=(X==9);P=p.reshape(-1,9,4);Q=q.reshape(-1,9,4);f={}
  for k,nm in((1,'pawns'),(2,'knight'),(3,'bishop'),(4,'rook'),(5,'red queen')): f[nm]=(X==k).sum(1)
  up=(7-row)[None];f['pawns up']=(p*up).sum(1)
  # enemy pawns ahead (smaller rows) on this or the next files
  ah=np.cumsum(Q,1)-Q; near=ah.copy(); near[:,:,1:]+=ah[:,:,:-1]; near[:,:,:-1]+=ah[:,:,1:]
  ps=P&(near==0);f['passed']=ps.sum((1,2));f['passed, how far']=(ps*(7-np.arange(9))[None,:,None]).sum((1,2))
  g=np.zeros_like(P);g[:,:-1,1:]|=P[:,1:,:-1];g[:,:-1,:-1]|=P[:,1:,1:];f['guarded by a pawn']=(P&g).sum((1,2))
  s=np.zeros_like(P);s[:,:,1:]|=P[:,:,:-1];s[:,:,:-1]|=P[:,:,1:];f['side by side']=(P&s).sum((1,2))
  c=P.sum(1);nb=np.zeros_like(c);nb[:,1:]+=c[:,:-1];nb[:,:-1]+=c[:,1:];f['alone']=((nb==0)*c).sum(1);f['doubled']=np.maximum(c-1,0).sum(1)
  occ=(X>0).reshape(-1,9,4);b=np.zeros_like(P);b[:,1:]=occ[:,:-1];f['blocked']=(P&b).sum((1,2))
  # a knight in the far half that no enemy pawn can ever hit: no enemy pawn on the next files at a smaller row (theirs come down)
  N=(X==2).reshape(-1,9,4);nx=np.zeros_like(ah);nx[:,:,1:]+=ah[:,:,:-1];nx[:,:,:-1]+=ah[:,:,1:];out=N&(nx==0);out[:,5:]=False;f['knight outpost']=out.sum((1,2))
  return f,P,Q
a,P,Q=feats(W);sw=np.where(W[:,flip]>0,W[:,flip]^8,0);b,_,_=feats(sw)
names=[k for k in a];X=np.stack([a[k].astype(float)-b[k] for k in names],1);Y=(res+1)/2
print(len(d),'positions,',game[-1],'games')
def fit(m,X,y,names,label):
  Z=np.c_[np.ones(m.sum()),X[m]];y=y[m];g=game[m];A=np.linalg.pinv(Z.T@Z);w=A@(Z.T@y);e=(y-Z@w)[:,None]*Z;u,ix=np.unique(g,return_inverse=True);S=np.zeros((len(u),Z.shape[1]));np.add.at(S,ix,e);se=np.sqrt(np.diag(A@(S.T@S)@A))
  print(f'-- {label}: {m.sum()} positions, {len(u)} games');print('   '+'  '.join(f'{k} {100*w[i+1]:+.1f}±{100*se[i+1]:.1f}' for i,k in enumerate(names)))
if len(sys.argv)<3:
 for lo,hi,l in((13,16,'13-16 men'),(9,12,'9-12 men'),(5,8,'5-8 men')): fit((n>=lo)&(n<=hi),X,Y,names,l+', points of result for one more')
if len(sys.argv)<3:
 for lo,hi,l in((13,16,'13-16 men'),(9,12,'9-12 men'),(5,8,'5-8 men')): fit((n>=lo)&(n<=hi)&(abs(v)<1500),X,1/(1+np.exp(-v/400)),names,l+', by its search')
# the middle files: what kind of centre
c=slice(1,3);fr=np.zeros_like(P);fr[:,1:]=Q[:,:-1];head=(P&fr)[:,:,c].sum((1,2));t=np.zeros_like(P);t[:,1:,1:]|=Q[:,:-1,:-1];t[:,1:,:-1]|=Q[:,:-1,1:];tens=(P&t).any((1,2));cp=P[:,:,c].sum((1,2))+Q[:,:,c].sum((1,2))
kind=np.where(tens,3,np.where(cp==0,0,np.where(head==2,1,np.where(head==1,2,4))));R=np.arange(9)
def adv(p,cols): return (p[:,:,cols]*(7-R)[None,:,None]).sum((1,2))
P2=(sw==1).reshape(-1,9,4)
C=np.stack([X[:,0],X[:,1],X[:,2],X[:,3],X[:,4],adv(P,[1,2])-adv(P2,[1,2]),adv(P,[0,3])-adv(P2,[0,3])],1).astype(float);cn=['pawns','knight','bishop','rook','red queen','middle pawns up','edge pawns up']
for k,l in((0,'open centre (no pawns on b, c)'),(1,'closed (both files head to head)'),(2,'half closed (one file head to head)'),(3,'tension (pawns can take)'),(4,'loose (pawns free to go)')):
  m=(kind==k)&(n>=9)
  if m.sum()>3000: print('draws',round(100*(res[m]==0).mean()),'%',end=' ');fit(m,C,Y,cn,l)
