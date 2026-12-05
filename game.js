import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';let mishuMixer = null;
const mishu = new THREE.Group();
skater.add(mishu);

new GLTFLoader().load('./mishu.glb', gltf => {
  const model = gltf.scene;
  model.updateMatrixWorld(true);

  const originalBounds = new THREE.Box3().setFromObject(model);
  const size = originalBounds.getSize(new THREE.Vector3());
  model.scale.setScalar(2.5 / Math.max(size.y, 0.001));

  model.updateMatrixWorld(true);
  const scaledBounds = new THREE.Box3().setFromObject(model);
  model.position.y -= scaledBounds.min.y;

  model.traverse(child => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  mishu.add(model);
  body.visible = false;

  if (gltf.animations?.length) {
    mishuMixer = new THREE.AnimationMixer(model);
    mishuMixer.clipAction(gltf.animations[0]).reset().play();
  }
}, undefined, error => {
  console.error('Could not load Mishu GLB:', error);
  body.visible = true;
});
