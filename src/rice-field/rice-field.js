import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import "./rice-field.css";

const canvas = document.querySelector("#rice-field-canvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xedf7f2);
scene.fog = new THREE.Fog(0xedf7f2, 16, 44);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(9.6, 9.4, 11.4);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.85, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 8;
controls.maxDistance = 24;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.18;

const FIELD = {
  rows: 6,
  cols: 11,
  rowSpacing: 1.05,
  colSpacing: 0.93,
};

const materials = {
  soil: new THREE.MeshStandardMaterial({
    color: 0x5a4732,
    roughness: 0.95,
    metalness: 0.02,
  }),
  soilDark: new THREE.MeshStandardMaterial({
    color: 0x44372d,
    roughness: 1,
  }),
  rowSoil: new THREE.MeshStandardMaterial({
    color: 0x3f4a36,
    roughness: 0.92,
  }),
  landTop: new THREE.MeshStandardMaterial({
    color: 0x4a4035,
    roughness: 0.98,
    metalness: 0,
  }),
  water: new THREE.MeshPhysicalMaterial({
    color: 0x7f9f91,
    roughness: 0.28,
    metalness: 0,
    transparent: true,
    opacity: 0.18,
    transmission: 0.04,
    thickness: 0.04,
    side: THREE.DoubleSide,
  }),
  mudLine: new THREE.MeshStandardMaterial({
    color: 0x2f2923,
    roughness: 1,
    transparent: true,
    opacity: 0.52,
  }),
  dryMud: new THREE.MeshStandardMaterial({
    color: 0x6a5848,
    roughness: 1,
    transparent: true,
    opacity: 0.5,
  }),
  crack: new THREE.MeshBasicMaterial({
    color: 0x241d19,
    transparent: true,
    opacity: 0.42,
  }),
  waterHighlight: new THREE.MeshBasicMaterial({
    color: 0xd0efe2,
    transparent: true,
    opacity: 0.12,
  }),
  edgeGlow: new THREE.MeshBasicMaterial({
    color: 0x2bf0b4,
    transparent: true,
    opacity: 0.28,
  }),
  tile: new THREE.MeshStandardMaterial({
    color: 0xe7eeee,
    roughness: 0.62,
  }),
};

function makeNoiseTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i += 1) {
    const stride = i * 4;
    const value = 104 + Math.floor(Math.random() * 48);
    data[stride] = value;
    data[stride + 1] = value * 0.82;
    data[stride + 2] = value * 0.62;
    data[stride + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 7);
  texture.needsUpdate = true;
  return texture;
}

materials.soil.map = makeNoiseTexture();

function addLights() {
  const hemi = new THREE.HemisphereLight(0xf9ffff, 0x8aa09a, 2.2);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffffff, 3.4);
  sun.position.set(6, 12, 5);
  sun.castShadow = true;
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);

  const green = new THREE.PointLight(0x6cffbb, 2.8, 12);
  green.position.set(-4, 2.2, 4);
  scene.add(green);
}

function roundedBox(width, height, depth, radius, material) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -depth / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + depth - radius);
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  shape.lineTo(x + radius, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 3,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -height / 2, 0);
  return new THREE.Mesh(geometry, material);
}

function createBase() {
  const group = new THREE.Group();
  const base = roundedBox(11.6, 1.05, 7.2, 0.18, materials.soil);
  base.position.y = -0.54;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const top = new THREE.Mesh(new THREE.BoxGeometry(11.25, 0.08, 6.86), materials.landTop);
  top.position.y = 0.04;
  top.receiveShadow = true;
  group.add(top);

  const mud = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.035, 6.42), materials.soilDark);
  mud.position.y = 0.09;
  mud.receiveShadow = true;
  group.add(mud);

  const drySkin = new THREE.Mesh(new THREE.BoxGeometry(10.78, 0.014, 6.3), materials.dryMud);
  drySkin.position.y = 0.132;
  drySkin.receiveShadow = true;
  group.add(drySkin);

  const waterPatches = [
    [2.2, 0.018, 0.7, -3.4, 0.152, -2.05],
    [2.8, 0.018, 0.55, 2.6, 0.153, -0.95],
    [1.65, 0.018, 0.48, -0.6, 0.154, 1.62],
    [2.15, 0.018, 0.42, 3.5, 0.153, 2.28],
  ];
  waterPatches.forEach(([w, h, d, x, y, z]) => {
    const water = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.water);
    water.position.set(x, y, z);
    water.receiveShadow = true;
    group.add(water);
  });

  const startZ = -((FIELD.rows - 1) * FIELD.rowSpacing) / 2;
  for (let i = 0; i < FIELD.rows; i += 1) {
    const plantingLine = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.012, 0.12), materials.mudLine);
    plantingLine.position.set(0, 0.158, startZ + i * FIELD.rowSpacing);
    plantingLine.receiveShadow = true;
    group.add(plantingLine);

    const highlight = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.006, 0.016), materials.waterHighlight);
    highlight.position.set(i % 2 ? -2.7 : 2.3, 0.17, startZ + i * FIELD.rowSpacing - 0.18);
    group.add(highlight);
  }

  const cracks = [
    [1.4, 0.008, 0.018, -4.4, 0.174, -1.48, 0.16],
    [1.05, 0.008, 0.016, -1.9, 0.174, -0.32, -0.18],
    [1.25, 0.008, 0.018, 0.8, 0.174, 0.76, 0.11],
    [1.55, 0.008, 0.016, 3.65, 0.174, 1.5, -0.13],
    [0.9, 0.008, 0.014, 4.1, 0.174, -2.35, 0.22],
  ];
  cracks.forEach(([w, h, d, x, y, z, rotation]) => {
    const crack = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.crack);
    crack.position.set(x, y, z);
    crack.rotation.y = rotation;
    group.add(crack);
  });

  const edgeSpecs = [
    [11.72, 0.05, 0.08, 0, 0.18, -3.68],
    [11.72, 0.05, 0.08, 0, 0.18, 3.68],
    [0.08, 0.05, 7.42, -5.84, 0.18, 0],
    [0.08, 0.05, 7.42, 5.84, 0.18, 0],
  ];
  edgeSpecs.forEach(([w, h, d, x, y, z]) => {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.edgeGlow);
    edge.position.set(x, y, z);
    group.add(edge);
  });

  const border = new THREE.Mesh(
    new THREE.BoxGeometry(11.9, 0.08, 7.5),
    new THREE.MeshBasicMaterial({ color: 0x32e5a5, transparent: true, opacity: 0.14, wireframe: true }),
  );
  border.position.y = 0.12;
  group.add(border);

  return group;
}

