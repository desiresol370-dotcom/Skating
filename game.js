import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount=document.querySelector('#scene');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9aadb0);
scene.fog=new THREE.Fog(0x9aadb0,38,155);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,250);
camera.position.set(0,5.2,10.5);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xddeeff,0x62605a,2.0));
const sun=new THREE.DirectionalLight(0xffe2b5,3.2);
sun.position.set(-18,28,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;
scene.add(sun);

const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const concrete=mat(0x888b82),edge=mat(0xbbb9a9),dark=mat(0x303b3b),brick=mat(0x697674),glass= new THREE.MeshStandardMaterial({color:0x7e999b,roughness:.28,metalness:.25});
function box(parent,w,h,d,x,y,z,m,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
function cylinder(parent,r1,r2,h,x,y,z,m,seg=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}

// Huge plaza floor and subtle tile grid
box(scene,180,.5,220,0,-.28,-55,concrete,false);
const grid=new THREE.GridHelper(180,72,0xc0bcae,0xb3b0a4);grid.position.set(0,.0,-50);grid.material.transparent=true;grid.material.opacity=.23;scene.add(grid);
// Curbs, ledges and grindable blocks
for(let i=0;i<5;i++){const z=-17-i*19;box(scene,7,.55,1.3,-8,.28,z,edge);box(scene,7,.25,1.5,-8,.68,z,dark);box(scene,1.2,.9,7,11,.45,z-5,brick);box(scene,1.28,.12,7,11,.94,z-5,edge)}
// Stair set and handrail
for(let i=0;i<6;i++)box(scene,5,.22,.65,5,.11+i*.22,-13-i*.55,edge);
const railMat=mat(0x515b5c,.3,.65);
const rail= new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,5.5,10),railMat);rail.rotation.x=Math.PI/2;rail.position.set(5,1.65,-14.3);rail.castShadow=true;scene.add(rail);
for(const z of [-16.8,-11.8])cylinder(scene,.07,.07,1.5,5,.8,z,railMat,10);

// Background architecture, windows and planters
const buildingMats=[mat(0x7c8580),mat(0x9a9688),mat(0x657474)];
for(let b=0;b<7;b++){
 const x=-28+b*9.3,z=-83-rand(b)*9,w=8+rand(b)*5,h=12+rand(b)*16;
 box(scene,w,h,5,x,h/2-0.2,z,buildingMats[b%3]);
 for(let floor=1;floor<h/3;floor++)for(let col=0;col<Math.floor(w/2.3);col++){
   box(scene,.9,1.15,.08,x-w/2+1.25+col*2.2,floor*2.7,z+2.55,glass,false);
 }
}
function rand(n){const x=Math.sin(n*127.1+4.3)*43758.5453;return x-Math.floor(x)}
const green=mat(0x405d4b),trunk=mat(0x544a3d);
for(let i=0;i<16;i++){const x=-25+i*3.4,z=-42-rand(i+40)*30; cylinder(scene,.18,.28,2.2,x,1.1,z,trunk,8);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.4+rand(i)*.7,1),green);crown.position.set(x,3,z);crown.castShadow=true;scene.add(crown)}
// Planter boxes
for(let x of [-15,15]){box(scene,4,.7,3,x,.35,-28,dark);for(let i=0;i<4;i++){const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),green);shrub.position.set(x-1.2+i*.8,1.1,-28);scene.add(shrub)}}

// Skater rig: board, trucks, wheels, articulated limbs, hoodie, head and cap
const skater=new THREE.Group();scene.add(skater);
const board=new THREE.Group();skater.add(board);
const deck=box(board,1.95,.13,.48,0,.2,0,mat(0x252d30,.34));
deck.rotation.z=0;
box(board,.08,.18,.52,-.72,.1,0,railMat);box(board,.08,.18,.52,.72,.1,0,railMat);
const wheelMat=mat(0x202426,.55),wheelCore=mat(0xaaa99a,.3,.5);
for(const x of [-.68,.68])for(const z of [-.29,.29]){
 const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.145,.145,.11,20),wheelMat);wheel.rotation.x=Math.PI/2;wheel.position.set(x,.02,z);wheel.castShadow=true;board.add(wheel);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.115,16),wheelCore);hub.rotation.x=Math.PI/2;hub.position.copy(wheel.position);board.add(hub);
}
const body=new THREE.Group();body.position.y=.33;skater.add(body);
const hoodie=mat(0xb5c1b8),pants=mat(0x26343a),skin=mat(0xc38d70),shoe=mat(0xe0ddd0),cap=mat(0x293538);
function limb(a,b,r,m){const v=new THREE.Vector3().subVectors(b,a);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*.82,r,v.length(),10),m);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());mesh.castShadow=true;body.add(mesh);return mesh}
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.72,5,10),hoodie);torso.position.y=1.42;torso.castShadow=true;body.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.23,18,14),skin);head.position.set(0,2.12,0);head.castShadow=true;body.add(head);
const hat=new THREE.Mesh(new THREE.SphereGeometry(.245,18,10,0,Math.PI*2,0,Math.PI/2),cap);hat.position.set(0,2.2,0);body.add(hat);
const brim=box(body,.38,.035,.25,0,2.15,.13,cap);brim.rotation.x=.08;
const legs=[];
for(const side of [-1,1]){
 const hip=new THREE.Vector3(side*.17,.95,0),knee=new THREE.Vector3(side*.2,.52,0),ankle=new THREE.Vector3(side*.22,.16,0);
 legs.push({upper:limb(hip,knee,.105,pants),lower:limb(knee,ankle,.085,pants)});
 const foot=box(body,.36,.14,.2,side*.22,.1,.08,shoe);foot.rotation.y=side*.04;
 const shoulder=new THREE.Vector3(side*.31,1.7,0),elbow=new THREE.Vector3(side*.47,1.32,.03),hand=new THREE.Vector3(side*.53,1.05,.08);
 limb(shoulder,elbow,.09,hoodie);limb(elbow,hand,.07,hoodie);
 const glove=new THREE.Mesh(new THREE.SphereGeometry(.085,10,8),skin);glove.position.copy(hand);body.add(glove);
}

