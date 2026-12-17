import bpy, math, random, os
from mathutils import Vector

# CGI LAB / isolated perfume advertisement proof of concept.
# Blender Cycles CPU render. No production assets or project settings are touched.
random.seed(8)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for d in bpy.data.materials: bpy.data.materials.remove(d)

def mat(name, color, metallic=0.0, rough=.35, transmission=0.0, ior=1.45):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=metallic
    p.inputs['Roughness'].default_value=rough
    trans_input=p.inputs.get('Transmission Weight') or p.inputs.get('Transmission')
    if trans_input is not None: trans_input.default_value=transmission
    ior_input=p.inputs.get('IOR')
    if ior_input is not None: ior_input.default_value=ior
    return m

glass=mat('Optical crystal glass',(0.78,.9,1.0),0,.025,1.0,1.46)
liquid=mat('Amber perfume',(0.55,.16,.025),.05,.12,.58,1.34)
gold=mat('Brushed champagne gold',(.72,.43,.13),.82,.22)
black=mat('Piano black lacquer',(.008,.012,.018),.28,.13)
labelmat=mat('Soft black label',(.012,.018,.023),.12,.28)
floor_mat=mat('Black satin stage',(.012,.018,.026),.32,.2)

def cube(name, loc, scale, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b=o.modifiers.new('Precision rounded edges','BEVEL'); b.width=bevel; b.segments=8
        n=o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    if material:o.data.materials.append(material)
    return o

def cyl(name, loc, radius, depth, material, vertices=96, bevel=.02):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    o=bpy.context.object; o.name=name
    if material:o.data.materials.append(material)
    if bevel:
        b=o.modifiers.new('Machined edge','BEVEL'); b.width=bevel; b.segments=4
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return o

def text_obj(body, loc, size, material, extrude=.001):
    cu=bpy.data.curves.new('Engraved lettering','FONT'); cu.body=body; cu.size=size
    cu.extrude=extrude; cu.bevel_depth=.0008; cu.bevel_resolution=2
    ob=bpy.data.objects.new(body,cu); bpy.context.collection.objects.link(ob)
    ob.location=loc; ob.rotation_euler=(math.radians(90),0,0); ob.data.materials.append(material)
    return ob

# Seamless dark cyclorama and reflective product pedestal.
cube('Infinite dark backdrop',(0,3,5),(200,.2,200),black,0)
cyl('Obsidian display plinth',(0,0,.37),2.15,.68,black,128,.08)
cyl('Gold reveal ring',(0,0,.73),2.08,.035,gold,128,.012)
cube('Studio floor',(0,0,-.08),(200,200,.12),floor_mat,0)

# Bottle body: thick optical shell, separate liquid core, neck and atomizer.
body=cube('Thick crystal perfume bottle',(0,0,2.28),(2.25,.92,3.0),glass,.27)
sol=body.modifiers.new('Thick glass walls','SOLIDIFY'); sol.thickness=.075; sol.offset=-1
body.modifiers.new('Polished glass normals','WEIGHTED_NORMAL')
core=cube('Amber fragrance inside',(0,.015,2.20),(2.03,.70,2.55),liquid,.20)
# A narrow meniscus line near the liquid level.
cyl('Glass neck',(0,0,3.86),.48,.46,glass,96,.045)
cyl('Gold collar',(0,0,4.12),.51,.16,gold,96,.025)
cyl('Atomizer stem',(0,0,4.28),.12,.22,black,64,.025)
cap=cube('Sculpted gold cap',(0,0,4.62),(.92,.86,.72),gold,.16)
# Black inset top surface on the cap.
cube('Cap top inset',(0,-.002,4.99),(.58,.54,.025),black,.08)

# Front label, fine gold frame, and small embossed product text.
cube('Floating enamel label',(0,-.481,2.38),(1.72,.035,1.12),labelmat,.07)
for z in (1.88,2.88):
    cube('Gold label pinstripe',(0,-.505,z),(1.45,.012,.012),gold,.004)
text_obj('NOIR ECLAT',(-.68,-.509,2.48),.205,gold,.002)
text_obj('EAU DE PARFUM',(-.54,-.509,2.20),.105,glass,.001)
text_obj('N° 08  /  PARIS',(-.40,-.509,2.02),.075,gold,.001)

# Micro details: glass shoulder studs and fine cap knurling.
for i in range(24):
    a=2*math.pi*i/24
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=.018, location=(.48*math.cos(a),.48*math.sin(a),4.12))
    bpy.context.object.name='Collar micro-machining'; bpy.context.object.data.materials.append(black)

