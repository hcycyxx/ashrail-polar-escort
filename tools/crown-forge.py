"""Extreme north / the Crown: original Cycles asset using the game's workshop.
blender --background --factory-startup -t 2 --python tools/crown-forge.py
Then: python3 tools/crown-landscape.py
"""
import sys, runpy, math as math
from pathlib import Path
# Load the original project's material/mesh helpers, not its CLI render queue.
argv=sys.argv
try:
    sys.argv=['forge','--']
    shared=runpy.run_path(str(Path(__file__).with_name('forge.py')))
finally:
    sys.argv=argv
globals().update({k:v for k,v in shared.items() if not k.startswith('__')})
clear()
gold=material('Amber titanium',(.75,.332,.048),.81,.281)
ivory=material('Oxide porcelain',(.804,.892,.826),.45,.235)
patina=material('Emerald enamel',(.011,.195,.163),.71,.21)
trim=material('Inscribed brass',(.907,.572,.163),.68,.23)
lime=material('Corona',(.01,.997,.481),0,.22,5.3)
garnet=material('Ruby',(.731,.009,.01),.34,.137)
ruby=material('Stellar iris',(1.,.004,.036),.09,.116,7)
def relief(pts,z,t,mat,edge=.022):
    area=sum(x*y2-x2*y for (x,y),(x2,y2) in zip(pts,pts[1:]+pts[:1]))
    if area<0:pts=pts[::-1]
    n=len(pts)
    q=[(x,y,h) for h in (z-t,z) for x,y in pts]
    add(q,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[
        (i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mat,edge)
def wheel(r,z,w,h,mat,n=36,segments=None):
    for i in range(n):
        if segments is not None and not segments(i):continue
        a=2*pi*i/n
        box((r*sin(a),r*cos(a),z),2*r*math.tan(pi/n)*.984,w,h,mat,rot(0,0,-a))
# Many-layered epicycle: alternating jewels on a real brass corona.
wheel(3.446,-.202,.223,.197,B,48)
wheel(3.472,-.048,.128,.159,trim,48)
wheel(3.248,.015,.052,.071,H,48,lambda i:i%4!=0)
wheel(3.717,-.164,.074,.087,gold,48,lambda i:i%6 not in (2,3))
wheel(3.577,.035,.245,.179,K,24,lambda i:i%3==0)
for i in range(8):
    a=i*pi/4
    for z,r,m in [(.048,.182,gold),(.155,.125,lime)]:
        x,y=3.555*sin(a),3.555*cos(a)
        rod((x,y,z),(x,y,z+.103),r,m,6,r*.815)
# Cradle and jaw. Repeated tapered feathers are split into bevelled
# ceramic and brass pieces rather than a flat painted emblem.
for z,r,r2,mat in [(-1.13,1.02,1.459,K),(-.81,1.501,1.82,I),(-.49,1.87,2.06,patina),
                    (-.12,1.97,1.742,K),(.21,1.75,1.682,B),(.51,1.53,1.288,gold)]:
    rod((0,0,z),(0,0,z+.38),r,mat,12,r2,.045)
for i in range(7):
    a=pi*(i-3)*.16666666;span=3.97-.19*abs(i-3)+(.69 if i%2 else 0)
    k=len(parts)
    relief([(-.6,1.43),(-.52,2.65),(0,span+.49),(.52,2.65),(.6,1.43)],.312,.41,K)
    relief([(-.53,1.52),(-.4,2.67),(0,span+.43),(.4,2.67),(.53,1.52)],.405,.237,trim)
    relief([(-.376,1.62),(-.289,2.621),(0,span+.12),(.29,2.621),(.376,1.62)],.508,.21,ivory)
    relief([(0,1.433),(-.241,2.249),(0,span-.16),(.241,2.249)],.641,.208,patina)
    relief([(0,1.956),(-.071,2.471),(0,span-.51),(.071,2.471)],.712,.119,lime)
    for j in range(3):
        box((-.396+.027*j,1.902+.178*j,.591),.148,.085,.054,K,rot(0,0,-.335))
        box((.396-.027*j,1.902+.178*j,.591),.148,.085,.054,K,rot(0,0,.335))
    move(k,(0,0,0),rot(-.084,0,-a))
k=len(parts)
relief([(.307,-1.005),(1.398,-.73),(1.438,-1.703),(.236,-3.707),(.757,-1.636)],.535,.317,K)
relief([(.351,-1.272),(1.208,-.771),(1.355,-1.571),(.287,-3.484),(.843,-1.601)],.638,.206,trim)
relief([(.531,-1.521),(1.103,-.861),(1.183,-1.658),(.414,-3.011),(.898,-1.455)],.733,.172,ivory)
relief([(.715,-1.773),(.859,-1.657),(.593,-2.063),(.421,-2.681)],.79,.1,ruby)
for i in range(3):
    q=len(parts)
    z=.415-.33*i
    x=1.166+.739*i
    y=-.133+.107*i
    rx=2.71+.866*i
    knot=(x+.357,y,z+.116)
    rod((.716,.077,-.137),knot,.32,B,8)
    relief([(x-.534,y-.143),(x+.28,y+.627),(rx+.152,y-.241),(rx-.022,-1.294+.215*i),
            (x+.357,-3.287+.429*i),(x+.565,-1.22)],z+.047,.5,K)
    relief([(x-.241,y-.203),(x+.399,y+.442),(rx+.046,y-.285),(rx-.129,-1.28+.239*i),
            (x+.49,-3.311+.429*i),(x+.773,-1.072)],z+.143,.333,gold)
    relief([(x-.11,y-.197),(x+.373,y+.345),(rx-.083,y-.34),(rx-.249,-1.225+.22*i),
            (x+.625,-2.845+.429*i),(x+.889,-1.036)],z+.258,.237,ivory if i!=1 else patina)
    relief([(x+.734,y-.172),(rx-.273,y-.71),(x+.742,-2.478+.427*i),(x+1.168,-1.088)],z+.311,.118,B)
    rod((rx-.37,-.762+.236*i,z+.391),(x+.846,-2.196+.437*i,z+.39),.075,ruby if i!=1 else H,6,.039)
    for j in range(3):
        box((x+.579+.16*j,-.355-.066*j,z+.364),.085,.219,.038,K,rot(0,0,-.384))
    move(q,(0,0,.035),rot(-.104,0,.118*i))
# Green sabatons and eye-joints.
for i,(x,y) in enumerate([(1.73,-.436),(2.514,-.282),(3.11,.027)]):
    z=.585-.334*i
    for j,(r,m) in enumerate([(.51,K),(.427,gold),(.344,B),(.233,ruby),(.134,D)]):
        rod((x,y,z+.106*j),(x,y,z+.11*j+.141),r,m,10)
relief([(.273,.744),(.812,1.652),(1.771,1.309),(2.027,.542),(1.157,.241)],1.061,.298,ivory)
relief([(.486,.71),(.951,1.386),(1.626,1.157),(1.834,.614),(1.308,.39)],1.164,.209,K)
relief([(.727,.769),(.956,1.192),(1.456,1.027),(1.743,.709),(1.308,.562)],1.256,.138,trim)
mirror(k)
# Drop down spine and eight-faceted aperture.
for i,(z,r,mat) in enumerate([(.857,1.228,K),(1.043,1.091,trim),(1.169,.967,B),
                             (1.326,.841,garnet),(1.414,.684,ruby),(1.492,.572,K),
                             (1.617,.481,ruby),(1.743,.292,D)]):
    rod((0,-.421,z),(0,-.421,z+.167),r,mat,12,r*.961,.027)
for i in range(12):
    a=2*pi*i/12
    box((1.046*sin(a),-.421+1.046*cos(a),1.397),.213,.345,.228,ivory if i%3 else gold,rot(-.058,.111,-a))
    box((1.053*sin(a),-.421+1.053*cos(a),1.53),.116,.163,.081,H if i%3 else ruby,rot(0,0,-a))
# Central prismatic sceptre and crown crest.
relief([(-.531,.993),(0,.703),(.531,.993),(.273,2.458),(0,3.993),(-.273,2.458)],1.203,.33,K)
relief([(-.429,1.039),(0,.853),(.429,1.039),(.171,2.458),(0,3.902),(-.171,2.458)],1.318,.232,trim)
relief([(-.269,1.173),(0,1.062),(.269,1.173),(0,3.14)],1.427,.162,patina)
relief([(-.127,1.328),(0,1.135),(.127,1.328),(0,2.556)],1.508,.12,lime)
if __name__ == "__main__":
    freeze()
    render('enemy8',(896,896),(0,.391,.44),(0,-8,21),10.89,12)

