"""Original three-dimensional brass carnival automata. Render each physical pose separately."""
import bpy, math, os, sys
from mathutils import Vector, Quaternion
from math import sin,cos,pi
ROOT=os.path.abspath('clockwork-realism-final'); os.makedirs(ROOT,exist_ok=True)
TAU=2*pi
def mat(name,c,metal=.0,rough=.38):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;nt=m.node_tree;p=nt.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=9 if 'brass' in name else 22;noise.inputs['Detail'].default_value=4;noise.inputs['Roughness'].default_value=.72
 ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.17;ramp.color_ramp.elements[0].color=(*(x*.28 for x in c),1);ramp.color_ramp.elements[1].position=.78;ramp.color_ramp.elements[1].color=(*(min(1,x*1.20) for x in c),1);nt.links.new(noise.outputs['Fac'],ramp.inputs['Fac']);nt.links.new(ramp.outputs['Color'],p.inputs['Base Color'])
 grain=nt.nodes.new('ShaderNodeTexNoise');grain.inputs['Scale'].default_value=135 if 'brass' in name else 75;grain.inputs['Detail'].default_value=3
 bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.024;nt.links.new(grain.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m
def setmat(o,m):
 o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def parent(o,p):
 if p:o.parent=p
 return o
def empty(loc=(0,0,0),p=None):
 o=bpy.data.objects.new('joint',None);bpy.context.collection.objects.link(o);o.location=loc;return parent(o,p)
def sphere(loc,scale,m,p=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc);o=bpy.context.object;o.scale=scale;return parent(setmat(o,m),p)
def box(loc,scale,m,p=None,bevel=.05):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);mod=o.modifiers.new('rounded carved edges','BEVEL');mod.width=bevel;mod.segments=3;o.modifiers.new('normals','WEIGHTED_NORMAL');return parent(setmat(o,m),p)
def cyl(loc,r,depth,m,p=None,r2=None):
 if r2 is None:bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=depth,location=loc)
 else:bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=r,radius2=r2,depth=depth,location=loc)
 return parent(setmat(bpy.context.object,m),p)
def rod(a,b,r,m,p=None,r2=None):
 a,b=Vector(a),Vector(b);o=cyl((a+b)/2,r,(b-a).length,m,p,r2);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def tube(points,r,m,p=None):
 cu=bpy.data.curves.new('curved hardware','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3;sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
 for pp,v in zip(sp.points,points):pp.co=(*v,1)
 o=bpy.data.objects.new('curved hardware',cu);bpy.context.collection.objects.link(o);o.data.materials.append(m);return parent(o,p)
def ring(loc,r,minor,m,p=None,rot=None):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=minor,major_segments=48,minor_segments=9,location=loc);o=bpy.context.object
 if rot:o.rotation_euler=rot
 return parent(setmat(o,m),p)
def base(r=1.38):
 cyl((0,0,.10),r,.18,wood);ring((0,0,.06),r*.96,.037,gold);cyl((0,0,.22),r*.97,.07,gold);cyl((0,0,.34),r*.93,.19,red);cyl((0,0,.46),r*.97,.07,gold)
 ring((0,0,.245),r*.941,.028,gold);ring((0,0,.435),r*.941,.030,gold)
 for i in range(16):
  a=TAU*i/16
  # Raised scrollwork follows the cylindrical wooden band in 3D.
  for sign in (-1,1):
   pts=[]
   for k in range(18):
    t=k/17*TAU*.9;rad=.075*(1-k/22);ang=a+sign*(.075+rad*cos(t));z=.341+rad*sin(t)
    pts.append((r*.941*cos(ang),r*.941*sin(ang),z))
   tube(pts,.013,gold)
  sphere((r*.943*cos(a),r*.943*sin(a),.34),(.045,.045,.055),gold)

def flag(p=None,z=3.4):
 rod((0,0,z),(0,0,z+.42),.028,gold,p);box((.16,0,z+.30),(.32,.045,.17),red,p)
def canopy(z=2.85,r=1.35,p=None):
 cyl((0,0,z),r,.16,red,p);ring((0,0,z-.08),r,.055,gold,p);cyl((0,0,z+.27),r,.52,cream,p,.13)
 for j in range(12):
  a=TAU*j/12;rod((r*cos(a),r*sin(a),z+.04),(.13*cos(a),.13*sin(a),z+.53),.035,red,p)
  sphere((r*cos(a),r*sin(a),z-.02),(.08,.08,.1),gold,p)
  for k in range(4):
   b=a+(k+1)*TAU/60; sphere((r*cos(b),r*sin(b),z-.02),(.026,.026,.026),gold,p)
  tube([(r*cos(a+TAU/12*k/24),r*sin(a+TAU/12*k/24),z-.08-.075*sin(pi*k/24)) for k in range(25)],.025,gold,p)
 sphere((0,0,z+.56),(.11,.11,.13),gold,p);flag(None,z+.58)
