"""Original evening studio. Blender -b -t 6 -P tools/studio.py -- preview|night|day|model"""
import bpy, math, random, os, sys, json
from math import sin, cos, pi, radians as rad
from mathutils import Vector as V, Matrix, Euler
from pathlib import Path
root=Path(__file__).resolve().parent.parent
os.chdir(root)
mode=sys.argv[-1]
day=mode.startswith('day')
random.seed(312)
R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
try:
 prefs.compute_device_type='OPTIX'
 prefs.get_devices()
 for d in prefs.devices:
  d.use=d.type=='OPTIX'
 if any(d.use for d in prefs.devices):sc.cycles.device='GPU'
except: pass
sc.cycles.samples=6 if 'preview' in mode else 34
sc.cycles.max_bounces=5
sc.cycles.use_denoising=True
sc.cycles.sample_clamp_indirect=4
sc.render.resolution_x=1500 if 'preview' in mode else 3000
sc.render.resolution_y=sc.render.resolution_x*2//3
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.film_transparent=False
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
w=bpy.data.worlds.new('Window')
sc.world=w
w.use_nodes=True
bg=w.node_tree.nodes.get('Background')
env=w.node_tree.nodes.new('ShaderNodeTexEnvironment')
env.image=bpy.data.images.load(str(root/'art/maps/brown_photostudio_02_1k.hdr'))
w.node_tree.links.new(env.outputs[0],bg.inputs[0])
bg.inputs[1].default_value=.62 if day else .14
def col(h):return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4])+(1,)
def material(name,h,rough=.48,metal=0,emit=0,tex='',scale=(1,1,1),bump=0):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 nt=m.node_tree;n=nt.nodes;link=nt.links.new
 p=n.get('Principled BSDF')
 p.inputs['Base Color'].default_value=col(h)
 m.diffuse_color=col(h)
 p.inputs['Metallic'].default_value=metal
 p.inputs['Roughness'].default_value=rough
 p.inputs['Emission Color'].default_value=col(h)
 p.inputs['Emission Strength'].default_value=emit
 def texnode(image):
  f=n.new('ShaderNodeTexImage')
  f.image=bpy.data.images.load(str(root/'art'/image),check_existing=True)
  return f
 if tex.endswith('.png'):
  im=texnode(tex)
  if not emit:link(im.outputs[0],p.inputs['Base Color'])
  else:link(im.outputs[0],p.inputs['Emission Color'])
 elif tex or bump:
  tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeVectorMath');mp.operation='MULTIPLY'
  link(tc.outputs['Object'],mp.inputs[0]);mp.inputs[1].default_value=scale
  if tex:
   im=texnode('maps/'+tex+'_diff_1k.jpg')
   im.projection='BOX';im.projection_blend=.15;link(mp.outputs[0],im.inputs[0])
   mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
   link(im.outputs[0],mix.inputs[1]);mix.inputs[2].default_value=col(h);link(mix.outputs[0],p.inputs['Base Color'])
  if bump:
   a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=460
   link(mp.outputs[0],a.inputs[0])
   b=n.new('ShaderNodeBump');b.inputs[0].default_value=bump;b.inputs['Distance'].default_value=.0004
   link(a.outputs[0],b.inputs['Height'])
   if tex:
    d=texnode('maps/'+tex+'_nor_gl_1k.jpg');d.image.colorspace_settings.name='Non-Color';d.projection='BOX';d.projection_blend=.3
    link(mp.outputs[0],d.inputs[0]);link(d.outputs[0],b.inputs['Height'])
   link(b.outputs[0],p.inputs['Normal'])
 return m
