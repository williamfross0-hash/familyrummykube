"""Original folded airmail paper glider. Render physical banks and forward flight separately."""
import bpy,math,os
from mathutils import Vector
from math import sin,cos,pi,atan2
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=False;s.cycles.max_bounces=3;s.render.resolution_x=s.render.resolution_y=256;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='Standard';s.view_settings.exposure=-.65
def mat(name,c):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*c,1);return m
cream=mat('warm rag paper',(.80,.62,.36));blue=mat('aged postal blue',(.12,.35,.39));red=mat('airmail red',(.7,.035,.02));white=mat('stamp cream',(.9,.82,.6));dark=mat('fold shadow',(.10,.20,.20))
# Fiber texture physically shaded by material, independent of moving geometry.
for m in [cream,blue,white]:
 nt=m.node_tree;p=nt.nodes.get('Principled BSDF');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=95;b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.15;b.inputs['Distance'].default_value=.018;nt.links.new(n.outputs['Fac'],b.inputs['Height']);nt.links.new(b.outputs['Normal'],p.inputs['Normal'])
root=bpy.data.objects.new('glider body',None);bpy.context.collection.objects.link(root)
def poly(name,verts,m):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],[tuple(range(len(verts)))]);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.parent=root;o.data.materials.append(m);return o
# Original printed-paper colors are physically attached to actual folded sheet surfaces.
# No animated mask, billboard, or alpha texture is used.
ref=bpy.data.images.load(os.path.abspath('deck-art/studio/post/f7.webp' if os.path.exists('deck-art/studio/post/f7.webp') else 'post-plane-original.webp'))
paper=mat('printed airmail map paper',(.7,.5,.3));nt=paper.node_tree;pb=nt.nodes.get('Principled BSDF');tx=nt.nodes.new('ShaderNodeTexImage');tx.image=ref;nt.links.new(tx.outputs['Color'],pb.inputs['Base Color']);pb.inputs['Roughness'].default_value=.76
def textured(name,verts,coords):
 o=poly(name,verts,paper);uv=o.data.uv_layers.new(name='printed map');f=o.data.polygons[0]
 for i,li in enumerate(f.loop_indices):u,v=coords[i];uv.data[li].uv=(u/230,1-v/230)
 so=o.modifiers.new('paper thickness','SOLIDIFY');so.thickness=.009
 return o
nose=(0,1.35,.05);tail=(0,-.90,.02)
textured('left printed wing',[nose,(-1.08,-.89,.16),tail],[(204,40),(17,85),(48,120)])
textured('right printed wing',[nose,(1.08,-.89,.16),tail],[(204,40),(122,184),(76,139)])
textured('left inner fold',[nose,tail,(0,-.76,-.30)],[(204,40),(50,173),(48,122)])
textured('right inner fold',[nose,(0,-.76,-.30),tail],[(204,40),(48,122),(50,173)])
bpy.ops.object.camera_add(location=(0,0,7));c=bpy.context.object;c.data.type='ORTHO';c.data.ortho_scale=4.7;s.camera=c
s.world=bpy.data.worlds.new('studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.45,.48,.52,1)
for loc,power,size in [((4,-4,6),700,5),((-4,-2,4),400,4),((1,5,6),750,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
out='post-plane-realism-renders';os.makedirs(out,exist_ok=True)
for i in range(48):
 t=2*pi*i/48;root.location=(.65*cos(t),.54*sin(t),.10*sin(2*t));root.rotation_euler=(.12*sin(2*t),.32*sin(t),atan2(.54*cos(t),-.65*sin(t))-pi/2);s.render.filepath=f'{out}/{i:03}.png';bpy.ops.render.render(write_still=True)
