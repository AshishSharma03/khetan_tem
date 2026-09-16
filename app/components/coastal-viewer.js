import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

class CoastalHomeViewer extends HTMLElement {
  connectedCallback(){
    if(this.renderer)return;
    this.alive=true;this.loaded=false;this.view='hero';this.visible=true;this.reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root=this.shadowRoot||this.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{display:block;position:relative;color:#282b25;font:14px system-ui,sans-serif;background:#a6b7bb;border-radius:0;overflow:hidden;isolation:isolate}
      .stage{width:100%;height:var(--viewer-height,660px);background:radial-gradient(ellipse at 50% 35%,#dae1db,#a6b7bb)}canvas{display:block;width:100%;height:100%;outline-offset:-4px}canvas:focus-visible{outline:3px solid #8e6228}
      .top{position:absolute;left:26px;top:24px;pointer-events:none}.eyebrow{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#64695b}.top p{font-family:Georgia,serif;font-size:24px;margin:8px 0}
      .toolbar{position:absolute;bottom:22px;left:22px;right:22px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.group{display:flex;padding:5px;background:#faf9f0ed;border:1px solid #ffffff99;border-radius:30px;box-shadow:0 8px 30px #1927140c;gap:4px}
      button{border:0;border-radius:24px;padding:11px 17px;background:transparent;color:inherit;font:inherit;cursor:pointer}button[aria-pressed=true]{background:#283e31;color:#fff}button:hover{box-shadow:inset 0 0 0 1px #78907c}button:focus-visible{outline:3px solid #8e6228;outline-offset:2px}button:disabled{cursor:wait;opacity:.5}
      .swatch{display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:-1px;margin-right:7px;background:#17191b}.bronze{background:#8c6746}.hint{position:absolute;right:26px;top:28px;font-size:11px;color:#69705f}.status{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fffdf4;padding:12px 18px;border-radius:10px;max-width:80%;text-align:center}.status:empty{display:none}
      @media(max-width:580px){.top{left:18px;top:18px}.top p{font-size:20px}.hint{display:none}.toolbar{left:12px;right:12px;bottom:12px;gap:8px}.group{padding:3px}button{padding:10px 12px;font-size:12px}.stage{height:var(--viewer-height,560px)}}
    </style><div class="stage"></div><div class="top"><span class="eyebrow">Explore in 3D</span><p>Designed for the coast.</p></div><span class="hint">Drag to explore · Arrow keys to rotate</span><div class="status" role="status" aria-live="polite">Loading your coastal home…</div><div class="toolbar"><div class="group" aria-label="Camera view"><button data-view="hero" aria-pressed="true" disabled>Architecture</button><button data-view="detail" aria-pressed="false" disabled>Aluminium detail</button></div><div class="group" aria-label="Frame finish"><button data-finish="black" aria-pressed="true" disabled><span class="swatch"></span>Black</button><button data-finish="bronze" aria-pressed="false" disabled><span class="swatch bronze"></span>Bronze</button></div></div>`;
    const stage=root.querySelector('.stage');
    try{this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch{this.showError();return;}
    const renderer=this.renderer;renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive coastal house. Drag or use arrow keys to rotate; plus and minus to zoom.');stage.append(canvas);
    this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(35,1,.025,150);this.camera.position.set(16,8,22);
    this.controls=new OrbitControls(this.camera,canvas);this.controls.enableDamping=true;this.controls.dampingFactor=.075;this.controls.enablePan=false;this.controls.enableZoom=false;this.controls.autoRotate=!this.reducedMotion;this.controls.autoRotateSpeed=.35;this.controls.minDistance=.65;this.controls.maxDistance=80;this.controls.maxPolarAngle=Math.PI*.49;this.controls.minPolarAngle=.2;this.controls.addEventListener('start',()=>{this.transition=null;this.controls.autoRotate=false;});
    const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();this.environment=pmrem.fromScene(room,.04);this.scene.environment=this.environment.texture;this.scene.environmentIntensity=.8;room.dispose();pmrem.dispose();
    this.scene.add(new THREE.HemisphereLight(0xe9efff,0x9d876c,1.3));
    const sun=new THREE.DirectionalLight(0xffe9cc,3);sun.position.set(-6,12,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:40});sun.shadow.normalBias=.03;sun.shadow.bias=-.0001;this.scene.add(sun);
    this.floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.ShadowMaterial({color:0x2a3025,opacity:.17}));this.floor.rotation.x=-Math.PI/2;this.floor.position.y=-.08;this.floor.receiveShadow=true;this.scene.add(this.floor);
    this.resizeObserver=new ResizeObserver(()=>{const {width,height}=stage.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height,false);this.camera.aspect=width/height;this.camera.updateProjectionMatrix();if(this.loaded&&this.view==='hero')this.setView('hero',true);});this.resizeObserver.observe(stage);
    this.intersectionObserver=new IntersectionObserver(([e])=>{this.visible=e.isIntersecting;});this.intersectionObserver.observe(this);
    root.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>this.setView(b.dataset.view)));
    root.querySelectorAll('[data-finish]').forEach(b=>b.addEventListener('click',()=>{this.frameMaterials.forEach(m=>m.color.setRGB(...(b.dataset.finish==='bronze'?[.18,.10,.045]:[.012,.014,.017])));root.querySelectorAll('[data-finish]').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));}));
    canvas.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;e.preventDefault();this.transition=null;
      const o=new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
      if(e.key==='ArrowLeft')o.theta-=.07;if(e.key==='ArrowRight')o.theta+=.07;if(e.key==='ArrowUp')o.phi-=.05;if(e.key==='ArrowDown')o.phi+=.05;if(e.key==='+'||e.key==='=')o.radius*=.9;if(e.key==='-')o.radius*=1.1;
      o.phi=THREE.MathUtils.clamp(o.phi,.2,Math.PI*.49);o.radius=THREE.MathUtils.clamp(o.radius,.65,80);this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(o));this.controls.update();
    });
    new GLTFLoader().load(this.getAttribute('src')||'/models/coastal-home.glb',gltf=>{
      if(!this.alive){this.disposeModel(gltf.scene);return;}
      this.model=gltf.scene;this.frameMaterials=new Set();this.model.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];o.castShadow=!mats.some(m=>m.transmission>.1);o.receiveShadow=true;mats.forEach(m=>{if(m.name.includes('reference matte black'))this.frameMaterials.add(m);});});
      this.scene.add(this.model);this.bounds=new THREE.Box3().setFromObject(this.model);this.loaded=true;root.querySelector('.status').textContent='';root.querySelectorAll('button').forEach(b=>b.disabled=false);this.setView('hero',true);this.dataset.renderer='threejs';this.dispatchEvent(new CustomEvent('coastal-ready',{bubbles:true,composed:true}));
    },undefined,()=>this.showError());
    const animate=time=>{if(!this.alive)return;this.animationFrame=requestAnimationFrame(animate);if(!this.visible||document.hidden)return;if(this.transition){const t=THREE.MathUtils.clamp((time-this.transition.start)/850,0,1),e=t*t*(3-2*t);this.camera.position.lerpVectors(this.transition.from,this.transition.to,e);this.controls.target.lerpVectors(this.transition.targetFrom,this.transition.targetTo,e);if(t===1)this.transition=null;}this.controls.update();renderer.render(this.scene,this.camera);};this.animationFrame=requestAnimationFrame(animate);
  }
  heroPose(){
    const target=this.bounds.getCenter(new THREE.Vector3());target.y=1.6;const direction=new THREE.Vector3().setFromSpherical(new THREE.Spherical(1,THREE.MathUtils.degToRad(74),THREE.MathUtils.degToRad(35))),right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),direction).normalize(),up=new THREE.Vector3().crossVectors(direction,right).normalize();const tanV=Math.tan(THREE.MathUtils.degToRad(this.camera.fov/2)),tanH=tanV*this.camera.aspect;let distance=0;
    for(const x of [this.bounds.min.x,this.bounds.max.x])for(const y of [this.bounds.min.y,this.bounds.max.y])for(const z of [this.bounds.min.z,this.bounds.max.z]){const p=new THREE.Vector3(x,y,z).sub(target);distance=Math.max(distance,Math.abs(p.dot(right))/tanH+p.dot(direction),Math.abs(p.dot(up))/tanV+p.dot(direction));}
    return {target,position:target.clone().addScaledVector(direction,distance*1.18)};
  }
  setView(view,instant=false){
    if(!this.loaded)return;this.view=view;this.controls.autoRotate=false;const detail=view==='detail',pose=detail?{target:new THREE.Vector3(1.72,1.88,3.03),position:new THREE.Vector3(1.42,2.04,4.40)}:this.heroPose();
    this.shadowRoot.querySelector('.top').hidden=detail;this.shadowRoot.querySelector('.hint').hidden=detail;this.shadowRoot.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    if(instant||this.reducedMotion){this.transition=null;this.camera.position.copy(pose.position);this.controls.target.copy(pose.target);this.controls.update();}else this.transition={start:performance.now(),from:this.camera.position.clone(),to:pose.position,targetFrom:this.controls.target.clone(),targetTo:pose.target};
  }
  showError(){this.shadowRoot.querySelector('.status').textContent='3D is unavailable on this device. Use Back to coast to return to the architectural view.';}
  disposeModel(model){model?.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();});});}
  disconnectedCallback(){this.alive=false;cancelAnimationFrame(this.animationFrame);this.resizeObserver?.disconnect();this.intersectionObserver?.disconnect();this.controls?.dispose();this.disposeModel(this.model);this.floor?.geometry.dispose();this.floor?.material.dispose();this.environment?.dispose();this.renderer?.dispose();this.renderer=null;}
}
if(!customElements.get('coastal-home-viewer'))customElements.define('coastal-home-viewer',CoastalHomeViewer);
