import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

const mount = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#b8d7c1');
scene.fog = new THREE.Fog('#b8d7c1', 17, 34);
const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 100);
camera.position.set(8, 7, 11);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.1, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 6;
controls.maxDistance = 20;
controls.update();

scene.add(new THREE.HemisphereLight('#e9fff0', '#697a49', 2.1));
const sun = new THREE.DirectionalLight('#fff2d6', 2.2);
sun.position.set(-5, 10, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const mat = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
const groundMat = mat('#75a86b'), wood = mat('#8b603b'), darkWood = mat('#65452e');
const leafMats = ['#4f8750', '#6c9d59', '#83ad67'].map(c => mat(c));
const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 64), groundMat);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const lawn = new THREE.Mesh(new THREE.BoxGeometry(15, 0.16, 12), mat('#83b978'));
lawn.position.y = 0.02; lawn.receiveShadow = true; scene.add(lawn);

function box(w,h,d,m,x,y,z) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
  o.position.set(x,y,z); o.castShadow = true; o.receiveShadow = true; scene.add(o); return o;
}
function sphere(r,m,x,y,z,sx=1,sy=1,sz=1) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);
  o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.castShadow = true; scene.add(o); return o;
}
function tree(x,z,size=1) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13*size,0.2*size,1.7*size,8),wood);
  trunk.position.set(x,0.85*size,z); trunk.castShadow = true; scene.add(trunk);
  for(let i=0;i<5;i++) {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry((0.72+Math.random()*0.2)*size,1),leafMats[i%3]);
    crown.position.set(x+(Math.random()-0.5)*0.8*size,1.8*size+Math.random()*0.65*size,z+(Math.random()-0.5)*0.8*size);
    crown.castShadow = true; scene.add(crown);
  }
}
tree(-5,-3,1.25); tree(5,-3,1.15); tree(-5,3,0.8); tree(5,3,0.9);
for(let i=0;i<16;i++) {
  const x=-6+Math.random()*12,z=-5+Math.random()*10;
  if(Math.abs(x)>2.3||Math.abs(z)>2.3) sphere(0.18,leafMats[i%3],x,0.16,z,1,1.3,1);
}
// Hek, tuinpad en vogelhuisje
for(let i=0;i<16;i++){box(0.12,0.75,0.12,wood,-7,0.38,-5.7+i*0.75);box(0.12,0.75,0.12,wood,7,0.38,-5.7+i*0.75);}
box(14,0.12,0.12,darkWood,0,0.7,-5.7); box(14,0.12,0.12,darkWood,0,0.35,-5.7);
for(let i=0;i<7;i++) box(0.65,0.08,0.8,mat('#c4b99b'),-1.8+i*0.6,0.13,2.7);
box(0.8,1,0.7,wood,-3,1.1,-1.7);
const roof=new THREE.Mesh(new THREE.ConeGeometry(0.75,0.55,4),mat('#9a5941'));
roof.position.set(-3,1.85,-1.7); roof.rotation.y=Math.PI/4; roof.castShadow=true; scene.add(roof);
sphere(0.13,darkWood,-3,0.95,-1.33);
// Voederstation
box(0.12,2.2,0.12,wood,2.7,1.1,-0.8);
box(1.05,0.1,0.7,darkWood,2.7,2.15,-0.8);
box(0.72,0.12,0.5,mat('#d9b879'),2.7,1.65,-0.8);
const roof2=new THREE.Mesh(new THREE.ConeGeometry(0.8,0.45,4),mat('#a45f3d'));
roof2.position.set(2.7,2.45,-0.8); roof2.rotation.y=Math.PI/4; roof2.castShadow=true; scene.add(roof2);
for(let i=0;i<7;i++) sphere(0.045,mat('#e5c76a'),2.35+Math.random()*0.7,1.74,-0.98+Math.random()*0.35);
// Bloemen
for(let i=0;i<22;i++) {
  const x=-6+Math.random()*12,z=-4+Math.random()*8;
  if(Math.abs(x)<2.5&&Math.abs(z)<2.4) continue;
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.025,0.42,5),mat('#477c43'));
  stem.position.set(x,0.22,z); scene.add(stem);
  sphere(0.11,[mat('#e6a4a9'),mat('#f2d16d'),mat('#eee8d8')][i%3],x,0.45,z,0.8,0.7,0.8);
}

