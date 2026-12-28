# python trace.py picture.png spec.json out.json   measures a clean, flat drawing: every part gets its colour areas and its ink as smooth curves with few points
# spec: {"ink": 30, "colours": {"coat": ["#3B414E", "#272D3A"], ...} (light first, then its shades), "parts": [{"name", "of": ["coat", ...], "in": [[x,y],...] or [polygon, polygon], "not": [polygons], "joint": [x,y], "parent", "discs": [[x,y,r,"colour"]], "ink": 8}]}
# parts from the front to the back: a part in front takes its colours first
import sys,json,numpy as np,cv2
from skimage import measure
def lab(h): return cv2.cvtColor(np.uint8([[[int(h[5:7],16),int(h[3:5],16),int(h[1:3],16)]]]),cv2.COLOR_BGR2LAB)[0,0].astype(np.float32)
def polymask(shape,polys):
    m=np.zeros(shape,np.uint8)
    if not polys: return m
    if not isinstance(polys[0][0],(list,tuple)): polys=[polys]
    for p in polys: cv2.fillPoly(m,[np.int32(np.round(p))],1)
    return m
# ---------- curves: Schneider's fit, corners stay corners
def bez(c,t): u=1-t; return (u**3)[:,None]*c[0]+(3*u*u*t)[:,None]*c[1]+(3*u*t*t)[:,None]*c[2]+(t**3)[:,None]*c[3]
def gen(p,t,a,b):
    u=1-t; A1=(3*u*u*t)[:,None]*a; A2=(3*u*t*t)[:,None]*b; C=np.array([[np.sum(A1*A1),np.sum(A1*A2)],[np.sum(A1*A2),np.sum(A2*A2)]]); q=p-((u**3+3*u*u*t)[:,None]*p[0]+(t**3+3*u*t*t)[:,None]*p[-1]); X=np.array([np.sum(q*A1),np.sum(q*A2)]); d=np.linalg.det(C); L=np.linalg.norm(p[-1]-p[0])
    if abs(d)>1e-9: l=np.linalg.solve(C,X)
    else: l=np.array([L/3,L/3])
    if l[0]<L*.05 or l[1]<L*.05 or l[0]>L*3 or l[1]>L*3: l=np.array([L/3,L/3])
    return np.array([p[0],p[0]+a*l[0],p[-1]+b*l[1],p[-1]])
def unit(v): n=np.linalg.norm(v); return v/n if n>1e-9 else v
def fit(p,a,b,err,depth=0):
    if len(p)<3: L=np.linalg.norm(p[-1]-p[0])/3; return [np.array([p[0],p[0]+a*L,p[-1]+b*L,p[-1]])]
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; t=d/d[-1]
    for k in range(5):
        c=gen(p,t,a,b); q=bez(c,t); e=np.sum((q-p)**2,1); i=int(np.argmax(e))
        if e[i]<err*err: return [c]
        if e[i]>(err*5)**2: break
        d1=3*((1-t)**2)[:,None]*(c[1]-c[0])+6*((1-t)*t)[:,None]*(c[2]-c[1])+3*(t*t)[:,None]*(c[3]-c[2]); d2=6*(1-t)[:,None]*(c[2]-2*c[1]+c[0])+6*t[:,None]*(c[3]-2*c[2]+c[1]); n=np.sum((q-p)*d1,1); m=np.sum(d1*d1,1)+np.sum((q-p)*d2,1); t=np.clip(np.where(np.abs(m)>1e-9,t-n/np.where(np.abs(m)>1e-9,m,1),t),0,1); t=np.maximum.accumulate(t)
    i=min(max(i,1),len(p)-2); w=min(4,i,len(p)-1-i); m=unit(p[i-max(w,1)]-p[i+max(w,1)]); return fit(p[:i+1],a,m,err,depth+1)+fit(p[i:],-m,b,err,depth+1)
