import json,struct,io,hashlib,sys
from pathlib import Path
from PIL import Image
ground='--ground' in sys.argv
rocks='--rocks' in sys.argv
stem='coastal-rocks' if rocks else ('coastal-ground-baked' if ground else 'coastal-home-baked')
source=Path('reference/bake')/(stem+'.glb');target=Path('public/models')/(stem+'.glb')
b=source.read_bytes();n=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+n]);binary=b[28+n:];replacements={}
for image in d.get('images',[]):
 v=d['bufferViews'][image['bufferView']];raw=binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
 im=Image.open(io.BytesIO(raw));out=io.BytesIO();im.save(out,'WEBP',quality=94,method=6);replacements[image['bufferView']]=out.getvalue();image['mimeType']='image/webp'
for texture in d.get('textures',[]):
 if 'source' in texture:texture.setdefault('extensions',{})['EXT_texture_webp']={'source':texture.pop('source')}
for key in ['extensionsUsed','extensionsRequired']:
 d.setdefault(key,[])
 if 'EXT_texture_webp' not in d[key]:d[key].append('EXT_texture_webp')
d.setdefault('extras',{})['bake']='Cycles diffuse, direct and indirect; original source materials'
new=bytearray()
for i,v in enumerate(d['bufferViews']):
 raw=replacements.get(i,binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]);new.extend(b'\0'*((-len(new))%4));v['byteOffset']=len(new);v['byteLength']=len(raw);new.extend(raw)
new.extend(b'\0'*((-len(new))%4));d['buffers'][0]['byteLength']=len(new)
j=json.dumps(d,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
target.write_bytes(struct.pack('<III',0x46546c67,2,28+len(j)+len(new))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(new),0x004e4942)+new)
if not rocks:
 manifest=json.loads((Path('reference/bake')/('ground-manifest.json' if ground else 'manifest.json')).read_text());manifest['optimized_bytes']=target.stat().st_size;manifest['optimized_sha256']=hashlib.sha256(target.read_bytes()).hexdigest();(Path('public/models')/('coastal-ground-bake.json' if ground else 'coastal-bake.json')).write_text(json.dumps(manifest,indent=2))
print('Baked house:',len(b),'->',target.stat().st_size,'bytes')
