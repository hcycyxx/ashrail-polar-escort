"""Bake complete ASHRAIL joints from original Blender geometry. No online data.
blender --background --factory-startup --threads 3 --python tools/rig-bake.py -- 0 1 2 3 4 5 6 7 8 9 10 11 12
python3 tools/rig-pack.py
"""
from pathlib import Path
import sys,os,json,math,runpy
from bpy_extras.object_utils import world_to_camera_view
D=Path(__file__).resolve().parents[1]
out=D/'build'/'joints'
out.mkdir(exist_ok=True,parents=True)
def create(n):
    argv=sys.argv
    try:
        sys.argv=['bake','--']
        api=runpy.run_path(str(D/'tools'/('crown-forge.py' if n==11 else 'forge.py')))
    finally:sys.argv=argv
    if n<=2:
        api['mech'](n)
        A=(1120,1280),(0,-.34,2.87),(8,-17,3.7),6.98,18
    elif n==12:
        api['train']()
        A=(1260,422),(.19,0,1.8),(0,-11,12.9),19.54,9
    elif n==11:A=(718,718),(0,.391,.44),(0,-8,21),10.89,10
    else:
        k=n-3
        api['foe'](k)
        size=190 if k<5 else 626 if k<7 else 737
        A=(size,size),(0,.52 if k>=5 else 0,.52),(0,-10,18),6.69 if k<5 else [9.54,10.347,12.08][k-5],7
    parts=api['parts']
    ps=parts.copy();parts.clear()
    groups={};cursor=0
    def slot(key,count):
        nonlocal cursor
        groups.setdefault(key,[]).extend(ps[cursor:cursor+count]);cursor+=count
    if n<3:
        slot('hip',6)
        for j in 'lr':
            slot('thigh'+j,5);slot('shin'+j,14);slot('boot'+j,6)
        slot('pack',1);slot('finr',7);slot('finl',7)
        slot('chest',26);slot('head',13)
        for j in 'lr':
            slot('shield'+j,12+[0,7,2][n]);slot('arm'+j,5);slot('hand'+j,8 if j=='l' else 17)
        slot('chest',3)
    elif n==12:
        slot('frame',51)
        for i in range(4):slot('pod'+str(i),23+(7 if i in (0,3) else 14))
        slot('heart',43);slot('lamp',16);slot('nose',15);slot('tail',2)
    elif n==11:
        slot('ring',188);slot('base',6)
        for i in range(7):slot('peak'+str(i),11)
        for j in 'rl':
            slot('jaw'+j,4)
            for i in range(3):slot(j+str(i),9)
            for i in range(3):slot(j+str(i),5)
            slot('brow'+j,3)
        slot('lens',32);slot('spear',4)
    else:
        slot('heart',15)
        for i in range(2 if k in (0,1) else 3):
            for j in 'rl':
                slot(j+str(i) if k<5 else j+'legs',4)
        for j in 'rl':
            slot('pads',2);slot(j+'jaw',2)
            if k in (1,3,4,5,7):slot(j+'armor',7)
            if k in (2,4,6,7):slot(j+'wing',6)
            if k>=5:
                slot(j+'arm',6);slot(j+'finger',3)
                if k==5:slot(j+'spines',3)
                if k==6:slot('ring',8)
                if k==7:
                    for i in range(4):slot(j+str(i),2)
                    slot('pads',1)
    assert cursor==len(ps),(n,cursor,len(ps))
    print('Kinetic model',n,len(ps),len(groups),flush=True)
    return api,A,groups

def bake(n):
    api,A,groups=create(n)
    sc=api['scene'];V=api['V'];cam=api['cam'];c=api['c'];b=api['b']
    (w,h),p,angle,scale,samples=A
    c.location=V(p)+V(angle);c.rotation_euler=(-V(angle)).to_track_quat('-Z','Y').to_euler()
    cam.ortho_scale=scale;sc.cycles.samples=samples
    sc.render.resolution_x=w;sc.render.resolution_y=h
    sc.render.use_border=True;sc.render.use_crop_to_border=True
    sc.render.use_persistent_data=True
    sc.render.use_file_extension=True
    b.context.view_layer.update()
    def project(p):
        v=world_to_camera_view(sc,c,V(p))
        return round(v.x*w,2),round((1-v.y)*h,2)
    layers={};meshes={};info={'size':[w,h],'part':layers}
    for name,grp in groups.items():
        api['parts'].clear();api['parts'].extend(grp)
        before=set(sc.objects);api['freeze']()
        meshes[name]=set(sc.objects)-before
        points=[project(v) for part in grp for v in part[0]]
        xs,ys=zip(*points)
        l=max(0,int(min(xs))-5);r=min(w,math.ceil(max(xs))+5)
        t=max(0,int(min(ys))-5);bt=min(h,math.ceil(max(ys))+5)
        layers[name]=[l,t,r-l,bt-t]
        for ob in meshes[name]:ob.visible_camera=False
    if n<3:
        anchors={'hip':(0,0,2.06),'chest':(0,0,2.75),'head':(0,-.23,4.08),'lamp':(0,-.98,3.56),'visor':(0,-.843,4.466),'port':(1.139,-1.861,2.34)}
        for side,s in [('l',-1),('r',1)]:
            z=-.27 if s<0 else .29
            turn=.218 if s<0 else .098
            for label,(x,y,h1) in {'thigh':(.54,.02,2.06),'shin':(.84,-.085,1.31),'boot':(1.023,0,.31)}.items():
                anchors[label+side]=(s*(math.cos(turn)*x-math.sin(turn)*y),z+math.sin(turn)*x+math.cos(turn)*y,h1)
            anchors['arm'+side]=(s*1.193,0,3.632)
            anchors['hand'+side]=(s*1.614,-.102,2.478)
            anchors['fin'+side]=(s*.71,.84,3.38)
        info['joint']={k:project(v) for k,v in anchors.items()}
    for name,box in layers.items():
        x,y,W,H=box
        for ob in meshes[name]:ob.visible_camera=True
        sc.render.border_min_x=(x+.07)/w;sc.render.border_max_x=min(1,(x+W+.07)/w)
        sc.render.border_min_y=(h-y-H+.07)/h;sc.render.border_max_y=min(1,(h-y+.07)/h)
        sc.render.filepath=str(out/f'{n}-{name}.png')
        b.ops.render.render(write_still=True)
        for ob in meshes[name]:ob.visible_camera=False
    (out/f'{n}.json').write_text(json.dumps(info))
    print('ATLAS_READY',n,flush=True)
    api['clear']()
if __name__=='__main__':
    for x in sys.argv[sys.argv.index('--')+1:]:bake(int(x))
