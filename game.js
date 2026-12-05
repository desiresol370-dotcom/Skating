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
sun.shadow.camera.left = -35;
sun.shadow.camera.right = 35;
sun.shadow.camera.top = 35;
sun.shadow.camera.bottom = -35;
scene.add(sun);

const mat = (color, roughness = 0.8, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const concrete = mat(0x888b82);
const curb = mat(0xbab7a8);
const dark = mat(0x303b3b);
const brick = mat(0x697674);
const glass = new THREE.MeshStandardMaterial({
  color: 0x7e999b,
  roughness: 0.28,
  metalness: 0.25
});
const railMat = mat(0x515b5c, 0.3, 0.65);

function box(parent, w, h, d, x, y, z, material, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, radius, height, x, y, z, material, segments = 16) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, segments),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function ellipsoid(parent, x, y, z, sx, sy, sz, material, segments = 20) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, segments, Math.max(12, Math.floor(segments * 0.7))),
    material
  );
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function rand(n) {
  const x = Math.sin(n * 127.1 + 4.3) * 43758.5453;
  return x - Math.floor(x);
}

// Plaza paving and skateable street furniture.
box(scene, 180, 0.5, 220, 0, -0.28, -55, concrete, false);
const grid = new THREE.GridHelper(180, 72, 0xc0bcae, 0xb3b0a4);
grid.position.set(0, 0.002, -50);
grid.material.transparent = true;
grid.material.opacity = 0.19;
scene.add(grid);

for (let i = 0; i < 5; i++) {
  const z = -17 - i * 19;
  box(scene, 7, 0.55, 1.3, -8, 0.28, z, curb);
  box(scene, 7, 0.25, 1.5, -8, 0.68, z, dark);
  box(scene, 1.2, 0.9, 7, 11, 0.45, z - 5, brick);
  box(scene, 1.28, 0.12, 7, 11, 0.94, z - 5, curb);
}

for (let i = 0; i < 6; i++) {
  box(scene, 5, 0.22, 0.65, 5, 0.11 + i * 0.22, -13 - i * 0.55, curb);
}

const rail = cylinder(scene, 0.055, 5.5, 5, 1.65, -14.3, railMat, 10);
rail.rotation.x = Math.PI / 2;

for (const z of [-16.8, -11.8]) {
  cylinder(scene, 0.07, 1.5, 5, 0.8, z, railMat, 10);
}

const buildingMats = [mat(0x7c8580), mat(0x9a9688), mat(0x657474)];
for (let b = 0; b < 7; b++) {
  const x = -28 + b * 9.3;
  const z = -83 - rand(b) * 9;
  const w = 8 + rand(b) * 5;
  const h = 12 + rand(b) * 16;
  box(scene, w, h, 5, x, h / 2 - 0.2, z, buildingMats[b % 3]);

  for (let floor = 1; floor < h / 3; floor++) {
    for (let col = 0; col < Math.floor(w / 2.3); col++) {
      box(
        scene,
        0.9,
        1.15,
        0.08,
        x - w / 2 + 1.25 + col * 2.2,
        floor * 2.7,
        z + 2.55,
        glass,
        false
      );
    }
  }
}

const green = mat(0x405d4b);
const trunk = mat(0x544a3d);
for (let i = 0; i < 16; i++) {
  const x = -25 + i * 3.4;
  const z = -42 - rand(i + 40) * 30;
  cylinder(scene, 0.18, 2.2, x, 1.1, z, trunk, 8);

  const crown = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.4 + rand(i) * 0.7, 1),
    green
  );
  crown.position.set(x, 2.7, z);
  crown.castShadow = true;
  scene.add(crown);
}

for (const x of [-15, 15]) {
  box(scene, 4, 0.7, 3, x, 0.35, -28, dark);
  for (let i = 0; i < 4; i++) {
    const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), green);
    shrub.position.set(x - 1.2 + i * 0.8, 1.1, -28);
    shrub.castShadow = true;
    scene.add(shrub);
  }
}

for (let i = 0; i < 4; i++) {
  cylinder(scene, 0.08, 7, -19 + i * 12, 3.5, -55, railMat);
  box(scene, 0.9, 0.12, 0.25, -19 + i * 12, 7, -55, curb);
}

