import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9d7e7);
scene.fog = new THREE.Fog(0xb9d7e7, 18, 38);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(8, 8, 11);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf7ff, 0x647b4e, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d7, 2.2);
sun.position.set(-5, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048);
scene.add(sun);

const mat = (color, roughness=.9) => new THREE.MeshStandardMaterial({color, roughness});
const grassMat=mat(0x75a85e), soilMat=mat(0x8c704e), woodMat=mat(0x765039), leafMat=mat(0x397d42), leaf2=mat(0x5d9b4e);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(22,22), grassMat);
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
const path = new THREE.Mesh(new THREE.BoxGeometry(2.2,.06,10), mat(0xbba987));
path.position.set(0,.02,5); path.receiveShadow=true; scene.add(path);
const fenceMat=mat(0xead8b5);
for(let x=-8;x<=8;x+=1.2){const post=new THREE.Mesh(new THREE.BoxGeometry(.12,1.05,.12),woodMat);post.position.set(x,.52,-8);post.castShadow=true;scene.add(post)}
for(const y of [.35,.75]){const rail=new THREE.Mesh(new THREE.BoxGeometry(16.2,.09,.09),fenceMat);rail.position.set(0,y,-8);scene.add(rail)}
// distant hedge
for(let x=-9;x<=9;x+=1.3){const h=new THREE.Mesh(new THREE.SphereGeometry(1.05,12,10),leafMat);h.scale.set(1.1,.8,.75);h.position.set(x,.65,-7.2);h.castShadow=true;scene.add(h)}

const objects=[];
const birds=[];
let food=12, mode=null, selected=null;
const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
let dragging=false,lastX=0,lastY=0, cameraAngle=.65,cameraRadius=14,cameraHeight=8;
const groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);

function makeTree(x,z,scale=1){
 const g=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*scale,.28*scale,2.1*scale,9),woodMat);trunk.position.y=1.05*scale;trunk.castShadow=true;g.add(trunk);
 for(let i=0;i<5;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((.85+Math.random()*.22)*scale,2),i%2?leafMat:leaf2);crown.position.set((Math.random()-.5)*.8*scale,(2.25+Math.random()*.75)*scale,(Math.random()-.5)*.8*scale);crown.castShadow=true;g.add(crown)}
 g.position.set(x,0,z);scene.add(g);return g;
}
function makeShrub(x,z){
 const g=new THREE.Group();for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.48,12,10),i%2?leaf2:leafMat);s.position.set((Math.random()-.5)*.7,.42+Math.random()*.15,(Math.random()-.5)*.55);s.castShadow=true;g.add(s)}g.position.set(x,0,z);scene.add(g);return g;
}
function makeFlowers(x,z){
 const g=new THREE.Group();for(let i=0;i<9;i++){const a=i*2.4,xx=Math.cos(a)*(.2+Math.random()*.3),zz=Math.sin(a)*(.2+Math.random()*.3);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018,.025,.42,5),mat(0x397c39));stem.position.set(xx,.21,zz);g.add(stem);const bloom=new THREE.Mesh(new THREE.SphereGeometry(.13,8,7),mat([0xf2d34f,0xe58aab,0xffffff][i%3]));bloom.scale.set(1,.55,1);bloom.position.set(xx,.46,zz);g.add(bloom)}g.position.set(x,0,z);scene.add(g);return g;
}
function makeBath(x,z){
 const g=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,.55,12),woodMat);stem.position.y=.28;g.add(stem);const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.62,.48,.16,24),mat(0x9caeb0));bowl.position.y=.58;g.add(bowl);const water=new THREE.Mesh(new THREE.CircleGeometry(.51,24),mat(0x64b9d1,.3));water.rotation.x=-Math.PI/2;water.position.y=.67;g.add(water);g.position.set(x,0,z);scene.add(g);return g;
}
function makeBox(x,z){
 const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.62,.75,.55),mat(0xb58a5d));body.position.y=1.25;g.add(body);const roof=new THREE.Mesh(new THREE.ConeGeometry(.52,.38,4),mat(0x704b35));roof.rotation.y=Math.PI/4;roof.position.y=1.82;g.add(roof);const hole=new THREE.Mesh(new THREE.CircleGeometry(.11,16),mat(0x29251e));hole.position.set(0,1.32,.281);g.add(hole);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,1.15,8),woodMat);pole.position.y=.58;g.add(pole);g.position.set(x,0,z);scene.add(g);return g;
}
function makeFeeder(x,z){
 const g=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,1.6,8),woodMat);pole.position.y=.8;g.add(pole);const tray=new THREE.Mesh(new THREE.BoxGeometry(.8,.09,.55),woodMat);tray.position.y=1.55;g.add(tray);const roof=new THREE.Mesh(new THREE.ConeGeometry(.58,.36,4),mat(0x9c5c37));roof.rotation.y=Math.PI/4;roof.position.y=2.05;g.add(roof);g.position.set(x,0,z);scene.add(g);return g;
}
const makers={tree:makeTree,shrub:makeShrub,flowers:makeFlowers,bath:makeBath,box:makeBox,feeder:makeFeeder};
const labels={tree:'Boom',shrub:'Struik',flowers:'Bloemen',bath:'Vogelbad',box:'Nestkast',feeder:'Voederplek'};
function addObject(type,x,z,initial=false){
 const obj=makers[type](x,z);obj.userData={type,label:labels[type]};objects.push(obj);
 if(!initial) showNotice(`${labels[type]} geplaatst`);return obj;
}
addObject('tree',-5,-3,true);addObject('shrub',-3,-1,true);addObject('flowers',3,-2,true);addObject('feeder',4,1,true);addObject('bath',-2,3,true);

