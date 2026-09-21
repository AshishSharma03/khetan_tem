import bpy,json
from pathlib import Path
P=Path(__file__).resolve().parents[2]/'reference';s=bpy.data.scenes['Coastal_Aluminium_Home'];bpy.context.window.scene=s
rocks=[o for o in s.objects if o.type=='MESH' and o.name.startswith('Beach_rock_') and not o.hide_render];meshes={};materials={}
deps=bpy.context.evaluated_depsgraph_get()
for o in rocks:
 key=len(o.data.vertices)
 if key not in meshes:
  dec=o.modifiers.new('Web rock geometry','DECIMATE');dec.ratio=min(1,2200/max(1,len(o.data.polygons)))
  bpy.context.view_layer.update();deps.update()
  mesh=bpy.data.meshes.new_from_object(o.evaluated_get(deps),preserve_all_data_layers=True,depsgraph=deps);meshes[key]=mesh
 o.modifiers.clear();o.data=meshes[key]
 for slot in o.material_slots:
  old=slot.material
  if not old:continue
  if old.name not in materials:
   if old.name.startswith('Scanned rock web'):continue
   m=bpy.data.materials.new('Scanned rock web '+old.name);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.9
   images=[n.image for n in old.node_tree.nodes if n.type=='TEX_IMAGE' and n.image]
   img=next((i for i in images if 'sasso' in i.name.lower()),images[0] if images else None)
   if img:
    if max(img.size)>1024:
     ratio=1024/max(img.size);img.scale(int(img.size[0]*ratio),int(img.size[1]*ratio))
    tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img;m.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
   materials[old.name]=m
  slot.material=materials.get(old.name,old)
bpy.ops.object.select_all(action='DESELECT')
for o in rocks:o.hide_set(False);o.select_set(True)
bpy.context.view_layer.objects.active=rocks[0]
bpy.ops.export_scene.gltf(filepath=str(P/'bake/coastal-rocks.glb'),export_format='GLB',use_selection=True,use_active_scene=True,export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
print('ROCKS_READY',len(rocks),'objects',len(meshes),'shared meshes',flush=True)
