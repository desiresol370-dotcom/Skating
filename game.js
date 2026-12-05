import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// A compact arcade-simulation model: speed has inertia, pushes have a cadence,
// carving builds lateral velocity, and jumps use a time-based gravity/landing loop.
const mount = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aadb0);
scene.fog = new THREE.Fog(0x9aadb0, 42, 155);
const camera = new THREE.PerspectiveCamera(56, innerWidth / innerHeight, 0.1, 260);
camera.position.set(0, 5.2, 10.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xddeeff, 0x62605a, 1.8));
const sun = new THREE.DirectionalLight(0xffe2b5, 3.0);
sun.position.set(-18, 28, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -35; sun.shadow.camera.right = 35;
sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
scene.add(sun);

const mat = (color, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const concrete = mat(0x888b82), curb = mat(0xbab7a8), dark = mat(0x303b3b);
const brick = mat(0x697674), glass = new THREE.MeshStandardMaterial({ color: 0x7e999b, roughness: 0.28, metalness: 0.25 });
const railMat = mat(0x515b5c, 0.3, 0.65);
function box(parent, w, h, d, x, y, z, material, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function cylinder(parent, radius, height, x, y, z, material, segments = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, segments), material);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function rand(n) { const x = Math.sin(n * 127.1 + 4.3) * 43758.5453; return x - Math.floor(x); }

// Plaza paving, with subtle seams and skateable street furniture.
box(scene, 180, 0.5, 220, 0, -0.28, -55, concrete, false);
const grid = new THREE.GridHelper(180, 72, 0xc0bcae, 0xb3b0a4);
grid.position.set(0, 0.002, -50); grid.material.transparent = true; grid.material.opacity = 0.19; scene.add(grid);
for (let i = 0; i < 5; i++) {
  const z = -17 - i * 19;
  box(scene, 7, 0.55, 1.3, -8, 0.28, z, curb);
  box(scene, 7, 0.25, 1.5, -8, 0.68, z, dark);
  box(scene, 1.2, 0.9, 7, 11, 0.45, z - 5, brick);
  box(scene, 1.28, 0.12, 7, 11, 0.94, z - 5, curb);
}
for (let i = 0; i < 6; i++) box(scene, 5, 0.22, 0.65, 5, 0.11 + i * 0.22, -13 - i * 0.55, curb);
const rail = cylinder(scene, 0.055, 5.5, 5, 1.65, -14.3, railMat, 10);
rail.rotation.x = Math.PI / 2;
for (const z of [-16.8, -11.8]) cylinder(scene, 0.07, 1.5, 5, 0.8, z, railMat, 10);

const buildingMats = [mat(0x7c8580), mat(0x9a9688), mat(0x657474)];
for (let b = 0; b < 7; b++) {
  const x = -28 + b * 9.3, z = -83 - rand(b) * 9, w = 8 + rand(b) * 5, h = 12 + rand(b) * 16;
  box(scene, w, h, 5, x, h / 2 - 0.2, z, buildingMats[b % 3]);
  for (let floor = 1; floor < h / 3; floor++) for (let col = 0; col < Math.floor(w / 2.3); col++)
    box(scene, 0.9, 1.15, 0.08, x - w / 2 + 1.25 + col * 2.2, floor * 2.7, z + 2.55, glass, false);
}
const green = mat(0x405d4b), trunk = mat(0x544a3d);
for (let i = 0; i < 16; i++) {
  const x = -25 + i * 3.4, z = -42 - rand(i + 40) * 30;
  cylinder(scene, 0.18, 2.2, x, 1.1, z, trunk, 8);
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + rand(i) * 0.7, 1), green);
  crown.position.set(x, 2.7, z); crown.castShadow = true; scene.add(crown);
}
for (const x of [-15, 15]) {
  box(scene, 4, 0.7, 3, x, 0.35, -28, dark);
  for (let i = 0; i < 4; i++) {
    const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), green);
    shrub.position.set(x - 1.2 + i * 0.8, 1.1, -28); shrub.castShadow = true; scene.add(shrub);
  }
}
for (let i = 0; i < 4; i++) {
  cylinder(scene, 0.08, 7, -19 + i * 12, 3.5, -55, railMat);
  box(scene, 0.9, 0.12, 0.25, -19 + i * 12, 7, -55, curb);
}