// Skater root and skateboard.
const skater = new THREE.Group();
scene.add(skater);

const board = new THREE.Group();
skater.add(board);
box(board, 0.48, 0.13, 1.95, 0, 0.2, 0, mat(0x252d30, 0.34));
box(board, 0.52, 0.08, 0.09, 0, 0.29, 0, mat(0xd7b85b, 0.7));

for (const z of [-0.68, 0.68]) {
  box(board, 0.52, 0.16, 0.08, 0, 0.1, z, railMat);
}

const wheelMat = mat(0x202426, 0.55);
const wheelCore = mat(0xaaa99a, 0.3, 0.5);

for (const x of [-0.29, 0.29]) {
  for (const z of [-0.68, 0.68]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.11, 20),
      wheelMat
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.02, z);
    wheel.castShadow = true;
    board.add(wheel);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.115, 16),
      wheelCore
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.copy(wheel.position);
    board.add(hub);
  }
}

// Procedural character. It remains visible if the GLB does not load.
const body = new THREE.Group();
body.position.y = 0.33;
skater.add(body);

const hoodie = mat(0x9eaa9f);
const hoodieDark = mat(0x75837d);
const seamMat = mat(0x66756e);
const pants = mat(0x27343b);
const skin = mat(0xc58c70);
const skinLight = mat(0xd49b7d);
const shoe = mat(0xe0ddd0);
const sole = mat(0x363a39);
const hair = mat(0x30251f);
const hairHi = mat(0x49352b);
const cap = mat(0x293538);
const eyeWhite = mat(0xf0e9df);
const iris = mat(0x554435);
const pupil = mat(0x171719);
const mouthMat = mat(0x744d46);

function limb(parent, a, b, radiusA, radiusB, material, radial = 14) {
  const direction = new THREE.Vector3().subVectors(b, a);
  const length = direction.length();
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusB, radiusA, length, radial, 1),
    material
  );
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize()
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function stitch(parent, a, b, radius, material) {
  return limb(parent, a, b, radius, radius, material, 6);
}

// Waist, sweatshirt torso, shoulders, collar, hood and details.
ellipsoid(body, 0, 0.98, 0, 0.31, 0.22, 0.23, hoodieDark);

const torso = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.32, 0.66, 8, 18),
  hoodie
);
torso.position.set(0, 1.42, 0);
torso.scale.set(1.08, 1, 0.82);
torso.castShadow = true;
torso.receiveShadow = true;
body.add(torso);

ellipsoid(body, 0, 1.73, 0, 0.39, 0.2, 0.25, hoodie);

const collar = new THREE.Mesh(
  new THREE.TorusGeometry(0.19, 0.045, 8, 20),
  hoodieDark
);
collar.position.set(0, 1.88, 0);
collar.rotation.x = Math.PI / 2;
body.add(collar);

ellipsoid(body, 0, 1.91, 0.16, 0.28, 0.29, 0.17, hoodieDark);

const pocket = box(body, 0.39, 0.22, 0.025, 0, 1.18, -0.25, hoodieDark);
pocket.rotation.x = -0.08;

stitch(
  body,
  new THREE.Vector3(-0.2, 1.28, -0.267),
  new THREE.Vector3(0.2, 1.28, -0.267),
  0.008,
  seamMat
);

for (const x of [-0.13, 0.13]) {
  stitch(
    body,
    new THREE.Vector3(x, 1.86, -0.2),
    new THREE.Vector3(x * 0.82, 1.52, -0.28),
    0.008,
    hoodieDark
  );
  ellipsoid(body, x, 1.53, -0.285, 0.012, 0.012, 0.012, seamMat, 10);
}

// Head, face, ears and facial features.
ellipsoid(body, 0, 2.14, 0, 0.205, 0.26, 0.19, skin);
ellipsoid(body, 0, 2.055, -0.075, 0.16, 0.145, 0.15, skinLight);
ellipsoid(body, 0, 2.015, -0.155, 0.105, 0.075, 0.09, skin);

