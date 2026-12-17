"""Run in Blender 4.3+ in background mode. Input is a static, local GLB."""
import json
import math
import re
import struct
import sys
import tempfile
import zipfile
from pathlib import Path

import bpy
from mathutils import Vector


def check_glb(path):
    if not 20 <= path.stat().st_size <= 16*1024**2:
        raise ValueError("Expected a GLB up to 16 MiB")
    with path.open("rb") as stream:
        magic, version, size, length, kind = struct.unpack("<4sIII4s", stream.read(20))
        if (magic, version, size, kind) != (b"glTF", 2, path.stat().st_size, b"JSON"):
            raise ValueError("Expected GLB 2.0")
        doc = json.loads(stream.read(length))
    if any("uri" in entry for key in ("buffers", "images") for entry in doc.get(key, [])):
        raise ValueError("Embed all resources in the GLB")
    if any(doc.get(k) for k in ("skins", "animations", "cameras")) or "KHR_lights_punctual" in doc.get("extensionsUsed", []):
        raise ValueError("Export only static furniture")
    if any(m.get("alphaMode","OPAQUE")=="BLEND" for m in doc.get("materials",[])):
        print("Review transparent surfaces in the preview")
    return doc


def read_spec(path):
    spec = json.loads(path.read_text(encoding="utf-8"))
    if not re.fullmatch(r"[a-z][a-z0-9-]{1,55}", spec["id"]):
        raise ValueError("Use a short lowercase product slug")
    if spec["category"] not in ("Seats","Beds","Storage","Tables","Decor"):
        raise ValueError("Unknown Ivry category")
    for key in ("name","variant","source","dimensionBasis"):
        if not isinstance(spec[key], str) or not spec[key].strip():
            raise ValueError("Missing "+key)
    dims = spec["dimensionsCm"]
    for key in ("width","depth","height"):
        if type(dims[key]) not in (int,float) or not 0 < dims[key] <= 1500:
            raise ValueError("Invalid "+key)
    if spec["accuracy"] not in ("verified","estimated","illustrative"):
        raise ValueError("Declare the dimensional accuracy")
    return spec


def bounds(objects):
    points = [obj.matrix_world @ Vector(corner) for obj in objects for corner in obj.bound_box]
    return [Vector(fn(p[i] for p in points) for i in range(3)) for fn in (min,max)]


def package(source, metadata, output):
    spec = read_spec(metadata)
    check_glb(source)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(source))
    scene = bpy.context.scene
    objects = [o for o in scene.objects if o.type=="MESH"]
    if not objects:
        raise ValueError("No meshes")
    # Flatten the hierarchy without changing the model's dimensions.
    for obj in objects:
        matrix = obj.matrix_world.copy()
        obj.parent = None
        obj.matrix_world = matrix
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.make_single_user(object=True, obdata=True)
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.context.view_layer.update()
    lo, hi = bounds(objects)
    size = hi-lo
    actual = dict(zip(("width","depth","height"),[round(v*100,3) for v in size]))
    for key, value in actual.items():
        target = spec["dimensionsCm"][key]
        if not math.isfinite(value) or value <= 0 or abs(value-target)>max(.1,.005*target):
            raise ValueError(f"{key} is {value} cm, expected {target} cm. Check units, axes and variant.")
    offset = Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    for obj in objects:
        obj.location -= offset
    bpy.context.view_layer.update()
    triangles = sum(len(poly.vertices)-2 for obj in objects for poly in obj.data.polygons)
    if not 0 < triangles <= 100000:
        raise ValueError(f"Expected 1 to 100000 triangles, got {triangles}")
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        model = folder/"model.glb"
        bpy.ops.export_scene.gltf(filepath=str(model),export_format="GLB",use_selection=True,
                                  export_animations=False,export_yup=True)
        doc = check_glb(model)
        mats = []
        for m in doc.get("materials",[]):
            pbr=m.get("pbrMetallicRoughness",{})
            mats.append(dict(name=m.get("name",""),rgba=pbr.get("baseColorFactor",[1]*4),
                             roughness=pbr.get("roughnessFactor",1),metalness=pbr.get("metallicFactor",1)))
        names={m["name"] for m in mats}
        for group, members in spec.get("editable",{}).items():
            if not isinstance(members,list) or not members or not set(members)<=names:
                raise ValueError(f"Unknown material in {group}. Exported names: {sorted(names)}")
        spec.update(format="ivry-furniture",version=1,units="metres",front="+Z",up="+Y",
                    measuredCm=actual,triangles=triangles,model="model.glb",preview="preview.png")
        for filename, data in [("manifest.json",spec),("materials.json",mats)]:
            (folder/filename).write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False),encoding="utf-8")
        render(scene, size, folder/"preview.png")
        output.mkdir(parents=True,exist_ok=True)
        dest=output/(spec["id"]+".ivry")
        with zipfile.ZipFile(dest,"w",zipfile.ZIP_DEFLATED) as archive:
            for name in ("manifest.json","materials.json","model.glb","preview.png"):
                archive.write(folder/name,name)
        (output/(spec["id"]+".png")).write_bytes((folder/"preview.png").read_bytes())
        print(dest, actual, triangles, "triangles")


def render(scene,size,path):
    scene.render.engine="CYCLES"
    scene.cycles.device="CPU"
    scene.cycles.samples=12
    scene.cycles.use_denoising=False
    scene.render.resolution_x=scene.render.resolution_y=640
    scene.render.resolution_percentage=100
    scene.render.film_transparent=True
    scene.render.image_settings.file_format="PNG"
    scene.render.image_settings.color_mode="RGBA"
    scene.world=bpy.data.worlds.new("Studio")
    scene.world.color=(.48,.48,.48)
    center=Vector((0,0,size.z/2))
    span=max(size)
    for direction,energy in [((-2,-3,4),260),((2,1,3),160)]:
        bpy.ops.object.light_add(type="AREA",location=center+span*Vector(direction))
        lamp=bpy.context.object
        lamp.data.energy=energy*span**2
        lamp.data.size=span*2
        lamp.rotation_euler=(center-lamp.location).to_track_quat("-Z","Y").to_euler()
    bpy.ops.object.camera_add(location=center+span*Vector((2,-4,2)))
    cam=scene.camera=bpy.context.object
    cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
    cam.data.type="ORTHO"
    cam.data.ortho_scale=size.length*1.12
    cam.data.clip_start=.001
    cam.data.clip_end=span*10
    scene.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)


if __name__=="__main__":
    package(*(Path(p).resolve() for p in sys.argv[sys.argv.index("--")+1:]))
