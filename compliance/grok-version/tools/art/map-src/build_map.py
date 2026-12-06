# Builds grok-version/assets/img/map-m00-office.jpg cell-exact from the mission layout (128 px per cell).
import json, random
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageChops
import os
S=os.path.dirname(os.path.abspath(__file__))+'/'; G=os.path.abspath(S+'../../../..')+'/'   # G = folder holding grok-version/
m=json.load(open(G+'grok-version/missions/m00-test-notice.json'))
L=m['map']['layout']; R_,C_=len(L),len(L[0]); CS=128; W,H=C_*CS,R_*CS
random.seed(4)
def tex(path, scale, bright=1.0, sat=1.0):
    t=Image.open(path).convert('RGB').resize((scale,scale),Image.LANCZOS)
    t=ImageEnhance.Brightness(ImageEnhance.Color(t).enhance(sat)).enhance(bright)
    out=Image.new('RGB',(W,H))
    for y in range(0,H,scale):
        for x in range(0,W,scale): out.paste(t,(x,y))
    return out
hall=tex(S+'tex-hall.jpg',512,0.5,0.45)
hall=ImageEnhance.Contrast(hall).enhance(0.55); office=tex(S+'tex-office.jpg',512,0.85,0.9); arch=tex(S+'tex-archive.jpg',512,0.62,0.7)
# street: tile the old map's street strips
sv=Image.open(S+'street-v.png').convert('RGB').resize((1152,CS))
street=Image.new('RGB',(W,H))
for r in range(R_):
    src=[sv,sv.transpose(Image.FLIP_LEFT_RIGHT),sv.transpose(Image.FLIP_TOP_BOTTOM)][r%3]
    row=Image.new('RGB',(W,CS)); row.paste(src,(0,0)); row.paste(src.crop((0,0,W-1152,CS)).transpose(Image.FLIP_LEFT_RIGHT),(1152,0))
    street.paste(row,(0,r*CS))
# wall: dark slate with noise
rf=ImageEnhance.Brightness(ImageEnhance.Color(Image.open(S+'roof.png').convert('RGB')).enhance(0.5)).enhance(0.62).resize((256,256))
wall=Image.new('RGB',(W,H))
for y in range(0,H,256):
    for x in range(0,W,256): wall.paste(rf.transpose([Image.FLIP_LEFT_RIGHT,Image.FLIP_TOP_BOTTOM,Image.ROTATE_180,Image.ROTATE_90][(x//256+y//256)%4]),(x,y))
room={}
for r,row in enumerate(L):
    for c,ch in enumerate(row): room[(c,r)]=ch
def kind(c,r):
    ch=room.get((c,r),'#')
    if ch=='D':  # doorway takes the floor of the room it opens into (north side), else hall
        for dc,dr in [(0,-1),(-1,0),(1,0)]:
            n=room.get((c+dc,r+dr))
            if n in 'ahx': return n
        return 'h'
    return ch
canvas=Image.new('RGB',(W,H)); mask={k:Image.new('L',(W,H),0) for k in '.#ahx'}
for (c,r),ch in room.items():
    k=kind(c,r); ImageDraw.Draw(mask[k]).rectangle((c*CS,r*CS,c*CS+CS-1,r*CS+CS-1),fill=255)
for k,img in [('.',street),('#',wall),('a',arch),('h',hall),('x',office)]: canvas.paste(img,(0,0),mask[k])
# inner shadow on floors next to walls, and a lighter wall top edge
wm=mask['#'].filter(ImageFilter.GaussianBlur(14)); floor=ImageChops.lighter(ImageChops.lighter(mask['a'],mask['h']),mask['x'])
sh=ImageChops.multiply(wm,floor).point(lambda v:int(v*0.75))
canvas=Image.composite(Image.new('RGB',(W,H),(8,9,10)),canvas,sh)
edge=mask['#'].filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(5))
edge=ImageChops.multiply(edge,mask['#']).filter(ImageFilter.GaussianBlur(1.5)).point(lambda v:int(v*0.55))
canvas=Image.composite(Image.new('RGB',(W,H),(150,156,150)),canvas,edge)
# pavement kerb along the building front (top of row 5)
d=ImageDraw.Draw(canvas); y=5*CS
d.rectangle((0,y,W,y+10),fill=(92,96,98)); d.line((0,y+10,W,y+10),fill=(40,42,44),width=3)
# door thresholds: darker strip across doorways
for (c,r),ch in room.items():
    if ch=='D': d.rectangle((c*CS+6,r*CS+2,c*CS+CS-6,r*CS+CS-2),outline=(30,30,28),width=4)
canvas=canvas.filter(ImageFilter.UnsharpMask(1.2,40,2))
canvas.save(G+'grok-version/assets/img/map-m00-office.jpg',quality=86,optimize=True,progressive=True)
canvas.resize((W//2,H//2)).save('/tmp/map-preview2.png')
print(W,H)
