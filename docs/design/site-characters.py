# The characters (and the desk) of the download page: original pixel art, drawn here in code (no outside images).
# Writes site/img/<name>.png, a strip of frames next to each other: eyes open, eyes closed, and for Mia the hand moved.
# The office in the app uses 32 people, eight for each AI tool (packages/world/src/cast.json): public/team/<id>.png, one art pixel per pixel.
# Usage (needs Pillow): python3 docs/design/site-characters.py
from pathlib import Path
from PIL import Image
W,H=56,72
def rgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def mix(a,b,t): a,b=rgb(a),rgb(b); return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(a,b))
class G:
    def __init__(s): s.p={}
    def px(s,x,y,c):
        if 0<=x<W and -4<=y<H-4: s.p[(x,y)]=c
    def rect(s,x,y,w,h,c):
        for j in range(h):
            for i in range(w): s.px(x+i,y+j,c)
    def rows(s,x,y,rows,c):           # rows: (offset, width)
        for j,(o,w) in enumerate(rows): s.rect(x+o,y+j,w,1,c)
    def outline(s,c):
        edge={(x+a,y+b) for (x,y) in s.p for a,b in ((1,0),(-1,0),(0,1),(0,-1))}-set(s.p)
        for e in edge: s.px(*e,c)
    def img(s,k):
        im=Image.new('RGBA',(W,H))
        for (x,y),c in s.p.items(): im.putpixel((x,y+4),rgb(c)+(255,))
        return im.resize((W*k,H*k),Image.NEAREST)