black=material('Anodised black','171921',.33,.73,bump=.12)
dark=material('Acrylonitrile','191a1d',.36,bump=.14)
iron=material('Steel','353842',.29,.78,bump=.08)
alu=material('Aluminium','97969a',.31,.81,bump=.08)
gold=material('Brass','d2975c',.28,.8)
white=material('Bone','eee4d4',.4,bump=.15)
paper=material('Sketch paper','ffefd0',.69,bump=.2)
wood=material('Oiled walnut','a98567',.42,0,0,'oak_veneer_01',(.82,.46,1),.31)
oak=material('Red oak','bc906a',.4,0,0,'fine_grained_wood',(.7,2,1),.26)
wall=material('Limewash','848587',.83,0,0,'clay_plaster',(.6,.6,.6),.58)
felt=material('Felt','686773',.83,0,0,'rough_linen',(4,4,4),.52)
leather=material('Hide','525562',.55,0,0,'brown_leather',(3,3,3),.28)
led=material('Amber diode','ff8f3a',.25,0,1 if day else 12)
light=material('Filament','ffad57',.27,0,1 if day else 28)
mint=material('Online','57ffb7',.25,0,3.4)
rust=material('Persimmon','f66c33',.49)
group='room'
base=Matrix.Identity(4)
def origin(pos=(0,0,0),angle=0,rx=0):
 global base
 base=Matrix.Translation(pos)@Matrix.Rotation(rad(angle),4,'Z')@Matrix.Rotation(rad(rx),4,'X')
def obj(data,pos,rot=(0,0,0),mat=None,bevel=0):
 o=bpy.data.objects.new(group,data)
 sc.collection.objects.link(o)
 o.matrix_world=base@Matrix.Translation(pos)@Euler([rad(a) for a in rot]).to_matrix().to_4x4()
 if mat:o.data.materials.append(mat)
 if bevel:
  b=o.modifiers.new('Soft edge','BEVEL');b.width=bevel;b.segments=4;b.harden_normals=True;b.limit_method='ANGLE'
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def mesh(pos,verts,faces,mat,bev=0,rot=(0,0,0),smooth=False,uv=None):
 me=bpy.data.meshes.new(group);me.from_pydata(verts,[],faces)
 if smooth:
  for f in me.polygons:f.use_smooth=True
 if uv:
  uvmap=me.uv_layers.new()
  for i,loop in enumerate(me.loops):uvmap.data[i].uv=uv[loop.vertex_index]
 return obj(me,pos,rot,mat,bev)
def box(pos,size,mat=dark,bev=.001,rot=(0,0,0)):
 x,y,z=[i/2 for i in size]
 return mesh(pos,[(a*x,b*y,c*z) for c in (-1,1) for b in (-1,1) for a in (-1,1)],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],mat,min(bev,x*.98,y*.98,z*.98),rot)
