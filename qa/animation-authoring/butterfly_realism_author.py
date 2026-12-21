"""Photographic butterfly-material study: independently rendered physical wing meshes.
The source photo supplies surface color only. Alpha is not used by the material;
the wing outlines are real geometry, as are the two independently articulated wing pairs."""
import bpy,math,os,sys,re,base64
from mathutils import Vector
from math import sin,cos,pi,atan2
TAU=2*pi
ROOT=os.path.abspath('butterfly-realism-renders')
def empty(p=None,loc=(0,0,0)):
 o=bpy.data.objects.new('joint',None);bpy.context.collection.objects.link(o);o.parent=p;o.location=loc;return o
def mat(name,color):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=.57;return m
def sphere(p,loc,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc);o=bpy.context.object;o.parent=p;o.scale=scale;o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def vein(p,points,m,r=.007):
 c=bpy.data.curves.new('anatomy','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('POLY');s.points.add(len(points)-1)
 for sp,v in zip(s.points,points):sp.co=(*v,1)
 o=bpy.data.objects.new('anatomy',c);bpy.context.collection.objects.link(o);o.parent=p;o.data.materials.append(m);return o
def make_mesh(parent,im,m,side,fore,section,pix):
 w,h=im.size;scale=2.9/w;cx=w/2;cy=h*.51;verts=[];faces=[];uv=[];step=2;idx={}
 # Material UVs stay attached to real mesh; no projected/masked sprite.
 def point(x,y):
  xx=(x-cx)*scale;yy=(y-cy)*scale
  if section=='body':z=.11*(1-min(1,(xx/.11)**2))
  else:z=.021*sin(pi*min(1,abs(xx)/1.45)) + (.025 if fore else -.005)
  return (xx,yy,z)
 def vert(x,y):
  key=(x,y)
  if key in idx:return idx[key]
  idx[key]=len(verts);verts.append(point(x,y));uv.append((x/w,y/h));return idx[key]
 def inside(x,y):
  x=max(0,min(w-1,int(x)));y=max(0,min(h-1,int(y)))
  if pix[(y*w+x)*4+3]<.55:return False
  xx=(x-cx)*scale;yy=(y-cy)*scale
  if section=='body':return abs(xx)<.11 and -.83<yy<.43
  if xx*side<.075:return False
  # Do not accidentally treat the thin antennae as pieces of a forewing.
  if abs(xx)<.36 and yy>.34:return False
  # Physical fore/hind outline overlap at the wing root and natural thorax division.
  boundary=.035-.10*abs(xx)
  return yy>boundary-.024 if fore else yy<boundary+.024
 for y in range(0,h-step,step):
  for x in range(0,w-step,step):
   if not inside(x+step/2,y+step/2):continue
   faces.append((vert(x,y),vert(x+step,y),vert(x+step,y+step),vert(x,y+step)))
 mesh=bpy.data.meshes.new('anatomical wing surface');mesh.from_pydata(verts,[],faces);mesh.update()
 layer=mesh.uv_layers.new(name='surface color')
 for f in mesh.polygons:
  f.use_smooth=True
  for li in f.loop_indices:layer.data[li].uv=uv[mesh.loops[li].vertex_index]
 obj=bpy.data.objects.new(('body' if section=='body' else 'forewing' if fore else 'hindwing'),mesh);bpy.context.collection.objects.link(obj);obj.parent=parent;obj.data.materials.append(m)
 if section!='body':
  so=obj.modifiers.new('physical wing membrane','SOLIDIFY');so.thickness=.004
 return obj
def setup(rank):
 bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.cycles.max_bounces=3;s.render.resolution_x=s.render.resolution_y=256;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='Standard';s.view_settings.exposure=-.2
 filename=os.path.abspath('deck-art/butterflies/'+rank+'.webp')
 if not os.path.exists(filename):
  # Original still is embedded verbatim in the existing source SVG.
  source=open('deck-art/butterflies/'+rank+'.svg').read();raw=base64.b64decode(re.search(r'data:image/webp;base64,([^\"\']+)',source).group(1));os.makedirs(os.path.dirname(filename),exist_ok=True);open(filename,'wb').write(raw)
 im=bpy.data.images.load(filename);pix=list(im.pixels)
 wing=mat('natural butterfly wing scale pigment',(.3,.3,.3));nt=wing.node_tree;pbr=nt.nodes.get('Principled BSDF');tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;tx.interpolation='Linear';nt.links.new(tx.outputs['Color'],pbr.inputs['Base Color']);pbr.inputs['Specular IOR Level'].default_value=.18
 fuzz=mat('natural dark chitin',(.043,.028,.015))
 root=empty();bank=empty(root);body=empty(bank)
 make_mesh(body,im,wing,0,False,'body',pix)
 sphere(body,(0,-.21,.025),(.066,.31,.072),fuzz);sphere(body,(0,.12,.058),(.09,.17,.08),fuzz);sphere(body,(0,.33,.045),(.068,.09,.065),fuzz)
 for side in (-1,1):
  vein(body,[(side*.03,.34,.085),(side*.105,.50,.095),(side*.19,.69,.09),(side*.23,.78,.08)],fuzz,.008)
  sphere(body,(side*.23,.78,.08),(.016,.026,.017),fuzz)
 joints=[]
 for side in (-1,1):
  for fore in (False,True):
   # Separate physical wing geometry hinges around the thorax's longitudinal axis.
   h=empty(bank);make_mesh(h,im,wing,side,fore,'wing',pix);joints.append((h,side,fore))
 bpy.ops.object.camera_add(location=(0,0,8));c=bpy.context.object;c.data.type='ORTHO';c.data.ortho_scale=5.15;s.camera=c
 s.world=bpy.data.worlds.new('daylight');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.58,.64,.70,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.42
 for loc,power,size in [((3,-2,6),400,5),((-3,2,5),180,4),((1,5,5),280,4)]:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
 ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');phase=ranks.index(rank)*.41
 def pose(t):
  t+=phase;x=.73*cos(t)+.11*sin(2*t);y=.61*sin(t);vx=-.73*sin(t)+.22*cos(2*t);vy=.61*cos(t)
  root.location=(x,y,.05*sin(3*t));root.rotation_euler.z=atan2(vy,vx)-pi/2
  bank.rotation_euler.x=.10*sin(2*t);bank.rotation_euler.y=.12*cos(t)
  for h,side,fore in joints:
   h.rotation_euler.y=-side*(.08+1.20*(.5+.5*cos(8*t+(.20 if fore else -.16))))
 return s,pose
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
ranks=args[0].split(',') if args else 'A 2 3 4 5 6 7 8 9 10 J Q K'.split();count=int(args[1]) if len(args)>1 else 72
for rank in ranks:
 s,pose=setup(rank);out=os.path.join(ROOT,rank);os.makedirs(out,exist_ok=True)
 for i in range(count):
  pose(TAU*i/count);s.render.filepath=f'{out}/{i:03}.png';bpy.ops.render.render(write_still=True)
 print('DONE',rank,count,flush=True)