def person(cloth,hair,skin,style,pose,blink=False,tilt=0,phones='#3a3f4b',pants='#39435c',shoes='#f4efe6',back=False,step=0):
    g=G(); dk=lambda c,t=.28: mix(c,'#1a1020',t); lt=lambda c,t=.3: mix(c,'#ffffff',t)
    X=16                                  # head left
    # legs and shoes
    for i,lx in enumerate((20,29)):
        up=3 if step==i+1 else 0
        g.rect(lx,52,7,9-up,pants); g.rect(lx+5,52,2,9-up,dk(pants))
        g.rect(lx,60-up,7,1,dk(pants))
        g.rows(lx-1,61-up,[(0,8),(0,9),(0,9)],shoes); g.rect(lx-1,63-up,9,1,dk(shoes,.35)); g.rect(lx+1,61-up,3,1,cloth)
    # torso (hoodie)
    g.rows(18,35,[(2,16),(1,18),(0,20)]+[(0,20)]*14+[(1,18)],cloth)
    g.rect(34,37,4,15,dk(cloth)); g.rect(19,50,18,2,dk(cloth,.4)); g.rect(19,37,2,11,lt(cloth,.22))
    g.rows(22,43,[(1,10),(0,12),(0,12),(0,12),(0,12)],dk(cloth,.16)); g.rect(23,43,10,1,dk(cloth,.38))   # pocket
    # hood behind the neck, strings
    g.rows(18,33,[(0,20),(0,20),(1,18)],dk(cloth,.2)); g.rect(21,34,14,2,dk(skin,.22))
    for sx in (24,31): g.rect(sx,36,1,5,'#fff6e2'); g.px(sx,41,dk('#fff6e2',.3))
    # arms
    if pose=='wave':
        g.rows(13,37,[(2,5),(1,6),(0,6),(0,6),(0,6),(0,6),(0,6),(0,6),(0,6)],cloth); g.rect(13,46,6,1,dk(cloth,.4)); g.rect(13,47,6,4,skin); g.rect(17,38,1,8,dk(cloth))
        g.rows(37,30,[(6,6),(5,7),(5,7),(4,7),(3,7),(2,7),(1,7),(0,7),(0,6),(0,5)],cloth); g.rect(43,29,6,1,dk(cloth,.4))
        g.rows(43,22,[(1,1),(1,1),(0,6),(0,6),(0,6),(0,6),(1,5)],skin); g.rect(46,20,1,3,skin); g.rect(48,21,1,3,skin); g.rect(44,20,1,3,skin); g.rect(48,24,1,4,dk(skin,.16))
        if tilt: g.p={((x+tilt if x>=43 and y<29 else x),y):c for (x,y),c in g.p.items()}
    elif pose=='stand':
        for ax,s in ((13,0),(37,1)):
            g.rows(ax,37,[(2-s,5),(1-s if s==0 else 0,6)]+[(0,6)]*8,cloth); g.rect(ax,47,6,1,dk(cloth,.4)); g.rect(ax,48,6,4,skin)
        g.rect(41,38,2,9,dk(cloth)); g.rect(18,39,1,8,dk(cloth))
    else:                                 # laptop in both hands
        for ax in (13,37): g.rows(ax,37,[(1,5)]+[(0,6)]*8,cloth)
        g.rect(41,38,2,8,dk(cloth)); g.rect(18,39,1,6,dk(cloth))
        g.rect(16,41,24,13,'#4a4f5e'); g.rect(17,42,22,11,'#5d6374'); g.rect(17,42,22,1,'#7d8498'); g.rect(38,42,1,11,'#4a4f5e')
        g.rect(15,54,26,2,'#2f333f')
        g.rows(25,45,[(2,2),(1,4),(0,6),(0,6),(1,4)],cloth); g.rect(27,48,2,2,'#5d6374')      # little house on the lid
        g.rect(13,46,5,5,skin); g.rect(38,46,5,5,skin); g.rect(13,50,5,1,dk(skin)); g.rect(38,50,5,1,dk(skin))
    # head
    face=[(3,18),(1,22)]+[(0,24)]*15+[(1,22),(2,20),(4,16)]
    g.rows(X,13,face,skin)
    g.rect(X+21,18,3,12,dk(skin,.13)); g.rows(X,30,[(1,22),(2,20),(4,16)],dk(skin,.13))
    # hair
    hd,hl=dk(hair,.35),lt(hair,.2)
    if style=='mess':
        g.rows(X-2,5,[(9,7),(6,15),(4,20),(2,24),(1,26),(0,28),(0,28),(0,28),(0,28),(0,28),(0,28),(0,28)],hair)
        for x,h in ((0,4),(3,2),(7,4),(11,2),(14,5),(18,3),(22,5)): g.rect(X+x,17,3,h,hair); g.px(X+x+1,17+h,hair)
        g.rect(X-2,17,3,7,hair); g.rect(X+23,17,3,7,hair); g.rect(X+23,10,3,14,hd)
        for x,y,w in ((3,8,8),(1,10,5),(12,9,5),(2,12,3)): g.rect(X+x,y,w,1,hl)
        g.px(X+4,4,hair); g.rect(X+5,4,2,1,hair); g.rect(X+15,3,2,2,hair); g.px(X+17,4,hair)
    elif style=='bob':
        g.rows(X-2,6,[(6,16),(4,20),(2,24),(1,26)]+[(0,28)]*8,hair)
        g.rect(X-2,18,4,16,hair); g.rect(X+22,18,4,16,hair); g.rect(X+24,10,2,24,hd); g.rect(X-2,33,4,1,hd)
        g.rows(X+1,18,[(0,22),(0,15),(0,10),(0,5)],hair); g.rows(X+4,9,[(0,12),(-2,6)],hl); g.rect(X+1,12,3,1,hl)
    elif style=='bun':
        g.rows(X+7,0,[(2,6),(1,8),(0,10),(0,10),(0,10),(1,8)],hair); g.rect(X+14,1,2,5,hd); g.rect(X+9,1,3,1,hl)
        g.rows(X-1,6,[(6,14),(3,20),(1,24)]+[(0,26)]*7,hair); g.rect(X-1,16,3,8,hair); g.rect(X+22,16,3,8,hair); g.rect(X+23,9,2,14,hd)
        g.rows(X+2,16,[(0,20),(0,20),(0,7),(0,3)],hair); g.rows(X+4,8,[(0,10),(-2,5)],hl)
    elif style=='cap':
        g.rect(X-1,16,3,9,hair); g.rect(X+22,16,3,9,hd)
        g.rows(X-1,5,[(7,12),(4,18),(2,22),(1,24)]+[(0,26)]*8,cloth); g.rect(X+21,8,4,9,dk(cloth)); g.rows(X+3,7,[(0,9),(-2,5)],lt(cloth))
        g.rect(X-4,17,26,2,dk(cloth,.4)); g.rect(X-4,16,24,1,cloth); g.rect(X+9,10,6,5,'#fff6e2'); g.rows(X+10,11,[(1,2),(0,4),(0,4)],'#e8b454')
    # ears / headphones
    if phones:
        g.rect(X-4,20,5,9,phones); g.rect(X+23,20,5,9,phones); g.rect(X-4,21,1,7,lt(phones)); g.rect(X-2,22,2,5,cloth); g.rect(X+24,22,2,5,cloth); g.rect(X+27,21,1,8,dk(phones))
        if style!='cap':
            top=3 if style=='mess' else 4
            g.rows(X-4,top,[(8,16),(5,22)],phones) if style!='bun' else None
            for s in (X-4,X+26): g.rect(s,9,2,11,phones)
            for (a,b) in ((X-1,6),(X-3,7)) : g.rect(a,b,3,2,phones); g.rect(2*X+21-a,b,3,2,phones)
    else:
        g.rect(X-2,22,3,5,skin); g.rect(X+23,22,3,5,dk(skin,.13))
    if style=='bob':
        for lx in (X-4,X+22): g.rows(lx,29,[(0,6)]*8+[(1,5)] if lx<X else [(0,6)]*8+[(0,5)],hair); g.rect(lx+4,29,2,8,hd); g.rect(lx,29,1,6,hl)
    # face
    for ex in (X+5,X+15):
        if blink: g.rect(ex,25,4,1,'#2a1c2b'); continue
        g.rect(ex,22,4,5,'#2a1c2b'); g.rect(ex,22,2,2,'#ffffff'); g.px(ex+3,26,'#7a5b78')
    b=dk(hair,.2)
    g.rect(X+5,20,4,1,b); g.rect(X+15,20,4,1,b)
    blush=mix(skin,'#ff6b6b',.38); g.rect(X+2,27,3,2,blush); g.rect(X+19,27,3,2,blush)
    g.px(X+11,26,dk(skin,.2)); g.px(X+12,26,dk(skin,.2))
    g.px(X+9,28,'#5b2a33'); g.px(X+14,28,'#5b2a33'); g.rect(X+10,29,4,1,'#5b2a33'); g.rect(X+11,29,2,1,'#f08a8a')
    if back: turn(g,cloth,hair,skin,style)
    g.outline('#1c1420')
    return g

