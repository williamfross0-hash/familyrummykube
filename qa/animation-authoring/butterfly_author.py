"""Original articulated butterfly species with two physical wing pairs, rendered frame-by-frame.
Native clip includes forward travel and airframe orientation, no CSS flight illusion."""
import bpy,math,os,sys,random
from mathutils import Vector
from math import pi,sin,cos,sqrt,atan2
TAU=2*pi
ROOT=os.path.abspath('butterfly-renders-v2');os.makedirs(ROOT,exist_ok=True)
# color palette in sRGB values, converted to linear for physical rendering
def rgb(h):
 a=tuple(int(h[i:i+2],16)/255 for i in (0,2,4));return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in a)
def mat(name,h,rough=.65,metal=.0):
 m=bpy.data.materials.new(name);m.use_nodes=True;v=m.node_tree.nodes.get('Principled BSDF');v.inputs['Base Color'].default_value=(*rgb(h),1);v.inputs['Roughness'].default_value=rough;v.inputs['Metallic'].default_value=metal;m.diffuse_color=(*rgb(h),1);return m
def empty(p=None,loc=(0,0,0)):
 o=bpy.data.objects.new('joint',None);bpy.context.collection.objects.link(o);o.parent=p;o.location=loc;return o
def sphere(p,loc,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=loc);o=bpy.context.object;o.parent=p;o.scale=scale;o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def curve(p,coords,m,r=.009):
 c=bpy.data.curves.new('vein','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(coords)-1)
 for q,v in zip(s.points,coords):q.co=(*v,1)
 o=bpy.data.objects.new('vein',c);bpy.context.collection.objects.link(o);o.parent=p;o.data.materials.append(m);return o
# each palette: central wing, secondary, dark border, eye/cream marking.
species={
 'A':('EB8B25','E67712','211813','FFF1BB','monarch'),
 '2':('169AED','1256B9','171D33','9FDBFF','morpho'),
 '3':('F9D05D','EEB534','2D2016','F8E9A7','tiger'),
 '4':('ED5030','9A2815','342117','F5D3BE','lacewing'),
 '5':('1B763B','35C05A','17291D','91EA87','emerald'),
 '6':('B24325','E17136','33251C','D0AD8D','peacock'),
 '7':('D88637','DB6A26','2D241D','F6DEB6','painted'),
 '8':('261B1C','264159','1E1818','F4CF53','black'),
 '9':('EE9829','B55732','392820','F2DAA7','copper'),
 '10':('C3B9A0','F3E6CF','6C392B','FFF4DE','glass'),
 'J':('372921','D64E2B','211C1A','F4E2C6','admiral'),
 'Q':('ABC247','5B852F','342B24','DBE76A','malachite'),
 'K':('28241D','302E26','191913','EFE1B0','zebra')}
def wing(p,side,fore,spec,mats):
 # anatomically distinct curved fore- and hindwings, sharing hinge only.
 if fore:
  pts=[(.04,.15),(.39,.42),(.83,.87),(1.21,.85),(1.36,.53),(1.28,.22),(1.08,-.01),(.65,-.18),(.18,-.15)]
  if spec=='zebra':pts=[(.03,.12),(.38,.35),(.99,.76),(1.49,.77),(1.49,.53),(1.14,.25),(.78,.03),(.28,-.14)]
 else:
  pts=[(.04,.02),(.35,.08),(.78,.09),(1.07,-.05),(1.1,-.35),(.91,-.66),(.61,-.77),(.35,-.67),(.14,-.36)]
  if spec in ('tiger','emerald','black'):pts=[(.04,.02),(.35,.08),(.78,.09),(1.07,-.05),(1.10,-.31),(.90,-.51),(.91,-.94),(.74,-.67),(.48,-.72),(.15,-.36)]
 # smooth closed boundary using Catmull-Rom, radial grid from wing root.
 boundary=[]
 for k in range(len(pts)):
  a,b,c,d=[Vector(pts[(k+i)%len(pts)]) for i in (-1,0,1,2)]
  for j in range(10):
   t=j/10;v=.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);boundary.append(v)
 rings=22;n=len(boundary);center=Vector((.16,.08 if fore else -.10));verts=[];faces=[];indices=[]
 def coord(q,r):
  v=center.lerp(q,r);return (side*v.x,v.y,.018+.035*sin(pi*r)*sin(pi*v.x/1.5)-(.025 if not fore else 0))
 def pigment(x,y,r,phi):
  # clearly distinguish species using broad stripes, spots, veins and dark margins
  if r>.79:
   if spec in ('monarch','painted','lacewing','admiral') and r>.86 and sin(phi*12)>.62:return 3
   if spec in ('black','tiger') and sin(phi*9)>.25 and r<.94:return 3
   return 2
  if spec=='monarch':return 2 if abs(sin(phi*5.5))<.085 else (0 if x<.8 else 1)
  if spec=='morpho':return 0 if r<.66 else 1
  if spec=='tiger':return 2 if abs(sin((x+.5*y)*15))<.4 and fore else 0
  if spec=='lacewing':return 2 if r>.62 or ((x-.85)**2+(y-.3)**2)<.045 else 0
  if spec=='emerald':return 1 if abs(x-.55+.27*y)<.18 else 2
  if spec=='peacock':
   cx,cy=(.91,.41) if fore else (.78,-.42);d=sqrt((x-cx)**2+(y-cy)**2)
   return 2 if d<.075 or .15<d<.205 else 3 if d<.15 else 0
  if spec=='painted':return 2 if sin(x*18+y*10)>.72 and r>.42 else 0
  if spec=='black':return 3 if .52<r<.66 and sin(phi*11)>.15 else 1 if not fore and r>.42 else 0
  if spec=='copper':return 2 if sin(x*19)*cos(y*19)>.63 else 0
  if spec=='glass':return 3 if r<.71 else 2
  if spec=='admiral':return 1 if abs(x-.58-.45*y)<.15 else 3 if fore and r>.65 and y>.35 else 0
  if spec=='malachite':return 0 if sin(x*13+y*8)>.1 or r<.32 else 2
  if spec=='zebra':return 3 if abs(sin((y+.30*x)*12))<.22 else 0
  return 0
 for k in range(rings+1):
  r=max(.0001,k/rings)
  for q in boundary:verts.append(coord(q,r))
 for k in range(rings):
  for i,q in enumerate(boundary):
   j=(i+1)%n;faces.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i));r=(k+.5)/rings;v=center.lerp(q,r);indices.append(pigment(v.x,v.y,r,i/n*TAU))
 mesh=bpy.data.meshes.new('original wing surface');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('articulated wing',mesh);bpy.context.collection.objects.link(o);o.parent=p
 for m in mats:o.data.materials.append(m)
 for f,i in zip(mesh.polygons,indices):f.material_index=i;f.use_smooth=True
 # Thin structural veins are physically attached to each wing.
 if spec not in ('morpho','black','emerald','zebra'):
  for idx in range(6,n,14):
   curve(p,[coord(boundary[idx],r/15) for r in range(1,15)],mats[2],.006 if spec!='glass' else .009)
 return o