def curve(P,err,sharp):
    P=P[:-1] if np.allclose(P[0],P[-1]) else P; n=len(P)
    if n<8: return None
    P0=P; q=np.exp(-.5*(np.arange(-6,7)/1.7)**2); q/=q.sum(); P=np.stack([np.convolve(np.r_[P[-6:,j],P[:,j],P[:6,j]],q,'valid') for j in(0,1)],1) if n>24 else P
    k=max(3,min(11,n//6)); v1=np.roll(P,k,0)-P; v2=np.roll(P,-k,0)-P; cs=np.sum(v1*v2,1)/(np.linalg.norm(v1,axis=1)*np.linalg.norm(v2,axis=1)+1e-9); ang=np.degrees(np.arccos(np.clip(cs,-1,1))); C=[i for i in range(n) if ang[i]<sharp and ang[i]==min(ang[(i+j)%n] for j in range(-k,k+1))]
    C=[c for j,c in enumerate(C) if j==0 or c-C[j-1]>k*.6]
    if n>24:
        for c in C: P[c]=P0[c]  # tips stay sharp
    if not C: C=[int(np.argmin(ang))]; smooth0=True
    else: smooth0=False
    out=[]
    for j,c in enumerate(C):
        e=C[(j+1)%len(C)]; e=e if e>c else e+n; q=P[np.arange(c,e+1)%n]
        if smooth0: m=unit(P[(c+3)%n]-P[(c-3)%n]); a,b=m,-m
        else: w=min(6,max(1,(len(q)-1)//2)); a=unit(q[w]-q[0]); b=unit(q[-1-w]-q[-1])
        out+=fit(q,a,b,err)
    return out
def path(mask,err=.8,soft=1.1,least=30,sharp=118):
    m=cv2.copyMakeBorder((mask>0).astype(np.float32),4,4,4,4,cv2.BORDER_CONSTANT); 
    if m.sum()<least: return "",0
    g=cv2.GaussianBlur(m,(0,0),soft); s=[];n=0
    for c in measure.find_contours(g,.5):
        P=c[:,::-1]-4; ar=abs(np.sum(P[:-1,0]*P[1:,1]-P[1:,0]*P[:-1,1]))/2
        if ar<least*.6: continue
        q=curve(P,err,sharp)
        if not q: continue
        s.append("M%.1f,%.1f"%tuple(q[0][0]+.5)+"".join("C%.1f,%.1f %.1f,%.1f %.1f,%.1f"%tuple(np.r_[b[1],b[2],b[3]]+.5) for b in q)+"Z"); n+=len(q)
    return "".join(s),n
def main(pic,spec,out):
    S=json.load(open(spec,encoding="utf-8")) if isinstance(spec,str) else spec; Z=S.get("zoom",2); im=cv2.imdecode(np.fromfile(pic,np.uint8),1); H0,W0=im.shape[:2]
    x0,y0,x1,y1=S.get("crop",[0,0,W0,H0]); raw=im; im=im[y0:y1,x0:x1]; im=cv2.resize(im,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC); im=cv2.bilateralFilter(im,0,S.get("smooth",16),1.6*Z); H,W=im.shape[:2]; L=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)
    E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)); XY=lambda P:[[(a-x0)*Z,(b-y0)*Z] for a,b in P]; polys=lambda p:None if not p else ([XY(q) for q in p] if isinstance(p[0][0],(list,tuple)) else [XY(p)])
    # ground: the colour of the border, connected to the border, or a large hole of the same colour
    b=np.concatenate([raw[:6].reshape(-1,3),raw[-6:].reshape(-1,3),raw[:,:6].reshape(-1,3),raw[:,-6:].reshape(-1,3)]); g=cv2.cvtColor(np.uint8([[np.median(b,0)]]),cv2.COLOR_BGR2LAB)[0,0].astype(np.float32); near=np.sqrt(np.sum((L-g)**2,2))<S.get("ground",15)
    k,lb,st,_=cv2.connectedComponentsWithStats(near.astype(np.uint8),connectivity=4); edge=set(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]].tolist()); ok=np.zeros(k,bool)
    for q in range(1,k): ok[q]=q in edge or st[q,4]>S.get("hole",150)*Z*Z
    for q in S.get("inside",[]):  # places that look like the ground but belong to the figure (white of an eye, a blade)
        m=polymask((H,W),polys(q)).astype(bool); ok[np.setdiff1d(np.unique(lb[m]),list(edge))]=False
    bg=ok[lb]
    for q in S.get('solid',[]): bg&=~polymask((H,W),polys(q)).astype(bool)
    # ink = darker than half the way to what lies on its sides; wide black areas by their own darkness
    l=L[...,0]; lw=int(S.get("line",5)*Z); side=cv2.morphologyEx(l,cv2.MORPH_CLOSE,E(max(3,int(lw*.8)))); side=cv2.GaussianBlur(side,(0,0),Z); dark=S.get("ink",14); ink=((l<dark+S.get("half",.52)*(side-dark))&(side-l>S.get("step",9))&((l<S.get("cap",40))|(side>130))|(l<dark+4))&~bg
    if S.get("thin"): ink&=side-l>S["thin"]
    fine=np.zeros((H,W),bool)
    if S.get('fine'):
        s2=cv2.morphologyEx(l,cv2.MORPH_CLOSE,E(int(round(1.7*Z)))); weak=(s2-l>S['fine'].get('step',9)*.5)&~bg; weak=cv2.morphologyEx(weak.astype(np.uint8),cv2.MORPH_CLOSE,E(1)); k,lb=cv2.connectedComponents(weak,connectivity=8); hit=np.zeros(k,bool); hit[np.unique(lb[(s2-l>S['fine'].get('step',9))&(weak>0)])]=True; hit[0]=False; fine=hit[lb]&~cv2.dilate(ink.astype(np.uint8),E(max(1,Z//2))).astype(bool); 
        if S['fine'].get('in'): fine&=polymask((H,W),polys(S['fine']['in'])).astype(bool)
        k,lb,st,_=cv2.connectedComponentsWithStats(fine.astype(np.uint8),connectivity=8); w=np.maximum(st[:,2],st[:,3]); g2=(w>=S['fine'].get('long',9)*Z); g2[0]=False; fine=g2[lb]
    k,lb,st,_=cv2.connectedComponentsWithStats(ink.astype(np.uint8),connectivity=8); big=st[:,4]>=S.get("speck",9)*Z*Z; big[0]=False; ink=big[lb]; fig=~bg; free=fig&~ink&~fine; solid=cv2.morphologyEx(free.astype(np.uint8),cv2.MORPH_OPEN,E(Z)).astype(bool); rim=free&~solid&(cv2.dilate(bg.astype(np.uint8),E(int(2.2*Z)))>0)&(cv2.dilate(ink.astype(np.uint8),E(int(1.6*Z)))>0); bg|=rim; fig=~bg; free&=~rim  # the soft rim outside the line belongs to the ground
    names=[(f,q,lab(h)) for f,hs in S["colours"].items() for q,h in enumerate(hs)]; P=S["parts"]; zones=[]
    for p in P:
        z=polymask((H,W),polys(p["in"])).astype(bool) if p.get("in") else np.ones((H,W),bool)
        if p.get("not"): z&=~polymask((H,W),polys(p["not"])).astype(bool)
        zones.append(z)
    LC=L
    if S.get('calm'):
        LC=L.copy(); fr=(free).astype(np.float32); sg=5*Z; bl=cv2.GaussianBlur(L*fr[...,None],(0,0),sg)/np.maximum(cv2.GaussianBlur(fr,(0,0),sg),1e-3)[...,None]
        for q in S['calm']: c=polymask((H,W),polys(q)).astype(bool); LC[c]=bl[c]
    # the colour of a pixel, only out of the colours that can be there; soft edges take the nearest sure colour
    D=np.stack([np.sum((LC-c)**2*np.float32([.9,1.3,1.3]),2) for _,_,c in names])
    for q,(f,_,_) in enumerate(names):
        can=np.zeros((H,W),bool)
        for p,z in zip(P,zones):
            if f in p["of"]:
                q2=z
                if f in p.get('only',{}): q2=q2&polymask((H,W),polys(p['only'][f])).astype(bool)
                if f in p.get('block',{}): q2=q2&~polymask((H,W),polys(p['block'][f])).astype(bool)
                can|=q2
        D[q][~can]=1e9
    best=np.argmin(D,0).astype(np.int32); gx=cv2.Sobel(l,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(l,cv2.CV_32F,0,1,ksize=3); far=cv2.distanceTransform((free).astype(np.uint8),cv2.DIST_L2,5); sure=free&(far>1.1*Z)&(np.hypot(gx,gy)<S.get("edge",60))
    for q in range(len(names)):
        m=cv2.morphologyEx((sure&(best==q)).astype(np.uint8),cv2.MORPH_OPEN,E(1)); k,lb,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); small=st[:,4]<S.get("least",12)*Z*Z; small[0]=False; sure&=~((best==q)&(small[lb]|(sure&(m==0))))
    _,ix=cv2.distanceTransformWithLabels((~sure).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); yy,xx=np.where(sure); lut=np.zeros(ix.max()+1,np.int32); lut[ix[yy,xx]]=best[yy,xx]; kind=lut[ix]; bad=D.reshape(len(names),-1)[kind.ravel(),np.arange(H*W)].reshape(H,W)>=1e8; kind=np.where(bad,best,kind)
    # whose pixel is it: from the front to the back
    who=np.full((H,W),-1); fam=np.array([f for f,_,_ in names])[kind]
    for n,p in enumerate(P): who[(who<0)&free&zones[n]&np.isin(fam,p["of"])]=n
    # distance to every part, only in a window round it
    DM={}; near1=np.full((H,W),-1); dm=np.full((H,W),1e6,np.float32)
    def box(m,pad):
        m=np.asarray(m)>0; y=np.flatnonzero(m.any(1)); x=np.flatnonzero(m.any(0))
        return None if not len(y) else (slice(max(0,y[0]-pad),min(m.shape[0],y[-1]+pad+1)),slice(max(0,x[0]-pad),min(m.shape[1],x[-1]+pad+1)))
    for n in range(len(P)):
        w=box(who==n,42*Z); DM[n]=w
        if w is None: continue
        d=np.where(zones[n][w],cv2.distanceTransform((who[w]!=n).astype(np.uint8),cv2.DIST_L2,5),1e6).astype(np.float32); b=d<dm[w]; near1[w]=np.where(b,n,near1[w]); dm[w]=np.where(b,d,dm[w]); P[n]["_d"]=d
    res=[]; total=0
    OX=[0,0]
    def out_path(m,err,soft,least,sharp):
        w=box(m,6)
        if w is None: return '',0
        d,c=path(np.asarray(m)[w],err*Z,soft*Z*.5,least*Z*Z,sharp)
        if not d: return d,c
        ox,oy=w[1].start+OX[0],w[0].start+OX[1]
        import re
        return re.sub(r"(-?[\d.]+),(-?[\d.]+)",lambda t:"%.1f,%.1f"%((float(t[1])+ox)/Z+x0,(float(t[2])+oy)/Z+y0),d),c
    full=dict(who=who,near1=near1,dm=dm,ink=ink,fine=fine,fam=fam,kind=kind,zones=zones); H0_,W0_=H,W
    for n,p in enumerate(P):
        w=DM[n]
        if w is None: continue
        who,near1,dm,ink,fine,fam,kind=(full[k][w] for k in('who','near1','dm','ink','fine','fam','kind')); zones=[None if a!=n else full['zones'][n][w] for a in range(len(P))]; H,W=who.shape; OX[0],OX[1]=w[1].start,w[0].start
        reg=who==n; d=p.pop('_d'); ik=ink&zones[n]&(((near1==n)&(dm<40*Z))|(d<p.get("ink",S.get("line",5)*1.3)*Z))
        if p.get("noink"): ik&=~polymask((H0_,W0_),polys(p["noink"])).astype(bool)[w]
        shapes=[]
        for a in p.get("discs",[]): shapes.append({"n":"Joint","f":a[3],"disc":a[:3]})
        lm=p.get("least",12)
        for f in p["of"]:
            base=reg&(fam==f)
            if base.sum()<lm*Z*Z: continue
            under=cv2.dilate(base.astype(np.uint8),E(int(2.2*Z))).astype(bool)&(ik|reg|fine|((who>=0)&(who<n))); q,c=out_path(under,S.get("err",.42),1.1,lm,S.get("sharp",122)); total+=c
            if q: shapes.append({"n":f,"f":S["colours"][f][0],"d":q})
            for lv in range(1,len(S["colours"][f])):
                m=base&(np.array([a if b==f else -1 for b,a,_ in names])[kind]>=lv) if lv<9 else base; m=cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,E(Z)),cv2.MORPH_CLOSE,E(Z)); m=cv2.dilate(m,E(int(1.7*Z))).astype(bool)&((m>0)|(under&ik)); q,c=out_path(m,S.get("err",.42)*1.25,1.5,max(16,lm),S.get("sharp",122)); total+=c
                if q: shapes.append({"n":f+" shade"+(" %d"%lv if lv>1 else ""),"f":S["colours"][f][lv],"d":q})
        fm=fine&zones[n]&(near1==n)
        if fm.any() and p.get('fine',True):
            t=cv2.dilate(cv2.morphologyEx(fm.astype(np.uint8),cv2.MORPH_CLOSE,E(Z+1)),E(1)); k,lb,st,_=cv2.connectedComponentsWithStats(t,connectivity=8); g2=np.maximum(st[:,2],st[:,3])>=S['fine'].get('long',9)*Z*1.2; g2[0]=False; t=g2[lb].astype(np.uint8)
            q,c=out_path(t,S.get('err',.42),.7,2,116); total+=c
            if q: shapes.append({'n':'Fine lines','f':S['fine'].get('colour','#96675A'),'d':q})
        q,c=out_path(ik,S.get("err",.42)*.85,.8,3,116); total+=c
        if q: shapes.append({"n":"Ink","f":S.get("black","#0C0C11"),"d":q})
        H,W=H0_,W0_
        res.append({k:v for k,v in p.items() if k in("name","joint","parent","under","set","is")}|{"shapes":shapes})
    json.dump({"size":[W0,H0],"parts":res[::-1],"points":total},open(out,"w")); print(pic.split("/")[-1],"->",out.split("/")[-1]+":",len(res),"parts,",sum(len(r["shapes"]) for r in res),"shapes,",total,"points"); return res
# picture of a result, for checking
def svg(out,file,bg="#FFFFFF"):
    J=json.load(open(out)); W,H=J["size"]; s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d"><rect width="100%%" height="100%%" fill="%s"/>'%(W,H,W,H,bg)
    for p in J["parts"]:
        for q in p["shapes"]: s+='<circle cx="%s" cy="%s" r="%s" fill="%s"/>'%(*q["disc"],q["f"]) if "disc" in q else '<path d="%s" fill="%s"/>'%(q["d"],q["f"])
    open(file,"w").write(s+"</svg>")
if __name__=="__main__": main(*sys.argv[1:4]); svg(sys.argv[3],sys.argv[3].rsplit(".",1)[0]+".svg")
