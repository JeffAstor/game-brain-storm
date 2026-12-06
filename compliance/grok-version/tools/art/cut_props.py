# Cut prop sprites out of their dark studio backgrounds -> 256px transparent PNGs.
import json, glob, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
import os
_H=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(_H,'..','..','..','assets','shared','props')   # compliance/assets/shared/props (extracted sheets)
OUT=os.path.join(_H,'props-cut')                                # all 40 cut-outs (256 px); copy the used ones to assets/props at 192 px
def cut(path, size=256):
    im=Image.open(path).convert('RGB'); a=np.asarray(im).astype(np.int16)
    mx=a.max(2); mn=a.min(2); sat=mx-mn
    border=np.concatenate([a[:8].reshape(-1,3),a[-8:].reshape(-1,3),a[:,:8].reshape(-1,3),a[:,-8:].reshape(-1,3)])
    bgv=np.percentile(border.max(1),90)
    cand=(mx<=bgv+16)&(sat<16)
    lab,n=ndimage.label(cand)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(edge))
    fg=~bg
    fg=ndimage.binary_opening(fg,iterations=2)
    lab2,n2=ndimage.label(fg)
    if n2:
        sizes=ndimage.sum(fg,lab2,range(1,n2+1)); keep=[i+1 for i,s in enumerate(sizes) if s>0.002*fg.size]
        fg=np.isin(lab2,keep)
    fg=ndimage.binary_fill_holes(fg)
    alpha=Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))
    rgba=im.copy(); rgba.putalpha(alpha)
    ys,xs=np.where(fg); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    pad=int(0.04*max(x1-x0,y1-y0)); s=max(x1-x0,y1-y0)+2*pad
    cx,cy=(x0+x1)//2,(y0+y1)//2
    canvas=Image.new('RGBA',(s,s),(0,0,0,0)); canvas.paste(rgba.crop((cx-s//2,cy-s//2,cx-s//2+s,cy-s//2+s)),(0,0))
    return canvas.resize((size,size),Image.LANCZOS), (x1-x0)/im.width, (y1-y0)/im.height
if __name__=='__main__':
    reg=[]
    for j in sorted(glob.glob(SRC+'/*/*.json')):
        d=json.load(open(j)); folder=os.path.basename(os.path.dirname(j))
        for a in d['assets']:
            img,fw,fh=cut(f'{SRC}/{folder}/{a["image"]}')
            img.save(f'{OUT}/{a["id"]}.png',optimize=True)
            print(a['id'], round(fw,2), round(fh,2), os.path.getsize(f'{OUT}/{a["id"]}.png'))