def human(p,loc=(0,0,0),dress=False,color=None):
 h=empty(loc,p);color=color or blue
 sphere((0,0,.56),(.14,.10,.19),color,h);sphere((0,0,.83),(.11,.11,.12),skin,h)
 sphere((0,.018,.92),(.115,.10,.055),wood,h)
 if dress:
  for x in (-.04,.04):sphere((x,-.099,.85),(.015,.009,.018),wood,h)
  sphere((0,-.111,.813),(.025,.013,.015),red,h)
  cyl((0,0,.39),.31,.30,color,h,.12);sphere((0,.10,.92),(.065,.065,.065),wood,h)
  ring((0,0,.51),.145,.022,gold,h)
  for j in range(8):
   a=TAU*j/8;rod((.13*cos(a),.13*sin(a),.52),(.30*cos(a),.30*sin(a),.245),.012,gold,h)
 for side in (-1,1):
  rod((side*.09,0,.43),(side*.12,0,.10),.045,cream,h)
  sphere((side*.12,-.04,.065),(.075,.12,.05),wood,h)
  rod((side*.12,0,.68),(side*.29,-.05,.63),.045,color,h)
  sphere((side*.29,-.05,.63),(.055,.05,.05),skin,h)
 return h
def horse(p,z):
 h=empty((0,0,z),p)
 sphere((0,0,.42),(.43,.16,.20),cream,h)
 rod((.26,0,.44),(.39,0,.79),.12,cream,h,.09)
 sphere((.48,0,.81),(.20,.105,.10),cream,h)
 sphere((.63,0,.77),(.11,.090,.073),cream,h)
 for sy in (-1,1):
  sphere((.50,sy*.093,.85),(.026,.017,.028),wood,h);tube([(.39,sy*.097,.86),(.51,sy*.106,.77),(.63,sy*.085,.77)],.016,gold,h)
 for j in range(5):sphere((.25+j*.035,0,.55+j*.055),(.065,.11,.075),wood,h)
 for x in (.38,.48):rod((x,0,.85),(x+.02,0,.99),.047,cream,h,.012)
 sphere((-.04,0,.59),(.22,.18,.065),red,h)
 ring((-.04,0,.595),.16,.025,gold,h)
 for x in (-.27,.26):
  for y in (-.095,.095):
   rod((x,y,.38),(x+.12,y,.12),.045,cream,h);rod((x+.12,y,.12),(x+.23,y,.05),.04,cream,h);sphere((x+.23,y,.05),(.063,.048,.038),wood,h)
 tube([(-.34,0,.48),(-.56,0,.39),(-.61,0,.18)],.035,wood,h)
 return h
def carousel():
 base();rot=empty();cyl((0,0,1.74),.16,2.54,gold);canopy(2.78,1.38)
 horses=[]
 for j in range(5):
  a=TAU*j/5;p=empty((1.02*cos(a),1.02*sin(a),0),rot);p.rotation_euler.z=a+pi/2;rod((0,0,.48),(0,0,2.72),.036,gold,p);horses.append(horse(p,.85))
 def pose(t):
  turn=t/5;rot.rotation_euler.z=turn
  for j,h in enumerate(horses):h.location.z=.85+.19*sin(2*(turn+TAU*j/5))
 return pose
def ferris():
 base(1.35)
 for y in (-.25,.25):
  for x in (-.95,.95):rod((x,y,.46),(0,y,2.03),.09,wood)
  ring((0,y,2.05),1.36,.045,gold,rot=(pi/2,0,0))
 hub=empty((0,0,2.05));cyl((0,0,0),.21,.62,gold,hub).rotation_euler.x=pi/2
 cabs=[]
 for i in range(8):
  a=TAU*i/8
  for y in (-.25,.25):rod((0,y,0),(1.36*cos(a),y,1.36*sin(a)),.027,gold,hub)
  c=empty((1.36*cos(a),0,1.36*sin(a)),hub);cabs.append(c)
  rod((0,0,0),(0,0,-.17),.025,gold,c);box((0,0,-.31),(.42,.38,.28),red if i%2 else blue,c);box((0,0,-.16),(.49,.44,.055),gold,c);box((0,0,-.45),(.43,.4,.06),gold,c)
  for xx in (-.11,0,.11):sphere((xx,-.20,-.31),(.026,.016,.045),gold,c)
  for x in (-.18,.18):
   for y in (-.16,.16):rod((x,y,-.17),(x,y,-.37),.024,gold,c)
 def pose(t):
  turn=t/4;hub.rotation_euler.y=-turn
  for c in cabs:c.rotation_euler.y=turn
 return pose