for (const side of [-1, 1]) {
  ellipsoid(body, side * 0.207, 2.14, 0.005, 0.052, 0.078, 0.046, skinLight, 16);
  ellipsoid(body, side * 0.22, 2.14, -0.005, 0.019, 0.036, 0.021, skin, 12);
  ellipsoid(body, side * 0.079, 2.18, -0.17, 0.043, 0.027, 0.018, eyeWhite, 16);
  ellipsoid(body, side * 0.078, 2.179, -0.188, 0.016, 0.018, 0.009, iris, 14);
  ellipsoid(body, side * 0.078, 2.179, -0.196, 0.008, 0.011, 0.006, pupil, 12);
  ellipsoid(body, side * 0.08, 2.222, -0.17, 0.05, 0.014, 0.024, hair, 14);
  ellipsoid(body, side * 0.11, 2.075, -0.16, 0.052, 0.035, 0.028, skinLight, 14);
}

ellipsoid(body, 0, 2.145, -0.205, 0.034, 0.048, 0.055, skinLight, 16);
ellipsoid(body, 0, 2.018, -0.232, 0.052, 0.012, 0.014, mouthMat, 14);

// Hair and cap.
ellipsoid(body, 0, 2.34, 0.025, 0.205, 0.115, 0.19, hair);
ellipsoid(body, 0, 2.32, -0.08, 0.19, 0.075, 0.13, hairHi);

for (let i = 0; i < 7; i++) {
  const x = -0.15 + i * 0.05;
  ellipsoid(
    body,
    x,
    2.365 + (i % 2) * 0.018,
    0.01,
    0.042,
    0.045,
    0.11,
    i % 2 ? hair : hairHi,
    12
  );
}

for (const side of [-1, 1]) {
  ellipsoid(body, side * 0.178, 2.16, 0.015, 0.045, 0.105, 0.07, hair, 14);
}

ellipsoid(body, 0, 2.405, 0.035, 0.24, 0.1, 0.22, cap);
ellipsoid(body, 0, 2.505, 0.03, 0.025, 0.014, 0.025, hoodieDark, 12);

for (const side of [-1, 1]) {
  stitch(
    body,
    new THREE.Vector3(0, 2.48, 0.04),
    new THREE.Vector3(side * 0.18, 2.43, -0.035),
    0.004,
    hoodieDark
  );
}

const brim = ellipsoid(body, 0, 2.36, -0.17, 0.22, 0.025, 0.17, cap, 20);
brim.rotation.x = -0.12;

// Legs and shoes.
ellipsoid(body, 0, 0.94, 0.015, 0.32, 0.19, 0.23, pants);
const legs = [];

for (const side of [-1, 1]) {
  const hip = new THREE.Vector3(side * 0.17, 0.92, 0.01);
  const knee = new THREE.Vector3(side * 0.19, 0.52, -0.015);
  const ankle = new THREE.Vector3(side * 0.21, 0.16, -0.025);

  const upper = limb(body, hip, knee, 0.15, 0.108, pants, 18);
  const lower = limb(body, knee, ankle, 0.095, 0.072, pants, 18);
  const kneecap = ellipsoid(
    body,
    side * 0.19,
    0.53,
    -0.084,
    0.105,
    0.115,
    0.067,
    hoodieDark,
    16
  );

  ellipsoid(body, side * 0.19, 0.53, -0.135, 0.07, 0.07, 0.016, pants, 14);
  stitch(
    body,
    new THREE.Vector3(side * 0.29, 0.82, -0.005),
    new THREE.Vector3(side * 0.28, 0.59, -0.035),
    0.007,
    hoodieDark
  );
  stitch(
    body,
    new THREE.Vector3(side * 0.12, 0.56, -0.126),
    new THREE.Vector3(side * 0.26, 0.56, -0.126),
    0.006,
    seamMat
  );
  ellipsoid(body, side * 0.21, 0.19, -0.02, 0.083, 0.052, 0.08, hoodieDark, 14);

  box(body, 0.22, 0.075, 0.39, side * 0.21, 0.085, -0.095, sole);
  ellipsoid(body, side * 0.21, 0.16, -0.105, 0.12, 0.095, 0.22, shoe, 18);
  ellipsoid(body, side * 0.21, 0.17, -0.255, 0.115, 0.07, 0.09, hoodieDark, 16);
  ellipsoid(body, side * 0.21, 0.23, -0.115, 0.06, 0.1, 0.1, shoe, 14);

  for (let lace = 0; lace < 3; lace++) {
    stitch(
      body,
      new THREE.Vector3(side * 0.21 - 0.035, 0.225 + lace * 0.027, -0.13),
      new THREE.Vector3(side * 0.21 + 0.035, 0.225 + lace * 0.027, -0.13),
      0.009,
      seamMat
    );
  }

  legs.push({ upper, lower, knee: kneecap });
}