def face(pos,size,mat,rot=(0,0,0),radius=0):
 x,z=[a/2 for a in size];r=radius
 v=[(a*x,0,b*z) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 if r:v=[(a*(x-r)+cos(pi*.5*(i+j/8))*r,0,b*(z-r)+sin(pi*.5*(i+j/8))*r) for i,(a,b) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for j in range(9)]
 return mesh(pos,v,[list(range(len(v)))],mat,0,rot,False,[(a/x/2+.5,b/z/2+.5) for a,_,b in v])
def lathe(pos,profile,m,rot=(0,0,0),n=48):
 v=[];f=[]
 for j,(r,h) in enumerate(profile):
  for i in range(n):
   t=i*2*pi/n;v.append((r*cos(t),r*sin(t),h));a=j*n+i;b=j*n+(i+1)%n
   if j:f.append((a-n,b-n,b,a))
 return mesh(pos,v,f,m,0,rot,True)
def cyl(pos,r,h,m=dark,rot=(0,0,0),b=.0007,n=40):
 z=h/2;b=min(b,.44*h,r*.35)
 return lathe(pos,[(0,-z),(r-b,-z),(r,-z+b),(r,z-b),(r-b,z),(0,z)],m,rot,n)
def wire(pts,r,m,smooth=True):
 cu=bpy.data.curves.new('Cable','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=2;cu.resolution_u=8;cu.use_fill_caps=True
 sp=cu.splines.new('BEZIER' if smooth else 'POLY')
 arr=sp.bezier_points if smooth else sp.points;arr.add(len(pts)-1)
 for p,pt in zip(arr,pts):
  if smooth:p.co=pt;p.handle_left_type=p.handle_right_type='AUTO'
  else:p.co=(*pt,1)
 return obj(cu,(0,0,0),mat=m)
def glyph(s,pos,size,mat=white,rot=(90,0,0),font='consola'):
 cu=bpy.data.curves.new('Label','FONT')
 cu.body=s;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=size
 path=Path('C:/Windows/Fonts/'+font+'.ttf')
 if path.exists():cu.font=bpy.data.fonts.load(str(path),check_existing=True)
 return obj(cu,pos,rot,mat)
def lamp(pos,targ,power,color,size,height=None):
 d=bpy.data.lights.new('Softbox','AREA')
 d.energy=power;d.color=col(color)[:3];d.shape='DISK' if not height else 'RECTANGLE';d.size=size
 if height:d.size_y=height
 o=obj(d,pos);o.rotation_euler=(V(targ)-V(pos)).to_track_quat('-Z','Y').to_euler()
 return o
# Camera and set
cd=bpy.data.cameras.new('Studio')
cam=obj(cd,(0,-1.62,.64));cam.rotation_euler=(V((0,0,.209))-cam.location).to_track_quat('-Z','Y').to_euler()
cd.lens=36/1.36;cd.clip_start=.015;sc.camera=cam
box((0,-.135,-.032),(2.45,.988,.064),wood,.008)
box((0,-.102,-.079),(2.29,.88,.04),dark,.004)
for i in (-1,1):box((i*.85,-.11,-.41),(.07,.8,.68),black)
box((0,0,-.81),(6,7,.05),oak)
box((.91,.57,.62),(2.48,.1,3),wall)
box((1.38,0,.6),(.1,6,3),wall)
box((-.95,.53,-.308),(1.31,.08,.66),wall)
box((-1.01,.51,.021),(1.4,.188,.037),oak,.004)
for x in [-1.23,-.86,-.33]:
 box((x,.526,.84),(.042,.108,1.69),black,.003)
 box((x,.466,.84),(.018,.013,1.69),iron)
for z in [.064,.81]:
 box((-.96,.515,z),(1.3,.09,.044),black,.004)
scenery=material('Dhaka','050509',.9,0,2.25 if day else 1.47,'day.png' if day else 'night.png')
sky=face((-1.59,2.35,.12),(2.65,2.65),scenery)
sky.visible_shadow=False
for i in range(30):
 box((-.288+i*.032,.5,.61),(.022,.027,1.6),oak,.0015)
# Shelf with underlighting
box((.40,.434,.848),(1.38,.17,.029),wood,.003)
box((.38,.418,.830),(1.31,.013,.006),led,.002)
lamp((.337,.393,.823),(.337,.51,.546),.6 if day else 5.5,'ffac54',1.19,.022)
lamp((-.77,.34,.66),(-.04,-.26,.19),44 if day else 6,'e1eeff' if day else '82aaff',.86,.94)
lamp((-.66,-.87,1.09),(.08,-.08,.2),19 if day else 3,'f6f6ff' if day else '99aaff',1.5)
lamp((.79,-.98,.82),(0,0,.2),12 if day else 5,'ffd8b1',1.15)
if day:
 sun=bpy.data.lights.new('Sunlight','SUN');sun.energy=4;sun.color=col('ffe0ac')[:3];sun.angle=.12
 obj(sun,(0,0,1)).rotation_euler=V((.85,-.62,-.71)).to_track_quat('-Z','Y').to_euler()
# Monitor
group='display'
origin((0,-.068,0))
base=base@Matrix.Diagonal((1.04,1,1.04,1))
box((0,.178,.014),(.272,.185,.018),black,.006)
box((0,.234,.183),(.074,.045,.332),iron,.01)
box((0,.180,.352),(.892,.038,.458),black,.007)
box((0,.159,.352),(.889,.009,.455),dark,.003)
screen=material('Wallpaper','040406',.25,.12,1.15 if day else .86,'desktop.png')
group='screen'
face((0,.154,.354),(.872,.436),screen,radius=.004)
group='display'
cyl((.408,.1539,.129),.0015,.001,mint,(90,0,0))
lamp((0,.139,.321),(0,-.5,.02),.9,'aabdff',.8,.35)
lamp((0,.273,.31),(0,.51,.4),.6 if day else 12,'ff8642',.79,.31)
origin()
group='desk'
# Laptop
origin((-.534,-.086,0),19)
box((0,-.109,.009),(.371,.239,.016),alu,.007)
box((0,-.077,.017),(.32,.116,.002),dark)
for j in range(6):
 for i in range(17 if j<5 else 11):
  x=(i-8)*.0186 if j<5 else (i-5)*.0285
  if j==5 and abs(i-5)<2 and i!=5:continue
  box((x,-.032-j*.018,.019),(.086 if j==5 and i==5 else .0167 if j<5 else .026,.016,.0035),black,.0014)
  if j<5 and j>0:glyph(chr(65+(13*j+i)%26),(x,-.032-j*.018,.0211),.0055,paper,(0,0,0))
box((0,-.180,.017),(.148,.078,.001),iron)
box((0,-.18,.0176),(.147,.077,.001),alu)
for x in [-.17,.17]:
 box((x,-.077,.0174),(.011,.113,.001),felt)
box((0,.017,.135),(.372,.012,.244),alu,.005,(-9,0,0))
box((0,.0115,.136),(.37,.005,.241),black,.002,(-9,0,0))
group='editor'
face((0,.0082,.139),(.354,.221),material('Editor','06070b',.3,0,.89,'editor.png'),(-9,0,0),.004)
group='desk'
cyl((0,0,.018),.006,.35,black,(0,90,0))
origin()
# Desk mat
group='room'
box((0,-.302,.003),(.802,.381,.006),felt,.003)
group='phone'
# phone stand
origin((.344,-.120,0),-16)
box((0,0,.009),(.098,.1,.01),black,.005)
box((0,.023,.054),(.07,.026,.08),iron,.004,(-16,0,0))
box((0,0,.100),(.085,.015,.176),alu,.007,(-14,0,0))
box((0,-.002,.1),(.084,.014,.174),black,.006,(-14,0,0))
face((0,-.0098,.1025),(.078,.163),material('SyncAura','010101',.19,0,.89,'phone.png'),(-14,0,0),.007)
origin()
group='server'
# Server
origin((.623,.155,0),-14)
for j in range(3):
 z=.043+j*.084
 box((0,0,z),(.207,.222,.079),iron,.007)
 box((0,-.112,z),(.199,.009,.068),black,.004)
 for k in range(26):
  box((-.084+k*.0047,-.117,z),(.0026,.002,.043),iron,.0003)
 for k in range(4):
  cyl((.055+k*.009,-.119,z+.016),.002,.001,led if k==3 else mint,(90,0,0),n=12)
 for k in range(2):
  box((.059+k*.019,-.117,z-.012),(.016,.003,.011),alu)
  box((.059+k*.019,-.119,z-.012),(.014,.001,.009),dark)
origin()
group='notes'
# Notebook with pen
origin((.53,-.34,0),-14)
box((0,0,.016),(.186,.245,.022),paper,.004)
for z in [.003,.029]:box((0,0,z),(.194,.25,.0055),leather,.002)
box((-.094,0,.016),(.008,.248,.029),leather,.003)
box((.069,0,.032),(.009,.25,.002),black)
glyph('FIELD NOTES',(-.009,.024,.032),.015,gold,(0,0,0))
for t in [-.006,.052]:box((-.009,t,.032),(.108,.001,.0006),gold)
cyl((.026,-.051,.038),.006,.15,black,(90,0,62))
for i in [-1,1]:cyl((.026-.062*i,-.051+.033*i,.038),.0061,.003,gold,(90,0,62))
origin()

# Keyboard
group='keyboard'
origin((-.019,-.323,.006))
box((0,0,.017),(.379,.153,.028),alu,.007)
box((0,0,.03),(.375,.148,.009),black,.004)
rows=['Esc 1 2 3 4 5 6 7 8 9 0 - + Del','Tab Q W E R T Y U I O P [ ] \\','Cap A S D F G H J K L ; " Enter','Shift Z X C V B N M , . / Shift','Ctrl Fn Alt Space Alt < v >']
weights={'Cap':1.6,'Tab':1.45,'Del':1.8,'Shift':1.92,'Space':6,'Enter':2.1,'Fn':1.1,'Ctrl':1.33,'Alt':1.45}
for j,row in enumerate(rows):
 keys=row.split();u=.359/sum(weights.get(k,1) for k in keys)
 x=-.1795
 for k in keys:
  width=u*weights.get(k,1);x+=width/2;y=.054-j*.027
  mod=len(k)>1 and k!='Space'
  color=rust if k in ['Esc','Enter'] else iron if mod or k in '<v>' else white
  box((x,y,.042),(width-.002,.024,.022),color,.003)
  if k!='Space':glyph(k,(x,y,.0531),.008 if mod else .0115,white if color!=white else black,(0,0,0),'consolab')
  x+=width/2
origin()
wire([(0,-.244,.018),(0,-.21,.009),(-.113,-.137,.01),(-.177,.033,.005),(-.115,.38,.002)],.002,dark)
# Mouse
group='desk'
origin((.246,-.302,.006),-9)
mouse=lathe((0,0,0),[(0,0),(.028,.002),(.034,.007),(.035,.018),(.032,.029),(.025,.038),(.011,.043),(0,.044)],dark)
mouse.scale.y=1.79
box((0,.03,.038),(.002,.05,.01),black)
cyl((0,.022,.043),.008,.006,iron,(0,90,0))
origin()
# Coffee
group='cup'
origin((-.318,-.428,.006),10)
ceramic=material('Speckle glaze','eee2cc',.21,0,bump=.37)
cyl((0,0,.003),.078,.005,leather,n=64)
lathe((0,0,0),[(0,.006),(.042,.006),(.047,.008),(.05,.017),(.053,.115),(.052,.118),(.049,.118),(.048,.115),(.045,.012),(0,.012)],ceramic,n=80)
wire([(-.047,0,.091),(-.081,0,.097),(-.091,0,.071),(-.074,0,.039),(-.047,0,.035)],.0073,ceramic)
cyl((0,0,.099),.048,.002,material('Espresso','26130b',.14))
glyph('</>',(0,-.052,.064),.024,black)
origin()
# Board & mementoes
group='room'
box((.757,.452,.551),(.648,.082,.434),wood,.009)
box((.757,.408,.551),(.625,.017,.411),felt,.003)
for i,(x,z,w,ang,file) in enumerate([(.567,.619,.161,-5,'memo0'),(.769,.624,.131,5,'memo1'),(.913,.496,.149,-10,'memo2'),(.696,.459,.103,5,'memo3'),(.948,.651,.137,7,'print'),(.54,.461,.129,-7,'night')]):
 h=w*(1.17 if i==4 else .84)
 origin((x,.39-i*.002,z))
 face((0,0,0),(w,h),material(file,'ffffff',.67,tex=file+'.png'),(0,ang,0))
 if i>=4:box((0,.002,0),(w+.014,.003,h+.023),paper,.001,(0,ang,0))
 cyl((0,-.002,h*.47),.0058,.009,gold if i%2 else rust,(90,0,0))
origin()
# Architect's lamp
group='lamp'
cyl((.883,.052,.014),.101,.028,black)
for x1,z1,x2,z2 in [(.886,.026,.959,.378),(.959,.378,.776,.540)]:
 for offs in [-.01,.01]:
  wire([(x1+offs,.053,z1),(x2+offs,.053,z2)],.0067,black,False)
 for x,z in [(x1,z1),(x2,z2)]:
  cyl((x,.053,z),.023,.041,black,(90,0,0))
  cyl((x,.031,z),.009,.004,gold,(90,0,0))
wire([(.876,.051,.01),(.953,.091,.26),(.95,.076,.399),(.766,.07,.556),(.754,.04,.518)],.002,dark)
origin((.738,.019,.494),-21,-19)
shade=lathe((0,0,0),[(.109,-.1),(.112,-.098),(.111,-.093),(.098,-.046),(.057,.01),(.032,.029),(.031,.071),(.029,.075),(0,.075)],black,(0,29,0),72)
lathe((0,0,0),[(.108,-.098),(.086,-.05),(.045,.002),(0,.024)],light,(0,29,0))
cyl((0,0,0),.04,.014,gold,(0,29,0))
origin()
lamp((.66,-.03,.37),(.492,-.248,0),.24 if day else 5.2,'ffb361',.162)
lamp((.661,.072,.414),(.791,.41,.46),.1 if day else 1.05,'ffb158',.299)

# Headphones resting left of laptop
group='headphones'
origin((-.623,-.409,.004),-22)
for i in [-1,1]:
 for z in [.032,.048]:
  wire([(i*.095*cos(t*pi/24),.116*sin(t*pi/24),z) for t in range(13)],.006,iron)
 wire([(i*.095,0,.041),(i*.097,-.039,.042),(i*.082,-.057,.044)],.008,black)
 cyl((i*.07,-.052,.051),.052,.038,black,(0,90,0),.008,56)
 cyl((i*.091,-.052,.051),.044,.009,iron,(0,90,0),.004,52)
 cyl((i*.097,-.052,.051),.035,.004,black,(0,90,0),.002,48)
 lathe((i*.039,-.052,.051),[(.021,.012),(.022,.016),(.04,.016),(.048,.013),(.05,.005),(.05,-.006),(.047,-.012),(.043,-.016),(.026,-.016),(.021,-.012),(.021,.012)],leather,(0,90,0),48)
wire([(.095*cos(t*pi/24),.116*sin(t*pi/24),.041) for t in range(3,22)],.017,leather)
origin()
# Pottery and foliage
group='greenery'
greens=[material('Pothos',c,.36,bump=.13) for c in ['5c852a','285125','2a4b1e','355e23','639436','4a7421']]
def leaf(start,d,w,a,m):
 v=[];f=[]
 for j in range(11):
  t=j/10
  c=V(start)+V(d)*t+V((0,0,sin(t*pi)*w*.61))
  for i in range(5):
   u=i/2-1
   h=w*pow(max(.0001,sin(t*pi)),.66)*(.84+.2*cos(t*pi))
   v.append(c+V((-sin(a)*h*u,cos(a)*h*u,h*(abs(u)*.26-u*u*.48+u*.16*cos(a*4)))))
   k=j*5+i
   if j*i:f.append((k-6,k-5,k,k-1))
 mesh((0,0,0),v,f,m,0,smooth=True)
def plant(pos,r,m,count):
 origin(pos)
 lathe((0,0,0),[(0,0),(r*.78,0),(r*.84,.008),(r,r*1.49),(.99*r,1.53*r),(.92*r,1.53*r),(.88*r,1.26*r),(0,1.23*r)],m)
 cyl((0,0,1.42*r),.94*r,.008,leather)
 for i in range(count):
  a=i*2.395
  q=i/count
  b=q*r*1.6
  start=(cos(a)*b,sin(a)*b,(1.9+(1-q)*1.84+R(-.26,.24))*r)
  wire([(0,0,1.32*r),(cos(a)*b*.32,sin(a)*b*.32,(1.84+(1-q)*.88)*r),start],r*.016,greens[1])
  length=r*R(.89,1.75)
  leaf(start,(length*cos(a),length*sin(a),(.86-1.7*q)*r),r*R(.22,.57),a,random.choice(greens))
 origin()
plant((-.852,.061,0),.091,ceramic,36)
plant((.856,.238,0),.071,iron,28)
plant((.245,.012,0),.037,ceramic,26)
group='room'
plant((-.159,.436,.86),.092,white,30)
for i in range(7):
 x0=R(-.243,-.11)
 x=x0;pts=[(x0,.389,.906),(x,.331,.866)]
 for j in range(random.randint(4,13)):
  x+=R(-.017,.018)
  pt=(x,.323+.011*sin(j),.857-j*.026)
  pts.append(pt);k=1 if j%2 else -1
  leaf(pt,(R(.02,.055)*k,-.023,R(-.043,-.021)),R(.015,.029),R(-.85,.85),random.choice(greens))
 wire(pts,.002,greens[3])
origin()
# Stacked books under window
group='room'
bookm=[material('Cover',c,.68,bump=.27) for c in ['374953','bb6939','c3ac84','262935','383e30']]
def book(pos,w,h,d,a,t,m):
 origin(pos,a)
 box((0,0,h/2),(w-.004,d-.009,h*.88),paper,.002)
 for z in [.002,h-.002]:
  box((0,0,z),(w,d,.004),m)
 box((0,-d/2,h/2),(w,.006,h),m,.002)
 glyph(t,(0,-d/2-.0032,h/2),h*.44,paper if m!=bookm[2] else black)
 origin()
book((-.582,.23,0),.242,.044,.182,-2,'DESIGNING DATA-INTENSIVE APPLICATIONS',bookm[0])
book((-.582,.23,.044),.215,.037,.146,4,'C L E A N   C O D E',bookm[2])
book((-.578,.23,.081),.23,.039,.148,2,'THE PRAGMATIC PROGRAMMER',bookm[1])
for j in range(15):
 h=R(.135,.26)
 box((.05+j*.026,.413,.862+h/2),(.024,.129,h),random.choice(bookm))
 for z in [.883,.892]:
  box((.05+j*.026,.348,z),(.021,.001,.002),gold)
# details
group='desk'
wire([(-.727,-.168,.015),(-.754,-.11,.015),(-.724,.009,.008),(-.548,.074,.005),(-.384,.33,.003)],.003,dark)
for i in range(3):
 wire([(.572+i*.037,.21,.178),(.556+i*.037,.328,.119),(.443,.299,.01),(.243,.275,.009),(.206,.38,-.05)],.003,black)
origin()
lamp((-.73,-.672,.362),(-.592,-.305,.128),2 if day else 1.16,'fbd4a9',.441)
lamp((.512,-.604,.576),(.3,.024,0),1.75 if day else .91,'ffd8a7',.386)

lamp((0,.27,.582),(0,.492,.483),.055 if day else 4.26,'ff8f48',.86,.115)
lamp((0,.297,.09),(0,.504,.071),.1 if day else 5.07,'ff9844',1.32,.067)
lamp((-.097,.043,.147),(-.09,-.188,.002),.11 if day else .78,'ffc17a',.686,.04)
lamp((-.825,-.33,.46),(-.85,.07,.32),1.16 if day else .62,'ffdcaf',.295)

if mode=='model':
 # Combine by object. World space vertex coordinates drive the two camera projections.
 for o in list(sc.objects):
  for md in o.modifiers:
   if md.type=='BEVEL':md.segments=2 if md.width>=.002 else 1
  if o.type=='CURVE':o.data.bevel_resolution=1
 bpy.context.view_layer.update()
 deps=bpy.context.evaluated_depsgraph_get()
 groups={}
 for o in list(sc.objects):
  if o.type not in ('MESH','CURVE','FONT'):continue
  if o.type=='FONT':continue
  geo=bpy.data.meshes.new_from_object(o.evaluated_get(deps))
  geo.transform(o.matrix_world)
  geo.materials.clear()
  part=bpy.data.objects.new('part',geo)
  sc.collection.objects.link(part)
  groups.setdefault(o.name.split('.')[0],[]).append(part)
 bpy.ops.object.select_all(action='DESELECT')
 output=[]
 for name,pieces in groups.items():
  for o in pieces:o.select_set(True)
  bpy.context.view_layer.objects.active=pieces[0];bpy.ops.object.join()
  o=pieces[0];o.name='mesh_'+name
  output.append(o);o.select_set(False)
 for o in output:o.select_set(True)
 bpy.ops.export_scene.gltf(filepath=str(root/'render/studio.glb'),use_selection=True,export_materials='NONE',export_texcoords=False,export_normals=False,export_yup=True)
else:
 sc.render.filepath=str(root/'render'/(mode+'.png'))
 bpy.ops.render.render(write_still=True)
 if mode in ('night','day'):
  for o in sc.objects:
   if o.type in ('MESH','FONT','CURVE') and o.name.split('.')[0]!='room':o.visible_camera=False
  sc.cycles.samples=14
  sc.render.resolution_percentage=60
  sc.render.filepath=str(root/'render'/(mode+'-back.png'))
  bpy.ops.render.render(write_still=True)
