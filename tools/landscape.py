"""Original matte-painting workshop and industrial ground texture baker."""
import numpy as np, scipy.ndimage as nd
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pathlib import Path
import os,random,math as m
art=Path('art')
R=np.random.default_rng(99389); random.seed(98452);choose=random.choice;rand=random.uniform
def save(name,im,q=91):
    im.save(art/(name+'.webp'),method=5,quality=q)
def field(w,h,a,b):
    return nd.zoom(R.normal(size=(b,a)).astype('f'),(h/b,w/a),order=3,mode='grid-wrap')
def sf(x):
    x=np.clip(x,0,1);return x*x*(3-2*x)
def rgb(a):return np.array(a,dtype='f')
def cl(x):return tuple(np.uint8(np.clip(x,0,255)))
def image(v):return Image.fromarray(np.uint8(np.clip(v,0,255)))
def mix(a,b,q):return rgb(a)+(rgb(b)-rgb(a))*q[...,None]
def matte(style,title=False):
    w,h=(2100,1182) if title else (2400,345)
    y,x=np.mgrid[0:h,0:w].astype('f');x/=w;y/=h
    a,b,dark,sun=[((35,71,99),(245,207,166),(12,29,49),(255,234,185)),
                  ((61,44,60),(250,114,52),(35,26,34),(255,231,146)),
                  ((30,27,61),(193,137,173),(19,16,42),(255,196,229))][style]
    s=.59 if title else .564
    q=sf(y/s)
    lum=field(w,h,9,19)*.78+field(w,h,31,67)*.52+field(w,h,89,130)*.27+field(w,h,208,286)*.12
    lit=sf((lum+.27)/1.63)*sf((.77-y)/.76)
    col=mix(a,b,q)+lit[...,None]*35+lum[...,None]*4
    r2=(((x-.71)*w)**2+((y-(.312 if title else .382))*h)**2)/(h*h)
    col+=(np.exp(-r2*8)*.45+np.exp(-r2*31)*.76)[...,None]*rgb(sun)*.57
    disc=sf(((.134 if title else .156)**2-r2)*1290)
    if style==2:
        col=mix(col,sun,disc)
        col=mix(col,(59,44,79),sf((.0215-r2)*822))
    else:
        col=mix(col,(255,255,237),disc)
    # Layered steep faces carved with vertical striations and diagonal veins
    for i in range(5):
        count=(15 if title else 36)+i*4
        line=sum(nd.zoom(R.normal(size=count<<k).astype('f'),w/(count<<k),mode='grid-wrap',order=1)*.54**k for k in range(6))
        ridge=.49+i*.117+.104*line+.066*np.sin(8*x[0]+i*.93)
        if i==0:ridge+=.127*np.exp(-(x[0]-.71)**2*165)
        yrel=y-ridge
        steep=np.gradient(nd.gaussian_filter1d(ridge,3.7))*h
        crease=field(w,h,166,10)
        grain=field(w,h,532,19)
        f=.386+.116*i
        mask=sf(yrel*498)
        local=mix((rgb(b)*(1-f)+rgb(dark)*f),dark,sf(yrel*4-.1)*.4)
        light=sf(steep[None,:]*(-1 if i%2 else 1)+.7+crease*.24+grain*.23)*sf((.307-yrel)/.343)
        brighter=(field(w,h,188,116)*.36+.28*grain+.26*crease+1)
        local+=(light*brighter)[...,None]*rgb((46,45,44) if style==0 else (49,27,13))
        local+=sf((yrel-.119)/.31)[...,None]*rgb((33,24,15))
        col=mix(col,local,mask)
        del crease,grain,brighter
    im=image(col);dr=ImageDraw.Draw(im)
    n=7 if title else 20
    for i in range(n):
        z=rand(.31,.88) if title else rand(.20,.84)
        x0=int(rand(-20,w)); y0=int(h*rand(.67,1.05))
        height=int(h*.53*z);bw=int(height*.114)
        steel=cl(rgb(dark)*.71+rgb((27,36,51))+(1-z)*50)
        darksteel=cl(rgb(steel)*.78)
        # power transmission silhouettes
        for sgn in [-1,1]:
            l=sgn*bw
            dr.polygon([(x0+l,y0),(x0+l*.36,y0-height),(x0+l*.18,y0-height),(x0+l*.64,y0)],fill=steel)
            for j in range(6):
                k=(1-j/9)*l
                dr.line((x0+k,y0-height*j/6,x0-k*.84,y0-height*(j+1)/6),steel,max(1,bw//11))
            for j in [0,1]:
                yh=y0-height*(.71+.17*j)
                dr.polygon([(x0,yh),(x0+l*2.246,yh),(x0+l*.09,yh+.11*height)],fill=darksteel)
                dr.line((x0+l*2.14,yh,x0+l*2.14,yh+bw*.46),steel,2)
                if sgn>0:
                    coords=[(x0+l*2.14+k,yh+bw*.46+1.17*k+1.62*bw*m.sin(k*.34/bw)) for k in range(0,9*bw,6)]
                    if len(coords)>1:dr.line(coords,steel,max(1,bw//20))
        for j in range(int(12*z)):
            a=x0+int(rand(-90,96));w0=rand(6,41)*z;h0=rand(.15,.56)*height
            dr.rectangle((a,y0-h0,a+w0,h),darksteel)
            dr.rectangle((a+3,y0-h0+1,a+w0*.55+3,y0-h0+3),choose([steel,(239,155,67)]))
    v=np.asarray(im).astype('f');fog=sf((y-.56)*2.6+field(w,h,19,71)*.07)*.53
    v=mix(v,rgb((102,143,167)) if style==0 else (141,65,45) if style==1 else (83,69,109),fog)
    v+=R.normal(size=(h,w,1)).astype('f')*1.75
    if title:
        edge=1-sf((x-.11)/.55); v=mix(v,(4,12,19),.8*edge+.13)
        v=mix(v,(4,12,17),sf((y-.6)/.4)*.93)
    save(('sky' if not title else 'hangar')+str(style),image(v),93)
def rail():
    w,h=2048,864
    im=Image.new("RGB",(w,h),(15,23,27));d=ImageDraw.Draw(im)
    f=ImageFont.truetype(os.environ.get('ASHRAIL_DECK_FONT','/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'),84)
    def r(x,y,a,b,c):
        if a>=1 and b>=1:d.rectangle([int(x),int(y),int(x)+int(a)-1,int(y)+int(b)-1],tuple(c))
    def panel(x,y,w0,h0,diff):
        shade=rgb((52,65,72))+diff
        base=cl(shade);hi=cl(shade+17);lo=cl(shade-23)
        r(x,y,w0,h0,base);r(x,y,w0,2,hi);r(x,y,2,h0,hi)
        r(x,y+h0-2,w0,2,lo);r(x+w0-2,y,2,h0,lo)
        for j in [x+9,x+w0-12]:
            for k in [y+9,y+h0-11]:
                r(j,k,4,4,lo);r(j+1,k+2,3,3,hi)
        if w0>=200 and random.random()<.33:
            for j in range(4):r(x+29+j*10,y+18,6,20,lo)
        if random.random()<.22:
            x1=x+w0*.67;y1=y+h0*.64
            r(x1,y1,47,15,lo)
            for j in range(6):r(x1+5+7*j,y1+2,3,10,hi)
        for i in range(5):
            dx=x+rand(8,w0-80);dy=y+rand(12,h0-6);r(dx,dy,rand(1,52),1,cl(shade+rand(-8,7)))
    for j in range(7):
        for i in range(-1,9):panel(i*256+128*(j%2),j*120+8,254,117,rand(-8,8))
    def caution(y,c1,c2,gap=32):
        r(0,y,w,16,c1)
        for x in range(-gap,w,gap):d.polygon([(x,y),(x+gap/2,y),(x+gap/2+14,y+15),(x+14,y+15)],fill=c2)
    # Outer ledges, running rails and engraved route numbers
    for j in [0,785]:
        r(0,j,w,79,(21,30,35))
        for i in range(32):
            x=i*64;panel(x,j+6,62,47,-16)
            for k in range(5):r(x+8+k*10,j+12,6,31,(19,27,31))
        caution(j+55,(28,32,35),(147,107,47),32)
        r(0,j+71,w,6,(106,115,114));r(0,j+78,w,1,(201,205,186))
    for y in [109,756]:
        for x in range(0,w,16):
            r(x,y,9,3,(115,130,127))
            if x%128==0:r(x,y-6,27,17,(121,133,127))
    for y in [288,572]:
        for x in range(0,w,256):
            r(x,y,157,4,(129,129,107));r(x+175,y,7,4,(131,101,53))
            for j in range(3):
                a=x+163+j*20;d.polygon([(a,y-14),(a+10,y-14),(a+20,y),(a+10,y+14),(a,y+14),(a+10,y)],(126,102,61))
    for x,y in [(216,147),(1233,621)]:
        d.text((x,y),'A  09   //',font=f,fill=(85,97,98))
    r(0,347,w,165,(21,30,33));r(0,353,w,155,(37,47,51))
    for i in range(32):
        x=64*i
        r(x,351,25,156,(25,33,35));r(x,354,21,150,(50,56,59))
        r(x,355,2,149,(75,84,87))
    for y in [352,483,414]:
        r(0,y,w,23,(20,28,30))
        r(0,y+4,w,10,(80,94,96));r(0,y+4,w,3,(135,142,141));r(0,y+14,w,1,(161,151,132))
        for i in range(32):
            x=64*i;r(x-2,y,24,6,(65,72,71));r(x,y,17,2,(124,128,121));r(x,y+16,24,6,(56,66,66))
    for j in [342,512]:
        r(0,j,w,3,(197,142,64));r(0,j+6,w,2,(93,94,77))
    # scattering and sandblasted metal
    raw=rgb(im);y,x=np.mgrid[:h,:w].astype('f')
    p=field(w,h,14,7)*.94+field(w,h,29,18)*.56+field(w,h,84,78)*.42+field(w,h,333,225)*.24
    dust=field(w,h,640,821)*.4+field(w,h,341,554)*.34+R.normal(size=(h,w))*.23
    raw+=((p*3.5+dust*5.6))[...,None];raw*=1-.3*sf((abs(y/h-.5)-.317)*6)[...,None]
    for t,hi in enumerate([(183,203,209),(201,121,73),(118,101,153)]):
        col=raw.copy()
        bed=sf((abs(y/h-.5)-.158)*3.76)
        if t==0:col=mix(col,hi,sf((.34*p+.231*dust+.681*bed-.451))*bed*.94)
        if t==1:col=col*[1.13,.84,.75];col=mix(col,hi,bed*sf(.3*p+.71*bed-.19)*.69)
        if t==2:col=col*[.88,.79,1.27];col=mix(col,hi,bed*sf(.27*p+.71*bed-.19)*.65)
        save('deck'+str(t),image(col),89)
if __name__=='__main__':
    for i in range(3):
        if (art/('hangar'+str(i)+'.webp')).is_file() and os.environ.get('CACHE'):continue
        matte(i,False)
        matte(i,True)
    rail()
    for f in art.glob('*.png'):
        im=Image.open(f)
        if f.stem.startswith('pilot'):
            # Tiny reconstruction filter for Monte Carlo grain.
            im=im.filter(ImageFilter.GaussianBlur(.51))
        save(f.stem,im,94)

