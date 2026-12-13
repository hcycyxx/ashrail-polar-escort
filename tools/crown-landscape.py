"""Polar observatory and crown bridge. Tiled mattes and mechanical engraving.
Requires Python, NumPy, Pillow, SciPy. Keep the original stage art intact.
"""
import math as m, random, os
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
art=Path(__file__).resolve().parents[1]/'art'
art.mkdir(exist_ok=True)
rng=np.random.default_rng(38437)
pr=random.Random(5300)
def rgb(x):return np.asarray(x,dtype=np.float32)
def pic(a):return Image.fromarray(np.uint8(np.clip(a,0,255)))
def blend(a,b,t):return a+(b-a)*np.clip(t,0,1)[...,None]
def save(name,im,q=92):im.save(art/(name+'.webp'),method=6,quality=q)
def n1(n,w,l=3):
    return nd.zoom(rng.normal(size=n).astype('f'),w/n,order=l,grid_mode=True,mode='grid-wrap')
def n2(a,b,w,h):
    return nd.zoom(rng.normal(size=(b,a)).astype('f'),(h/b,w/a),order=3,grid_mode=True,mode='grid-wrap')
def sky():
    w,h=2400,228
    y,x=np.mgrid[0:h,0:w].astype('f')
    v=blend(rgb((6,13,45)),rgb((69,152,175)),(y/h)**1.8)
    f=(x[0]*m.tau/w)
    clouds=n2(37,5,w,h)+.6*n2(119,11,w,h)+.31*n2(338,41,w,h)
    v+=clouds[...,None]*rgb([4,6,8])
    for i in range(3):
        # Curtains curl around each other; every luminous ray has a separate altitude.
        fold=109+15*i+29*np.sin(3*f+i*.96)+27*np.sin(5*f+1+i*.38)+n1(35,w)*5+n1(77,w)*1.91
        rays=.68+n1(207,w)*.17+.089*n1(661,w)+.051*n1(1709,w)
        sx=(x+.145*y+.000071*y*y).astype('i')%w
        tall=fold[sx]-y
        edge=np.exp(-np.maximum(0,-tall)/4.8)
        intensity=rays[sx]*edge*(np.exp(-np.maximum(0,tall)/48)+.33*np.exp(-np.abs(tall)/5.8))
        v+=intensity[...,None]*rgb([(8,51,83),(8,75,78),(21,89,54)][i])
        v+=.24*intensity[...,None]*rgb((0,39,11))*clouds[...,None]
    for _ in range(610):
        q=pr.randrange(0,132);p=pr.randrange(0,w);val=pr.uniform(14,145)
        v[q,p]+=val
    # A crescent, with a ring inclined along the horizon.
    dx=x-1262;dy=y-102;dist=np.hypot(dx,dy)
    v+=np.exp(-dist[...,None]**2/11297)*rgb((85,68,45))
    v=blend(v,rgb((43,75,95))+rgb([13,15,20])*clouds[...,None],(62.8-dist)*2)
    v=blend(v,rgb((255,239,164)),(64.1-dist)*1.1*np.clip(np.hypot(dx+11,dy+2)-52,0,1))
    ringX=.983*dx-.183*dy;ringY=.183*dx+.983*dy
    orbit=np.hypot(ringX,ringY*6.7)
    arcs=np.exp(-abs(orbit-121)/2.61)+np.exp(-abs(orbit-108)/1.2)*.57+np.exp(-abs(orbit-132)/.93)*.6
    v+=arcs[...,None]*rgb((144,168,131))*np.maximum((ringY>0),dist>64)[...,None]
    # Three layers of glass spires and icy needles.
    for k in range(4):
        level=151+k*14 + n1(31+k*14,w,1)*13+n1(83,w,1)*9+n1(228,w,1)*4+n1(571,w,1)*2
        waves=n2(142,3,w,h)+.5*n2(429,19,w,h)
        shaded=rgb(([46,114,129],[30,84,103],[22,57,76],[9,28,44])[k])+waves[...,None]*rgb((8,13,17))
        lit=np.gradient(nd.gaussian_filter1d(level,1.5)).clip(0,1)
        shaded+=np.exp(-abs(y-level)[...,None]/10)*rgb([59,89,77])*lit[None,:,None]
        v=blend(v,shaded,(y-level)*2)
    im=pic(v);d=ImageDraw.Draw(im)
    for end in [330,724,1539,1762,2126,2299]:
        for j in range(8):
            u=end+pr.randint(-64,64);top=pr.randint(82 if j<2 else 132,170);dx=pr.randint(3,12)
            d.polygon([(u-dx,209),(u-dx,top+19),(u,top),(u+dx,top+33),(u+2*dx,209)],(12,37,51))
            d.line((u,top,u+1,top+43),(104,184,158),1)
            d.line((u,top+22,u,top-6),(152,245,206),2)
            for dy in range(top+34,188,10):d.line((u+2,dy,u+dx-1,dy),(211,162,72),1)
    full=Image.new('RGB',(w,345),(8,21,36));full.paste(im,(0,0))
    save('sky3',full)