def turn(g,cloth,hair,skin,style):
    """The same person from behind: hair (or the cap) over the face, the hood down the back."""
    dk=lambda c,t=.28: mix(c,'#1a1020',t); X=16
    g.rows(X,13,[(3,18),(1,22)]+[(0,24)]*15+[(1,22),(2,20),(4,16)],hair)
    g.rect(X+21,16,3,14,dk(hair,.35))
    if style=='cap':
        g.rows(X-1,5,[(7,12),(4,18),(2,22),(1,24)]+[(0,26)]*11,cloth); g.rect(X+9,17,8,3,dk(cloth,.4))
        g.rect(X+2,30,20,3,skin)
    g.rect(19,37,18,15,cloth); g.rect(34,37,3,15,dk(cloth)); g.rect(19,50,18,2,dk(cloth,.4))
    g.rows(21,34,[(0,14),(0,14),(0,14),(1,12),(2,10),(3,8)],dk(cloth,.2))
TEAM={'mia':dict(cloth='#e8b454',hair='#5a3424',skin='#f4c7a1',style='mess',pose='wave'),
'kai':dict(cloth='#f1ede6',hair='#1f2530',skin='#c98d62',style='cap',pose='laptop',phones=None,pants='#4b4f5c',shoes='#e8b454'),
'luna':dict(cloth='#7aa7ff',hair='#6a4c93',skin='#f7d3b5',style='bob',pose='stand'),
'amir':dict(cloth='#6fd3a6',hair='#8a4a2a',skin='#e2a97c',style='bun',pose='laptop',pants='#3b3550')}
# Sits at the desk of the small office on the second page (Kai himself stands next to it).
TEAM['noa']=dict(cloth='#f1ede6',hair='#d9b26a',skin='#f0c19a',style='mess',pose='stand')

