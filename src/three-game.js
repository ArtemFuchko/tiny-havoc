// @ts-nocheck
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import './ui/style.css';


const SPECS=[
 {name:'Speedster',color:'#e43b35',accent:'#ffd45b',kind:'sport'},
 {name:'Racer',color:'#176be5',accent:'#f2f2f2',kind:'sport'},
 {name:'Bandit',color:'#e9a923',accent:'#292929',kind:'muscle'},
 {name:'Tank',color:'#668d43',accent:'#252e22',kind:'heavy'},
 {name:'Nightrider',color:'#632f9e',accent:'#25d8e8',kind:'sport'},
 {name:'Drifter',color:'#e9e9e3',accent:'#e44739',kind:'rally'},
 {name:'Pirate',color:'#08a6b8',accent:'#f4d36a',kind:'buggy'},
 {name:'Cute',color:'#ed77b6',accent:'#fff0f8',kind:'compact'},
 {name:'Rebel',color:'#303945',accent:'#f16c32',kind:'muscle'},
 {name:'Military',color:'#77834c',accent:'#d6c9a0',kind:'heavy'}
];

const canvas=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color('#a9c5c6');
scene.fog=new THREE.Fog('#a9c5c6',100,260);
const camera=new THREE.PerspectiveCamera(48,1,.1,500);
camera.position.set(0,35,45);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
scene.add(new THREE.HemisphereLight('#e9f4f2','#59634a',2.1));
const sun=new THREE.DirectionalLight('#fff0d6',3.2);
sun.position.set(-35,65,28);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;
scene.add(sun);

const mat=(color,roughness=.72,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const grass=mat('#71865a'),road=mat('#424849'),roadEdge=mat('#d2c8a9'),white=mat('#f3eee0'),dark=mat('#20282b'),glass= new THREE.MeshStandardMaterial({color:'#9bc9d0',roughness:.22,metalness:.1});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=true;scene.add(ground);

const points=[
 new THREE.Vector3(-44,0,-22),new THREE.Vector3(-20,0,-43),new THREE.Vector3(22,0,-42),
 new THREE.Vector3(47,0,-20),new THREE.Vector3(43,0,20),new THREE.Vector3(20,0,43),
 new THREE.Vector3(-20,0,42),new THREE.Vector3(-48,0,18),new THREE.Vector3(-52,0,-4)
];
const track=new THREE.CatmullRomCurve3(points,true,'catmullrom',.45);
const TRACK_WIDTH=15;
const startPoint=track.getPointAt(0),startTangent=track.getTangentAt(0);
for(let row=0;row<2;row++)for(let col=0;col<12;col++){
 const tile=new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH/12,.06,0.8),mat((row+col)%2===0?'#f7f3e7':'#242a29'));
 tile.position.set(startPoint.x-startTangent.x*(row*.85),.08,startPoint.z-startTangent.z*(row*.85));
 tile.position.x+=(-startTangent.z)*(col-5.5)*(TRACK_WIDTH/12);
 tile.position.z+=startTangent.x*(col-5.5)*(TRACK_WIDTH/12);
 tile.rotation.y=Math.atan2(-startTangent.z,startTangent.x);scene.add(tile);
}
function roadMesh(width,y,material){
 const verts=[],indices=[];
 const steps=480;
 for(let i=0;i<=steps;i++){
  const u=i/steps,p=track.getPointAt(u),t=track.getTangentAt(u),nx=-t.z,nz=t.x;
  verts.push(p.x+nx*width/2,y,p.z+nz*width/2,p.x-nx*width/2,y,p.z-nz*width/2);
  if(i<steps){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,material);mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
roadMesh(TRACK_WIDTH+3,.01,roadEdge);roadMesh(TRACK_WIDTH,-.0,road);
roadMesh(TRACK_WIDTH+7,-.12,mat('#9a8b68'));
const stripeMat=mat('#f4e7c2');
for(let i=0;i<120;i++){
 const u=i/120,p=track.getPointAt(u),t=track.getTangentAt(u);
 const dash=new THREE.Mesh(new THREE.BoxGeometry(1.1,.035,.16),stripeMat);
 dash.position.set(p.x,.045,p.z);dash.rotation.y=Math.atan2(-t.z,t.x);scene.add(dash);
}
function barrier(side){
 const geo=new THREE.BoxGeometry(2.8,.85,.65),material=mat(side===1?'#e7e2d4':'#c94d3b');
 for(let i=0;i<180;i++){
  const p=track.getPointAt(i/180),t=track.getTangentAt(i/180),nx=-t.z,nz=t.x;
  const b=new THREE.Mesh(geo,material);b.position.set(p.x+nx*side*9.5,.48,p.z+nz*side*9.5);b.rotation.y=Math.atan2(-t.z,t.x);b.castShadow=true;b.receiveShadow=true;scene.add(b);
 }
}
barrier(1);barrier(-1);
function tree(x,z,s=1){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28*s,.42*s,2.1*s,7),mat('#6a4930'));
 trunk.position.set(x,1*s,z);trunk.castShadow=true;scene.add(trunk);
 for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry((2.1-i*.28)*s,3.2*s,7),mat(i===1?'#486b48':'#567b50'));crown.position.set(x,(3.0+i*1.25)*s,z);crown.castShadow=true;scene.add(crown);}
}
for(let i=0;i<70;i++){
 const a=i*2.399,r=67+(i%5)*7;tree(Math.cos(a)*r,Math.sin(a)*r,.7+(i%4)*.12);
}
function rock(x,z,s){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),mat('#887f6c'));m.position.set(x,s*.55,z);m.scale.y=.7;m.castShadow=true;scene.add(m);}
for(let i=0;i<45;i++){const a=i*2.17,r=59+(i%4)*8;rock(Math.cos(a)*r,Math.sin(a)*r,1.3+(i%3)*.8);}