def setup(rank):
 bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.cycles.max_bounces=3;s.render.resolution_x=s.render.resolution_y=256;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='AgX';s.view_settings.exposure=-.10;s.view_settings.look='AgX - Medium High Contrast'
 a,b,c,d,spec=species[rank];mats=[mat('scale '+str(i),color,.48,.08 if spec=='morpho' else 0) for i,color in enumerate((a,b,c,d))]
 for m in mats:
  nt=m.node_tree;pbr=nt.nodes.get('Principled BSDF');noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=170;noise.inputs['Detail'].default_value=2;bn=nt.nodes.new('ShaderNodeBump');bn.inputs['Strength'].default_value=.12;bn.inputs['Distance'].default_value=.018;nt.links.new(noise.outputs['Fac'],bn.inputs['Height']);nt.links.new(bn.outputs['Normal'],pbr.inputs['Normal'])
 if spec=='glass':
  pbr=mats[3].node_tree.nodes.get('Principled BSDF');pbr.inputs['Transmission Weight'].default_value=.62;pbr.inputs['Roughness'].default_value=.22
 dark=mat('body chitin','2A2019');fuzz=mat('thorax scales','74523B');p=empty();root=empty(p);body=empty(root)
 sphere(body,(0,-.27,.035),(.085,.38,.090),dark);sphere(body,(0,.15,.07),(.12,.22,.13),fuzz);sphere(body,(0,.37,.075),(.09,.10,.092),dark)
 for j in (-1,1):
  sphere(body,(j*.076,.40,.095),(.048,.061,.06),dark)
  curve(body,[(j*.05,.43,.1),(j*.12,.60,.115),(j*.24,.79,.12),(j*.29,.89,.13)],dark,.009)
  sphere(body,(j*.29,.89,.13),(.021,.030,.019),dark)
  for k in range(3):curve(body,[(j*.05,.16-k*.11,0),(j*.19,.09-k*.11,-.035),(j*.27,-.02-k*.11,-.05)],dark,.007)
 hinges=[]
 for j in (-1,1):
  for fore in (False,True):
   h=empty(root,(j*.065,.12 if fore else -.01,0));wing(h,j,fore,spec,mats);hinges.append((h,j,fore))
 # Camera looks almost straight down; forward flight heading is baked into the image.
 bpy.ops.object.camera_add(location=(0,0,8));cam=bpy.context.object;cam.rotation_euler=(0,0,0);cam.data.type='ORTHO';cam.data.ortho_scale=5.15;s.camera=cam
 s.world=bpy.data.worlds.new('daylight');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.52,.59,.64,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
 for loc,power,size in [((3,-4,6),650,5),((-4,1,5),450,4),((1,5,5),400,4)]:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
 idx=list(species).index(rank)
 def pose(t):
  # closed asymmetric circular path, always facing forward tangent; no rotation of a flat bitmap
  t=t+idx*.41;x=.73*cos(t)+.11*sin(2*t);y=.61*sin(t)
  vx=-.73*sin(t)+.22*cos(2*t);vy=.61*cos(t)
  p.location=(x,y,.05*sin(3*t));p.rotation_euler.z=atan2(vy,vx)-pi/2
  root.rotation_euler.x=.10*sin(t*2);root.rotation_euler.y=.15*cos(t)
  beat=t*8
  for h,j,fore in hinges:
   # independent fore/hind hinge motion with a slight phase lag, never affine image warping
   h.rotation_euler.y=-j*(.14+1.16*(.5+.5*cos(beat+(.23 if fore else -.12))))
   h.rotation_euler.z=j*(.025*sin(beat+(.23 if fore else -.12)))
 return s,pose
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
ranks=args[0].split(',') if args else list(species);count=int(args[1]) if len(args)>1 else 72
for rank in ranks:
 s,pose=setup(rank);dest=os.path.join(ROOT,rank);os.makedirs(dest,exist_ok=True)
 for i in range(count):
  pose(TAU*i/count);s.render.filepath=os.path.join(dest,f'{i:03}.png');bpy.ops.render.render(write_still=True)
 print('DONE',rank,count,flush=True)
