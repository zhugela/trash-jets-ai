import * as THREE from "three";

const frame = document.querySelector(".canvas-wrap");
if (!frame) throw new Error("cabin host missing");
const host = document.createElement("div");
host.className = "scene-viewport";
const fallback = document.getElementById("cabinCanvas");
frame.insertBefore(host, fallback);
host.appendChild(fallback);
const scanlines = frame.querySelector(".scanlines");
if (scanlines) host.appendChild(scanlines);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x071311);
const camera = new THREE.OrthographicCamera(-12, 12, 7, -7, .1, 100);
camera.position.set(13, 15, 15); camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.domElement.className = "cabin-3d"; renderer.domElement.setAttribute("aria-label", "3D cabin view"); host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xaaffb4, 0x07100d, 2.1));
const key = new THREE.DirectionalLight(0xc8ffd2, 2.6); key.position.set(5, 12, 8); scene.add(key);
const redLight = new THREE.PointLight(0xff4d3d, 0, 12); redLight.position.set(0, 5, 0); scene.add(redLight);
const greenMat = new THREE.MeshStandardMaterial({ color: 0x21483b, roughness: .8, metalness: .2 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x10221d, roughness: .9 });
const trimMat = new THREE.MeshStandardMaterial({ color: 0x7dff72, emissive: 0x183d1a, roughness: .65 });
const fireMat = new THREE.MeshStandardMaterial({ color: 0xff573d, emissive: 0x7a160c, emissiveIntensity: 1.7 });
const cabin = new THREE.Group(); scene.add(cabin);
const box = (size, material, position, parent = cabin) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material); m.position.set(...position); parent.add(m); return m; };
box([18,.25,10], darkMat, [0,-.3,0]); box([18,3,.25], greenMat, [0,1.2,-5]); box([18,3,.25], greenMat, [0,1.2,5]);
for (let x=-7.5;x<=7.5;x+=3) { box([.08,1.5,3.1], trimMat, [x,1.35,-4.82]); box([.08,1.5,3.1], trimMat, [x,1.35,4.82]); }
box([2.2,2.5,1.5], darkMat, [8,1,0]); box([.15,1.8,1.2], trimMat, [8.9,1.35,0]);
const stationPos = { engine_top:[-5,0,-2.8], engine_bottom:[-5,0,2.8], cockpit:[6.1,0,0], cabin:[0,0,0] };
const stationMeshes = new Map();
function labelTexture(text, color="#91ff72", bg="rgba(4,16,12,.92)") { const c=document.createElement("canvas"); c.width=512;c.height=96;const x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.strokeStyle=color;x.strokeRect(2,2,c.width-4,c.height-4);x.fillStyle=color;x.font="bold 25px monospace";x.textAlign="center";x.fillText(text.slice(0,25),256,59);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t; }
function sprite(text, scale=[2.4,.45,1], color="#91ff72") { const s=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTexture(text,color),transparent:true,depthTest:false}));s.scale.set(...scale);return s; }
for (const [id,pos] of Object.entries(stationPos)) { const g=new THREE.Group(); g.position.set(...pos); cabin.add(g); box([2.2,.55,1.5], id === "cockpit" ? trimMat : greenMat, [0,.15,0], g); box([1.55,.75,.85], darkMat, [0,.72,0], g); const sign=sprite(id === "engine_top" ? "ENGINE // TOP" : id === "engine_bottom" ? "ENGINE // LOW" : id.toUpperCase(), [2.5,.42,1]); sign.position.set(0,1.55,0);g.add(sign); stationMeshes.set(id,{group:g,sign,fire:null,bar:null}); }
const playerMeshes = new Map();
function makePlayer(p) { const g=new THREE.Group(); const body=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.52,4,8),new THREE.MeshStandardMaterial({color:0x58d4ff,roughness:.65}));g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,8),new THREE.MeshStandardMaterial({color:0xffd39b}));head.position.y=.7;g.add(head);const tag=sprite(String(p.name||"CREW").slice(0,14),[1.55,.3,1],p.is_ai?"#ff9b52":"#d5f4d2");tag.position.y=1.35;g.add(tag);cabin.add(g);return g; }
function mapXY(x,y){return [((Number(x)||400)-400)/38,0,((Number(y)||220)-220)/30];}
function syncStation(id, crisis) { const item=stationMeshes.get(id);if(!item)return;if(crisis&&!item.fire){item.fire=new THREE.Mesh(new THREE.ConeGeometry(.34,.85,7),fireMat);item.fire.position.set(0,1.65,0);item.fire.rotation.z=Math.PI;item.group.add(item.fire);item.bar=sprite("REPAIR 0%",[1.8,.3,1],"#ff695e");item.bar.position.set(0,2.15,0);item.group.add(item.bar)} if(!crisis&&item.fire){item.group.remove(item.fire);item.group.remove(item.bar);item.fire=null;item.bar=null} if(crisis&&item.bar){item.bar.material.map=labelTexture("REPAIR "+Math.round(crisis.progress||0)+"%",(crisis.progress||0)>65?"#91ff72":"#ff695e");item.bar.material.needsUpdate=true}}
let currentState=null;let turbulence=0;window.update3DState=(st)=>{currentState=st;const active=new Map((st?.crises||[]).map(c=>[c.station,c]));Object.keys(stationPos).forEach(id=>syncStation(id,active.get(id)));const seen=new Set();(st?.players||[]).forEach(p=>{seen.add(p.id);let m=playerMeshes.get(p.id);if(!m){m=makePlayer(p);playerMeshes.set(p.id,m)}const [x,,z]=mapXY(p.x,p.y);m.position.set(x,.2,z);m.children[0].material.color.set(p.color|| (p.is_ai?0xff9b52:0x58d4ff));m.children[0].scale.y=p.interacting?1.2:1});for(const [id,m] of playerMeshes)if(!seen.has(id)){cabin.remove(m);playerMeshes.delete(id)}turbulence=Math.min(1,(st?.crises?.length||0)*.22)};
function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),a=w/h;renderer.setSize(w,h,false);camera.left=-10*a;camera.right=10*a;camera.top=6;camera.bottom=-6;camera.updateProjectionMatrix()}addEventListener("resize",resize);resize();
function animate(t){requestAnimationFrame(animate);const wobble=Math.sin(t/180)*.015*turbulence;cabin.rotation.z+=(wobble-cabin.rotation.z)*.08;cabin.rotation.x+=(Math.cos(t/230)*.012*turbulence-cabin.rotation.x)*.08;redLight.intensity=(currentState?.crises?.length||0)?1.8+Math.sin(t/90)*.7:0;for(const item of stationMeshes.values())if(item.fire)item.fire.rotation.y+=.08;renderer.render(scene,camera)}requestAnimationFrame(animate);
