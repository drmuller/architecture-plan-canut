"""Generate an original round stool in Blender, Z up, dimensions in metres."""
import bpy
import sys
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)

def finish(name, rgb):
    material=bpy.data.materials.new(name)
    material.diffuse_color=(*rgb,1)
    material.roughness=.76
    return material

ash=finish("Ash",(.54,.29,.12))
sage=finish("Sage",(.14,.29,.21))

def cylinder(start,end,radius,material,bevel):
    a,b=Vector(start),Vector(end)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=radius,depth=(b-a).length,location=(a+b)/2)
    obj=bpy.context.object
    obj.rotation_euler=(b-a).to_track_quat("Z","Y").to_euler()
    obj.data.materials.append(material)
    edge=obj.modifiers.new("Round edges","BEVEL")
    edge.width=bevel
    edge.segments=5
    bpy.ops.object.modifier_apply(modifier=edge.name)

for x in (-.11,.11):
    for y in (-.11,.11):
        cylinder((x,y,0),(x,y,.38),.022,ash,.003)
    cylinder((x,-.11,.17),(x,.11,.17),.012,ash,.002)
cylinder((-.11,0,.17),(.11,0,.17),.012,ash,.002)
cylinder((0,0,.38),(0,0,.41),.19,ash,.007)
cylinder((0,0,.41),(0,0,.46),.2,sage,.022)
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format="GLB")