const species=[
 {name:'Koolmees',emoji:'🐦',body:0x3877a0,belly:0xe5d36a,head:0x202a2d,beak:0x30302b,likes:['feeder','tree','shrub','box']},
 {name:'Roodborst',emoji:'🐤',body:0x806044,belly:0xc56b43,head:0x795b43,beak:0x382d25,likes:['shrub','flowers','bath']},
 {name:'Huismus',emoji:'🐦',body:0x987b58,belly:0xd9c8a4,head:0x866a4c,beak:0x36302a,likes:['shrub','feeder','box']},
 {name:'Vink',emoji:'🐦',body:0x9d6947,belly:0xd8c6a5,head:0x6d554b,beak:0x8d7554,likes:['tree','feeder','flowers']},
 {name:'Merel',emoji:'🐦',body:0x292b2c,belly:0x343434,head:0x202122,beak:0xe4b52f,likes:['shrub','flowers','bath']},
 {name:'Putter',emoji:'🐦',body:0xb8a66d,belly:0xe2d6ae,head:0x292323,beak:0xd4b33f,likes:['flowers','feeder','tree']}
];
function createBird(s,index){
 const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.SphereGeometry(.34,18,14),mat(s.body));body.scale.set(1.25,.85,.85);body.position.y=.45;body.castShadow=true;g.add(body);
 const belly=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),mat(s.belly));belly.scale.set(1.0,.8,.5);belly.position.set(0,.37,.22);g.add(belly);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.22,16,14),mat(s.head));head.position.set(.22,.72,-.02);head.castShadow=true;g.add(head);
 const beak=new THREE.Mesh(new THREE.ConeGeometry(.075,.2,8),mat(s.beak));beak.rotation.x=Math.PI/2;beak.rotation.z=-Math.PI/2;beak.position.set(.43,.69,.01);g.add(beak);
 const eyeMat=new THREE.MeshStandardMaterial({color:0x080a08});
 for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),eyeMat);eye.position.set(.29,.77,side*.18);g.add(eye)}
 const wing=new THREE.Group();const wingMesh=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),mat(s.body));
 wingMesh.scale.set(.36,.09,.2);wingMesh.position.set(-.05,.53,.27);wingMesh.rotation.z=-.2;wing.add(wingMesh);g.add(wing);
 g.userData={wing,phase:Math.random()*6,home:new THREE.Vector3((Math.random()-.5)*7,0,(Math.random()-.5)*5),speed:.35+Math.random()*.25};
 g.position.copy(g.userData.home);g.position.y=.04;scene.add(g);return g;
}
const seen=new Set();
function refreshBirdList(){
 const root=document.querySelector('#birds');root.innerHTML='';
 species.forEach(s=>{const found=seen.has(s.name);const row=document.createElement('div');row.className='bird-row';row.innerHTML=`<div class="bird-icon">${found?s.emoji:'❔'}</div><div class="bird-info"><div class="bird-name">${found?s.name:'Onbekende vogel'}</div><div class="bird-desc">${found?'Gezien in jouw tuin':'Nog niet gespot'}</div></div><div class="status">${found?'✓ ontdekt':'—'}</div>`;root.appendChild(row)});
}
refreshBirdList();
function habitatScore(s){let score=0;for(const o of objects){if(s.likes.includes(o.userData.type))score+=({tree:2,shrub:2,flowers:1,bath:2,box:2,feeder:2}[o.userData.type]||1)}return score}
function maybeSpawnBird(){
 if(birds.length>=5)return;
 const candidates=species.filter(s=>!seen.has(s.name)||Math.random()<.25).map(s=>({s,score:habitatScore(s)})).filter(x=>x.score>=2);
 if(!candidates.length)return;
 const pick=candidates[Math.floor(Math.random()*candidates.length)].s;
 const b=createBird(pick,birds.length);birds.push({mesh:b,species:pick,age:0,perch:Math.random()*8});seen.add(pick.name);refreshBirdList();showNotice(`${pick.name} is op bezoek!`);
}
function showNotice(message){const n=document.querySelector('#notice');n.textContent=message;n.classList.add('show');clearTimeout(showNotice.timer);showNotice.timer=setTimeout(()=>n.classList.remove('show'),2100)}
function updateCamera(){camera.position.set(Math.sin(cameraAngle)*cameraRadius,cameraHeight,Math.cos(cameraAngle)*cameraRadius);camera.lookAt(0,0,0)}
updateCamera();
function resize(){const w=mount.clientWidth,h=mount.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
new ResizeObserver(resize).observe(mount);resize();

renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;cameraAngle-=dx*.006;cameraHeight=Math.max(4,Math.min(13,cameraHeight+dy*.025));updateCamera()});
renderer.domElement.addEventListener('pointerup',e=>{dragging=false;const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hit=new THREE.Vector3();if(!raycaster.ray.intersectPlane(groundPlane,hit))return;
 if(mode==='remove'){let nearest=null,dist=1.5;for(const o of objects){const d=o.position.distanceTo(new THREE.Vector3(hit.x,0,hit.z));if(d<dist){dist=d;nearest=o}}if(nearest){scene.remove(nearest);objects.splice(objects.indexOf(nearest),1);showNotice(`${nearest.userData.label} verwijderd`)}else showNotice('Tik dichter bij een tuinonderdeel');}
 else if(mode){if(Math.abs(hit.x)>8||Math.abs(hit.z)>7){showNotice('Kies een plek binnen de tuin');return}addObject(mode,hit.x,hit.z);mode=null;selected=null;updateModeUI()}
});
renderer.domElement.addEventListener('wheel',e=>{cameraRadius=Math.max(8,Math.min(22,cameraRadius+e.deltaY*.01));updateCamera()},{passive:true});

