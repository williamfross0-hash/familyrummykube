"""Original folded airmail paper glider. Render physical banks and forward flight separately."""
import bpy,math,os
from mathutils import Vector
from math import sin,cos,pi,atan2
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.cycles.max_bounces=3;s.render.resolution_x=s.render.resolution_y=256;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def mat(name,c):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*c,1);return m
cream=mat('warm rag paper',(.80,.62,.36));blue=mat('aged postal blue',(.12,.35,.39));red=mat('airmail red',(.7,.035,.02));white=mat('stamp cream',(.9,.82,.6));dark=mat('fold shadow',(.10,.20,.20))
# Fiber texture physically shaded by material, independent of moving geometry.
for m in [cream,blue,white]:
 nt=m.node_tree;p=nt.nodes.get('Principled BSDF');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=95;b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.15;b.inputs['Distance'].default_value=.018;nt.links.new(n.outputs['Fac'],b.inputs['Height']);nt.links.new(b.outputs['Normal'],p.inputs['Normal'])
root=bpy.data.objects.new('glider body',None);bpy.context.collection.objects.link(root)
def poly(name,verts,m):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],[tuple(range(len(verts)))]);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.parent=root;o.data.materials.append(m);return o
# Folded wings: plane points +Y; center keel, raised fold, broad trailing wings.
for side in (-1,1):
 poly('folded wing',[(0,1.35,.04),(side*1.08,-.88,.20),(side*.35,-.65,.10),(0,-.92,.02)],cream if side==1 else blue)
 poly('inner fold',[(0,1.35,.043),(side*.35,-.65,.103),(0,-.92,.023)],dark if side==-1 else blue)
 for i in range(6):
  a=i/6;b=a+.065
  x1=side*1.08*(1-a);x2=side*1.08*(1-b);y1=-.88+2.23*a;y2=-.88+2.23*b
  poly('postal stripe',[(x1,y1,.206-.16*a),(x2,y2,.206-.16*b),(x2*.88,y2-.045,.214-.16*b),(x1*.88,y1-.045,.214-.16*a)],red if i%2==0 else white)
poly('folded keel',[(0,1.35,.04),(0,-.92,.02),(0,-.76,-.32)],cream)
# postage stamp and heart emblem on the right wing, composed from origami paper shapes.
poly('stamp',[(.24,-.32,.141),(.63,-.40,.177),(.73,-.01,.159),(.31,.071,.118)],white)
poly('heart',[(.46,-.23,.162),(.38,-.09,.149),(.41,-.025,.147),(.49,-.035,.153),(.55,.006,.157),(.62,-.043,.165),(.61,-.13,.17)],red)
bpy.ops.object.camera_add(location=(0,0,7));c=bpy.context.object;c.data.type='ORTHO';c.data.ortho_scale=4.7;s.camera=c
s.world=bpy.data.worlds.new('studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.45,.48,.52,1)
for loc,power,size in [((4,-4,6),700,5),((-4,-2,4),400,4),((1,5,6),750,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
out='post-plane-renders';os.makedirs(out,exist_ok=True)
for i in range(48):
 t=2*pi*i/48;root.location=(.65*cos(t),.54*sin(t),.10*sin(2*t));root.rotation_euler=(.12*sin(2*t),.32*sin(t),atan2(.54*cos(t),-.65*sin(t))-pi/2);s.render.filepath=f'{out}/{i:03}.png';bpy.ops.render.render(write_still=True)
