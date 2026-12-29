import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const host = document.querySelector(".canvas-wrap");
if (!host) throw new Error("cabin host missing");
const fallback = document.getElementById("cabinCanvas");
const scene = new THREE.Scene();
const cabinRig = new THREE.Group(); scene.add(cabinRig);
const cloudGeo=new THREE.DodecahedronGeometry(.7,0), cloudMat=new THREE.MeshStandardMaterial({color:0xdbeafe,flatShading:true}); const clouds=Array.from({length:12},(_,i)=>{const m=new THREE.Mesh(cloudGeo,cloudMat);m.position.set((i-6)*2,4+(i%3),-10-i*2);scene.add(m);return m;});
scene.background = new THREE.Color(0x111827);
const camera = new THREE.OrthographicCamera(-12, 12, 7, -7, 0.1, 100);
camera.position.set(12, 12, 12); camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.domElement.className = "cabin-3d";
renderer.domElement.setAttribute("aria-label", "3D cabin view"); host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffe8c2, 0x24324a, 2));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(5, 10, 6); scene.add(key);
const warm = new THREE.PointLight(0xffa45b, 3, 18); warm.position.set(0, 4, 0); scene.add(warm);
const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: .8, flatShading: true });
const box = (x,y,z,c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x,y,z), mat(c)); cabinRig.add(m); return m; };
box(16,.35,8,0x4b5563).position.y=-.2;
box(16,2,.35,0x6b7280).position.set(0,1,4); box(16,2,.35,0x6b7280).position.set(0,1,-4);
for (let z=-2.8; z<=2.8; z+=1.4) { box(2,.8,.8,0x2563eb).position.set(-4,.45,z); box(2,.8,.8,0xd97706).position.set(4,.45,z); }
const engine = new THREE.Group(); engine.position.set(0,.8,0); cabinRig.add(engine);
for (const x of [-6,6]) { const e=new THREE.Mesh(new THREE.CylinderGeometry(1,1,2,8),mat(0x374151)); e.rotation.z=Math.PI/2; e.position.x=x; engine.add(e); }
const bubble = document.createElement("canvas"); bubble.width=512; bubble.height=128; const bubbleCtx=bubble.getContext("2d"); const bubbleTex=new THREE.CanvasTexture(bubble); const bubbleSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTex,transparent:true})); bubbleSprite.scale.set(4,1,1); bubbleSprite.position.set(0,3,0); bubbleSprite.visible=false; cabinRig.add(bubbleSprite); let bubbleUntil=0; window.show3DBubble=(sender,text)=>{bubbleCtx.clearRect(0,0,512,128);bubbleCtx.fillStyle="rgba(255,255,255,.92)";bubbleCtx.roundRect(8,8,496,108,24);bubbleCtx.fill();bubbleCtx.fillStyle="#172033";bubbleCtx.font="28px sans-serif";bubbleCtx.fillText(`${String(sender).slice(0,8)}：${String(text).slice(0,14)}`,24,72);bubbleTex.needsUpdate=true;bubbleUntil=performance.now()+3000;bubbleSprite.visible=true;};`nconst loader = new GLTFLoader(); const cache = new Map();
const load = (url) => { if (!cache.has(url)) cache.set(url, new Promise((resolve,reject)=>{ const t=setTimeout(()=>reject(Error("timeout")),8000); loader.load(url,g=>{clearTimeout(t);resolve(g.scene)},undefined,e=>{clearTimeout(t);reject(e)}); })); return cache.get(url); };
fetch("/static/assets/models/manifest.json").then(r=>r.json()).then(manifest=>Promise.all(manifest.models.map(async m=>{ try { const obj=await load(m.path); obj.scale.set(...m.scale); scene.add(obj); } catch (_) {} }))).catch(()=>{});
function resize(){ const w=host.clientWidth, h=host.clientHeight; renderer.setSize(w,h,false); const a=w/h; camera.left=-10*a; camera.right=10*a; camera.top=6; camera.bottom=-6; camera.updateProjectionMatrix(); }
addEventListener("resize",resize); resize();
let turbulence = 0; window.update3DState = (st) => { const n = st?.crises?.length || 0; turbulence = Math.min(1, st?.stats?.turbulence ?? n * .28); };
function animate(){ requestAnimationFrame(animate); engine.rotation.y += .002; clouds.forEach(c=>{c.position.z+=.12;if(c.position.z>10)c.position.z=-24;}); const t=performance.now()/180; cabinRig.rotation.z += ((Math.sin(t*2)*.025*turbulence)-cabinRig.rotation.z)*.12; cabinRig.rotation.x += ((Math.cos(t*1.7)*.018*turbulence)-cabinRig.rotation.x)*.12; cabinRig.position.y=Math.sin(t*2.4)*.08*turbulence; bubbleSprite.material.opacity=Math.max(0,Math.min(1,(bubbleUntil-performance.now())/500)); bubbleSprite.visible=bubbleUntil>performance.now(); renderer.render(scene,camera); } animate();





