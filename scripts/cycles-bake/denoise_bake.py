"""Use Blender's bundled OIDN to denoise linear bake pixels, guided by albedo."""
import ctypes as C,os,numpy as np
from pathlib import Path
def denoise(image,albedo):
 folder=Path(r'C:\Program Files\Blender Foundation\Blender 5.2\blender.shared')
 dllpath=os.add_dll_directory(str(folder));lib=C.CDLL(str(folder/'OpenImageDenoise.dll'))
 def bind(name,restype,args):
  fn=getattr(lib,name);fn.restype=restype;fn.argtypes=args;return fn
 ptr=C.c_void_p;size=C.c_size_t;string=C.c_char_p
 new=bind('oidnNewDevice',ptr,[C.c_int]);commit=bind('oidnCommitDevice',None,[ptr]);fnew=bind('oidnNewFilter',ptr,[ptr,string])
 shared=bind('oidnSetSharedFilterImage',None,[ptr,string,ptr,C.c_int,size,size,size,size,size])
 boolean=bind('oidnSetFilterBool',None,[ptr,string,C.c_bool]);fc=bind('oidnCommitFilter',None,[ptr]);execute=bind('oidnExecuteFilter',None,[ptr])
 error=bind('oidnGetDeviceError',C.c_int,[ptr,C.POINTER(string)])
 release=bind('oidnReleaseFilter',None,[ptr]);release_device=bind('oidnReleaseDevice',None,[ptr])
 w,h=image.size;rgba=np.empty(w*h*4,dtype=np.float32);image.pixels.foreach_get(rgba)
 color=np.ascontiguousarray(rgba.reshape(h,w,4)[:,:,:3]);aux=np.empty(w*h*4,dtype=np.float32);albedo.pixels.foreach_get(aux);aux=np.ascontiguousarray(aux.reshape(h,w,4)[:,:,:3]);result=np.empty_like(color)
 device=new(1);commit(device);filter=fnew(device,b'RT')
 for name,data in [(b'color',color),(b'albedo',aux),(b'output',result)]:shared(filter,name,data.ctypes.data,3,w,h,0,12,w*12)
 boolean(filter,b'hdr',True);boolean(filter,b'cleanAux',True);fc(filter);execute(filter)
 message=string();code=error(device,C.byref(message))
 if code:raise RuntimeError(message.value)
 rgba=rgba.reshape(h,w,4);rgba[:,:,:3]=result;image.pixels.foreach_set(rgba.ravel());image.update()
 release(filter);release_device(device);dllpath.close()
