"""Bake the approved supplied scene; never overwrite its source .blend."""
import bpy,math,json,time,hashlib,sys
from pathlib import Path
from mathutils import Vector
P=Path(__file__).resolve().parents[2]/'reference';root=P.parent;start=time.time()
sys.path.insert(0,str(Path(__file__).resolve().parent));from denoise_bake import denoise
s=bpy.data.scenes['Coastal_Aluminium_Home'];bpy.context.window.scene=s
out=P/'bake';out.mkdir(exist_ok=True)
collections=['Architecture','Deck','Interior','Roof and ceiling','Aluminium profiles','Gaskets and hardware','Glazing','V6 | aluminium sliding system components']
source=list({o.name:o for n in collections if n in bpy.data.collections for o in bpy.data.collections[n].all_objects if o.type=='MESH' and not o.hide_render}.values())
fixture={'world':{'sky':'MULTIPLE_SCATTERING','strength':.35,'sun_elevation_degrees':38,'sun_rotation_degrees':135},'lights':[{'name':o.name,'type':o.data.type,'energy':o.data.energy,'color':list(o.data.color),'matrix':[list(r) for r in o.matrix_world]} for o in s.objects if o.type=='LIGHT' and not o.hide_render]}
(out/'fixtures.json').write_text(json.dumps(fixture,indent=2))
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.get_devices()
for d in prefs.devices:d.use=d.type=='OPTIX'
s.render.engine='CYCLES';s.cycles.device='GPU';s.cycles.samples=128;s.cycles.use_denoising=True
s.render.bake.margin=12;s.render.bake.use_clear=True;s.render.bake.use_selected_to_active=False
deps=bpy.context.evaluated_depsgraph_get();opaque=[];dynamic=[]
for o in source:
 mats=[m for m in o.data.materials if m]
 if not mats:continue
 if any(m.name.startswith(('GLASS','AL |','SYSTEM','EPDM','LIGHT','GRASS')) for m in mats):
  dynamic.append(o);continue
 # Freeze modifier geometry while keeping procedural coordinates per original object.
 mesh=bpy.data.meshes.new_from_object(o.evaluated_get(deps),preserve_all_data_layers=True,depsgraph=deps)
 corners=[Vector(v) for v in o.bound_box];lo=Vector([min(v[i] for v in corners) for i in range(3)]);hi=Vector([max(v[i] for v in corners) for i in range(3)])
 generated=mesh.attributes.new('sourceGenerated','FLOAT_VECTOR','POINT');local=mesh.attributes.new('sourceObject','FLOAT_VECTOR','POINT')
 for i,v in enumerate(mesh.vertices):
  generated.data[i].vector=tuple((v.co[j]-lo[j])/max(hi[j]-lo[j],.00001) for j in range(3));local.data[i].vector=v.co
 o.modifiers.clear();o.data=mesh;o.hide_set(False);opaque.append(o)
for m in {m for o in opaque for m in o.data.materials if m}:
 if not m.use_nodes:continue
 nodes=m.node_tree.nodes;links=m.node_tree.links
 generated=nodes.new('ShaderNodeAttribute');generated.attribute_name='sourceGenerated'
 local=nodes.new('ShaderNodeAttribute');local.attribute_name='sourceObject'
 for link in list(links):
  if link.from_node.type=='TEX_COORD' and link.from_socket.name in ('Generated','Object'):
   links.new((generated if link.from_socket.name=='Generated' else local).outputs['Vector'],link.to_socket)
 for n in list(nodes):
  if n.type in ('TEX_NOISE','TEX_WAVE','TEX_VORONOI') and not n.inputs['Vector'].is_linked:links.new(generated.outputs['Vector'],n.inputs['Vector'])
bpy.ops.object.select_all(action='DESELECT')
for o in opaque:o.select_set(True)
bpy.context.view_layer.objects.active=opaque[0];bpy.ops.object.join();receiver=bpy.context.object;receiver.name='Coastal house | Cycles baked surfaces'
for uv in list(receiver.data.uv_layers):receiver.data.uv_layers.remove(uv)
receiver.data.uv_layers.new(name='BakedUV')
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.003,area_weight=1,correct_aspect=True,scale_to_bounds=True);bpy.ops.object.mode_set(mode='OBJECT')
image=bpy.data.images.new('Coastal Cycles diffuse atlas',width=4096,height=4096,alpha=False,float_buffer=True)
for m in receiver.data.materials:
 if not m:continue
 node=m.node_tree.nodes.new('ShaderNodeTexImage');node.image=image;m.node_tree.nodes.active=node;node.select=True
print('BAKE_STARTED',len(opaque),'source objects',len(receiver.data.polygons),'receiver polygons',flush=True)
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR','DIRECT','INDIRECT'})
image.filepath_raw=str(out/'house-diffuse.exr');image.file_format='OPEN_EXR';image.save()
albedo=bpy.data.images.new('Coastal clean albedo guide',width=4096,height=4096,alpha=False,float_buffer=True)
for m in receiver.data.materials:
 if m:m.node_tree.nodes.active.image=albedo
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'})
print('DENOISING_ATLAS',flush=True);denoise(image,albedo)
# Display-referred texture keeps the original scene's AgX/exposure in browser unlit materials.
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.color_depth='8'
image.save_render(str(out/'house-diffuse.png'),scene=s)
display=bpy.data.images.load(str(out/'house-diffuse.png'));display.colorspace_settings.name='sRGB'
mat=bpy.data.materials.new('BAKED | Cycles diffuse daylight');mat.use_nodes=True;nodes=mat.node_tree.nodes;nodes.clear()
tex=nodes.new('ShaderNodeTexImage');tex.image=display;emission=nodes.new('ShaderNodeEmission');output=nodes.new('ShaderNodeOutputMaterial');mat.node_tree.links.new(tex.outputs['Color'],emission.inputs['Color']);mat.node_tree.links.new(emission.outputs[0],output.inputs['Surface'])
receiver.data.materials.clear();receiver.data.materials.append(mat)
for polygon in receiver.data.polygons:polygon.material_index=0
print('BAKE_TEXTURE_READY',round(time.time()-start,1),flush=True)
bpy.ops.object.select_all(action='DESELECT');receiver.select_set(True)
for o in dynamic:o.hide_set(False);o.select_set(True)
bpy.context.view_layer.objects.active=receiver
target=out/'coastal-home-baked.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_selection=True,use_active_scene=True,export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Ajeya_Baked_Local.blend'))
(out/'manifest.json').write_text(json.dumps({'source':'../Ajeya_Sunny_Local.blend','bake':'Cycles DIFFUSE COLOR DIRECT INDIRECT','samples':128,'denoise':'OIDN with clean albedo guide','atlas':[4096,4096],'display_transform':s.view_settings.view_transform,'exposure':s.view_settings.exposure,'baked_objects':len(opaque),'dynamic_objects':len(dynamic),'seconds':round(time.time()-start,1),'glb_bytes':target.stat().st_size,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'fixtures':'fixtures.json'},indent=2))
print('BAKE_EXPORT_READY',target,round(time.time()-start,1),flush=True)