const species = [
  {id:'mees',name:'Koolmees',emoji:'🐦',body:'#e5c34c',wing:'#293d37',head:'#202c2b'},
  {id:'roodborst',name:'Roodborst',emoji:'🧡',body:'#a96a42',wing:'#79513c',head:'#76503c'},
  {id:'mus',name:'Huismus',emoji:'🐤',body:'#a98b69',wing:'#735b45',head:'#806b55'},
  {id:'vink',name:'Vink',emoji:'🐦',body:'#b77b4e',wing:'#343e45',head:'#a96b4a'},
  {id:'merel',name:'Merel',emoji:'⚫',body:'#252b29',wing:'#171e1c',head:'#202725'},
  {id:'putter',name:'Putter',emoji:'🌈',body:'#d7b64c',wing:'#252d2b',head:'#242b29'}
];
let food=8;
const discovered=new Set(), birds=[];
let toastTimer;
const foodCount=document.querySelector('#food-count');
const birdCount=document.querySelector('#bird-count');
const collection=document.querySelector('#collection');
const status=document.querySelector('#status');
const feedButton=document.querySelector('#feed-button');

function updateUI() {
  foodCount.textContent=food;
  birdCount.textContent=discovered.size;
  document.querySelector('#collection-count').textContent=discovered.size+' / '+species.length;
  collection.innerHTML=species.map(s=>'<div class="species '+(discovered.has(s.id)?'found':'')+'"><span class="emoji">'+(discovered.has(s.id)?s.emoji:'？')+'</span><strong>'+(discovered.has(s.id)?s.name:'Onbekend')+'</strong></div>').join('');
  feedButton.disabled=food<=0;
}
function toast(msg) {
  const el=document.querySelector('#toast'); el.textContent=msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2100);
}
function birdMesh(s) {
  const g=new THREE.Group();
  const body=sphere(0.34,mat(s.body),0,0,0,1.25,0.85,0.8); body.castShadow=true; g.add(body);
  g.add(sphere(0.22,mat(s.head),0.22,0.22,0,1,1,1));
  g.add(sphere(0.22,mat(s.wing),-0.08,0.08,0.23,1.1,0.65,0.25));
  const beak=new THREE.Mesh(new THREE.ConeGeometry(0.075,0.24,6),mat('#d9a14d'));
  beak.rotation.z=-Math.PI/2; beak.position.set(0.49,0.2,0); g.add(beak);
  g.add(sphere(0.035,mat('#101512'),0.3,0.28,0.19));
  const tail=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.42,5),mat(s.wing));
  tail.rotation.z=Math.PI/2; tail.position.set(-0.48,-0.02,0); g.add(tail);
  g.userData.species=s; g.traverse(o=>{if(o.isMesh)o.castShadow=true}); return g;
}
function spawnBird() {
  const available=species.filter(s=>!discovered.has(s.id));
  const pool=available.length?available:species;
  const s=pool[Math.floor(Math.random()*pool.length)];
  const g=birdMesh(s);
  g.position.set(-7+Math.random()*14,0.9,-5+Math.random()*2);
  g.userData.target=new THREE.Vector3(2.7,0.9,-0.5);
  g.userData.phase=Math.random()*6;
  scene.add(g); birds.push(g);
  status.textContent='Er komt een '+s.name.toLowerCase()+' aangevlogen! Tik op de vogel om hem te ontdekken.';
}
feedButton.addEventListener('click',()=>{
  if(food<=0)return;
  food--; updateUI(); spawnBird();
  status.textContent='Je hebt voer gestrooid. Er komt misschien een vogel kijken!';
  toast('Vogelvoer gestrooid 🌾');
});
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{
  const rect=renderer.domElement.getBoundingClientRect();
  pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
  pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer,camera);
  const hits=raycaster.intersectObjects(birds,true);
  if(!hits.length)return;
  let obj=hits[0].object;
  while(obj.parent&&!obj.userData.species)obj=obj.parent;
  const s=obj.userData.species;
  if(!s)return;
  if(!discovered.has(s.id)){
    discovered.add(s.id); updateUI(); toast(s.name+' ontdekt! ✨');
    status.textContent='Mooi! Je hebt de '+s.name.toLowerCase()+' aan je vogelboek toegevoegd.';
  } else toast('Dit is een '+s.name+'!');
});
function resize(){
  const w=mount.clientWidth,h=mount.clientHeight;
  camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h,false);
}
new ResizeObserver(resize).observe(mount); resize();
let last=0;
function animate(t){
  requestAnimationFrame(animate);
  const dt=Math.min((t-last)/1000,0.04); last=t;
  controls.update();
  for(const b of birds){
    const dir=b.userData.target.clone().sub(b.position);
    if(dir.length()>0.12){dir.normalize();b.position.addScaledVector(dir,dt*1.1);b.rotation.y=Math.atan2(dir.x,dir.z);}
    b.position.y=0.88+Math.sin(t*0.004+b.userData.phase)*0.055;
    b.rotation.z=Math.sin(t*0.003+b.userData.phase)*0.035;
  }
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
updateUI();
