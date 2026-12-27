# transfert.py fin.glb leger.glb passe taille spp : projette la version fine sur l'atlas UV1 de la version légère
import bpy,sys,os,numpy as np,time
fin,leg,passe,N,spp=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);os.environ['PASSE']=passe
bpy.ops.wm.read_factory_settings(use_empty=True);EMI={'lave','fusion','lueur','lumiere','braise','verre','vitre','champ'}
def importe(f,p):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);n=[o for o in bpy.data.objects if o not in a]
    for o in n:o.name=p+o.name.split('.')[0]
    return [o for o in n if o.type=='MESH']
H=importe(fin,'H_')
# les faces lumineuses de la version fine éclairent mais ne sont pas projetées
P={}
for o in H:
    a=set(bpy.data.objects);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;nom=o.name[2:]
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
    P[nom]=[o]+[x for x in bpy.data.objects if x not in a]
S=bpy.context.scene;exec(open('lumiere.py').read())
matH=set(bpy.data.materials);L=importe(leg,'L_');matL=[m for m in bpy.data.materials if m not in matH]
if passe=='couleur':
    for m in matH:
        nt=m.node_tree;p=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None);o=next((n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'),None)
        if not p or m.name.split('.')[0] in EMI:continue
        import json,struct
        b=open(fin,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);f=next(x for x in g['materials'] if x['name']==m.name.split('.')[0])['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1,1])
        e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*f[:3],1);vc=nt.nodes.new('ShaderNodeVertexColor')
        o_m=next((x for x in bpy.data.objects if x.type=='MESH' and x.name.startswith('H_') and any(s.material==m for s in x.material_slots)),None)
        if o_m and len(o_m.data.color_attributes):
            vc.layer_name=o_m.data.color_attributes[0].name;mu=nt.nodes.new('ShaderNodeVectorMath');mu.operation='MULTIPLY';mu.inputs[0].default_value=f[:3];nt.links.new(vc.outputs[0],mu.inputs[1]);nt.links.new(mu.outputs[0],e.inputs[0])
        nt.links.new(e.outputs[0],o.inputs[0])
C=S.cycles;C.samples=spp;C.use_adaptive_sampling=False;C.use_denoising=False
im=bpy.data.images.new('lm',N,N,alpha=True,float_buffer=True);im.colorspace_settings.name='Non-Color';im.generated_color=(0,0,0,0);tmp=bpy.data.images.new('tmp',8,8)
for m in matL:
    n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=tmp if m.name.split('.')[0] in EMI else im;m.node_tree.nodes.active=n
for o in L:
    for k in('camera','diffuse','glossy','transmission','volume_scatter','shadow'):setattr(o,'visible_'+k,False)
    if len(o.data.uv_layers)>1:o.data.uv_layers.active_index=1;o.data.uv_layers[1].active_render=True
B=S.render.bake;B.use_pass_direct=B.use_pass_indirect=True;B.use_pass_color=False;B.margin=0;B.use_clear=False;B.use_selected_to_active=True;B.use_cage=False;B.cage_extrusion=.22;B.max_ray_distance=.65
MOB=('pont_roulant','chariot');mob=[x for n in MOB for x in P[n]]
for groupe,vis in(([o for o in L if o.name[2:] not in MOB],False),([o for o in L if o.name[2:] in MOB],True)):
    for o in mob:o.hide_render=not vis
    for o in groupe:
        n=o.name[2:]
        if n=='champ_energie':continue
        t=time.time();bpy.ops.object.select_all(action='DESELECT')
        for x in P[n]:
            if x.material_slots and x.data.polygons and x.material_slots[x.data.polygons[0].material_index].material.name.split('.')[0] not in EMI:x.select_set(True)
        o.select_set(True);bpy.context.view_layer.objects.active=o
        ty={'couleur':'EMIT','normale':'NORMAL'}.get(passe,'DIFFUSE');bpy.ops.object.bake(type=ty,**({'pass_filter':{'DIRECT','INDIRECT'}} if ty=='DIFFUSE' else {}),margin=0,use_clear=False,use_selected_to_active=True,cage_extrusion=.22,max_ray_distance=.65,use_cage=False,normal_space='TANGENT');print('CUIT',passe,n,round(time.time()-t,1),'s',flush=True)
a=np.empty(N*N*4,np.float32);im.pixels.foreach_get(a);np.save(f't_{passe}.npy',a.reshape(N,N,4)[::-1])
