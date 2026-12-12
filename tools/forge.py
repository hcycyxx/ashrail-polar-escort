"""ASHRAIL • Original miniature workshop. Blender 4.3+, no external assets.
blender -b -t 6 --factory-startup --python tools/forge.py -- 0 1 2 train 3 4 5 6 7 8 9 10"""
import bpy as b,math as m,random as R,sys,os
from mathutils import Vector as V,Matrix as M
from pathlib import Path
from math import pi,sin,cos
out=Path(__file__).resolve().parents[1]/'art'
out.mkdir(exist_ok=True)
scene=b.context.scene
b.ops.object.select_all(action='SELECT');b.ops.object.delete(use_global=False)
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=6
scene.cycles.use_denoising=False;scene.cycles.max_bounces=3
scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=2
scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.color_depth='8'
scene.render.resolution_percentage=100;scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.29,.375,.52,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.68
def lamp(p,c,power,size,target=(0,0,2)):
    l=b.data.lights.new('Key','AREA');l.color=c;l.energy=power;l.shape='DISK';l.size=size
    o=b.data.objects.new('K',l);scene.collection.objects.link(o);o.location=p
    o.rotation_euler=(V(target)-V(p)).to_track_quat('-Z','Y').to_euler()
lamp((-6,-7,12),(1,.88,.72),1720,5)
lamp((4,4,7),(.22,.78,1),2030,3.7)
lamp((-6,2,4),(1,.36,.069),1120,3)
lamp((6,-5,1),(.46,.58,1),255,3)
cam=b.data.cameras.new("Camera");cam.type='ORTHO'
c=b.data.objects.new("Camera",cam);scene.collection.objects.link(c);scene.camera=c
mats=[];parts=[];seed=R.Random(499)
def material(name,col,metal=.58,rough=.335,emit=0):
    a=b.data.materials.new(name);a.use_nodes=True;node=a.node_tree.nodes['Principled BSDF']
    for id,v in [('Base Color',(*col,1)),('Metallic',metal),('Roughness',rough),('Emission Color',(*col,1)),('Emission Strength',emit)]:node.inputs[id].default_value=v
    mats.append(a);return len(mats)-1
K=material("Graphite",(.011,.017,.026),.54)
B=material("Blue steel",(.044,.068,.105))
I=material("Iron",(.13,.165,.21),.83)
L=material("Light edges",(.42,.5,.55),.85)
W=material("Ivory armor",(.79,.82,.76),.33)
Y=material("Ochre enamel",(.92,.27,.018),.35)
R1=material("Red ochre",(.53,.022,.008),.33)
T=material("Abyss",(.018,.16,.19))
V1=material("Blackberry",(.103,.046,.161))
G=material("Aqua",(.01,.78,.97),0,.18,4.6)
O=material("Vermilion",(.98,.085,.004),0,.25,5)
H=material("Fire",(.98,.49,.017),0,.24,4)
P=material("Sakura",(.98,.022,.171),0,.24,4.5)
J=material("Lilac",(.45,.083,1.),0,.18,5)
D=material("Star",(.93,1.,.92),0,.28,5)
def rot(a=0,b=0,c=0):return M.Rotation(c,3,'Z') @ M.Rotation(b,3,'Y') @ M.Rotation(a,3,'X')
def add(verts,faces,mat,bev=.025):
    verts=[V(v) for v in verts]
    parts.append((verts,faces,mat,max(.0,min(.085,bev))))
cube=[(x,y,z) for z in (-1,1) for y in (-1,1) for x in (-1,1)]
cf=[(2,3,1,0),(4,5,7,6),(0,1,5,4),(6,7,3,2),(1,3,7,5),(0,4,6,2)]
Z=rot()
def box(p,w,d,h,mat,r=Z,be=.038):
    add([V(p)+r@V((x*w*.5,y*d*.5,z*h*.5)) for x,y,z in cube],cf,mat,min(be,min(w,h,d)*.215))
