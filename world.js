/**
 * world.js — The atmospheric 3D world and scroll-driven camera path.
 * Visual configuration lives here; content lives in data.js / index.html.
 */
(function () {
  "use strict";

  const World = {
    available: false,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    pointer: { x: 0, y: 0 },
    scrollT: 0,
    focus: { amount: 0 },
    camera: null,
    target: null,
    desiredPos: null,
    desiredTarget: null,
    renderer: null,
    scene: null,
    particles: null,
    clock: null
  };

  // Camera path: each waypoint is [position, lookAt].
  // Sampled continuously by scroll progress for a "floating through a world" feel.
  const PATH = [
    { pos: [0, 2.6, 18], look: [0, 6, 0] },     // entrance — distant, facing the great presence
    { pos: [2.5, 3.2, 9], look: [0, 6, 0] },    // approach
    { pos: [0, 2.8, -1], look: [0, 3.5, -20] }, // pass the monolith, into the archive
    { pos: [-3.5, 2.4, -21], look: [0, 3, -40] },
    { pos: [0, 2.2, -41], look: [0, 2.8, -60] }, // work zone
    { pos: [0, 1.8, -59], look: [0, 1.8, -82] }  // contact — quiet drift
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpVec(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

  function samplePath(t) {
    const clamped = Math.max(0, Math.min(0.99999, t));
    const scaled = clamped * (PATH.length - 1);
    const i = Math.floor(scaled);
    const f = scaled - i;
    const a = PATH[i], b = PATH[Math.min(i + 1, PATH.length - 1)];
    return { pos: lerpVec(a.pos, b.pos, f), look: lerpVec(a.look, b.look, f) };
  }

  function makeMonolith(scene, opts) {
    const {
      x = 0, y = 0, z = 0, w = 10, h = 30, d = 8,
      color = 0x141618, metalness = 0.25, roughness = 0.7, fins = 3, warm = false
    } = opts;

    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, metalness, roughness, flatShading: true });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Vertical fins give the structure a tangible, monolithic silhouette
    for (let i = 0; i < fins; i++) {
      const fh = h * (0.5 + Math.random() * 0.6);
      const fg = new THREE.BoxGeometry(w * 0.14, fh, d * 0.5);
      const fm = new THREE.MeshStandardMaterial({
        color: warm ? 0x6b5433 : 0x26292c,
        metalness: warm ? 0.7 : 0.3,
        roughness: 0.55,
        flatShading: true
      });
      const fin = new THREE.Mesh(fg, fm);
      fin.position.set((i - (fins - 1) / 2) * (w / fins), h + fh / 2 - 1, 0);
      fin.castShadow = true;
      group.add(fin);
    }

    group.position.set(x, y, z);
    scene.add(group);
    return group;
  }

  function makeDebris(scene) {
    const count = 90;
    const geos = [
      new THREE.BoxGeometry(0.4, 0.4, 0.4),
      new THREE.BoxGeometry(0.7, 0.25, 0.5),
      new THREE.TetrahedronGeometry(0.35)
    ];
    const mats = [
      new THREE.MeshStandardMaterial({ color: 0x3a3d40, roughness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: 0x6b5433, metalness: 0.7, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x8c9094, metalness: 0.4, roughness: 0.5 })
    ];
    const meshes = [];
    for (let i = 0; i < count; i++) {
      const g = geos[i % geos.length], m = mats[i % mats.length];
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(
        (Math.random() - 0.5) * 36,
        Math.random() * 22 - 2,
        18 - Math.random() * 100
      );
      mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      mesh.userData.spin = (Math.random() - 0.5) * 0.002;
      mesh.userData.drift = 0.002 + Math.random() * 0.004;
      scene.add(mesh);
      meshes.push(mesh);
    }
    return meshes;
  }

  function makeDust(scene) {
    const count = 1400;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = 20 - Math.random() * 120;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xb9bcc0, size: 0.06, transparent: true, opacity: 0.55,
      sizeAttenuation: true, depthWrite: false
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    return pts;
  }

  function init() {
    if (typeof THREE === "undefined") { document.body.classList.add("no-webgl"); return; }

    const host = document.getElementById("world");
    if (!host) return;

    try {
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x0a0b0c, 1);
      host.appendChild(renderer.domElement);
      World.renderer = renderer;
    } catch (e) {
      document.body.classList.add("no-webgl");
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0c0d, 0.021);
    World.scene = scene;

    const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 300);
    World.camera = camera;
    World.target = new THREE.Vector3(0, 6, 0);
    World.desiredPos = new THREE.Vector3(0, 2.6, 18);
    World.desiredTarget = new THREE.Vector3(0, 6, 0);
    camera.position.copy(World.desiredPos);
    camera.lookAt(World.target);

    // Cinematic, restrained lighting
    scene.add(new THREE.AmbientLight(0x5a5e63, 0.55));
    const key = new THREE.DirectionalLight(0xdfe4ea, 1.15);
    key.position.set(-12, 24, 10);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8a97a6, 0.5);
    rim.position.set(10, 8, -20);
    scene.add(rim);
    const warm = new THREE.PointLight(0xb08d57, 1.6, 60, 2);
    warm.position.set(0, 9, 4);
    scene.add(warm);
    const warm2 = new THREE.PointLight(0x8a6f45, 0.9, 50, 2);
    warm2.position.set(0, 6, -38);
    scene.add(warm2);

    // The great presence at the entrance
    const great = makeMonolith(scene, { x: 0, z: 0, w: 16, h: 34, d: 10, fins: 4, warm: true });
    great.userData.isGreat = true;

    // Receding structures along the path
    makeMonolith(scene, { x: -14, z: -16, w: 7, h: 22, d: 7, fins: 2 });
    makeMonolith(scene, { x: 15, z: -28, w: 9, h: 26, d: 8, fins: 3 });
    makeMonolith(scene, { x: -16, z: -48, w: 8, h: 20, d: 6, fins: 2 });
    makeMonolith(scene, { x: 13, z: -66, w: 10, h: 24, d: 7, fins: 3, warm: true });

    // A plain dark ground that fades into fog (sense of scale)
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: 0x0d0e0f, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.6;
    scene.add(ground);

    World.debris = makeDebris(scene);
    World.particles = makeDust(scene);
    World.clock = new THREE.Clock();
    World.available = true;

    if (!World.reducedMotion) {
      window.addEventListener("pointermove", (e) => {
        World.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        World.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      }, { passive: true });
    }

    window.addEventListener("resize", () => {
      if (!World.camera || !World.renderer) return;
      World.camera.aspect = window.innerWidth / window.innerHeight;
      World.camera.updateProjectionMatrix();
      World.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    animate();
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!World.available) return;

    const t = World.clock.getElapsedTime();
    const sample = samplePath(World.scrollT);

    // Ease desired camera toward the sampled path position
    const ease = World.reducedMotion ? 1 : 0.06;
    World.desiredPos.set(sample.pos[0], sample.pos[1], sample.pos[2]);
    World.desiredTarget.set(sample.look[0], sample.look[1], sample.look[2]);

    // Subtle focus push when an object is opened
    const push = World.focus.amount;
    World.desiredPos.z -= push * 2.2;

    // Pointer parallax (disabled for reduced motion)
    const px = World.reducedMotion ? 0 : World.pointer.x * 0.6;
    const py = World.reducedMotion ? 0 : World.pointer.y * 0.35;

    World.camera.position.x = lerp(World.camera.position.x, World.desiredPos.x + px, ease);
    World.camera.position.y = lerp(World.camera.position.y, World.desiredPos.y - py, ease);
    World.camera.position.z = lerp(World.camera.position.z, World.desiredPos.z, ease);

    const tx = sample.look[0] + px * 0.5;
    const ty = sample.look[1] - py * 0.5;
    World.target.x = lerp(World.target.x, tx, ease);
    World.target.y = lerp(World.target.y, ty, ease);
    World.target.z = lerp(World.target.z, sample.look[2], ease);
    World.camera.lookAt(World.target);

    // The great presence slowly turns
    const great = World.scene.children.find(c => c.userData && c.userData.isGreat);
    if (great && !World.reducedMotion) great.rotation.y = t * 0.02;

    // Drifting dust
    if (World.particles && !World.reducedMotion) {
      const pos = World.particles.geometry.attributes.position;
      const arr = pos.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += 0.004;
        arr[i] += Math.sin(t * 0.1 + i) * 0.0008;
        if (arr[i + 1] > 20) arr[i + 1] = -20;
      }
      pos.needsUpdate = true;
    }

    // Tumbling debris
    if (World.debris && !World.reducedMotion) {
      World.debris.forEach(m => {
        m.rotation.x += m.userData.spin;
        m.rotation.y += m.userData.spin;
        m.position.y += m.userData.drift;
        if (m.position.y > 20) m.position.y = -2;
      });
    }

    World.renderer.render(World.scene, World.camera);
  }

  World.setScrollProgress = function (p) { World.scrollT = Math.max(0, Math.min(1, p)); };
  World.pulseFocus = function () {
    if (typeof gsap !== "undefined" && !World.reducedMotion) {
      gsap.fromTo(World.focus, { amount: 0 }, { amount: 1, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" });
    }
  };
  World.init = init;

  window.World = World;
})();
