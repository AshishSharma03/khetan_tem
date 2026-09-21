import bpy,sys,math,time,json
from pathlib import Path
P=Path(__file__).resolve().parents[2]/'reference';sys.path.insert(0,str(Path(__file__).resolve().parent));from denoise_bake import denoise
out=P/'bake';s=bpy.data.scenes['Coastal_Aluminium_Home'];bpy.context.window.scene=s;start=time.time()
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.get_devices()
for device in prefs.devices:device.use=device.type=='OPTIX'
s.render.engine='CYCLES';s.cycles.device='GPU';s.cycles.samples=128;s.render.bake.margin=8;s.render.bake.use_clear=True;s.render.bake.use_selected_to_active=False
o=bpy.data.objects['Beach | continuous sand with captured footprint relief'];o.hide_set(False)
uv=o.data.uv_layers.new(name='GroundBake');o.data.uv_layers.active=uv;uv.active_render=True
for polygon in o.data.polygons:
 for index in polygon.loop_indices:
  v=o.data.vertices[o.data.loops[index].vertex_index].co;uv.data[index].uv=((v.x+27)/54,(v.y+23)/30)
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
beauty=bpy.data.images.new('Beach daylight bake',width=2048,height=2048,float_buffer=True,alpha=False)
for m in o.data.materials:
 node=m.node_tree.nodes.new('ShaderNodeTexImage');node.image=beauty;m.node_tree.nodes.active=node
print('GROUND_BAKE_STARTED',flush=True);bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR','DIRECT','INDIRECT'})
albedo=bpy.data.images.new('Beach albedo guide',width=2048,height=2048,float_buffer=True,alpha=False)
for m in o.data.materials:m.node_tree.nodes.active.image=albedo
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'});denoise(beauty,albedo)
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.color_depth='8';beauty.save_render(str(out/'ground-diffuse.png'),scene=s)
texture=bpy.data.images.load(str(out/'ground-diffuse.png'));m=bpy.data.materials.new('BAKED | Cycles beach daylight');m.use_nodes=True;m.node_tree.nodes.clear()
tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=texture;uvnode=m.node_tree.nodes.new('ShaderNodeUVMap');uvnode.uv_map='GroundBake';em=m.node_tree.nodes.new('ShaderNodeEmission');output=m.node_tree.nodes.new('ShaderNodeOutputMaterial');m.node_tree.links.new(uvnode.outputs[0],tex.inputs[0]);m.node_tree.links.new(tex.outputs['Color'],em.inputs['Color']);m.node_tree.links.new(em.outputs[0],output.inputs['Surface']);o.data.materials.clear();o.data.materials.append(m)
dec=o.modifiers.new('Web terrain reduction','DECIMATE');dec.ratio=.16
bpy.ops.export_scene.gltf(filepath=str(out/'coastal-ground-baked.glb'),export_format='GLB',use_selection=True,use_active_scene=True,export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
(out/'ground-manifest.json').write_text(json.dumps({'source':'Ajeya_Sunny_Local.blend','object':o.name,'bake':'Cycles diffuse direct indirect color','samples':128,'atlas':[2048,2048],'denoise':'OIDN albedo guided','seconds':round(time.time()-start,1)},indent=2))
print('GROUND_BAKE_READY',round(time.time()-start,1),flush=True)