def rod(a,b,r,mat,n=12,r2=None,be=.013):
    a=V(a);b=V(b);y=(b-a).to_track_quat('Z','Y').to_matrix()
    if r2==None:r2=r
    v=[p+y@V((g*cos(i*2*pi/n),g*sin(i*2*pi/n),0)) for p,g in [(a,r),(b,r2)] for i in range(n)]
    fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    add(v,fs+[list(reversed(range(n))),list(range(n,2*n))],mat,min(be,(b-a).length*.25))
def disk(x,y,z,r,d,m,n=12,r2=None):rod((x,y+d*.5,z),(x,y-d*.5,z),r,m,n,r2)
def move(k,p,r):
    for i in range(k,len(parts)):
        v,f,t,s=parts[i];parts[i]=([V(p)+r@a for a in v],f,t,s)
def mirror(k):
    for v,f,t,s in parts[k:]:
        add([(-x,y,z) for x,y,z in v],[list(reversed(z)) for z in f],t,s)
def printplate(x,y,z,w,d,h,A,ink=K):
    box((x,y,z),w,d,h,A)
    box((x,y-d*.5-.005,z),w*.75,.016,.033,ink)
    for i in range(3):box((x-w*.25+i*.066,y-d*.5-.005,z-.085),.027,.016,.09,ink,rot(0,.23))
def grill(x,y,z,w,n,step):
    box((x,y,z),w+.035,.043,(n+.5)*step,K)
    for i in range(n):box((x,y-.032,z+(i-.5*(n-1))*step),w,.036,step*.39,I,rot(.21))
def socket(x,y,z,r,side,light):
    for j,(scale,mat) in enumerate([(1,K),(.89,I),(.76,side),(.58,K),(.43,light),(.31,D)]):
        disk(x,y-.035*j,z,r*scale,.048,mat,18)