def swings():
 base();cyl((0,0,1.63),.21,2.36,gold);rot=empty();canopy(2.83,1.35,rot)
 seats=[]
 for i in range(8):
  a=TAU*i/8;p=empty((1.18*cos(a),1.18*sin(a),2.75),rot);p.rotation_euler.z=a;seat=empty(p=p);seats.append(seat)
  for y in (-.13,.13):rod((0,y,0),(0,y,-1.03),.012,gold,seat)
  box((0,0,-1.04),(.32,.34,.08),red if i%2 else blue,seat);box((-.11,0,-.91),(.08,.33,.25),gold,seat);h=human(seat,(.02,0,-1.11),color=cream);h.scale=(.58,.58,.58)
 def pose(t):
  turn=t/4;rot.rotation_euler.z=turn
  for i,o in enumerate(seats):o.rotation_euler.y=-.33-.055*sin(3*(turn+TAU*i/8))
 return pose
def slide():
 base(1.35);cyl((0,0,1.86),.68,2.8,red,r2=.42)
 for i in range(12):
  a=TAU*i/12;rod((.68*cos(a),.68*sin(a),.49),(.42*cos(a),.42*sin(a),3.24),.055,cream)
 canopy(3.23,.7)
 def track(u):
  a=pi/2+TAU*2*u;return Vector((.92*cos(a),.92*sin(a),3.04-2.43*u))
 pts=[track(i/180) for i in range(181)]
 for sign in (-1,1):
  tube([(p.x*(1+sign*.19),p.y*(1+sign*.19),p.z+.05) for p in pts],.065,gold)
 # Broad continuous spiral slide mesh, with rails.
 verts=[];faces=[]
 for p in pts:
  for sign in (-1,1):verts.append((p.x*(1+sign*.19),p.y*(1+sign*.19),p.z))
 for i in range(len(pts)-1):faces.append((2*i,2*i+1,2*i+3,2*i+2))
 mesh=bpy.data.meshes.new('spiral slide');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('solid slide',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(red);o.modifiers.new('slide thickness','SOLIDIFY').thickness=.06
 rider=empty();h=human(rider,color=blue);h.scale=(.78,.78,.78);h.rotation_euler.x=-.65
 # Second rider begins at the top as the first exits behind the turret.
 def pose(t):
  u=(t/TAU)%1;p=track(u);rider.location=p;rider.rotation_euler.z=pi/2+TAU*2*u+pi
  # entrance and exit occluded inside the tower; rider does not vanish mid-slide.
  fade=min(1,u/.035,(1-u)/.035);rider.location.x*=.65+.35*fade;rider.location.y*=.65+.35*fade
 return pose
def jack():
 base(1.08);box((0,0,.99),(1.65,1.55,1.06),red);box((0,0,.99),(1.5,1.4,1.10),wood);box((0,-.746,.99),(1.42,.08,.96),red)
 for i in range(5):
  o=box((-.57+i*.28,-.80,1.0),(.20,.035,.20),gold if i%2 else blue);o.rotation_euler.y=pi/4
 for x in (-.81,.81):
  for y in (-.76,.76):rod((x,y,.5),(x,y,1.55),.06,gold)
 lid=empty((0,.76,1.55));box((0,-.76,0),(1.77,1.61,.15),gold,lid);box((0,-.76,.10),(1.62,1.48,.10),red,lid)
 # open box cavity, body below lip when retracted
 box((0,0,1.48),(1.35,1.25,.05),wood)
 h=empty((0,0,1.52));spring=empty((0,0,.5));tube([(.16*cos(i*TAU/18),.16*sin(i*TAU/18),i*.009) for i in range(91)],.037,gold,spring)
 sphere((0,0,1.03),(.32,.21,.29),blue,h);sphere((0,0,1.42),(.26,.23,.28),skin,h)
 for x in (-.10,.10):sphere((x,-.208,1.47),(.04,.035,.05),wood,h)
 sphere((0,-.23,1.36),(.065,.025,.035),red,h)
 for sign in (-1,1):
  tube([(0,0,1.62),(sign*.27,0,1.84),(sign*.44,0,1.68)],.12,red if sign<0 else blue,h);sphere((sign*.44,0,1.68),(.085,.085,.085),gold,h)
  rod((sign*.23,0,1.13),(sign*.51,-.05,1.33),.095,red,h);sphere((sign*.55,-.05,1.36),(.11,.1,.095),skin,h)
 def pose(t):
  u=t/TAU
  smooth=lambda q:(lambda x:x*x*(3-2*x))(max(0,min(1,q)))
  lidphase=smooth((u-.09)/.16)*(1-smooth((u-.79)/.17))
  f=smooth((u-.18)/.17)*(1-smooth((u-.60)/.22))
  lid.rotation_euler.x=-1.95*lidphase;h.location.z=-.53+1.60*f
  spring.location.z=.5+.98*f;spring.scale.z=.12+.35*f
 return pose
def giraffe():
 base(1.38);body=empty((0,0,1.45));sphere((0,0,0),(.60,.22,.25),gold,body)
 rod((.34,0,.08),(.52,0,1.12),.14,gold,body,.095);sphere((.61,0,1.16),(.28,.13,.14),gold,body)
 sphere((.80,0,1.13),(.13,.11,.095),gold,body)
 for y in (-.15,.15):sphere((.55,y,1.25),(.095,.06,.065),gold,body)
 for j in range(7):sphere((.33+j*.025,-.11,.23+j*.105),(.055,.018,.052),wood,body)
 for y in (-.08,.08):
  rod((.55,y,1.23),(.55,y,1.46),.035,wood,body);sphere((.55,y,1.46),(.054,.054,.054),gold,body)
  sphere((.71,y*1.55,1.21),(.036,.023,.035),wood,body)
 for x,y,z in [(-.36,-.18,.09),(-.12,-.22,.02),(.16,-.20,.11),(.42,-.13,.2),(.49,-.10,.49),(.51,-.09,.79),(-.3,.18,.1),(.13,.2,-.02)]:
  sphere((x,y,z),(.11,.035,.10),wood,body)
 legs=[]
 for x in (-.36,.37):
  for y in (-.14,.14):
   hip=empty((x,y,-.08),body);rod((0,0,0),(0,0,-.47),.058,gold,hip);knee=empty((0,0,-.47),hip);rod((0,0,0),(0,0,-.40),.043,gold,knee);box((.03,0,-.4),(.15,.12,.10),wood,knee);legs.append((hip,knee))
 tail=empty((-.55,0,.03),body);tube([(0,0,0),(-.19,0,-.18),(-.24,0,-.43)],.033,gold,tail);sphere((-.24,0,-.43),(.05,.05,.12),wood,tail)
 def pose(t):
  # mechanical oval walking orbit, facing actual tangent
  body.location=(.64*cos(t),.42*sin(t),1.46+.035*cos(4*t));body.rotation_euler.z=math.atan2(.42*cos(t),-.64*sin(t))
  for i,(hip,knee) in enumerate(legs):
   a=4*t+pi*(i in (1,2));hip.rotation_euler.y=.43*sin(a);knee.rotation_euler.y=.50*max(0,-cos(a))
  tail.rotation_euler.x=.15*sin(3*t)
 return pose
def stage():
 base(1.45);box((0,.58,1.69),(2.62,.10,2.33),wood);box((0,.48,1.7),(2.46,.1,2.08),blue)
 for x in (-1.28,1.28):
  rod((x,-.25,.48),(x,-.25,2.84),.095,gold);sphere((x,-.25,2.84),(.13,.13,.13),gold)
 box((0,-.15,2.83),(2.8,.55,.18),gold)
 for j in range(19):sphere((-1.27+j*.14,-.45,2.86),(.047,.025,.038),gold)
 for xx in (-1.16,1.16):
  for j in range(5):sphere((xx,-.27,.65+j*.39),(.075,.075,.075),gold)
 for i in range(9):
  x=-1.25+i*.3125;sphere((x,-.45,2.68),(.21,.09,.22),red)
 dancers=[]
 for j in (-1,1):
  p=empty((j*.58,-.24,.56));d=human(p,dress=True,color=cream if j<0 else blue);d.scale=(1.37,1.37,1.37);dancers.append(p)
 def pose(t):
  for i,o in enumerate(dancers):o.rotation_euler.z=t*(1 if i==0 else -1);o.location.y=-.24+.10*sin(t+i*pi)
 return pose
def organ():
 base(1.25);box((0,0,1.44),(1.95,.85,1.85),red);box((0,-.46,1.47),(1.78,.08,1.61),wood)
 for i in range(11):
  x=-.72+i*.144;h=1.18-.065*abs(i-5);rod((x,-.54,.99),(x,-.54,.99+h),.053,gold)
 box((0,-.5,.91),(1.79,.14,.18),blue)
 for j in range(11):sphere((-.72+j*.144,-.58,.91),(.034,.018,.044),gold);box((0,-.5,2.41),(1.95,.17,.17),gold)
 for x in (-.98,.98):rod((x,-.48,.63),(x,-.48,2.43),.055,gold)
 for x in (-.66,.66):
  ring((x,-.49,.55),.23,.035,gold,rot=(pi/2,0,0))
  for i in range(6):a=i*TAU/6;rod((x,-.49,.55),(x+.22*cos(a),-.49,.55+.22*sin(a)),.023,gold)
 crank=empty((1.00,-.02,1.35));rod((0,0,0),(.28,0,0),.045,gold,crank);rod((.28,0,0),(.28,0,.45),.052,gold,crank);rod((.28,0,.45),(.55,0,.45),.085,wood,crank)
 def pose(t):crank.rotation_euler.x=t
 return pose
def tightrope():
 base(1.48)
 for x in (-1.27,1.27):rod((x,0,.48),(x,0,1.18),.055,gold);sphere((x,0,1.18),(.095,.095,.11),gold)
 tube([(x/40*1.27,0,1.18-.14*(1-(x/40)**2)) for x in range(-40,41)],.019,gold)
 rider=empty();wheel=empty((0,0,.29),rider);ring((0,0,0),.27,.035,wood,wheel,(pi/2,0,0))
 for i in range(12):
  a=TAU*i/12;rod((0,0,0),(.25*cos(a),0,.25*sin(a)),.013,gold,wheel)
 rod((0,0,.3),(0,0,.75),.037,gold,rider);h=human(rider,(0,0,.58),color=red);h.scale=(.86,.86,.86);h.rotation_euler.z=pi/2
 rod((-.73,-.05,1.14),(.73,-.05,1.14),.023,gold,rider)
 def pose(t):
  x=.97*sin(t);rider.location=(x,0,1.18-.14*(1-(x/1.27)**2));rider.rotation_euler.y=.08*cos(t);wheel.rotation_euler.y=x/.27
 return pose
builders={1:carousel,2:ferris,3:swings,4:slide,7:jack,8:giraffe,11:stage,12:organ,13:tightrope}
def setup(rank):
 global gold,wood,red,blue,cream,skin,s
 bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.10;s.cycles.adaptive_min_samples=8;s.cycles.use_denoising=False;s.cycles.max_bounces=4;s.render.resolution_x=s.render.resolution_y=256;s.render.resolution_percentage=100;s.render.film_transparent=True
 s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='AgX';s.view_settings.exposure=-.4;s.view_settings.look='AgX - Medium High Contrast'
 gold=mat('antique brass',(.56,.281,.061),.84,.31);wood=mat('dark mahogany',(.095,.022,.008),.12);red=mat('lacquer crimson',(.37,.015,.009),.18);blue=mat('aged teal enamel',(.017,.105,.145),.15);cream=mat('hand painted ivory',(.75,.58,.31),.07);skin=mat('painted porcelain',(.65,.35,.18),.01)
 s.world=bpy.data.worlds.new('studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.45,.40,.35,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.65
 pose=builders[rank]()
 target=Vector((0,0,1.87 if rank in (1,2,3,4) else 1.87 if rank==7 else 1.45 if rank in (8,11) else 1.42))
 pos=target+Vector((3.1,-8.5,3.1 if rank in (1,3,4,8) else 1.9))
 bpy.ops.object.camera_add(location=pos);c=bpy.context.object;c.rotation_euler=(target-pos).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=4.65 if rank in (1,2,3,4) else 5.15 if rank==7 else 4.25 if rank==8 else 3.70;s.camera=c
 for loc,power,size in [((4,-5,7),1700,5),((-4,-2,4),1100,4),((0,4,6),2000,3)]:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(target-o.location).to_track_quat('-Z','Y').to_euler()
 return pose
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
ranks=[int(x) for x in args[0].split(',')] if args else list(builders)
count=int(args[1]) if len(args)>1 else 48
for rank in ranks:
 pose=setup(rank);dest=os.path.join(ROOT,str(rank));os.makedirs(dest,exist_ok=True)
 for i in range(count):
  pose(TAU*i/count);s.render.filepath=os.path.join(dest,f'{i:03}.png');bpy.ops.render.render(write_still=True)
 print('DONE',rank,count,flush=True)
