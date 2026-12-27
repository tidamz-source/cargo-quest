# éclairage commun aux rendus et à la cuisson
import bpy,math
from mathutils import Vector
S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.max_bounces=6;C.diffuse_bounces=5;C.glossy_bounces=3;C.transparent_max_bounces=8;C.sample_clamp_indirect=8;C.caustics_reflective=C.caustics_refractive=False
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(.5,.58,.7,1);bg.inputs[1].default_value=.8
# intensités : couleur linéaire, force
FORCE={'lave':((1,.36,.09),6),'fusion':((1,.40,.10),9),'lueur':((1,.37,.10),5),'braise':((1,.20,.035),2.5),'lumiere':((.95,.97,1),13)}
import os
PASSE=os.environ.get('PASSE','')
if PASSE=='feu':FORCE['lumiere']=((1,1,1),0);bg.inputs[1].default_value=0
if PASSE=='blanc':FORCE={k:(c,f if k=='lumiere' else 0) for k,(c,f) in FORCE.items()}
for m in bpy.data.materials:
    k=m.name.split('.')[0];nt=m.node_tree
    if not nt:continue
    p=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None);o=next((n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'),None)
    if k in FORCE:
        c,f=FORCE[k];e=nt.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=f;e.inputs[0].default_value=(*c,1)
        t=next((n for n in nt.nodes if n.type=='TEX_IMAGE' and n.image),None)
        if t and not globals().get('CUISSON_SIMPLE'):nt.links.new(t.outputs[0],e.inputs[0])
        nt.links.new(e.outputs[0],o.inputs[0])
    elif k in('verre','champ'):
        t=nt.nodes.new('ShaderNodeBsdfTransparent');nt.links.new(t.outputs[0],o.inputs[0])
# soleil voilé par les baies de droite (-X)
sd=bpy.data.lights.new('soleil','SUN');sd.energy=0 if PASSE=='feu' else 9;sd.color=(.92,.95,1);sd.angle=math.radians(1.2);so=bpy.data.objects.new('soleil',sd);S.collection.objects.link(so)
d=Vector((.62,-.18,-.75)).normalized();so.rotation_mode='QUATERNION';so.rotation_quaternion=(-d).to_track_quat('Z','Y')
