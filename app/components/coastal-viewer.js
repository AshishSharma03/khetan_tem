import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { Water } from 'three/addons/objects/Water.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

class CoastalHomeViewer extends HTMLElement {
  progress = 0;
  connectedCallback() {
    if (this.renderer) return;
    this.alive = true; this.visible = true; this.currentProgress = this.progress;
    this.motion = { value: 0 }; this.elapsed = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>:host{display:block;width:100%;height:100%}canvas{display:block;width:100%;height:100%}</style>';
    try { this.renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true, powerPreference:'high-performance' }); }
    catch { this.fail(); return; }
    const r = this.renderer;
    r.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor(0x000000,0);
    r.domElement.setAttribute('role','img');r.domElement.setAttribute('aria-label','Sunny coastal home with moving palms and ocean. Scroll to approach the aluminium glazing.');root.append(r.domElement);
    this.scene = new THREE.Scene(); this.scene.fog = null;this.scene.background=new THREE.Color(0xb3cdda);
    this.camera = new THREE.PerspectiveCamera(34,1,.05,450);
    const sky = new Sky(); sky.scale.setScalar(220);
    sky.material.uniforms.turbidity.value=2; sky.material.uniforms.rayleigh.value=1.3;
    sky.material.uniforms.mieCoefficient.value=.003; sky.material.uniforms.mieDirectionalG.value=.8;
    const sunDirection = new THREE.Vector3(-21.44,25.98,9.5).normalize();sky.material.uniforms.sunPosition.value.copy(sunDirection);
    const envScene = new THREE.Scene(); envScene.add(sky);
    const pmrem = new THREE.PMREMGenerator(r); this.environment=pmrem.fromScene(envScene,.03,.1,500);this.scene.environment=this.environment.texture;this.scene.environmentIntensity=.16;pmrem.dispose();sky.geometry.dispose();sky.material.dispose();this.makeSky();
    this.makeSun(new THREE.Vector3(-.7,.13,-.71).normalize());
    this.scene.add(new THREE.HemisphereLight(0xdcecff,0xc6a67e,.65));
    // Matches the sun in the Cycles bake fixture manifest (Blender Z-up to glTF Y-up).
    this.sun = new THREE.DirectionalLight(new THREE.Color(1,.93,.81),3.2);this.sun.position.set(-21.44,25.98,9.5);this.sun.castShadow=true;
    this.sun.shadow.mapSize.set(innerWidth<700?2048:4096,innerWidth<700?2048:4096);Object.assign(this.sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:80});this.sun.shadow.normalBias=.025;this.sun.shadow.bias=-.00015;this.sun.shadow.radius=3;this.scene.add(this.sun);
    const interior = new THREE.PointLight(0xffd9a3,9,14,2);interior.position.set(-2,2.6,0);this.scene.add(interior);
    RectAreaLightUniformsLib.init();
    const facadeFill=new THREE.RectAreaLight(0xe5f1ff,.9,12,7);facadeFill.position.set(2,5,10);facadeFill.lookAt(0,1.8,0);this.scene.add(facadeFill);
    const edgeFill=new THREE.RectAreaLight(0xffe5bf,1.8,6,5);edgeFill.position.set(12,4,-1);edgeFill.lookAt(0,1.5,0);this.scene.add(edgeFill);
    this.assetLoader=new THREE.TextureLoader();
    const normalReady=this.assetLoader.loadAsync('/textures/water-normals.jpg');
    const sandReady=this.assetLoader.loadAsync('/textures/sand.jpg');
    this.resize = new ResizeObserver(()=>{const {width,height}=this.getBoundingClientRect();if(!width||!height)return;r.setSize(width,height,false);this.camera.aspect=width/height;this.camera.updateProjectionMatrix();this.applyCamera();});this.resize.observe(this);
    this.visibility = new IntersectionObserver(([entry])=>{this.visible=entry.isIntersecting;});this.visibility.observe(this);
    const loader = new GLTFLoader();
    Promise.all([loader.loadAsync(this.getAttribute('src')||'/models/coastal-home-baked.glb'),loader.loadAsync('/models/coastal-environment.glb'),normalReady,sandReady,loader.loadAsync('/models/coastal-ground-baked.glb'),loader.loadAsync('/models/coastal-rocks.glb')]).then(([house,environment,waterNormals,sandTexture,ground,rocks])=>{
      if(!this.alive){this.disposeTree(house.scene);this.disposeTree(environment.scene);this.disposeTree(ground.scene);this.disposeTree(rocks.scene);waterNormals.dispose();sandTexture.dispose();return;}
      this.house=house.scene;this.landscape=environment.scene;
      this.house.traverse(o=>{if(!o.isMesh)return;const materials=Array.isArray(o.material)?o.material:[o.material];o.castShadow=!materials.some(m=>m.transmission>.1);o.receiveShadow=true;materials.forEach(m=>{
        if(m.userData.coastalPrepared)return;m.userData.coastalPrepared=true;
        const name=m.name.toLowerCase();
        if(name.startsWith('baked |')){m.toneMapped=false;const atlas=m.map||m.emissiveMap;if(atlas)atlas.anisotropy=Math.min(16,r.capabilities.getMaxAnisotropy());this.bakedWoodDetail(m);this.dataset.baked='cycles';return;}
        if(name.includes('wood')||name.includes('oak')){m.color.setRGB(.42,.24,.12);m.roughness=.46;this.woodGrain(m);}
        if(name.includes('glass')){m.roughness=.018;m.ior=1.45;m.envMapIntensity=1.1;m.thickness=.012;}
        // Powder coating is a pigmented finish, not exposed conductive metal.
        if(name.includes('black powder')){m.color.set('#464A4A');m.roughness=.4;m.metalness=.12;m.envMapIntensity=.65;}
        if(name.includes('roof')){m.color.setRGB(.09,.12,.14);m.roughness=.63;}
      });});
      this.landscape.traverse(o=>{if(!o.isMesh)return;if(/continuous.sand|submerged.sand|Beach_rock_/i.test(o.name)){o.visible=false;return;}o.receiveShadow=true;o.castShadow=true;const vegetation=/coconut|tropical|tussock/i.test(o.name);const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>{
        if(m.userData.coastalPrepared)return;m.userData.coastalPrepared=true;
        if(m.map)m.map.anisotropy=Math.min(16,r.capabilities.getMaxAnisotropy());
        if(vegetation){m.side=THREE.DoubleSide;m.transparent=false;m.alphaTest=.35;m.alphaToCoverage=true;m.depthWrite=true;this.addWind(m);}
      });});
      this.makeBeach(sandTexture);this.makeSea(waterNormals);this.makeBrand();
      this.beach.position.y=-.4;ground.scene.traverse(o=>{if(!o.isMesh)return;const positions=o.geometry.attributes.position;for(let i=0;i<positions.count;i++){const z=positions.getZ(i);if(z>16)positions.setZ(i,z+(z-16)*5);}positions.needsUpdate=true;o.geometry.computeBoundingSphere();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{m.toneMapped=false;const atlas=m.map||m.emissiveMap;if(atlas)atlas.anisotropy=r.capabilities.getMaxAnisotropy();});});this.scene.add(ground.scene);
      rocks.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.map)m.map.anisotropy=r.capabilities.getMaxAnisotropy();});}});this.scene.add(rocks.scene);
      this.scene.add(this.house,this.landscape);this.captureGlazingReflections();this.loaded=true;this.applyCamera();r.render(this.scene,this.camera);this.dataset.renderer='threejs';this.dispatchEvent(new CustomEvent('coastal-ready',{bubbles:true,composed:true}));
      r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
    }).catch(()=>this.fail());
    let last=performance.now();
    const animate = time => {
      if(!this.alive)return;this.frame=requestAnimationFrame(animate);const dt=Math.min((time-last)/1000,.05);last=time;
      if(!this.visible||document.hidden||!this.loaded)return;
      if(!this.hasAttribute('paused'))this.elapsed+=dt;
      this.motion.value=this.elapsed;
      if(this.sea)this.sea.material.uniforms.time.value=this.elapsed*.42;
      const blend=this.reduced?1:1-Math.exp(-dt*9);this.currentProgress+=(this.progress-this.currentProgress)*blend;
      this.applyCamera();r.render(this.scene,this.camera);
    };this.frame=requestAnimationFrame(animate);
    this.contextLost=e=>{e.preventDefault();this.fail();};r.domElement.addEventListener('webglcontextlost',this.contextLost);
  }
  bakedWoodDetail(material){
    // Preserve baked lighting; add subtle, antialiased grain only to warm timber texels.
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 vTimber;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTimber=position;');
      shader.fragmentShader='varying vec3 vTimber;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        // Gentle contrast on the existing baked light, without lighting the atlas twice.
        totalEmissiveRadiance=max(vec3(0.0),(totalEmissiveRadiance-vec3(.18))*1.07+vec3(.18));
        vec3 timber=totalEmissiveRadiance;
        float timberMask=smoothstep(.045,.14,timber.r-timber.b)*smoothstep(.015,.07,timber.g-timber.b);
        vec3 normalAxis=abs(normalize(cross(dFdx(vTimber),dFdy(vTimber))));
        float across=normalAxis.x>normalAxis.z?vTimber.z:vTimber.x;
        float phase=across*360.0+sin(vTimber.y*3.2+across*12.0)*2.5;
        float aa=1.0-smoothstep(.7,3.0,fwidth(phase));
        float grain=sin(phase)*aa*.055;
        totalEmissiveRadiance*=mix(vec3(1.0),vec3(1.035,1.005,.965)*(1.0+grain),timberMask);
      `);
    };
    material.customProgramCacheKey=()=> 'ajeya-baked-timber-detail-v1';
  }
  woodGrain(material){
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 vGrain;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGrain = position;');
      shader.fragmentShader='varying vec3 vGrain;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat grain = sin(vGrain.x*290.0 + sin(vGrain.z*5.0)*3.0 + sin(vGrain.y*11.0)*1.7); float fine = sin(vGrain.x*930.0 + vGrain.z*3.0); diffuseColor.rgb *= 0.9 + grain*0.075 + fine*0.025;');
    };material.customProgramCacheKey=()=> 'coastal-timber-grain';
  }
  makeSky(){
    const material=new THREE.ShaderMaterial({uniforms:{uTime:this.motion},side:THREE.BackSide,depthWrite:false,toneMapped:false,
      vertexShader:'varying vec3 skyDirection; void main(){skyDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:`varying vec3 skyDirection;
        uniform float uTime;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){float n=0.0,a=.5;for(int i=0;i<5;i++){n+=noise(p)*a;p=p*2.03+vec2(17.1,9.2);a*=.5;}return n;}
        void main(){vec3 dir=normalize(skyDirection);float elevation=dir.y;
          vec3 horizon=vec3(.65,.85,.87),zenith=vec3(.12,.40,.57);
          vec3 color=mix(horizon,zenith,smoothstep(-.01,.65,elevation));
          if(elevation>-.015){
            float angle=atan(dir.z,dir.x);
            vec2 uv=vec2(angle*9.0+uTime*.006,elevation*25.0);
            float billow=fbm(uv),fine=fbm(uv*3.1);
            float top=.055+.16*noise(vec2(angle*13.0,3.7))+.09*noise(vec2(angle*27.0,8.1));
            float profile=1.0-smoothstep(top-.045,top+.025,elevation+(billow-.5)*.07);
            float density=smoothstep(.36,.62,billow+fine*.15);
            float bank=profile*mix(.3,density,smoothstep(0.0,.055,elevation));
            float cloud=bank*smoothstep(-.015,.01,elevation);
            float light=smoothstep(.32,.68,fbm(uv+vec2(.18,-.35)));
            vec3 cloudColor=mix(vec3(.69,.79,.82),vec3(1.0,.99,.95),light);
            color=mix(color,cloudColor,cloud);
            vec3 sunDir=normalize(vec3(-.7,.13,-.71));
            float glow=pow(max(dot(dir,sunDir),0.0),110.0);
            color+=vec3(1.0,.86,.57)*glow*.16;
          }
          gl_FragColor=vec4(color,1.0);
          #include <colorspace_fragment>
        }`});
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(210,32,16),material));
  }
  captureGlazingReflections(){
    const glass=[];this.house.traverse(o=>{if(o.isMesh&&(Array.isArray(o.material)?o.material:[o.material]).some(m=>m.transmission>.1))glass.push(o);});
    const visibility=glass.map(o=>o.visible);glass.forEach(o=>o.visible=false);this.brandGroup.visible=false;
    const target=new THREE.WebGLCubeRenderTarget(512,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
    const camera=new THREE.CubeCamera(.2,200,target);camera.position.set(0,2.2,5);camera.update(this.renderer,this.scene);
    const generator=new THREE.PMREMGenerator(this.renderer);this.glazingEnvironment=generator.fromCubemap(target.texture);generator.dispose();target.dispose();
    glass.forEach((o,i)=>{o.visible=visibility[i];(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.transmission>.1){m.envMap=this.glazingEnvironment.texture;m.envMapIntensity=.8;m.roughness=.018;m.thickness=.006;}});});
    this.brandGroup.visible=true;
  }
  makeSun(direction){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d'),glow=ctx.createRadialGradient(128,128,0,128,128,128);
    glow.addColorStop(0,'rgba(255,252,229,1)');glow.addColorStop(.12,'rgba(255,249,219,1)');
    glow.addColorStop(.2,'rgba(255,239,193,.4)');glow.addColorStop(.55,'rgba(255,235,181,.09)');glow.addColorStop(1,'rgba(255,235,181,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,256,256);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    this.sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));
    this.sunGlow.position.copy(direction).multiplyScalar(160);this.sunGlow.scale.set(30,30,1);this.scene.add(this.sunGlow);
  }
  addWind(material){
    material.onBeforeCompile=shader=>{
      shader.uniforms.uCoastTime=this.motion;shader.vertexShader='uniform float uCoastTime;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 windWorld=(modelMatrix*vec4(position,1.0)).xyz;
        float weight=pow(max(windWorld.y,0.0),1.25)*0.016;
        transformed.x += sin(uCoastTime*1.2+windWorld.x*.35+windWorld.z*.5)*weight;
        transformed.z += cos(uCoastTime*.85+windWorld.x*.4)*weight*.5;`);
    };material.customProgramCacheKey=()=> 'coastal-breeze';
  }
  makeBeach(texture){
    texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(45,45);texture.anisotropy=this.renderer.capabilities.getMaxAnisotropy();
    const geometry=new THREE.PlaneGeometry(280,280,180,180);geometry.rotateX(-Math.PI/2);
    const positions=geometry.attributes.position,colors=[];
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),z=positions.getZ(i);
      const shore=-6.5+Math.sin(x*.12)*1.4+Math.sin(x*.31)*.38;
      const distance=z-shore;
      const height=distance<0?-.12+distance*.09:Math.min(.055,distance*.016);
      positions.setY(i,height+Math.sin(x*.65+z*.43)*Math.sin(z*.72)*.014*THREE.MathUtils.smoothstep(distance,0,4));
      const dampness=THREE.MathUtils.smoothstep(distance,0,3.5);
      const shade=.48+dampness*.42;colors.push(shade,shade*.94,shade*.83);
    }
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({map:texture,roughness:.82,vertexColors:true,color:0xc4b69b});
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
        vec4 sandSample=texture2D(map,vMapUv);
        float sandGrain=dot(sandSample.rgb,vec3(.2126,.7152,.0722));
        diffuseColor.rgb *= .84 + sandGrain*.18;
      #endif`);
    };
    material.customProgramCacheKey=()=> 'soft-coastal-sand';
    this.beach=new THREE.Mesh(geometry,material);this.beach.receiveShadow=true;this.scene.add(this.beach);
  }
  makeSea(normals){
    normals.wrapS=normals.wrapT=THREE.RepeatWrapping;
    this.sea=new Water(new THREE.PlaneGeometry(1600,1600),{textureWidth:512,textureHeight:512,waterNormals:normals,sunDirection:new THREE.Vector3(-.6126,.7424,.2713).normalize(),sunColor:0xfff2d6,waterColor:0x0865ab,distortionScale:1.65,fog:false});
    this.sea.rotation.x=-Math.PI/2;this.sea.position.y=-.12;
    // Keep the reflected sky, with a deeper teal body colour like the sea reference.
    this.sea.material.fragmentShader=this.sea.material.fragmentShader.replace('vec3 outgoingLight = albedo;', 'vec3 outgoingLight = mix(albedo, albedo * vec3(0.16, 0.56, 1.0), 0.72);');
    this.sea.material.uniforms.size.value=10;
    const reflect=this.sea.onBeforeRender;
    this.sea.onBeforeRender=(...args)=>{const visible=this.brandGroup?.visible;if(this.brandGroup)this.brandGroup.visible=false;try{reflect(...args);}finally{if(this.brandGroup)this.brandGroup.visible=visible;}};
    this.scene.add(this.sea);
  }
  makeBrand(){
    const make=text=>{
      const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;const context=canvas.getContext('2d');
      context.fillStyle='#f5f5ec';context.textAlign='center';context.textBaseline='middle';context.font='700 410px Arial';
      const size=Math.min(410,1840/context.measureText(text).width*410);context.font=`700 ${size}px Arial`;context.fillText(text,1024,268);
      const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(24,6),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));mesh.renderOrder=1000;return mesh;
    };
    this.khetan=make('KHETAN');this.ajeya=make('AJEYA');this.ajeya.material.opacity=0;
    this.brandGroup=new THREE.Group();this.brandGroup.add(this.khetan,this.ajeya);this.scene.add(this.brandGroup);
  }
  applyCamera(){
    if(!this.camera)return;
    const p=THREE.MathUtils.smoothstep(this.currentProgress,.48,.92);
    const portrait=this.camera.aspect<.8;
    // Supplied Blender hero camera: (16.8, -23.5, 6), converted to glTF Y-up.
    const hero=portrait?new THREE.Vector3(21.5,7.5,41):new THREE.Vector3(15.5,5.7,21.8);
    const heroFov=portrait?34:THREE.MathUtils.radToDeg(2*Math.atan(36/(2*46*this.camera.aspect)));
    this.camera.fov=THREE.MathUtils.lerp(heroFov,34,p);this.camera.updateProjectionMatrix();
    const mid=new THREE.Vector3(4.5,3.4,12),detail=new THREE.Vector3(1.42,2.04,4.4),inv=1-p;
    this.camera.position.copy(hero).multiplyScalar(inv*inv).addScaledVector(mid,2*inv*p).addScaledVector(detail,p*p);
    const target=new THREE.Vector3(0,portrait?3.1:2.3,0).lerp(new THREE.Vector3(1.72,1.88,3.03),p);
    this.camera.lookAt(target);this.dataset.progress=p.toFixed(3);
    if(this.brandGroup){
      this.brandGroup.quaternion.copy(this.camera.quaternion);
      const distance=10,viewHeight=2*Math.tan(THREE.MathUtils.degToRad(this.camera.fov/2))*distance;
      this.brandGroup.scale.setScalar(Math.min(viewHeight*this.camera.aspect*.88/24,viewHeight*.3/6));
      this.brandGroup.position.copy(this.camera.position).add(this.camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(distance));
      const fade=1-THREE.MathUtils.smoothstep(this.currentProgress,.4,.48),mix=THREE.MathUtils.smoothstep(this.currentProgress,.16,.28);
      this.khetan.material.opacity=(1-THREE.MathUtils.smoothstep(mix,0,.48))*fade;
      this.ajeya.material.opacity=THREE.MathUtils.smoothstep(mix,.42,1)*fade;
      this.khetan.position.y=mix*.45;this.ajeya.position.y=-(1-mix)*.45;
    }
  }
  fail(){this.dataset.renderer='fallback';this.dispatchEvent(new CustomEvent('coastal-error',{bubbles:true,composed:true}));}
  disposeTree(tree){const mats=new Set(),textures=new Set(),geometries=new Set();tree?.traverse(o=>{if(!o.isMesh&&!o.isSprite)return;if(o.isMesh)geometries.add(o.geometry);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m));});mats.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)textures.add(v);});m.dispose();});textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());}
  disconnectedCallback(){this.alive=false;cancelAnimationFrame(this.frame);this.resize?.disconnect();this.visibility?.disconnect();this.disposeTree(this.scene);this.environment?.dispose();this.glazingEnvironment?.dispose();this.sun?.shadow.dispose();this.renderer?.domElement.removeEventListener('webglcontextlost',this.contextLost);this.renderer?.dispose();this.renderer=null;}
}
if(!customElements.get('coastal-home-viewer'))customElements.define('coastal-home-viewer',CoastalHomeViewer);