function box(parent,w,h,d,material,x,y,z){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function makeCar(spec){
 const g=new THREE.Group(),body=mat(spec.color,.35,.08),accent=mat(spec.accent,.35,.05);
 const wheelMat=mat('#171b1c'),hub=mat('#c4c9c4',.28,.6);
 const length=spec.kind==='heavy'?4.3:spec.kind==='buggy'?3.8:4.1;
 box(g,length,.85,2.25,body,0,.82,0);
 box(g,length*.55,.85,1.78,body,-.18,1.52,0);
 box(g,.16,.12,2.28,accent,length*.34,1.05,0);
 const wind=new THREE.Mesh(new THREE.BoxGeometry(1.2,.56,1.7),glass);wind.position.set(.35,1.72,0);wind.rotation.z=-.12;g.add(wind);
 box(g,.8,.14,2.3,accent,-length*.38,1.27,0);
 if(spec.kind==='sport'||spec.kind==='muscle'){
  box(g,.8,.2,2.5,accent,-length*.5,1.2,0);
  box(g,.18,.16,2.2,white,length*.5,1.05,0);
 }
 if(spec.kind==='heavy'){box(g,1.25,.25,2.35,accent,-.5,2.0,0);box(g,.65,.32,.3,dark,-1.45,1.65,.98);box(g,.65,.32,.3,dark,-1.45,1.65,-.98);}
 if(spec.kind==='buggy'){
  for(const z of [-.9,.9]){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.35,8),accent);bar.position.set(-.35,1.85,z);bar.rotation.z=-.25;g.add(bar);}
  box(g,1.2,.12,1.8,dark,-.3,2.2,0);
 }
 if(spec.kind==='rally'){box(g,.25,.25,2.4,accent,-1.55,1.55,0);box(g,.45,.18,2.1,accent,1.55,1.5,0);}
 if(spec.kind==='compact'){const topper=new THREE.Mesh(new THREE.SphereGeometry(.38,12,8),accent);topper.scale.set(1,.5,1.3);topper.position.set(-.3,2.0,0);g.add(topper);}
 for(const x of [-1.25,1.25])for(const z of [-1.23,1.23]){
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.34,14),wheelMat);tire.rotation.x=Math.PI/2;tire.position.set(x,.53,z);tire.castShadow=true;g.add(tire);
  const center=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.36,12),hub);center.rotation.x=Math.PI/2;center.position.copy(tire.position);g.add(center);
 }
 for(const z of [-.72,.72]){
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(.12,.22,.38),mat('#fff1bd',.25));lamp.position.set(length*.51,1.02,z);g.add(lamp);
 }
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.8,20),new THREE.MeshBasicMaterial({color:'#18231c',transparent:true,opacity:.22}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.08;shadow.scale.set(1.2,.8,1);g.add(shadow);
 return g;
}


