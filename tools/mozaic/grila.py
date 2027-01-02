import numpy as np, json
from PIL import Image, ImageDraw
from collections import Counter
def lab(c):
    c=np.asarray(c,float)/255; c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
    x=c@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]]); x=x/np.array([.9505,1,1.089]); f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116)
    return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def grila(path,n,mx,plin,tol=9):
    im=Image.open(path).convert('RGBA'); a=np.array(im)
    if not plin:
        ys,xs=np.where(a[...,3]>128); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; s=max(x1-x0,y1-y0)/n; w=max(1,round((x1-x0)/s)); h=max(1,round((y1-y0)/s)); im=im.crop((x0,y0,x1,y1))
    else: w=h=n
    K=16; im=im.resize((w*K,h*K),Image.NEAREST); a=np.array(im); g=[[None]*w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            b=a[y*K:y*K+K,x*K:x*K+K].reshape(-1,4); op=b[b[:,3]>128]
            if len(op)<len(b)*.5: continue
            q=Counter(tuple(int(v)//6*6+3 for v in p[:3]) for p in op); dk=sum(v for c,v in q.items() if sum(c)<300)
            c=q.most_common(1)[0][0]
            if dk>len(b)*.34: c=max((z for z in q if sum(z)<300),key=lambda z:q[z])
            m=op[(abs(op[:,:3].astype(int)-np.array(c))<8).all(1)][:,:3]; g[y][x]=tuple(int(v) for v in np.median(m,0))
    # unesc culorile apropiate, apoi pe cele rare
    cnt=Counter(c for r in g for c in r if c); cs=list(cnt); L={c:lab(c) for c in cs}; mp={c:c for c in cs}
    def dist(a,b): return float(np.linalg.norm(L[a]-L[b]))
    while True:
        act=[c for c in cs if cnt[c]>0]; best=None
        for i,p in enumerate(act):
            for q in act[i+1:]:
                d=dist(p,q); mn=min(cnt[p],cnt[q]); big=len(act)>mx
                e=d*(.5+min(1,mn/14)) if big or mn<3 else d
                if (d<tol or big or mn<3 and d<38) and (best is None or e<best[0]): best=(e,p,q)
        if not best: break
        _,p,q=best
        if cnt[p]<cnt[q]: p,q=q,p
        cnt[p]+=cnt[q]; cnt[q]=0
        for c in cs:
            if mp[c]==q: mp[c]=p
    return w,h,[[mp[c] if c else None for c in r] for r in g]
def foaie(G,out,c=8,col=10):
    W=max(g[0] for _,g in G)*c+12; H=max(g[1] for _,g in G)*c+22; im=Image.new('RGB',(W*col,H*-(-len(G)//col)),'#f3f0fb'); d=ImageDraw.Draw(im)
    for i,(k,(w,h,g)) in enumerate(G):
        X,Y=i%col*W+4,i//col*H+14; d.text((X,Y-12),f"{k} {sum(1 for r in g for x in r if x)}/{len(set(x for r in g for x in r if x))}",fill='#333')
        for y in range(h):
            for x in range(w):
                if g[y][x]: d.rectangle([X+x*c,Y+y*c,X+x*c+c-2,Y+y*c+c-2],fill=g[y][x])
    im.save(out)
if __name__=='__main__':
    D=json.load(open('/tmp/svg.json')); foaie([(o['k'],grila(f"/tmp/ras/{o['k']}.png",24,9,False)) for o in D['T']],'/tmp/t.png')
    foaie([(o['k'],grila(f"/tmp/ras/{o['k']}.png",36,15,True,7)) for o in D['L']],'/tmp/l.png',8,6)