// Lighting accents and a few street props
for(let i=0;i<4;i++){const pole=mat(0x444e4e,.4,.4);cylinder(scene,.07,.09,7,-19+i*12,3.5,-55,pole);box(scene,.9,.12,.25,-19+i*12,7,-55,edge)}
const state={speed:0,steer:0,travel:0,air:0,vy:0,score:0,best:Number(localStorage.getItem('skating3d-best')||0),combo:0,comboTimer:0,started:false,paused:false};
const held={};const $=id=>document.getElementById(id);
$('best').textContent=String(state.best).padStart(6,'0');
function showTrick(name,pts){$('trickName').textContent=name;$('trickPoints').textContent='+'+pts;$('trick').classList.add('show');clearTimeout(showTrick.timer);showTrick.timer=setTimeout(()=>$('trick').classList.remove('show'),1100)}
function ollie(){if(state.paused||state.air>0||state.vy>0)return;if(state.speed<.15){showTrick('PUSH TO BUILD SPEED',0);return}state.vy=.19;state.combo+=Math.round(100+state.speed*100);state.comboTimer=2500;$('comboValue').textContent='x'+(1+Math.min(state.combo/450,4)).toFixed(1);$('combo').classList.add('show');showTrick('OLLIE',Math.round(100+state.speed*100))}
function update(dt){
 if(state.paused)return;
 const f=dt/16.666;
 if(held.push){state.speed+=.0019*f;state.started=true}
 if(held.brake)state.speed-=.003*f;
 state.speed=THREE.MathUtils.clamp(state.speed,0,1.12);
 const steer=(held.left?-1:0)+(held.right?1:0);
 state.steer=THREE.MathUtils.damp(state.steer,steer,.12,dt/1000);
 state.travel+=state.speed*f*.12;
 skater.position.x=THREE.MathUtils.clamp(skater.position.x+state.steer*state.speed*f*.045,-8.5,8.5);
 skater.position.z=-state.travel*5;
 if(skater.position.z < -115){state.travel=0;skater.position.z=0}
 skater.rotation.y=-state.steer*.12;
 board.rotation.z=-state.steer*.07;
 body.rotation.z=-state.steer*.09;
 body.rotation.x=Math.sin(state.travel*5)*.018;
 if(state.air>0||state.vy>0){state.air+=state.vy*f;state.vy-=.012*f;if(state.air<=0){state.air=0;state.vy=0;if(state.combo){const pts=Math.round(state.combo*(1+state.speed));state.score+=pts;showTrick('CLEAN LANDING',pts);state.combo=0}}}
 skater.position.y=state.air;
 board.rotation.x=state.air>0?-.08:0;
 legs.forEach((l,i)=>{const k=Math.sin(state.travel*11+i*Math.PI)*.025*state.speed;l.upper.rotation.z=k;l.lower.rotation.z=-k*.6});
 if(state.comboTimer>0){state.comboTimer-=dt;if(state.comboTimer<=0){state.combo=0;$('combo').classList.remove('show')}}
 if(state.speed>.04)state.score+=Math.round(state.speed*f*.7);
 $('score').textContent=String(state.score).padStart(6,'0');
 if(state.score>state.best){state.best=state.score;localStorage.setItem('skating3d-best',state.best);$('best').textContent=String(state.best).padStart(6,'0')}
 $('hint').style.opacity=state.started?0:1;
 // Camera follows the rider, with a subtle cinematic look-ahead
 const target=new THREE.Vector3(skater.position.x*.34,3.1+state.air*.45,skater.position.z+9.5);
 camera.position.x=THREE.MathUtils.damp(camera.position.x,skater.position.x*.22,2.2,dt/1000);
 camera.position.y=THREE.MathUtils.damp(camera.position.y,5.1+state.air*.25,2,dt/1000);
 camera.position.z=THREE.MathUtils.damp(camera.position.z,skater.position.z+10.8,2.2,dt/1000);
 camera.lookAt(target);
}
let last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min(40,now-last);last=now;update(dt);renderer.render(scene,camera)}
requestAnimationFrame(animate);

function action(btn,down){const a=btn.dataset.action;if(a==='ollie'){if(down)ollie();return}held[a]=down;btn.classList.toggle('active',down)}
document.querySelectorAll('[data-action]').forEach(btn=>{btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);action(btn,true)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,e=>{e.preventDefault();action(btn,false)}))});
const keymap={ArrowUp:'push',KeyW:'push',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
addEventListener('keydown',e=>{if(keymap[e.code]){e.preventDefault();held[keymap[e.code]]=true}if(e.code==='Space'){e.preventDefault();ollie()}if(e.code==='Escape')togglePause()});
addEventListener('keyup',e=>{if(keymap[e.code])held[keymap[e.code]]=false});
function togglePause(){state.paused=!state.paused;$('overlay').classList.toggle('hidden',!state.paused)}
$('pause').onclick=togglePause;$('resume').onclick=togglePause;
$('restart').onclick=()=>{Object.assign(state,{speed:0,steer:0,travel:0,air:0,vy:0,score:0,combo:0,comboTimer:0,started:false,paused:false});skater.position.set(0,0,0);skater.rotation.set(0,0,0);$('overlay').classList.add('hidden');$('combo').classList.remove('show');Object.keys(held).forEach(k=>held[k]=false)};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!state.paused)togglePause()});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
