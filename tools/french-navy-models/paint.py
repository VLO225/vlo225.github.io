# paint.py in.webp jobs.json out.webp : lifts baked marks and shadows off the given texture triangles
import sys,json; sys.path.insert(0,sys.argv[4])
import cv2,numpy as np; from PIL import Image
im=np.array(Image.open(sys.argv[1]).convert('RGB')); H,W=im.shape[:2]
for j in json.load(open(sys.argv[2])):
    m=np.zeros((H,W),np.uint8)
    for t in j['tris']: cv2.fillPoly(m,[np.round(np.array(t)*[W,H]*16).astype(np.int32)],255,shift=4)
    if 'win' in j:
        w=np.zeros_like(m)
        for t in j['win']: cv2.fillPoly(w,[np.round(np.array(t)*[W,H]).astype(np.int32)],255)
        m&=w
    ys,xs=np.nonzero(m)
    if not len(ys): print('empty'); continue
    p=40; y0,y1,x0,x1=max(0,ys.min()-p),min(H,ys.max()+p),max(0,xs.min()-p),min(W,xs.max()+p)
    c=im[y0:y1,x0:x1].copy(); mm=m[y0:y1,x0:x1]; g=c.mean(2).astype(np.float32)
    v=g[mm>0]; ref=np.percentile(v,60) if j.get('flat') else None
    base=cv2.medianBlur(g.astype(np.uint8),j.get('k',101)).astype(np.float32) if ref is None else np.full_like(g,ref)
    bad=((base-g>j.get('d',4))&(mm>0)).astype(np.uint8); bad=cv2.dilate(bad,np.ones((7,7),np.uint8))&(mm>0).astype(np.uint8)
    if j.get('flat'):
        good=c[(mm>0)&(bad==0)&(np.abs(g-ref)<4)]; col=np.median(good,0); al=cv2.GaussianBlur(bad.astype(np.float32),(0,0),2)[...,None]
        ring=(cv2.dilate(mm,np.ones((9,9),np.uint8))>0)&(mm==0); al[ring]=1; al[(mm==0)&~ring]=0
        out=(c*(1-al)+col*al).round().astype(np.uint8)
    else:
        ok=(mm>0); src=c.copy(); hole=(bad>0)|(~ok&(cv2.dilate(mm,np.ones((25,25),np.uint8))>0))
        o=cv2.inpaint(src[:,:,::-1].copy(),hole.astype(np.uint8)*255,5,cv2.INPAINT_TELEA)[:,:,::-1]; out=c.copy(); out[bad>0]=o[bad>0]
    im[y0:y1,x0:x1]=out; print('cleaned',int(bad.sum()),'of',int((mm>0).sum()),end='; ')
Image.fromarray(im).save(sys.argv[3],'WEBP',quality=90,method=6)