// Belt details.
for (const x of [-0.2, -0.07, 0.07, 0.2]) {
  box(body, 0.035, 0.085, 0.025, x, 1.02, -0.22, hoodieDark);
}
box(body, 0.09, 0.065, 0.025, 0, 1.0, -0.239, railMat);

// Arms and hands.
const arms = [];

for (const side of [-1, 1]) {
  const shoulder = new THREE.Vector3(side * 0.34, 1.72, 0);
  const elbow = new THREE.Vector3(side * 0.48, 1.36, -0.015);
  const wrist = new THREE.Vector3(side * 0.54, 1.08, -0.08);

  const upperArm = limb(body, shoulder, elbow, 0.15, 0.11, hoodie, 18);
  const elbowJoint = ellipsoid(
    body,
    elbow.x,
    elbow.y,
    elbow.z,
    0.105,
    0.11,
    0.105,
    hoodieDark,
    14
  );
  const forearm = limb(body, elbow, wrist, 0.105, 0.075, hoodie, 16);

  ellipsoid(body, wrist.x, wrist.y, wrist.z, 0.082, 0.07, 0.08, hoodieDark, 14);
  ellipsoid(body, side * 0.55, 1.02, -0.085, 0.065, 0.065, 0.07, skin, 14);

  const palm = ellipsoid(
    body,
    side * 0.56,
    0.965,
    -0.105,
    0.078,
    0.095,
    0.045,
    skinLight,
    16
  );
  const fingers = [];

  for (let f = 0; f < 4; f++) {
    const fx = side * (0.505 + f * 0.037);
    const start = new THREE.Vector3(fx, 0.93, -0.11);
    const end = new THREE.Vector3(
      fx + side * (f - 1.5) * 0.008,
      0.84 + (f === 1 || f === 2 ? 0.015 : 0),
      -0.13
    );

    fingers.push(limb(body, start, end, 0.018, 0.014, skinLight, 10));
    ellipsoid(body, end.x, end.y, end.z, 0.016, 0.022, 0.016, skinLight, 10);
  }

  limb(
    body,
    new THREE.Vector3(side * 0.51, 0.98, -0.11),
    new THREE.Vector3(side * 0.47, 0.92, -0.13),
    0.025,
    0.018,
    skin,
    10
  );
  stitch(
    body,
    new THREE.Vector3(side * 0.49, 1.12, -0.12),
    new THREE.Vector3(side * 0.59, 1.12, -0.12),
    0.006,
    seamMat
  );

  arms.push({ upperArm, elbowJoint, forearm, palm, fingers });
}

// Load /mishu.glb. If loading fails, keep the procedural character visible.
let mishuMixer = null;
const gltfLoaderModule = import(
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm'
);

gltfLoaderModule
  .then(({ GLTFLoader }) => {
    new GLTFLoader().load(
      './mishu.glb',
      gltf => {
        const model = gltf.scene;
        model.updateMatrixWorld(true);

        const originalBounds = new THREE.Box3().setFromObject(model);
        const size = originalBounds.getSize(new THREE.Vector3());
        model.scale.setScalar(2.5 / Math.max(size.y, 0.001));

        model.updateMatrixWorld(true);
        const scaledBounds = new THREE.Box3().setFromObject(model);
        const center = scaledBounds.getCenter(new THREE.Vector3());

        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y += 0.33 - scaledBounds.min.y;

        model.traverse(part => {
          if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
          }
        });

        skater.add(model);

        // Hide the fallback only once the GLB has loaded successfully.
        body.visible = false;

        if (gltf.animations.length > 0) {
          mishuMixer = new THREE.AnimationMixer(model);
          mishuMixer.clipAction(gltf.animations[0]).reset().play();
        }
      },
      undefined,
      error => {
        console.error('Could not load ./mishu.glb; using the procedural skater.', error);
        body.visible = true;
      }
    );
  })
  .catch(error => {
    console.error('Could not load the GLTFLoader; using the procedural skater.', error);
    body.visible = true;
  });