def deck():
    w,h=2048,864
    im=Image.new('RGB',(w,h),(10,25,32));d=ImageDraw.Draw(im)
    col=(72,100,99);sep=(11,22,32);gold=(138,113,69);teal=(102,214,168)
    for i in range(8):
        x=i*256
        for j in range(6):
            y=j*138
            poly=[(x+1,y+16),(x+17,y+2),(x+236,y+2),(x+253,y+19),(x+253,y+120),(x+236,y+137),(x+16,y+137),(x+1,y+122)]
            d.polygon(poly,(35,61,68),col,width=1)
            d.line([(x+4,y+19),(x+19,y+5),(x+235,y+5),(x+250,y+20)],(85,109,114),1)
            d.line([(x+8,y+116),(x+25,y+132),(x+231,y+132),(x+251,y+118)],sep,3)
            for q in [x+19,x+237]:
                for z in [y+17,y+119]:
                    d.ellipse((q-3,z-3,q+3,z+3),sep,col)
            if (i+j)%3==0:
                for q in range(8):
                    sort=x+27+q*6
                    d.line((sort,y+93,sort+6,y+111),sep,3)
            for q in range(20):
                a=pr.randint(9,212)+x;b=pr.randint(8,124)+y
                d.line((a,b,a+pr.randint(1,30),b-1),(43,69,75),1)
    # The three lanes are visually distinct from the transient red and jade fields.
    for y in [144,710]:
        d.line((0,y,w,y),gold,2)
        for i in range(32):
            x=i*64
            d.line((x,y+4,x+35,y+4),(75,111,110),1)
            for z in [41,47,53]:d.line((x+z,y+3,x+z+3,y+9),gold,2)
    for side in [0,1]:
        def a(y):return 839-y if side else y
        def bar(y,hh,c):d.rectangle([0,min(a(y),a(y+hh)),w,max(a(y),a(y+hh))],c)
        bar(0,77,sep);bar(7,6,col);bar(68,5,col);bar(75,3,gold)
        for i in range(32):
            x=i*64
            d.polygon([(x+3,a(61)),(x+3,a(14)),(x+48,a(14)),(x+62,a(24)),(x+62,a(61))],(33,57,64),col)
            for q in range(4):
                d.line((x+9+q*13,a(24),x+13+q*13,a(49)),sep,7)
                d.line((x+9+q*13,a(24),x+13+q*13,a(49)),(72,114,119),2)
            if i%2==0:d.line((x+9,a(61),x+55,a(61)),teal,4)
        for i in range(4):
            x=i*512+255;y=a(199)
            for k in range(3):
                D=86-17*k
                d.line([(x-D,y),(x,y-D*.61),(x+D,y),(x,y+D*.61),(x-D,y)],(66,96,99),2)
            d.polygon([(x-45,y-17),(x-18,y+6),(x,y-28),(x+18,y+6),(x+45,y-17),(x+26,y+19),(x-26,y+19)],(77,104,103))
    d.rectangle([0,344,w,515],sep)
    for x in range(0,w,128):
        d.rectangle([x+7,346,x+122,512],(25,48,55),col)
        for i in range(6):
            q=x+17+i*16
            d.line((q,361,q,495),(11,25,32),6)
        for m in [389,462]:
            d.polygon([(x+34,m-9),(x+54,m-9),(x+68,m),(x+54,m+9),(x+34,m+9),(x+49,m)],gold)
    for y in [339,412,496]:
        for y0,c in enumerate([gold,sep,col,(103,129,124),(40,66,70),sep]):
            d.line((0,y+4*y0,w,y+4*y0),c,4)
        for x in range(0,w,128):
            d.rectangle([x+5,y-2,x+44,y+22],(50,74,78),col,width=2)
            d.line((x+11,y+2,x+39,y+2),gold,2)
            d.line((x+21,y+18,x+27,y+18),teal,2)
    # Subtle sub-ice veins at the outer cover, with a continuous periodic noise field.
    v=rgb(im).copy()
    p=n2(13,32,w,h)*.59+n2(94,103,w,h)*.32+n2(242,383,w,h)*.14
    rim=np.abs(np.arange(h,dtype='f')[:,None]-415)/418
    edge=np.clip(.93*p+.99*rim-.65,0,1)
    v+=((p*5.2+2.2*rng.normal(size=(h,w)).astype('f'))[...,None])
    v+=edge[...,None]*rgb((14,29,27))*rim[...,None]
    v-=rim[...,None]*rgb((2,7,8))
    save('deck3',pic(v),89)
if __name__=='__main__':
    sky();deck()
    crown=art/'enemy8.png'
    if crown.exists():
        save('enemy8',Image.open(crown).convert('RGBA'),95)
    elif not (art/'enemy8.webp').exists():
        raise FileNotFoundError('Run Blender with tools/crown-forge.py first.')