// Rider and board are separate groups so deck lean and body counter-rotation read clearly.
const skater = new THREE.Group(); scene.add(skater);
const board = new THREE.Group(); skater.add(board);
box(board, 0.48, 0.13, 1.95, 0, 0.2, 0, mat(0x252d30, 0.34));
box(board, 0.52, 0.08, 0.09, 0, 0.29, 0, mat(0xd7b85b, 0.7));
for (const z of [-0.68, 0.68]) box(board, 0.52, 0.16, 0.08, 0, 0.1, z, railMat);
const wheelMat = mat(0x202426, 0.55), wheelCore = mat(0xaaa99a, 0.3, 0.5);
for (const x of [-0.29, 0.29]) for (const z of [-0.68, 0.68]) {
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.11, 20), wheelMat);
  wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.02, z); wheel.castShadow = true; board.add(wheel);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.115, 16), wheelCore);
  hub.rotation.z = Math.PI / 2; hub.position.copy(wheel.position); board.add(hub);
}
const body = new THREE.Group(); body.position.y = 0.33; skater.add(body);
const hoodie = mat(0xb5c1b8), pants = mat(0x26343a), skin = mat(0xc38d70), shoe = mat(0xe0ddd0), cap = mat(0x293538);
function limb(a, b, radius, material) {
  const v = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.82, radius, v.length(), 10), material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
  mesh.castShadow = true; body.add(mesh); return mesh;
}
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.72, 5, 10), hoodie);
torso.position.set(0, 1.42, 0); torso.castShadow = true; body.add(torso);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 14), skin); head.position.set(0, 2.12, 0); head.castShadow = true; body.add(head);
const hat = new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), cap); hat.position.set(0, 2.2, 0); body.add(hat);
const brim = box(body, 0.38, 0.035, 0.25, 0, 2.15, -0.13, cap); brim.rotation.x = -0.08;
const legs = [];
for (const side of [-1, 1]) {
  const hip = new THREE.Vector3(side * 0.17, 0.95, 0), knee = new THREE.Vector3(side * 0.2, 0.52, 0), ankle = new THREE.Vector3(side * 0.22, 0.16, 0);
  legs.push({ upper: limb(hip, knee, 0.105, pants), lower: limb(knee, ankle, 0.085, pants) });
  const foot = box(body, 0.2, 0.14, 0.36, side * 0.22, 0.1, -0.08, shoe); foot.rotation.y = side * 0.04;
  const shoulder = new THREE.Vector3(side * 0.31, 1.7, 0), elbow = new THREE.Vector3(side * 0.47, 1.32, 0.03), hand = new THREE.Vector3(side * 0.53, 1.05, 0.08);
  limb(shoulder, elbow, 0.09, hoodie); limb(elbow, hand, 0.07, hoodie);
  const glove = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), skin); glove.position.copy(hand); body.add(glove);
}