let racers=[],shots=[],pickups=[],effects=[],mines=[];
let selected=0,running=false,elapsed=0,lapCount=4,boost=100,countdown=0,finishOrder=[],raceEnded=false;
let weapon='BLASTER',ammo=0,damageFlash=0;
const keys={};
let player;
const $=(id)=>document.getElementById(id);
const overlay=$('overlay'),grid=$('car-grid');
const pickupGroup=new THREE.Group();scene.add(pickupGroup);
const pickupMaterial=new THREE.MeshStandardMaterial({color:'#ffd45b',emissive:'#d68a16',emissiveIntensity:1.6,metalness:.45,roughness:.25});
const pickupRingMaterial=new THREE.MeshStandardMaterial({color:'#fff1b8',emissive:'#e4b83b',emissiveIntensity:1.2});
for(let i=0;i<8;i++){
 const u=.065+i*.117,p=track.getPointAt(u),t=track.getTangentAt(u),side=i%2?1:-1;
 const group=new THREE.Group();group.position.set(p.x-t.z*side*3.1,.95,p.z+t.x*side*3.1);
 const cube=new THREE.Mesh(new THREE.OctahedronGeometry(.8,0),pickupMaterial);cube.castShadow=true;group.add(cube);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,.08,8,24),pickupRingMaterial);ring.rotation.x=Math.PI/2;group.add(ring);
 group.userData={active:true,respawn:0,baseY:.95};pickupGroup.add(group);pickups.push(group);
}
SPECS.forEach((s,i)=>{const b=document.createElement('button');b.className='car-choice'+(i===0?' active':'');b.innerHTML='<span class="swatch" style="--paint:'+s.color+'"></span><strong>'+s.name+'</strong><small>'+s.kind.toUpperCase()+'</small>';b.onclick=()=>{selected=i;grid.querySelectorAll('button').forEach(x=>x.classList.remove('active'));b.classList.add('active');};grid.appendChild(b);});
function place(r){
 const p=track.getPointAt(r.u),t=track.getTangentAt(r.u),nx=-t.z,nz=t.x;
 r.mesh.position.set(p.x+nx*r.offset,.12,p.z+nz*r.offset);
 r.mesh.rotation.y=Math.atan2(-t.z,t.x);
}
function newRace(){
 racers=[];shots.forEach(s=>scene.remove(s.mesh));shots=[];mines.forEach(m=>scene.remove(m.mesh));mines=[];
 effects.forEach(e=>scene.remove(e));effects=[];
 pickups.forEach(p=>{p.visible=true;p.userData.active=true;p.userData.respawn=0;});
 finishOrder=[];raceEnded=false;weapon='BLASTER';ammo=0;countdown=3.2;damageFlash=0;
 const order=[selected,...SPECS.map((_,i)=>i).filter(i=>i!==selected)];
 for(let i=0;i<8;i++){
  const spec=SPECS[order[i]],mesh=makeCar(spec);scene.add(mesh);
  const lanes=[-5.1,-1.7,1.7,5.1];
  const row=Math.floor(i/4);
  const r={mesh,spec,u:row===0?.003:.965,offset:lanes[i%4],speed:0,lap:0,player:i===0,hasStarted:row===0,cool:0,finished:false};
  racers.push(r);place(r);
 }
 player=racers[0];boost=100;elapsed=0;running=true;
 $('overlay').classList.add('hidden');$('mobile').classList.remove('hidden');
 $('countdown').classList.remove('hidden');$('countdown').textContent='3';updateWeaponHud();
}
function updateWeaponHud(){
 const label=$('weapon');if(label)label.textContent=weapon+(ammo?' ×'+ammo:'');
}
function makeShot(owner,kind='BLASTER'){
 const p=owner.mesh.position.clone();p.y+=1;
 const dir=new THREE.Vector3(Math.cos(owner.mesh.rotation.y),0,-Math.sin(owner.mesh.rotation.y));
 const isRocket=kind==='ROCKET';
 if(kind==='MINE'){
  dir.negate();
  const mesh=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,.28,12),mat('#303a32'));
  const cap=new THREE.Mesh(new THREE.TorusGeometry(.36,.09,8,16),mat('#f0b943'));
  cap.rotation.x=Math.PI/2;mesh.add(body,cap);mesh.position.copy(p).addScaledVector(dir,3.2);mesh.position.y=.35;scene.add(mesh);
  mines.push({mesh,owner,life:8});return;
 }
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(isRocket?.34:.22,12,10),new THREE.MeshStandardMaterial({color:isRocket?'#ff7b32':'#ffe06b',emissive:isRocket?'#a82a12':'#9a6810',emissiveIntensity:1.5}));
 mesh.position.copy(p).addScaledVector(dir,2.7);scene.add(mesh);
 shots.push({mesh,owner,kind,life:isRocket?2.1:1.6,velocity:dir.multiplyScalar(isRocket?39:48)});
}
function fire(){
 if(!running||countdown>0||player.cool>0)return;
 if(weapon!=='BLASTER'&&ammo<=0){weapon='BLASTER';updateWeaponHud();}
 makeShot(player,weapon);player.cool=weapon==='ROCKET'?.72:.32;
 if(weapon!=='BLASTER'){ammo--;if(ammo<=0)weapon='BLASTER';updateWeaponHud();}
}
function burst(position,color='#ffcf5a'){
 const puff=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8}));
 puff.position.copy(position);scene.add(puff);effects.push(puff);
}
function update(dt){
 if(!running)return;
 if(countdown>0){
  countdown-=dt;
  const n=Math.ceil(countdown);
  $('countdown').textContent=countdown>.35?String(n):'GO!';
  if(countdown<=0){$('countdown').classList.add('hidden');}
  return;
 }
 elapsed+=dt;
 const steer=(keys.ArrowLeft||keys.KeyA||keys.left?-1:0)+(keys.ArrowRight||keys.KeyD||keys.right?1:0);
 const throttle=(keys.ArrowUp||keys.KeyW||keys.up?1:0)-(keys.ArrowDown||keys.KeyS||keys.down?1:0);
 const boosting=(keys.ShiftLeft||keys.ShiftRight||keys.boost)&&boost>0;
 const max=boosting?37:27;
 player.speed=THREE.MathUtils.clamp(player.speed+throttle*55*dt,0,max);
 player.speed*=Math.pow(.985,dt*60);
 player.offset=THREE.MathUtils.clamp(player.offset+steer*player.speed*.12*dt,-6.25,6.25);
 if(Math.abs(player.offset)>5.65)player.speed*=Math.pow(.965,dt*60);
 if(boosting){boost=Math.max(0,boost-32*dt);player.speed=Math.min(40,player.speed+18*dt);}else boost=Math.min(100,boost+10*dt);
 const playerOldU=player.u;player.u=(player.u+player.speed*dt/track.getLength())%1;
 if(playerOldU>.95&&player.u<.05){if(player.hasStarted)player.lap++;else player.hasStarted=true;}
 player.cool=Math.max(0,player.cool-dt);
 if(keys.Space||keys.fire)fire();
 for(const r of racers){if(r.player||r.finished)continue;
  const target=26.5+(Math.sin(elapsed*1.2+r.u*8)*2);
  r.speed+=(target-r.speed)*Math.min(1,dt*1.7);
  r.offset=THREE.MathUtils.clamp(Math.sin(elapsed*.8+r.u*18)*2.1,-4.5,4.5);
  const old=r.u;r.u=(r.u+r.speed*dt/track.getLength())%1;
  if(old>.95&&r.u<.05){if(r.hasStarted)r.lap++;else r.hasStarted=true;}
  if(r.lap>=lapCount&&!r.finished){r.finished=true;r.speed=0;finishOrder.push(r);}
  r.cool=Math.max(0,r.cool-dt);
  if(r.cool===0&&Math.random()<dt*.11&&Math.abs(r.u-player.u)<.18){makeShot(r,'BLASTER');r.cool=1.9;}
 }
 for(const mine of mines){
  mine.life-=dt;mine.mesh.rotation.y+=dt*1.1;
  for(const r of racers){if(r===mine.owner||r.finished)continue;if(r.mesh.position.distanceTo(mine.mesh.position)<2.35){r.speed*=.38;burst(mine.mesh.position,'#b4d17a');mine.life=0;break;}}
 }
 mines=mines.filter(m=>{if(m.life<=0){scene.remove(m.mesh);return false;}return true;});
 for(const s of shots){
  s.mesh.position.addScaledVector(s.velocity,dt);s.life-=dt;
  for(const r of racers){
   if(r===s.owner||r.finished)continue;
   if(r.mesh.position.distanceTo(s.mesh.position)<2.25){
    r.speed*=s.kind==='ROCKET'?.48:.68;burst(s.mesh.position,s.kind==='ROCKET'?'#ff713d':'#ffe17b');
    if(r.player){damageFlash=.22;$('damage').classList.add('show');}
    s.life=0;break;
   }
  }
 }
 shots=shots.filter(s=>{if(s.life<=0){scene.remove(s.mesh);return false;}return true;});
 if(damageFlash>0){damageFlash-=dt;if(damageFlash<=0)$('damage').classList.remove('show');}
 effects=effects.filter(e=>{e.scale.multiplyScalar(1+dt*2.2);e.material.opacity-=dt*2.8;if(e.material.opacity<=0){scene.remove(e);return false;}return true;});
 for(const pickup of pickups){
  if(pickup.userData.active){pickup.rotation.y+=dt*1.7;pickup.position.y=pickup.userData.baseY+Math.sin(elapsed*2.8+pickup.position.x)*.18;
   if(player.mesh.position.distanceTo(pickup.position)<3.1){
    const roll=Math.random();weapon=roll<.65?'ROCKET':'BLASTER';ammo=weapon==='ROCKET'?3:0;
    if(weapon==='BLASTER'){weapon='MINE';ammo=2;}
    updateWeaponHud();pickup.visible=false;pickup.userData.active=false;pickup.userData.respawn=9;
    burst(pickup.position,'#f8d25f');
   }
  }else{pickup.userData.respawn-=dt;if(pickup.userData.respawn<=0){pickup.visible=true;pickup.userData.active=true;}}
 }
 // Cars jostle when they run side-by-side instead of passing through one another.
 for(let i=0;i<racers.length;i++)for(let j=i+1;j<racers.length;j++){
  const a=racers[i],b=racers[j];if(a.finished||b.finished)continue;
  let gap=Math.abs(a.u-b.u);gap=Math.min(gap,1-gap)*track.getLength();
  if(gap<3.1&&Math.abs(a.offset-b.offset)<2.2){
   const push=(2.2-Math.abs(a.offset-b.offset))*.45;
   a.offset=THREE.MathUtils.clamp(a.offset-Math.sign(a.offset-b.offset||1)*push,-6,6);
   b.offset=THREE.MathUtils.clamp(b.offset+Math.sign(a.offset-b.offset||1)*push,-6,6);
   a.speed*=.992;b.speed*=.992;
  }
 }
 place(player);racers.filter(r=>!r.player).forEach(place);
 const p=player.mesh.position;
 const forward=new THREE.Vector3(Math.cos(player.mesh.rotation.y),0,-Math.sin(player.mesh.rotation.y));
 const desired=p.clone().addScaledVector(forward,-24).add(new THREE.Vector3(0,23,17));
 camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(p.x,0,p.z);
 const ordered=[...racers].sort((a,b)=>{
  if(a.finished&&b.finished)return finishOrder.indexOf(a)-finishOrder.indexOf(b);
  if(a.finished)return -1;if(b.finished)return 1;
  return (b.lap+b.u)-(a.lap+a.u);
 });
 $('position').textContent=(ordered.indexOf(player)+1)+'/8';
 $('lap').textContent=Math.min(lapCount,player.lap+1)+'/'+lapCount;
 $('speed').textContent=Math.round(player.speed*5)+'';
 $('boost-fill').style.width=boost+'%';
 $('progress').style.width=((player.lap+player.u)/lapCount*100)+'%';
 if(player.lap>=lapCount&&!raceEnded){
  raceEnded=true;player.finished=true;finishOrder.push(player);running=false;
  $('result-title').textContent=ordered.indexOf(player)===0?'YOU WIN!':'RACE FINISHED';
  $('result-copy').textContent='You finished '+(ordered.indexOf(player)+1)+' of 8';
  $('result').classList.remove('hidden');$('mobile').classList.add('hidden');
 }
}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera);}
const clock=new THREE.Clock();
$('start').addEventListener('click',newRace);
$('again').addEventListener('click',()=>{$('result').classList.add('hidden');newRace();});
$('menu').addEventListener('click',()=>{running=false;$('result').classList.add('hidden');overlay.classList.remove('hidden');});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('#mobile button').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>keys[k]=false);});
window.__havoc=()=>({running,score:0,hp:3,player:player?{x:player.mesh.position.x,y:player.mesh.position.z}:null});
animate();
