/**
 * world.js — The opening fantasy environment prototype.
 * Three distinct depth layers: background/cosmos, middle ground/ancient structures,
 * foreground/stone table with props. Static — no interactions, no portfolio content.
 */
"use strict";

const World = {
  available: false,
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  camera: null,
  scene: null,
  renderer: null,
  clock: null,
  scrollT: 0,
};

function lerp(a, b, t) { return a + (b - a) * t; }
function lerpVec(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

function makeStarfield(scene, count = 4000) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = 50 + Math.random() * 200;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    sizes[i] = Math.random() * 1.5 + 0.5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  const mat = new THREE.PointsMaterial({
    color: 0xffffff, size: 1, transparent: true, opacity: 0.7,
    sizeAttenuation: true, depthWrite: false,
  });
  const stars = new THREE.Points(geo, mat);
  scene.add(stars);
  return stars;
}

function makeLayeredFog(scene) {
  scene.fog = new THREE.FogExp2(0x0a0a0d, 0.008);
  const fogPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0.45, transparent: true, depthWrite: false })
  );
  fogPlane.rotation.x = -Math.PI / 2;
  fogPlane.position.y = -1;
  scene.add(fogPlane);
}

function makeAncientStructures(scene) {
  // Pillar
  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(3, 20, 3),
    new THREE.MeshStandardMaterial({ color: 0x25282c, metalness: 0.2, roughness: 0.85 })
  );
  pillar.position.set(-12, 10, -20);
  pillar.castShadow = true; pillar.receiveShadow = true;
  scene.add(pillar);

  // Ruined arch
  const arch = new THREE.Mesh(
    new THREE.BoxGeometry(8, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x30363e, metalness: 0.1, roughness: 0.9 })
  );
  arch.position.set(15, 2, -35); arch.rotation.z = 0.15;
  arch.castShadow = true; arch.receiveShadow = true;
  scene.add(arch);

  // Floating formation
  const floating = new THREE.Mesh(
    new THREE.SphereGeometry(5, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0x3a3f44, metalness: 0.15, roughness: 0.7 })
  );
  floating.position.set(8, 8, -50); floating.scale.set(1, 0.6, 1.2);
  floating.castShadow = true; scene.add(floating);

  // Ruined bridge segment
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(20, 2, 4),
    new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: 0.05, roughness: 0.95 })
  );
  bridge.position.set(-20, 1, -70); bridge.rotation.y = 0.3;
  bridge.castShadow = true; scene.add(bridge);
}

function makeStoneTable(scene) {
  // Tabletop
  const tabletop = new THREE.Mesh(
    new THREE.BoxGeometry(6, 0.8, 4),
    new THREE.MeshStandardMaterial({ color: 0x3b352f, metalness: 0.05, roughness: 0.7, side: THREE.DoubleSide })
  );
  tabletop.position.set(0, 0.4, 0);
  tabletop.castShadow = true; tabletop.receiveShadow = true;
  scene.add(tabletop);

  // Legs
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2d251f, metalness: 0.1, roughness: 0.8 });
  const legPositions = [[-2.5, 0, -1.5], [2.5, 0, -1.5], [-2.5, 0, 1.5], [2.5, 0, 1.5]];
  for (const [x, z] of legPositions) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.3, 0.6, 8),
      legMat
    );
    leg.position.set(x, 0.3, z);
    leg.rotation.z = Math.random() * 0.3;
    leg.castShadow = true; leg.receiveShadow = true;
    scene.add(leg);
  }

  // Pocket watch (static prop)
  const watch = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.5, roughness: 0.3 })
  );
  watch.position.set(-0.5, 1.1, 0.1);
  scene.add(watch);

  const face = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.6, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.2, roughness: 0.1 })
  );
  face.position.z = 0.05;
  scene.add(face);

  const handMat = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.8, roughness: 0.1 });
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5, 0.1), handMat);
  hourHand.position.set(0, 1.8, 0.05); hourHand.rotation.z = 0.7;
  scene.add(hourHand);
  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 7, 0.1), handMat);
  minuteHand.position.set(0, 2.2, 0.05); minuteHand.rotation.z = 1.4;
  scene.add(minuteHand);

  // Old closed book (static prop)
  const coverMat = new THREE.MeshStandardMaterial({ color: 0x3d3528, metalness: 0.05, roughness: 0.9 });
  const cover = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 0.5), coverMat);
  cover.position.set(1.3, 1.1, 0.05);
  scene.add(cover);
  const pageMat = new THREE.MeshStandardMaterial({ color: 0x4a4136, metalness: 0.02, roughness: 0.8 });
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(2, 1.4, 0.3), pageMat);
  p1.position.set(1.45, 1.13, 0.02); p1.rotation.y = 0.05;
  scene.add(p1);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(2, 1.4, 0.3), pageMat);
  p2.position.set(1.45, 1.0, 0.1); p2.rotation.y = -0.05;
  scene.add(p2);

  // Small spine marker
  const spineMat = new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 0.6, roughness: 0.2 });
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.5, 0.5), spineMat);
  spine.position.set(2.55, 1.13, 0.05);
  scene.add(spine);
}

function init() {
  if (typeof THREE === "undefined") { document.body.classList.add("no-webgl"); return; }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0a0a0d, 1);
  const host = document.getElementById("world");
  if (!host) return;
  host.appendChild(renderer.domElement);
  World.renderer = renderer;

  const scene = new THREE.Scene();
  World.scene = scene;

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 300);
  World.camera = camera;
  camera.position.set(0, 3.5, 14);
  camera.lookAt(0, 1, 0);

  // Lighting: restrained cinematic
  scene.add(new THREE.AmbientLight(0x4a4a52, 0.45));
  const key = new THREE.DirectionalLight(0xddd4c8, 1.3); key.position.set(-8, 16, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0x7a8c7e, 0.4); fill.position.set(8, -6, -10); scene.add(fill);
  const accent = new THREE.PointLight(0xb08d57, 0.6, 30); accent.position.set(0, 3, 2); scene.add(accent);
  const rim = new THREE.DirectionalLight(0x5a5a6e, 0.3); rim.position.set(0, -10, -20); scene.add(rim);

  // Fog + stars
  makeLayeredFog(scene);
  makeStarfield(scene);

  // Middle ground ancient structures
  makeAncientStructures(scene);

  // Foreground stone table + props
  makeStoneTable(scene);

  World.clock = new THREE.Clock();

  window.addEventListener("resize", () => {
    if (World.camera) {
      World.camera.aspect = window.innerWidth / window.innerHeight;
      World.camera.updateProjectionMatrix();
    }
    if (World.renderer) World.renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate() {
    requestAnimationFrame(animate);
    if (!World.available) return;
    const t = World.clock.getElapsedTime() * 0.03;
    if (!World.reducedMotion) World.scene.rotation.y = t * 0.02;
    World.renderer.render(World.scene, World.camera);
  }
  animate();

  World.available = true;
}

World.init = init;
window.World = World;