function createGroundGrid() {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(52, 36), materials.tile);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.08;
  ground.receiveShadow = true;
  group.add(ground);

  const lineMat = new THREE.LineBasicMaterial({ color: 0xc9d7d7, transparent: true, opacity: 0.78 });
  for (let i = -18; i <= 18; i += 3) {
    const v = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(i, -1.065, -18),
      new THREE.Vector3(i, -1.065, 18),
    ]);
    const h = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-26, -1.064, i),
      new THREE.Vector3(26, -1.064, i),
    ]);
    group.add(new THREE.Line(v, lineMat), new THREE.Line(h, lineMat));
  }
  return group;
}

function lowerTopGreenPanicles(model) {
  const localDrop = 0.26;

  model.traverse((child) => {
    if (!child.isMesh) return;

    if (child.name === "grains_green") {
      child.geometry.translate(0, 0, -localDrop);
      child.geometry.computeBoundingBox();
      child.geometry.computeBoundingSphere();
      return;
    }

    if (child.name !== "stems") return;

    const position = child.geometry.attributes.position;
    for (let i = 0; i < position.count; i += 1) {
      const x = position.getX(i);
      const y = position.getY(i);
      const z = position.getZ(i);
      const belongsToTopGreenPanicle = x > -0.26 && x < 0.48 && y > 0.04 && y < 0.7 && z > 1.45;

      if (belongsToTopGreenPanicle) {
        position.setZ(i, z - localDrop);
      }
    }

    position.needsUpdate = true;
    child.geometry.computeBoundingBox();
    child.geometry.computeBoundingSphere();
  });
}

function normalizeRiceModel(model) {
  model.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  model.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  model.position.sub(center);

  const targetHeight = 2.35;
  const scale = targetHeight / Math.max(size.y, 0.001);
  model.scale.setScalar(scale);
  model.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(model);
  model.position.y += -scaledBox.min.y;
  lowerTopGreenPanicles(model);

  model.traverse((child) => {
    if (!child.isMesh) return;
    if (child.name === "roots_soil") {
      child.visible = false;
      return;
    }
    child.castShadow = true;
    child.receiveShadow = true;
    if (child.material) {
      child.material.side = THREE.DoubleSide;
      child.material.needsUpdate = true;
    }
  });
  return model;
}

function createRiceField(template) {
  const group = new THREE.Group();
  const startX = -((FIELD.cols - 1) * FIELD.colSpacing) / 2;
  const startZ = -((FIELD.rows - 1) * FIELD.rowSpacing) / 2;

  for (let row = 0; row < FIELD.rows; row += 1) {
    for (let col = 0; col < FIELD.cols; col += 1) {
      const plant = template.clone(true);
      plant.position.x = startX + col * FIELD.colSpacing;
      plant.position.z = startZ + row * FIELD.rowSpacing;
      plant.position.y = 0.06;
      group.add(plant);
    }
  }

  return group;
}

function loadRiceField() {
  const loader = new GLTFLoader();
  loader.load(
    "/models/rice_plant_threejs_colored.glb",
    (gltf) => {
      const template = normalizeRiceModel(gltf.scene);
      scene.add(createRiceField(template));
    },
    undefined,
    (error) => {
      console.error("Failed to load rice GLB", error);
    },
  );
}

addLights();
scene.add(createGroundGrid());
scene.add(createBase());
loadRiceField();

function resize() {
  const { clientWidth, clientHeight } = renderer.domElement;
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(clientWidth, clientHeight, false);
}

function animate() {
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

resize();
animate();
window.addEventListener("resize", resize);