# Floating amber dust motes around the product.
for i in range(85):
    x=random.uniform(-3.3,3.3); y=random.uniform(-1.5,1.2); z=random.uniform(.8,5.6)
    r=random.uniform(.008,.026)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x,y,z))
    o=bpy.context.object; o.name='Suspended golden atom'
    o.data.materials.append(gold if i%4==0 else mat('Dust glint %02d'%i,(.28,.16,.05),.35,.3))
    o.keyframe_insert(data_path='location',frame=1)
    o.location.x += random.uniform(-.18,.18); o.location.z += random.uniform(.12,.45)
    o.keyframe_insert(data_path='location',frame=144)

# Camera.
bpy.ops.object.camera_add(location=(.25,-10.8,4.05))
cam=bpy.context.object; cam.name='Hero product camera'; cam.data.lens=58
target=Vector((0,0,2.55)); direction=target-cam.location
cam.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
bpy.context.scene.camera=cam
for frame,x,y,z in [(1,-.28,-10.8,4.05),(72,0,-10.2,3.85),(144,.30,-10.8,4.0)]:
    cam.location=(x,y,z); cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.keyframe_insert(data_path='location',frame=frame); cam.keyframe_insert(data_path='rotation_euler',frame=frame)

# Product turn is subtle and deliberate, not a floating abstract spin.
for frame,angle in [(1,-.055),(72,0),(144,.055)]:
    body.rotation_euler[2]=angle; body.keyframe_insert(data_path='rotation_euler',frame=frame)
    core.rotation_euler[2]=angle; core.keyframe_insert(data_path='rotation_euler',frame=frame)
    cap.rotation_euler[2]=angle; cap.keyframe_insert(data_path='rotation_euler',frame=frame)

def area(name, loc, power, color, sx, sy, aim=(0,0,2.4)):
    bpy.ops.object.light_add(type='AREA', location=loc)
    o=bpy.context.object; o.name=name; o.data.energy=power; o.data.color=color
    o.data.shape='RECTANGLE'; o.data.size=sx; o.data.size_y=sy
    o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler()
    return o
area('Large cool softbox left',(-4,-4,6),900,(.63,.78,1),3,6)
area('Warm glass edge right',(4,-1,4.8),1200,(1,.58,.25),2,5)
area('Top strip reflection',(0,1,7),1500,(1,.82,.58),2,5)
area('Front fill',(0,-5,2.6),260,(.65,.82,1),3,3)
area('Back rim',(0,3,4),1800,(.25,.55,1),2,4)

world=bpy.data.worlds.new('Deep black studio') if not bpy.data.worlds else bpy.data.worlds[0]
bpy.context.scene.world=world; world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.006,.009,.016,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.22

scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=64
scene.cycles.use_denoising=False
scene.render.resolution_x=540; scene.render.resolution_y=960; scene.render.resolution_percentage=100
scene.render.fps=24; scene.frame_start=1; scene.frame_end=144
scene.render.image_settings.file_format='PNG'; scene.render.image_settings.color_mode='RGBA'
scene.render.film_transparent=False
scene.view_settings.view_transform='AgX'
scene.render.image_settings.color_depth='8'
scene.world.color=(.005,.005,.005)
# Gentle highlight bloom.
scene.use_nodes=True
nt=scene.node_tree; nt.nodes.clear()
rl=nt.nodes.new('CompositorNodeRLayers')
gl=nt.nodes.new('CompositorNodeGlare'); gl.glare_type='FOG_GLOW'; gl.threshold=1.7; gl.quality='MEDIUM'; gl.mix=-.92
out=nt.nodes.new('CompositorNodeComposite'); nt.links.new(rl.outputs['Image'],gl.inputs['Image']); nt.links.new(gl.outputs['Image'],out.inputs['Image'])
scene.render.filepath=os.environ.get('FRAME_DIR','/tmp/perfume_frames/')+'frame_'
scene.render.threads_mode='FIXED'; scene.render.threads= max(2,os.cpu_count() or 2)
# Linear ease for the camera movement.
for ob in bpy.data.objects:
    if ob.animation_data and ob.animation_data.action:
        for fc in ob.animation_data.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation='BEZIER'
bpy.ops.wm.save_as_mainfile(filepath='/tmp/perfume_scene.blend')
bpy.ops.render.render(animation=True)