def mech(kind):
    A,F,E=[(W,Y,G),(R1,W,H),(Y,T,G)][kind]
    # pelvis, stacked shock absorbers, knee pistons, toes
    box((0,0,2.15),1.18,.91,.6,B)
    box((0,-.46,2.06),.59,.36,.68,A,rot(.14),.08)
    rod((0,0,2.2),(0,0,2.91),.49,K)
    for i in range(3):rod((0,0,2.31+.178*i),(0,0,2.4+.178*i),.51,I)
    for s in [-1,1]:
        k=len(parts)
        rod((0,0,2.06),(.68,0,2.06),.33,B)
        rod((.54,.02,2.06),(.84,-.04,1.28),.267,I)
        box((.695,-.16,1.78),.59,.65,.87,A,rot(.022,-.235),.08)
        box((1.01,-.18,1.82),.08,.59,.56,F,rot(0,-.235))
        box((.67,-.49,1.84),.39,.11,.34,I)
        rod((.81,-.05,1.46),(.9,.22,.32),.297,K)
        for u in [-1,1]:rod((.88+u*.22,.23,1.19),(.99+u*.22,.42,.39),.082,L)
        rod((.51,-.085,1.31),(1.107,-.085,1.31),.262,I)
        box((.839,-.398,1.297),.595,.453,.54,F,rot(.19),.079)
        box((.844,-.59,1.27),.399,.13,.13,K)
        box((.844,-.66,1.27),.32,.032,.054,E)
        box((.929,-.072,.798),.72,.709,.84,A,rot(.315,-.092),.086)
        box((.939,-.419,.759),.35,.193,.61,I,rot(.285))
        for j in range(3):box((.923,-.521-.04*j,.906-.124*j),.267,.082,.058,K,rot(.28))
        box((1.31,.05,.757),.13,.71,.76,B,rot(.357))
        box((1.4,.134,.635),.068,.366,.22,F)
        box((1.023,-.17,.188),.85,1.29,.223,K,rot(0,0,.05))
        box((1.028,-.37,.351),.79,.908,.31,A,rot(.2),.052)
        box((1.028,-.80,.265),.72,.139,.207,I)
        for j in range(3):box((.815+j*.217,-.77,.183),.172,.224,.19,K)
        move(k,(0,-.27 if s<0 else .29,0),rot(0,0,.098 if s>0 else .218))
        if s==-1:mirror(k);del parts[k:(k+len(parts))//2]
    # Back pack & radiator wings
    box((0,.684,3.55),1.52,.62,1.6,K)
    k=len(parts)
    box((.71,.884,3.66),.668,.627,2.157,B,rot(-.125,-.109))
    box((.635,.84,4.27),.709,.711,.935,A,rot(-.125,-.109))
    rod((.803,1.109,3.146),(.905,1.34,2.285),.273,I,12,.381)
    rod((.905,1.34,2.285),(.911,1.37,2.217),.273,E)
    for j in range(3):
        box((.942+.212*j,1.209,3.7-.229*j),.104,.321,2.9-.459*j,A if j==0 else B,rot(-.356,.34))
    mirror(k)
    # central breast / intake
    box((0,0,3.414),1.72,1.13,1.293,B,rot(-.16),.08)
    box((0,-.16,3.522),1.48,1.235,.696,A,rot(-.185),.075)
    box((0,-.55,3.051),.978,.43,.494,K,rot(-.294))
    grill(0,-.775,3.07,.493,4,.076)
    socket(0,-.814,3.562,.329,A,E)
    k=len(parts)
    box((.564,-.636,3.676),.637,.516,.602,A,rot(-.275,.213,.183),.071)
    box((.65,-.894,3.705),.413,.063,.177,K,rot(-.257,.216,.163))
    box((.648,-.926,3.704),.343,.04,.065,E,rot(-.244,.21,.17))
    box((.89,-.3,3.326),.244,.74,.69,F,rot(.17,.11))
    for j in range(2):rod((.29,.28,2.45+j*.174),(.845,-.16,2.77+j*.21),.062,L)
    mirror(k)
    # head, visor, radio
    box((0,-.119,4.117),.616,.663,.586,K)
    box((0,-.229,4.439),.947,.869,.748,A,rot(-.058),.088)
    box((0,-.669,4.429),.794,.261,.358,B,rot(-.121),.066)
    box((0,-.817,4.451),.71,.061,.116,E)
    box((0,-.843,4.466),.35,.044,.047,D)
    box((0,-.662,4.182),.406,.296,.293,A,rot(.179),.048)
    box((0,-.41,4.823),.298,.659,.134,F,rot(-.05))
    for s in [-1,1]:
        box((s*.49,-.24,4.439),.177,.54,.538,I)
        rod((s*.51,-.17,4.58),(s*.798,-.09,5.272-(s+1)*.117),.069,F,6,.033)
        rod((s*.86,.743,4.18),(s*1.17,1.097,5.82+.27*s),.032,K,6,.017)
    # long pauldrons & suspended industrial arms
    for s in [-1,1]:
        k=len(parts)
        rod((.793,0,3.632),(1.731,0,3.632),.464,I)
        box((1.393,.031,3.876),1.066,1.272,.768,A,rot(.119,.224),.072)
        box((1.743,.09,3.684),.581,1.137,.86,A,rot(.059,.313),.071)
        box((1.712,.103,4.07),.164,1.27,.164,F,rot(.105,.244))
        printplate(1.48,-.636,3.86,.749,.131,.369,F)
        for j in range(3):box((1.258+j*.153,-.294,4.276-j*.035),.092,.488,.043,I,rot(.14,.225))
        if kind==1:
            box((1.63,.172,4.36),.812,.892,.69,B,rot(-.193,.19),.073)
            for x in range(3):
                for y in range(2):disk(1.39+x*.207,-.256,4.213+.24*y,.079,.139,O,9)
        if kind==2:
            box((1.843,.378,4.277),.201,1.126,1.705,F,rot(-.197,.557),.05)
            rod((1.45,.46,3.7),(2.532,.51,5.182),.046,G)
        rod((1.453,0,3.59),(1.598,-.135,2.477),.255,K)
        box((1.521,-.018,3.04),.571,.744,.737,B,rot(-.08,-.116),.067)
        for j in [-1,1]:rod((1.51+j*.23,-.27,3.2),(1.62+j*.22,-.25,2.42),.067,L)
        disk(1.614,-.102,2.478,.359,.664,I)
        if s<0:
            a=V((1.579,-.176,2.47));f=V((1.469,-1.328,1.97))
            rod(a,f,.357,B,10,.433)
            box((1.684,-.765,2.212),.647,1.141,.743,A,rot(.371),.081)
            box((2.006,-.876,2.261),.155,.945,.689,F,rot(.397))
            box((1.591,-1.302,1.947),.612,.618,.529,K,rot(.35),.055)
            for j in range(4):box((1.379+j*.151,-1.614,1.94),.114,.245,.429,I,rot(.247))
            mirror(k);del parts[k:(k+len(parts))//2]
        else:
            a=len(parts)
            box((1.655,-.477,2.428),.971,1.698,.929,B,be=.084)
            box((1.684,-.616,2.636),1.023,1.396,.647,A,be=.067)
            for i in range(4):box((2.163,-.264-i*.17,2.606),.131,.087,.351,K,rot(-.24))
            box((1.684,-1.128,2.386),.775,.49,.966,F)
            disk(1.659,-1.594,2.422,.419,.923,I,10)
            disk(1.659,-1.743,2.422,.462,.322,A,10)
            socket(1.659,-2.077,2.422,.426,K,E)
            for u in [-1,1]:box((1.657+u*.38,-1.891,2.41),.113,.993,.31,K)
            move(a,(-.227,.314,.037),rot(.052,0,-.137))
    # fine antenna and graphic strip
    for j in range(3):box((-.701+j*.091,-.991,3.51),.048,.046,.084,B,rot(0,-.29))
def freeze():
    groups={}
    for verts,faces,mat,bevel in parts:
        bucket=round(bevel/.007)
        v,f,u=groups.setdefault(bucket,([],[],[]))
        f.extend([tuple(i+len(v) for i in face) for face in faces])
        u.extend([mat]*len(faces));v.extend(verts)
    for k,(verts,faces,mat) in groups.items():
        me=b.data.meshes.new("Cast")
        me.from_pydata(verts,[],faces)
        for a in mats:me.materials.append(a)
        me.polygons.foreach_set('material_index',mat)
        o=b.data.objects.new('Hull',me);scene.collection.objects.link(o)
        if k:
            mod=o.modifiers.new('Folds','BEVEL');mod.width=.007*k;mod.segments=2;mod.limit_method='ANGLE';mod.use_clamp_overlap=False
def render(name,res,p,angle,scale,samples=6):
    w,h=res
    c.location=V(p)+V(angle);c.rotation_euler=(-V(angle)).to_track_quat('-Z','Y').to_euler()
    cam.ortho_scale=scale;scene.cycles.samples=samples
    scene.render.resolution_x=w;scene.render.resolution_y=h
    scene.render.filepath=str(out/(name+'.png'))
    b.ops.render.render(write_still=True)
def clear():
    parts.clear()
    for o in list(scene.objects):
        if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)

def train():
    # Monorail traction cage and two pods. Carrier's silhouette is a warm bar with a blue lighthouse.
    box((0,0,.34),16.6,2.24,.54,K)
    for g in [-7.3,-5.9,-3.89,-2.45,-.74,.74,2.45,3.89,5.9,7.3]:
        box((g,0,.29),1.002,2.57,.653,I)
        for s in [-1,1]:
            box((g,1.289*s,.431),.851,.166,.531,B)
            box((g,1.383*s,.442),.627,.092,.109,G)
    for a in [-6.75,-3.5,3.5,6.75]:
        box((a,0,1.043),3.05,2.64,1.041,B,be=.098)
        box((a,0,1.581),2.843,2.315,.596,I)
        box((a-.071,0,1.941),2.76,1.928,.289,W)
        for s in [-1,1]:
            box((a,1.213*s,1.721),2.86,.282,.659,Y,rot(-s*.428))
            for j in range(4):
                box((a-.982+j*.659,1.406*s,1.119),.531,.072,.268,G)
                box((a-.982+j*.659,1.505*s,.844),.534,.109,.134,K)
            box((a-1.259,s*.937,1.668),.313,.932,.907,K)
        if abs(a)>5:
            box((a+.314,0,2.088),1.497,1.305,.368,B)
            for j in range(6):box((a-.161+j*.178,0,2.325),.082,1.011,.232,L)
        else:
            for j in [-1,1]:
                rod((a+j*.64,0,1.866),(a+j*.64,0,2.242),.577,I)
                rod((a+j*.64,0,2.217),(a+j*.64,0,2.312),.427,K)
                for i in range(5):box((a+j*.64-.223+i*.12,0,2.355),.066,.619,.097,L)
    box((.102,0,1.17),4.028,3.198,1.642,I,be=.109)
    box((0,0,1.867),3.942,3.387,.893,W)
    box((0,0,2.265),3.007,2.994,.582,K)
    for i in range(4):
        k=len(parts)
        box((0,-1.555,1.512),2.389,.806,1.89,Y,rot(-.18))
        printplate(0,-2.025,1.437,1.414,.164,.678,K,W)
        box((0,-1.928,1.988),1.658,.083,.137,G)
        box((1.393,-1.533,2.087),.472,.443,.918,B)
        rod((1.372,-1.56,2.193),(1.372,-1.56,3.053),.097,L)
        rod((1.372,-1.56,3.053),(1.372,-1.56,3.288),.103,H)
        move(k,(0,0,0),rot(0,0,pi*i/2))
    for i,(h,r,t) in enumerate([(2.611,1.404,B),(2.82,1.238,I),(2.899,1.079,G),(3.19,.99,K),(3.39,.875,L),(3.54,.762,G),(3.83,.693,W),(4.163,.523,G)]):
        rod((0,0,2.217 if not i else prev),(0,0,h),r,t,16)
        prev=h
    for i in range(8):
        k=len(parts)
        box((1.051,0,3.077),.195,.214,.737,B)
        move(k,(0,0,0),rot(0,0,i*pi/4))
    # snow wedge
    box((8.405,0,1.086),1.72,2.53,1.327,W,rot(0,.501),.1)
    box((8.919,0,.638),1.65,3.245,.375,Y,rot(0,.138))
    for i in range(9):
        box((9.64,-1.33+.33*i,.493),.384,.154,.434,K,rot(0,-.291))
    for i in [-1,1]:
        box((8.774,i*.84,1.574),.323,.618,.295,G,rot(0,.53))
        box((7.582,i*1.366,1.186),2.122,.25,.399,Y)
    box((-8.721,0,1),.895,2.022,.881,I)
    box((-9.247,0,1),.214,2.005,.47,G)
def foe(t):
    # Unmanned husks; the three wardens carry the same emblem on different silhouettes.
    boss=t>=5
    mtx=[R1,Y,V1,R1,T,R1,V1,K][t]
    gleam=[P,O,J,O,P,O,J,P][t]
    q=[.73,.8,.71,1,.9,1.05,.89,1.12][t]
    rod((0,0,-.6),(0,0,.461),1.228,K,8,r2=.967)
    rod((0,0,.37),(0,0,.55),1.067,mtx,8,r2=.914)
    for j,(z,d,r,mat) in enumerate([(.542,.29,.74,I),(.774,.128,.611,K),(.865,.087,.516,gleam),(.881,.126,.381,B),(.988,.195,.274,gleam),(1.016,.267,.147,D)]):
        rod((0,0,z),(0,0,z+d),r,mat,12)
    disk(0,-.86,-.077,.673,.487,mtx,8)
    socket(0,-1.189,-.09,.556,mtx,gleam)
    for i in range(2 if t in [0,1] else 3):
        k=len(parts);y=-.277+.636*i;x=1.956+.242*sin(i*2.84)
        y1=y+(-.924+i*.716)
        rod((.71,y,.1),(x,y1,.43),.206,I,6,.127)
        box(((.71+x)*.5,y*.5+y1*.5,.329),1.083,.463,.377,mtx,rot(0,-.241,-.577+i*.38))
        rod((x,y1,.431),(x+.54,y1-.486,-.937),.235,mtx,6,.019)
        rod((x,y1,.626),(x+.3,y1-.36,-.29),.096,gleam,6,.044)
        mirror(k)
    k=len(parts)
    box((.773,-.225,.583),.501,1.896,.427,mtx,rot(.133,.339,-.126))
    box((.849,-.448,.833),.109,.994,.119,gleam,rot(.138,.34,-.123))
    rod((.57,-.72,-.02),(1.194,-1.761,-.42),.24,K,5,.172)
    rod((1.194,-1.761,-.42),(.47,-2.396,-.226),.224,gleam,5,.01)
    if t in [1,3,4,5,7]:
        box((1.49,.002,.51),.914,1.953,1.36,mtx,rot(-.14,.231,.27),.084)
        box((1.49,.023,1.209),.701,1.226,.134,I,rot(-.14,.24,.27))
        for i in range(3):box((1.39,.3-.29*i,1.289),.494,.122,.186,K,rot(-.14,.24,.27))
        box((1.685,-.812,.749),.619,.623,.479,gleam,rot(0,.214,.244))
        rod((1.641,.64,.922),(1.973,2.274,1.738),.315,B,6,.035)
    if t in [2,4,6,7]:
        for j in range(3):
            h=1.57-j*.271
            box((1.412+j*.234,.74+j*.417,h),.402,3.94-.292*j,.55,mtx,rot(.577,.127,-.74))
            rod((1.35,.63+j*.417,h),(2.74,1.915+j*.417,h+.983),.164,gleam,6,.016)
    if boss:
        rod((1.385,0,.314),(3.346,-1.562,.656),.424,I)
        box((2.613,-1.02,.64),1.56,1.632,.97,mtx,rot(0,.1,-.487))
        for j in range(4):box((2.271+j*.209,-.741-.13*j,1.162),.134,.675,.219,L,rot(0,.1,-.476))
        rod((3.163,-1.54,.373),(3.753,-2.51,.416),.657,mtx,7,.417)
        rod((3.753,-2.51,.416),(2.719,-4.174,-.117),.526,gleam,6,.015)
        rod((3.42,-2.391,.363),(2.26,-3.591,.312),.421,K,6,.047)
        if t==5:
            for j in range(3):
                rod((1.423+j*.59,.123,.847),(1.547+j*.78,2.88,.441-j*.337),.388,B,6,.041)
        if t==6:
            for i in range(8):
                a=pi*(i+.5)/8;box((3.628*sin(a),.92+3.628*cos(a),1.47),1.207,.347,.331,J,rot(0,0,-a))
        if t==7:
            for j in range(4):
                rod((1.314,.462+j*.238,1.28),(3.537+j*.53,2.42+j*.755,1.644-j*.379),.525,V1,6,.039)
                rod((1.314,.462+j*.238,1.526),(3.537+j*.53,2.42+j*.755,1.711-j*.379),.114,P,6,.021)
            rod((.16,.03,1.123),(.722,.733,3.72),.216,K,6,.028)
    mirror(k)
for arg in sys.argv[sys.argv.index('--')+1:]:
    clear()
    if arg.isdigit() and int(arg)<3:
        t=int(arg);mech(t);freeze()
        render('pilot'+arg,(1120,1280),(0,-.34,2.87),(8,-17,3.7),6.98,32)
        render('unit'+arg,(280,280),(0,-.3,2.9),(3,-10,12.1),7.0)
    elif arg=='train':
        train();freeze();render('ark',(1800,602),(.19,0,1.8),(0,-11,12.9),19.54,10)
    elif arg.isdigit():
        t=int(arg)-3;foe(t);freeze()
        res=780 if t>=5 else 236
        if t==7:res=968
        scale=6.69 if t<5 else [9.54,10.347,12.08][t-5]
        render('enemy'+str(t),(res,res),(0,.52 if t>=5 else 0,.52),(0,-10,18),scale,9)