const state = {
  speed: 0,
  lateral: 0,
  steer: 0,
  travel: 0,
  air: 0,
  vy: 0,
  score: 0,
  best: Number(localStorage.getItem('skating3d-best') || 0),
  combo: 0,
  comboTimer: 0,
  pushClock: 0,
  started: false,
  paused: false,
  grounded: true,
  bailTimer: 0
};

const held = {};
const $ = id => document.getElementById(id);
$('best').textContent = String(state.best).padStart(6, '0');

function showTrick(name, points) {
  $('trickName').textContent = name;
  $('trickPoints').textContent = '+' + points;
  $('trick').classList.add('show');
  clearTimeout(showTrick.timer);
  showTrick.timer = setTimeout(() => $('trick').classList.remove('show'), 1100);
}

function ollie() {
  if (state.paused || !state.grounded || state.bailTimer > 0) return;
  if (state.speed < 1.1) {
    showTrick('BUILD MORE SPEED', 0);
    return;
  }

  state.grounded = false;
  state.vy = 7.6;
  state.air = 0;
  state.combo += Math.round(100 + state.speed * 24);
  state.comboTimer = 1800;
  $('comboValue').textContent = 'x' + (1 + state.combo / 500).toFixed(1);
  $('combo').classList.add('show');
}

function update(dtMs) {
  if (state.paused) return;

  const dt = Math.min(dtMs / 1000, 0.04);

  if (state.bailTimer > 0) {
    state.bailTimer = Math.max(0, state.bailTimer - dtMs);
  }

  if (held.push && state.bailTimer <= 0) {
    state.started = true;
    state.pushClock -= dt;

    if (state.pushClock <= 0) {
      state.speed += Math.max(0.7, 2.0 - state.speed * 0.12);
      state.pushClock = Math.max(0.42, 0.78 - state.speed * 0.025);
    }
  } else {
    state.pushClock = Math.max(0, state.pushClock - dt * 0.3);
  }

  if (held.brake) {
    state.speed = Math.max(0, state.speed - 5.2 * dt);
  } else {
    state.speed = Math.max(
      0,
      state.speed - (state.speed > 0.05 ? 0.12 : 0) * dt
    );
  }

  state.speed = Math.min(state.speed, 10.5);

  const steerInput = (held.left ? -1 : 0) + (held.right ? 1 : 0);
  state.steer = THREE.MathUtils.damp(state.steer, steerInput, 7, dt);

  const carveGrip = 2.2 + state.speed * 0.34;
  state.lateral += state.steer * carveGrip * dt;
  state.lateral *= Math.exp(
    -(held.left || held.right ? 0.7 : 2.4) * dt
  );
  state.lateral = THREE.MathUtils.clamp(state.lateral, -4.5, 4.5);

  skater.position.x = THREE.MathUtils.clamp(
    skater.position.x + state.lateral * dt,
    -8.5,
    8.5
  );

  if (Math.abs(skater.position.x) > 8.2) {
    state.lateral *= -0.3;
  }

  state.travel += state.speed * dt;
  skater.position.z = -state.travel;

  if (skater.position.z < -115) {
    state.travel = 0;
    skater.position.z = 0;
  }

  if (!state.grounded) {
    state.vy -= 20 * dt;
    state.air += state.vy * dt;

    if (state.air <= 0) {
      state.air = 0;
      state.grounded = true;

      if (state.vy < -8.8) {
        state.speed *= 0.72;
        state.lateral *= 0.35;
        showTrick('ROUGH LANDING', 0);
      } else if (state.combo) {
        const points = Math.round(state.combo * (1 + state.speed * 0.055));
        state.score += points;
        showTrick('CLEAN LANDING', points);
        state.combo = 0;
        $('combo').classList.remove('show');
      }

      state.vy = 0;
    }
  }

  const groundedBob =
    state.grounded && state.speed > 0.2
      ? Math.sin(state.travel * 8) * 0.018
      : 0;

  skater.position.y = state.air + groundedBob;
  skater.rotation.y = -state.steer * Math.min(state.speed * 0.025, 0.22);
  board.rotation.z = -state.steer * Math.min(state.speed * 0.018, 0.15);
  board.rotation.x = state.grounded
    ? 0
    : THREE.MathUtils.clamp(-state.vy * 0.025, -0.22, 0.22);
  body.rotation.z = -state.steer * 0.11 - state.lateral * 0.018;
  body.rotation.x = state.grounded
    ? Math.sin(state.travel * 8) * 0.018
    : -0.12;

  legs.forEach((leg, i) => {
    const stride =
      state.grounded && held.push
        ? Math.sin(state.travel * 8 + i * Math.PI) * 0.11
        : 0;
    leg.upper.rotation.x = stride;
    leg.lower.rotation.x = -stride * 0.7;
  });

  arms.forEach((arm, i) => {
    arm.upperArm.rotation.z =
      (i ? -1 : 1) * Math.sin(state.travel * 4) * 0.035;
  });

  if (state.comboTimer > 0) {
    state.comboTimer -= dtMs;
    if (state.comboTimer <= 0) {
      state.combo = 0;
      $('combo').classList.remove('show');
    }
  }

  if (state.speed > 0.2) {
    state.score += Math.floor(state.speed * dt * 0.8);
  }

  $('score').textContent = String(state.score).padStart(6, '0');

  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem('skating3d-best', state.best);
    $('best').textContent = String(state.best).padStart(6, '0');
  }

  $('hint').style.opacity = state.started ? 0 : 1;

  const target = new THREE.Vector3(
    skater.position.x * 0.3,
    3.05 + state.air * 0.35,
    skater.position.z - 1.6
  );

  camera.position.x = THREE.MathUtils.damp(
    camera.position.x,
    skater.position.x * 0.22,
    2.3,
    dt
  );
  camera.position.y = THREE.MathUtils.damp(
    camera.position.y,
    5.0 + state.air * 0.18,
    2.0,
    dt
  );
  camera.position.z = THREE.MathUtils.damp(
    camera.position.z,
    skater.position.z + 10.8,
    2.4,
    dt
  );
  camera.lookAt(target);
}

