"""Independently rendered Letters Home actions: parcel unties/opens; parchment unrolls.
Physical paper, twine and ribbon geometry with real material surface variation."""
import bpy,math,sys,os
from mathutils import Vector
from math import sin,cos,pi
TAU=2*pi
def mat(name,c,metal=0,rough=.54):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;p=n.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 noise=n.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=23;noise.inputs['Detail'].default_value=4
 ramp=n.nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(*(x*.50 for x in c),1);ramp.color_ramp.elements[1].color=(*(min(1,x*1.10) for x in c),1);n.links.new(noise.outputs['Fac'],ramp.inputs['Fac']);n.links.new(ramp.outputs['Color'],p.inputs['Base Color'])
 fine=n.nodes.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=160;fine.inputs['Detail'].default_value=2
 bump=n.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.02;n.links.new(fine.outputs['Fac'],bump.inputs['Height']);n.links.new(bump.outputs['Normal'],p.inputs['Normal']);return m
def empty(loc=(0,0,0),parent=None):
 o=bpy.data.objects.new('joint',None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=loc;return o
def assign(o,m,p=None):
 o.parent=p;o.data.materials.append(m)
 if hasattr(o.data,'polygons'):
  for k in o.data.polygons:k.use_smooth=True
 return o
def box(loc,dim,m,p=None,bevel=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);b=o.modifiers.new('paper softened edge','BEVEL');b.width=bevel;b.segments=3;o.modifiers.new('corner normals','WEIGHTED_NORMAL');return assign(o,m,p)
def sphere(loc,dim,m,p=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=loc);o=bpy.context.object;o.scale=dim;return assign(o,m,p)
def curve(coords,r,m,p=None):
 c=bpy.data.curves.new('twine or ribbon','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;q=c.splines.new('POLY');q.points.add(len(coords)-1)
 for z,v in zip(q.points,coords):z.co=(*v,1)
 o=bpy.data.objects.new('twine',c);bpy.context.collection.objects.link(o);return assign(o,m,p)
def updatecurve(o,coords):
 for q,v in zip(o.data.splines[0].points,coords):q.co=(*v,1)
def poly(coords,m,p=None):
 me=bpy.data.meshes.new('folded paper');me.from_pydata(coords,[],[tuple(range(len(coords)))]);me.update();o=bpy.data.objects.new('paper face',me);bpy.context.collection.objects.link(o);assign(o,m,p);o.modifiers.new('paper thickness','SOLIDIFY').thickness=.008;return o
def heart(p,loc,scale,m):
 x,y,z=loc;pts=[]
 for i in range(36):
  t=TAU*i/36;xx=16*sin(t)**3/18;yy=(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/18
  pts.append((x+scale*xx,y+scale*yy,z))
 return poly(pts,m,p)
def smooth(q):
 q=max(0,min(1,q));return q*q*(3-2*q)
def parcel():
 # Hollow wrapped paperboard parcel, with physically hinged lid and twine.
 box((0,0,.12),(2.05,1.50,.20),kraft)
 for x in (-1.0,1.0):box((x,0,.43),(.10,1.48,.66),kraft)
 for y in (-.70,.70):box((0,y,.43),(1.92,.10,.66),kraft)
 # Paper folds and seams
 for x in (-.75,.75):curve([(x,-.755,.14),(x*.7,-.755,.40),(x,-.755,.72)],.009,fold)
 lid=empty((0,.75,.77));box((0,-.75,0),(2.10,1.55,.12),paper,lid)
 # Folded paper tag with heart seal and botanical decoration.
 tag=empty((.46,-1.03,.073),lid);box((0,0,0),(.45,.30,.018),cream,tag,.012);heart(tag,(0,0,.013),.11,red)
 for side in (-1,1):
  curve([(.01,-1.01,.069),(side*.31,-1.19,.068),(side*.61,-1.37,.067)],.012,leaf,lid)
  for j in range(3):
   a=side*(.19+.14*j);q=sphere((a,-1.11-.08*j,.074),(.08,.026,.011),leaf,lid);q.rotation_euler.z=side*-.45
 # Twine: loops travel separately; moving physical curves not masked art.
 def bowpoints(sign,u):
  # two loops loosen outward and lower beside the closed parcel before lid rises
  return [(sign*(.04+(.43+.27*u)*sin(pi*k/40)), -.73+.19*sin(TAU*k/40), .10+.07*sin(pi*k/40)-.045*u) for k in range(41)]
 loops=[curve(bowpoints(sign,0),.025,twine,lid) for sign in (-1,1)]
 cross1=curve([(-1.02+2.04*k/40,-.75,.078) for k in range(41)],.023,twine,lid)
 cross2=curve([(0,-1.50+1.50*k/40,.078) for k in range(41)],.023,twine,lid)
 # Envelope inside parcel; rising reveals the result.
 envelope=empty((0,-.45,.31));box((0,.47,0),(1.40,.96,.035),cream,envelope)
 poly([(-.68,.00,.022),(.68,.00,.022),(0,.55,.032)],paper,envelope)
 heart(envelope,(0,.55,.035),.135,red)
 def pose(t):
  u=t/TAU;untie=smooth((u-.05)/.19)*(1-smooth((u-.81)/.18));opening=smooth((u-.19)/.19)*(1-smooth((u-.70)/.20));raiseup=smooth((u-.35)/.16)*(1-smooth((u-.62)/.15))
  for sign,o in zip((-1,1),loops):updatecurve(o,bowpoints(sign,untie))
  updatecurve(cross1,[(-1.02+2.04*k/40,-.75+.10*untie*sin(pi*k/40),.078+.03*untie*sin(pi*k/40)) for k in range(41)])
  updatecurve(cross2,[(.33*untie*sin(pi*k/40),-1.50+1.50*k/40,.078+.025*untie*sin(pi*k/40)) for k in range(41)])
  lid.rotation_euler.x=-1.68*opening
  envelope.rotation_euler.x=1.04*raiseup
 return pose
def scroll():
 # Paper mesh: actual continuous curled sheet, fixed arclength, UV pigment attached.
 length=2.32;width=1.10;steps=96;verts=[];faces=[]
 for i in range(steps+1):
  verts.extend([(-1.16+i*length/steps,-width/2,.35),(-1.16+i*length/steps,width/2,.35)])
 for i in range(steps):faces.append((2*i,2*i+1,2*i+3,2*i+2))
 me=bpy.data.meshes.new('continuous curled parchment');me.from_pydata(verts,[],faces);me.update();sheet=bpy.data.objects.new('parchment map',me);bpy.context.collection.objects.link(sheet);sheet.data.materials.append(paper);sheet.modifiers.new('paper thickness','SOLIDIFY').thickness=.011
 # A narrow antique printed map texture from the original visible paper region.
 src='deck-art/studio/post/f10.webp'
 if not os.path.exists(src):src='/workspace/scratch/36518f49c95c/source/motion-reference/post/10.webp'
 if os.path.exists(src):
  im=bpy.data.images.load(os.path.abspath(src));nt=paper.node_tree;pbr=nt.nodes.get('Principled BSDF');tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im;nt.links.new(tex.outputs['Color'],pbr.inputs['Base Color'])
  uv=me.uv_layers.new(name='printed parchment')
  # Small original visible map region, avoiding the ribbon decoration.
  for f in me.polygons:
   for li in f.loop_indices:
    vi=me.loops[li].vertex_index;uu=(vi//2)/steps;vv=vi%2;uv.data[li].uv=(.204+.265*uu,.243+.126*vv)
 # Ribbon knot opens and relaxes beside scroll rather than moving whole image.
 bow=empty((-.86,-.05,.84));loops=[]
 for sign in (-1,1):
  loops.append(curve([(sign*.38*sin(pi*k/36),.19*sin(TAU*k/36),.02+.12*sin(pi*k/36)) for k in range(37)],.039,red,bow))
 sphere((0,0,.04),(.09,.065,.045),red,bow)
 curve([(0,0,.02),(-.10,-.24,.01),(-.23,-.43,.0)],.04,red,bow);curve([(0,0,.02),(.16,-.21,.01),(.34,-.38,.0)],.04,red,bow)
 sphere((.03,-.29,.02),(.091,.091,.021),gold,bow)
 band=curve([(-.86+.24*cos(TAU*k/80),-.05,.55+.24*sin(TAU*k/80)) for k in range(81)],.028,red)
 def pose(t):
  u=t/TAU;openf=smooth((u-.10)/.28)*(1-smooth((u-.64)/.28))
  flat=.30+1.94*openf;r=.195;start=-1.16
  for i in range(steps+1):
   arc=i*length/steps
   if arc<=flat:x=start+arc;z=.35
   else:
    angle=(arc-flat)/r;rr=r+.006*angle;x=start+flat+rr*sin(angle);z=.35+r-rr*cos(angle)
   for sign in (0,1):me.vertices[2*i+sign].co=(x,(-1 if sign==0 else 1)*width/2,z)
  me.update();bow.location=(-.86+.45*openf,-.05-.65*openf,.84-.46*openf);bow.rotation_euler.z=.35*openf
  updatecurve(band,[( (-.86+.24*cos(TAU*k/80))*(1-openf)+(-.41+.40*cos(TAU*k/80))*openf, -.05*(1-openf)+(-.65+.19*sin(TAU*k/80))*openf, (.55+.24*sin(TAU*k/80))*(1-openf)+.36*openf) for k in range(81)])
 return pose
def setup(rank):
 global kraft,paper,cream,red,twine,fold,leaf,gold,s
 bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.10;s.cycles.adaptive_min_samples=8;s.cycles.max_bounces=4;s.render.resolution_x=s.render.resolution_y=256;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.32 if rank==5 else -.54
 kraft=mat('aged kraft paper',(.62,.37,.17));paper=mat('antique printed paper',(.77,.55,.30));cream=mat('linen letter paper',(.82,.69,.43));red=mat('aged red silk ribbon',(.58,.024,.015));twine=mat('red and natural cotton twine',(.42,.085,.036));fold=mat('paper seam',(.27,.12,.04));leaf=mat('botanical sprig',(.15,.28,.095));gold=mat('aged gold wax medallion',(.65,.32,.04),.75,.35)
 pose=parcel() if rank==5 else scroll()
 target=Vector((0,0,.90 if rank==5 else .42));pos=target+Vector((2.8,-5.8,4.5 if rank==5 else 5.9))
 bpy.ops.object.camera_add(location=pos);c=bpy.context.object;c.rotation_euler=(target-pos).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=3.95 if rank==5 else 3.75;s.camera=c
 s.world=bpy.data.worlds.new('studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.52,.47,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.5
 for loc,power,size in [((3,-4,6),950,5),((-4,-2,4),500,4),((1,4,5),850,3)]:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(target-o.location).to_track_quat('-Z','Y').to_euler()
 return pose
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
ranks=[int(x) for x in args[0].split(',')] if args else [5,10];n=int(args[1]) if len(args)>1 else 48
for rank in ranks:
 pose=setup(rank);out=f'post-extra-renders/{rank}';os.makedirs(out,exist_ok=True)
 for i in range(n):
  pose(TAU*i/n);s.render.filepath=f'{out}/{i:03}.png';bpy.ops.render.render(write_still=True)
 print('DONE',rank,n,flush=True)
