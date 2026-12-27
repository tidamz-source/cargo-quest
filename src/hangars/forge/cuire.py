# cuire.py h.glb sortie.npy taille spp : éclairement diffus (direct + rebonds) dans l'atlas UV1
import bpy,sys,math,numpy as np,time
glb,out,N,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=glb)
exec(open('lumiere.py').read())
S=bpy.context.scene;C=S.cycles;C.samples=spp;C.use_adaptive_sampling=False;C.use_denoising=False
im=bpy.data.images.new('lm',N,N,alpha=True,float_buffer=True);im.colorspace_settings.name='Non-Color' if 'Non-Color' in [i.name for i in type(im.colorspace_settings).bl_rna.properties['name'].enum_items] else im.colorspace_settings.name
im.generated_color=(0,0,0,0)
EMI={'lave','fusion','lueur','lumiere','braise','verre','vitre','champ'};O=[]
for m in bpy.data.materials:
    if not m.use_nodes:continue
    n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
tmp=bpy.data.images.new('tmp',8,8)
for m in bpy.data.materials:
    if m.name.split('.')[0] in EMI:m.node_tree.nodes.active.image=tmp
for o in bpy.data.objects:
    if o.type!='MESH':continue
    u=[l for l in o.data.uv_layers]
    if len(u)>1:o.data.uv_layers.active_index=1;O.append(o)
B=S.render.bake;B.use_pass_direct=B.use_pass_indirect=True;B.use_pass_color=False;B.margin=4;B.margin_type='EXTEND';B.use_clear=False
fixes=[o for o in O if o.name not in('pont_roulant','chariot')];mob=[o for o in O if o.name in('pont_roulant','chariot')]
for groupe,vis in((fixes,False),(mob,True)):
    for o in mob:o.hide_render=not vis;o.visible_shadow=vis
    for o in groupe:
        t=time.time();bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=4,use_clear=False);print('CUIT',o.name,round(time.time()-t,1),'s',flush=True)
a=np.empty(N*N*4,np.float32);im.pixels.foreach_get(a);np.save(out,a.reshape(N,N,4)[::-1])