def desk():
    """A desk seen from the front, 64x30: the back of a screen on the right, a mug and a plant on the left."""
    im=Image.new('RGBA',(64,30)); p=lambda x,y,w,h,c: im.paste(rgb(c)+(255,),(x,y,x+w,y+h))
    p(38,0,24,15,'#1c1420'); p(39,1,22,13,'#4a4f5e'); p(39,1,22,1,'#7d8498'); p(59,2,2,12,'#3a3f4b')
    for y,(x,w) in enumerate([(49,2),(48,4),(47,6),(47,2),(47,2)]): p(x,5+y,w,1,'#e8b454')
    for y in (8,9): p(51,y,2,1,'#e8b454')
    p(48,15,4,2,'#3a3f4b')
    p(3,9,6,7,'#1c1420'); p(4,10,4,6,'#c8643c'); p(1,3,4,5,'#1c1420'); p(2,4,3,4,'#6fd3a6'); p(6,1,4,8,'#1c1420'); p(7,2,2,7,'#4fae85'); p(4,6,4,4,'#6fd3a6')
    p(13,11,6,5,'#1c1420'); p(14,11,4,5,'#f5ede0'); p(19,12,1,3,'#1c1420')
    p(0,16,64,14,'#1c1420'); p(1,17,62,4,'#b98549'); p(1,17,62,1,'#d9a465'); p(3,21,58,8,'#7d5530'); p(3,21,58,1,'#5d3d22')
    p(24,23,16,5,'#8d623a'); p(30,25,4,1,'#e8b454')
    return im

if __name__=='__main__':
    out=Path(__file__).resolve().parents[2]/'site'/'img'; K=8
    desk().resize((512,240),Image.NEAREST).quantize(32).save(out/'desk.png',optimize=True)
    for n,a in TEAM.items():
        frames=[person(**a),person(**a,blink=True)]+([person(**a,tilt=2)] if n=='mia' else [])
        strip=Image.new('RGBA',(W*K*len(frames),H*K))
        for i,g in enumerate(frames): strip.paste(g.img(K),(i*W*K,0))
        strip.quantize(64).save(out/f'{n}.png',optimize=True)
    import json
    cast=json.loads((Path(__file__).resolve().parents[2]/'packages'/'world'/'src'/'cast.json').read_text())
    app=out.parents[1]/'apps'/'desktop'/'src'/'renderer'/'public'/'team'; app.mkdir(parents=True,exist_ok=True)
    for tool in cast.values():
        for p in tool['people']:
            # In the office they stand with their hands down. Frames: front, blink, two steps, back, two steps from behind.
            b=dict(cloth=tool['cloth'],hair=p['hair'],skin=p['skin'],style=p['style'],pose='stand')
            for k in ('phones','pants','shoes'):
                if k in p: b[k]=p[k]
            poses=[{},{'blink':True},{'step':1},{'step':2},{'back':True},{'back':True,'step':1},{'back':True,'step':2}]
            strip=Image.new('RGBA',(W*len(poses),H))
            for i,q in enumerate(poses): strip.paste(person(**b,**q).img(1),(i*W,0))
            strip.save(app/f"{p['id']}.png",optimize=True)