const state = {
  speed: 0, lateral: 0, steer: 0, travel: 0, air: 0, vy: 0, score: 0,
  best: Number(localStorage.getItem('skating3d-best') || 0), combo: 0, comboTimer: 0,
  pushClock: 0, started: false, paused: false, grounded: true, bailTimer: 0
};
const held = {};
const $ = id => document.getElementById(id);
$('best').textContent = String(state.best).padStart(6, '0');
function showTrick(name, points) {
  $('trickName').textContent = name; $('trickPoints').textContent = '+' + points;
  $('trick').classList.add('show'); clearTimeout(showTrick.timer);
  showTrick.timer = setTimeout(() => $('trick').classList.remove('show'), 1100);
}
function ollie() {
  if (state.paused || !state.grounded || state.bailTimer > 0) return;
  if (state.speed < 1.1) { showTrick('BUILD MORE SPEED', 0); return; }
  state.grounded = false; state.vy = 7.6; state.air = 0;
  state.combo += Math.round(100 + state.speed * 24); state.comboTimer = 1800;
  $('comboValue').textContent = 'x' + (1 + state.combo / 500).toFixed(1); $('combo').classList.add('show');
}
function update(dtMs) {
  if (state.paused) return;
  const dt = Math.min(dtMs / 1000, 0.04);
  if (state.bailTimer > 0) state.bailTimer = Math.max(0, state.bailTimer - dtMs);

  // Each push is a timed kick, rather than an unrealistic continuous throttle.
  if (held.push && state.bailTimer <= 0) {
    state.started = true; state.pushClock -= dt;
    if (state.pushClock <= 0) { state.speed += Math.max(0.7, 2.0 - state.speed * 0.12); state.pushClock = Math.max(0.42, 0.78 - state.speed * 0.025); }
  } else state.pushClock = Math.max(0, state.pushClock - dt * 0.3);
  if (held.brake) state.speed = Math.max(0, state.speed - 5.2 * dt);
  else state.speed = Math.max(0, state.speed - (state.speed > 0.05 ? 0.12 : 0) * dt);
  state.speed = Math.min(state.speed, 10.5);

  const steerInput = (held.left ? -1 : 0) + (held.right ? 1 : 0);
  state.steer = THREE.MathUtils.damp(state.steer, steerInput, 7, dt);
  // Carves need time to build and decay, making changes of direction feel weighty.
  const carveGrip = 2.2 + state.speed * 0.34;
  state.lateral += state.steer * carveGrip * dt;
  state.lateral *= Math.exp(-(held.left || held.right ? 0.7 : 2.4) * dt);
  state.lateral = THREE.MathUtils.clamp(state.lateral, -4.5, 4.5);
  skater.position.x = THREE.MathUtils.clamp(skater.position.x + state.lateral * dt, -8.5, 8.5);
  if (Math.abs(skater.position.x) > 8.2) state.lateral *= -0.3;
  state.travel += state.speed * dt;
  skater.position.z = -state.travel;
  if (skater.position.z < -115) { state.travel = 0; skater.position.z = 0; }

  if (!state.grounded) {
    state.vy -= 20 * dt; state.air += state.vy * dt;
    if (state.air <= 0) {
      state.air = 0; state.grounded = true;
      if (state.vy < -8.8) { state.speed *= 0.72; state.lateral *= 0.35; showTrick('ROUGH LANDING', 0); }
      else if (state.combo) {
        const points = Math.round(state.combo * (1 + state.speed * 0.055));
        state.score += points; showTrick('CLEAN LANDING', points); state.combo = 0;
        $('combo').classList.remove('show');
      }
      state.vy = 0;
    }
  }
  const groundedBob = state.grounded && state.speed > 0.2 ? Math.sin(state.travel * 8) * 0.018 : 0;
  skater.position.y = state.air + groundedBob;
  skater.rotation.y = -state.steer * Math.min(state.speed * 0.025, 0.22);
  board.rotation.z = -state.steer * Math.min(state.speed * 0.018, 0.15);
  board.rotation.x = state.grounded ? 0 : THREE.MathUtils.clamp(-state.vy * 0.025, -0.22, 0.22);
  body.rotation.z = -state.steer * 0.11 - state.lateral * 0.018;
  body.rotation.x = state.grounded ? Math.sin(state.travel * 8) * 0.018 : -0.12;
  legs.forEach((leg, i) => {
    const stride = state.grounded && held.push ? Math.sin(state.travel * 8 + i * Math.PI) * 0.11 : 0;
    leg.upper.rotation.x = stride; leg.lower.rotation.x = -stride * 0.7;
  });

  if (state.comboTimer > 0) { state.comboTimer -= dtMs; if (state.comboTimer <= 0) { state.combo = 0; $('combo').classList.remove('show'); } }
  if (state.speed > 0.2) state.score += Math.floor(state.speed * dt * 0.8);
  $('score').textContent = String(state.score).padStart(6, '0');
  if (state.score > state.best) { state.best = state.score; localStorage.setItem('skating3d-best', state.best); $('best').textContent = String(state.best).padStart(6, '0'); }
  $('hint').style.opacity = state.started ? 0 : 1;

  const target = new THREE.Vector3(skater.position.x * 0.3, 3.05 + state.air * 0.35, skater.position.z - 1.6);
  camera.position.x = THREE.MathUtils.damp(camera.position.x, skater.position.x * 0.22, 2.3, dt);
  camera.position.y = THREE.MathUtils.damp(camera.position.y, 5.0 + state.air * 0.18, 2.0, dt);
  camera.position.z = THREE.MathUtils.damp(camera.position.z, skater.position.z + 10.8, 2.4, dt);
  camera.lookAt(target);
}
let last = performance.now();
function animate(now) { requestAnimationFrame(animate); const dt = Math.min(40, now - last); last = now; update(dt); renderer.render(scene, camera); }
requestAnimationFrame(animate);

function action(button, down) {
  const actionName = button.dataset.action;
  if (actionName === 'ollie') { if (down) ollie(); return; }
  held[actionName] = down; button.classList.toggle('active', down);
}
document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('pointerdown', event => { event.preventDefault(); button.setPointerCapture(event.pointerId); action(button, true); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => button.addEventListener(type, () => action(button, false)));
});
const keymap = { ArrowUp: 'push', KeyW: 'push', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', event => {
  if (keymap[event.code]) { event.preventDefault(); held[keymap[event.code]] = true; }
  if (event.code === 'Space') { event.preventDefault(); ollie(); }
  if (event.code === 'Escape') togglePause();
});
addEventListener('keyup', event => { if (keymap[event.code]) held[keymap[event.code]] = false; });
function togglePause() { state.paused = !state.paused; $('overlay').classList.toggle('hidden', !state.paused); }
$('pause').onclick = togglePause; $('resume').onclick = togglePause;
$('restart').onclick = () => {
  Object.assign(state, { speed: 0, lateral: 0, steer: 0, travel: 0, air: 0, vy: 0, score: 0, combo: 0, comboTimer: 0, pushClock: 0, started: false, paused: false, grounded: true, bailTimer: 0 });
  skater.position.set(0, 0, 0); skater.rotation.set(0, 0, 0); board.rotation.set(0, 0, 0); body.rotation.set(0, 0, 0);
  Object.keys(held).forEach(key => held[key] = false);
  $('score').textContent = '000000'; $('combo').classList.remove('show'); $('overlay').classList.add('hidden');
};
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8)); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !state.paused) togglePause(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