let last = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(40, now - last);
  last = now;
  update(dt);

  if (mishuMixer) {
    mishuMixer.update(state.paused ? 0 : dt / 1000);
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

function action(button, down) {
  const actionName = button.dataset.action;

  if (actionName === 'ollie') {
    if (down) ollie();
    return;
  }

  held[actionName] = down;
  button.classList.toggle('active', down);
}

document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    action(button, true);
  });

  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
    button.addEventListener(type, () => action(button, false));
  });
});

const keymap = {
  ArrowUp: 'push',
  KeyW: 'push',
  ArrowDown: 'brake',
  KeyS: 'brake',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right'
};

addEventListener('keydown', event => {
  if (keymap[event.code]) {
    event.preventDefault();
    held[keymap[event.code]] = true;
  }
  if (event.code === 'Space') {
    event.preventDefault();
    ollie();
  }
  if (event.code === 'Escape') {
    togglePause();
  }
});

addEventListener('keyup', event => {
  if (keymap[event.code]) {
    held[keymap[event.code]] = false;
  }
});

function togglePause() {
  state.paused = !state.paused;
  $('overlay').classList.toggle('hidden', !state.paused);
}

$('pause').onclick = togglePause;
$('resume').onclick = togglePause;

$('restart').onclick = () => {
  Object.assign(state, {
    speed: 0,
    lateral: 0,
    steer: 0,
    travel: 0,
    air: 0,
    vy: 0,
    score: 0,
    combo: 0,
    comboTimer: 0,
    pushClock: 0,
    started: false,
    paused: false,
    grounded: true,
    bailTimer: 0
  });

  skater.position.set(0, 0, 0);
  skater.rotation.set(0, 0, 0);
  board.rotation.set(0, 0, 0);
  body.rotation.set(0, 0, 0);

  Object.keys(held).forEach(key => {
    held[key] = false;
  });

  $('score').textContent = '000000';
  $('combo').classList.remove('show');
  $('overlay').classList.add('hidden');
};

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && !state.paused) {
    togglePause();
  }
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