function updateModeUI(){document.querySelectorAll('.build').forEach(b=>b.classList.toggle('active',b.dataset.item===mode));document.querySelector('#mode').textContent=mode?`Plaats nu: ${labels[mode]} — tik op het gras.`:mode==='remove'?'Tik op een onderdeel om het te verwijderen.':'Selecteer een tuinonderdeel.'}
document.querySelectorAll('.build').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.item;updateModeUI()}));
document.querySelector('#removeMode').addEventListener('click',()=>{mode='remove';updateModeUI();document.querySelector('#mode').textContent='Tik op een onderdeel om het te verwijderen.'});
document.querySelector('#cancelMode').addEventListener('click',()=>{mode=null;updateModeUI()});
document.querySelector('#feedBtn').addEventListener('click',()=>{if(food<=0){showNotice('Je voer is op!');return}food--;document.querySelector('#food').textContent=food;showNotice('Je strooit wat zaadjes. Vogels worden aangetrokken!');maybeSpawnBird();setTimeout(maybeSpawnBird,1800)});
document.querySelector('#resetBtn').addEventListener('click',()=>{if(!confirm('Weet je zeker dat je de tuin opnieuw wilt beginnen?'))return;objects.splice(0).forEach(o=>scene.remove(o));birds.splice(0).forEach(b=>scene.remove(b.mesh));seen.clear();food=12;document.querySelector('#food').textContent=food;addObject('tree',-5,-3,true);addObject('shrub',-3,-1,true);addObject('flowers',3,-2,true);addObject('feeder',4,1,true);addObject('bath',-2,3,true);refreshBirdList();showNotice('Je tuin is vernieuwd')});

const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();birds.forEach((b,i)=>{const m=b.mesh;m.userData.phase+=.025;m.position.x=b.mesh.userData.home.x+Math.sin(t*.55+i)*.65;m.position.z=b.mesh.userData.home.z+Math.cos(t*.42+i)*.5;m.position.y=.08+Math.abs(Math.sin(t*2+i))*.08;m.rotation.y=Math.sin(t*.5+i)*.3;m.userData.wing.rotation.x=Math.sin(t*9+i)*.5});renderer.render(scene,camera)}
animate();
setInterval(()=>{if(Math.random()<.7)maybeSpawnBird()},12000);
