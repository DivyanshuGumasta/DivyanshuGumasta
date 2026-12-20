/* A procedural, layered environment. No external models or image assets required. */
(function () {
  "use strict";

  const World = {
    available: false,
    scene: null,
    camera: null,
    renderer: null,
    clock: null,
    progress: 0,
    cameraGoal: null,
    lookGoal: null,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    mouse: { x: 0, y: 0 },
    mouseTarget: { x: 0, y: 0 },
    animated: [],
    fogLayers: [],
    dust: null,
    cameraKeys: [
      { p: [0, 17.5, 24], t: [0, 6.0, 6.5] },
      { p: [-1.5, 8.0, 14], t: [0, 5.0, -26] },
      { p: [1.0, 9.0, 2], t: [0, 7.0, -35] },
      { p: [3.0, 8.0, -12], t: [-1, 5.0, -48] },
      { p: [-2.5, 8.0, -27], t: [0, 7.0, -60] },
      { p: [0, 8.0, -38], t: [0, 6.0, -72] }
    ]
  };

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp01 = (n) => Math.max(0, Math.min(1, n));
  const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

  function standard(color, roughness = .88, metalness = .04) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  function addMesh(parent, geometry, material, position, rotation = null, scale = null) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function makeStarfield() {
    const count = window.innerWidth < 680 ? 1500 : 3300;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = rand(0, Math.PI * 2);
      const phi = Math.acos(rand(-1, 1));
      const radius = rand(70, 190);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * .72;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 30;
      const tint = rand(.66, 1);
      colors[i * 3] = tint;
      colors[i * 3 + 1] = tint * rand(.96, 1);
      colors[i * 3 + 2] = tint * rand(.88, .98);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({ size: .22, vertexColors: true, transparent: true, opacity: .72, sizeAttenuation: true, depthWrite: false });
    const stars = new THREE.Points(geometry, material);
    World.scene.add(stars);
  }

  function fogTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(256, 128, 15, 256, 128, 230);
    gradient.addColorStop(0, "rgba(220,220,214,.22)");
    gradient.addColorStop(.35, "rgba(194,198,195,.13)");
    gradient.addColorStop(.72, "rgba(175,180,182,.045)");
    gradient.addColorStop(1, "rgba(150,156,160,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 24; i++) {
      const x = rand(45, 465), y = rand(35, 220), radius = rand(18, 76);
      const puff = ctx.createRadialGradient(x, y, 2, x, y, radius);
      puff.addColorStop(0, "rgba(218,219,214," + rand(.025,.085) + ")");
      puff.addColorStop(1, "rgba(180,185,185,0)");
      ctx.fillStyle = puff;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  function makeFog() {
    World.scene.fog = new THREE.FogExp2(0x101216, .0095);
    const texture = fogTexture();
    const planes = [
      { x: -18, y: 4, z: -20, w: 42, h: 10, o: .38, r: -.04 },
      { x: 15, y: 7, z: -31, w: 50, h: 13, o: .32, r: .08 },
      { x: -4, y: 3, z: -44, w: 58, h: 15, o: .28, r: -.02 },
      { x: 22, y: 6, z: -58, w: 55, h: 13, o: .25, r: -.1 },
      { x: -22, y: 9, z: -68, w: 62, h: 16, o: .24, r: .07 },
      { x: -2, y: 1.8, z: -13, w: 29, h: 6, o: .13, r: .025 }
    ];
    for (const f of planes) {
      const material = new THREE.MeshBasicMaterial({ map: texture, color: 0xb9bab5, transparent: true, opacity: f.o, depthWrite: false, side: THREE.DoubleSide });
      const plane = addMesh(World.scene, new THREE.PlaneGeometry(f.w, f.h), material, [f.x, f.y, f.z], [0, f.r, 0]);
      World.fogLayers.push({ mesh: plane, baseX: f.x, speed: rand(.035,.09), phase: rand(0, 6) });
    }
    // A distant haze shelf makes the depth break visible below the ruins.
    const shelfMaterial = new THREE.MeshBasicMaterial({ color: 0x747b7b, transparent: true, opacity: .075, depthWrite: false, side: THREE.DoubleSide });
    addMesh(World.scene, new THREE.PlaneGeometry(150, 42), shelfMaterial, [0, -2.8, -48], [-Math.PI / 2.55, 0, 0]);
  }

  function column(parent, x, y, z, height, radius, material) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    addMesh(group, new THREE.CylinderGeometry(radius * 1.22, radius * 1.38, .65, 10), material, [0, .32, 0]);
    addMesh(group, new THREE.CylinderGeometry(radius, radius * 1.18, height - .7, 12), material, [0, height / 2 + .3, 0]);
    addMesh(group, new THREE.CylinderGeometry(radius * 1.28, radius * 1.15, .4, 10), material, [0, height, 0]);
    // Eroded, irregular blocks around the base.
    for (let i = 0; i < 3; i++) {
      const shard = addMesh(group, new THREE.DodecahedronGeometry(radius * rand(.55,.85), 0), material,
        [rand(-radius, radius), rand(.05,.35), rand(-radius, radius)], [rand(0,1), rand(0,2), rand(0,1)]);
      shard.scale.y = .45;
    }
    return group;
  }

  function floatingRuin(parent, x, y, z, size, material, drift = .1) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    addMesh(group, new THREE.IcosahedronGeometry(size, 1), material, [0, 0, 0], [rand(0,2),rand(0,2),rand(0,2)], [1.15, .62, .9]);
    const top = addMesh(group, new THREE.BoxGeometry(size * 1.8, .48, size * 1.45), material, [0, size * .37, 0], [0, rand(-.2,.2), 0]);
    top.scale.y = .75;
    for (let i = 0; i < 4; i++) {
      const broken = addMesh(group, new THREE.BoxGeometry(rand(.5,1.1), rand(.3,.7), rand(.5,1)), material,
        [rand(-size,size), size*.35 + rand(.1,.5), rand(-size,size)], [rand(-.2,.2),rand(-.4,.4),rand(-.2,.2)]);
      broken.scale.y = .7;
    }
    World.animated.push({ object: group, baseY: y, amplitude: drift, phase: rand(0, 6), rotation: rand(-.025,.025) });
    return group;
  }

  function makeArch(parent, x, y, z, scale, material, broken = false) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.scale.setScalar(scale);
    parent.add(group);
    const width = 3.25;
    column(group, -width, 0, 0, 8, .62, material);
    column(group, width, 0, 0, 8, .62, material);
    const archGeo = new THREE.TorusGeometry(width, .55, 9, 42, broken ? Math.PI * 1.45 : Math.PI);
    addMesh(group, archGeo, material, [0, 8.2, 0]);
    // Keystone and fractured capstones.
    if (!broken) addMesh(group, new THREE.BoxGeometry(1.3, .8, 1.4), material, [0, 11.35, 0], [0,0,.08]);
    else {
      for (let i = 0; i < 4; i++) {
        addMesh(group, new THREE.BoxGeometry(rand(.65,1.3), rand(.4,.8), 1.2), material,
          [rand(-2.8,2.8), rand(10.4,11.4), rand(-.1,.1)], [0,0,rand(-.2,.2)]);
      }
    }
    // A short, broken lintel gives the structure real mass.
    addMesh(group, new THREE.BoxGeometry(7.8, .38, 1.15), material, [0, 7.8, 0]);
    return group;
  }

  function makeBridge(parent, x, y, z, length, material, angle = 0) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = angle;
    parent.add(group);
    for (let i = 0; i < Math.ceil(length / 2.3); i++) {
      const width = rand(2.0, 2.5);
      const block = addMesh(group, new THREE.BoxGeometry(width, .65, 3.2), material,
        [i * 2.25 - length / 2, 0, rand(-.13,.13)], [rand(-.035,.035),rand(-.025,.025),rand(-.035,.035)]);
      block.scale.y = rand(.8,1.15);
    }
    const support = addMesh(group, new THREE.BoxGeometry(length * .82, 1.2, .65), material, [0,-.85,1.25]);
    support.rotation.z = .04;
    return group;
  }

  function makeAncientArchitecture() {
    const stone = standard(0x34383a, .94, .06);
    const shadowStone = standard(0x23282b, .96, .03);
    const paleStone = standard(0x484943, .92, .05);

    // A broken processional gate, offset from the centre so the table remains the focal point.
    const gate = makeArch(World.scene, -10, -1, -32, 1.65, stone, true);
    gate.rotation.y = -.12;
    const gate2 = makeArch(World.scene, 14, 1, -45, 1.1, shadowStone, false);
    gate2.rotation.y = .2;

    // A distant colonnade recedes into the haze at irregular heights.
    const columns = [
      [-23,-2,-19,19,1.15,stone],[-18,-1,-27,15,.85,shadowStone],[-3,-2,-34,21,.78,paleStone],
      [5,-1,-29,13,.58,shadowStone],[21,-2,-23,17,.95,stone],[25,-1,-39,12,.65,shadowStone],
      [-28,-1,-48,14,.8,paleStone],[-12,-2,-58,18,.72,stone],[8,-1,-62,16,.9,shadowStone],
      [28,-1,-68,21,.92,paleStone]
    ];
    for (const c of columns) column(World.scene, c[0],c[1],c[2],c[3],c[4],c[5]);

    // Broken bridges and stair fragments connect some of the distant structures.
    const bridgeA = makeBridge(World.scene, -12, 5, -43, 16, shadowStone, -.3);
    bridgeA.rotation.z = -.04;
    makeBridge(World.scene, 18, 4, -57, 13, stone, .28);
    makeBridge(World.scene, -2, -1, -68, 22, shadowStone, .14);

    // A massive, tilted ring / observatory remnant, softened by distance fog.
    const ring = addMesh(World.scene, new THREE.TorusGeometry(10.5, .48, 12, 80), paleStone, [17, 15, -78], [.5,.15,.18]);
    ring.material = paleStone;
    const ringCut = addMesh(World.scene, new THREE.BoxGeometry(9, 2, 3), shadowStone, [25, 25, -78], [0,0,.5]);
    ringCut.visible = false; // reserved gap: the ring itself reads as a broken remnant.

    // Floating monoliths and broken platforms vary the skyline and depth.
    floatingRuin(World.scene, -26, 14, -27, 3.6, shadowStone, .22);
    floatingRuin(World.scene, 19, 18, -36, 4.1, stone, .17);
    floatingRuin(World.scene, -5, 22, -58, 3.2, paleStone, .14);
    floatingRuin(World.scene, 31, 10, -49, 2.8, shadowStone, .12);
    floatingRuin(World.scene, -30, 7, -74, 4.6, stone, .1);

    // A huge, almost eclipsed celestial body sits beyond the ruined skyline.
    const moon = new THREE.Mesh(new THREE.SphereGeometry(13, 48, 36), new THREE.MeshStandardMaterial({ color: 0x242a2b, roughness: 1, metalness: 0, emissive: 0x090d0f, emissiveIntensity: .24 }));
    moon.position.set(-1, 17, -105);
    World.scene.add(moon);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(15.2, .08, 5, 110), new THREE.MeshBasicMaterial({ color: 0x717773, transparent: true, opacity: .16 }));
    halo.position.copy(moon.position);
    halo.rotation.set(.55,.1,.2);
    World.scene.add(halo);

    // Scattered fragments around the architectural silhouettes.
    for (let i = 0; i < 27; i++) {
      const s = rand(.25,1.0);
      const shard = addMesh(World.scene, new THREE.DodecahedronGeometry(s, 0), i % 3 ? shadowStone : stone,
        [rand(-34,34),rand(-2,20),rand(-80,-18)], [rand(0,3),rand(0,3),rand(0,3)], [1.2,.55,.85]);
      if (i % 4 === 0) World.animated.push({ object: shard, baseY: shard.position.y, amplitude: .12, phase: rand(0,6), rotation: .002 });
    }
  }

  function makeTableCracks(parent, material, x, y, z, length, angle) {
    const points = [new THREE.Vector3(0,0,0)];
    let px = 0, pz = 0;
    for (let i=0;i<5;i++) { px += length/5; pz += rand(-.22,.22); points.push(new THREE.Vector3(px,0,pz)); }
    const curve = new THREE.CatmullRomCurve3(points);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, .018, 4, false), material);
    mesh.position.set(x,y,z); mesh.rotation.y = angle; parent.add(mesh);
  }

  function watchTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 512;
    const c = canvas.getContext("2d");
    c.clearRect(0,0,512,512);
    c.beginPath(); c.arc(256,256,247,0,Math.PI*2); c.fillStyle = "#c5b58e"; c.fill();
    c.beginPath(); c.arc(256,256,230,0,Math.PI*2); c.fillStyle = "#222326"; c.fill();
    c.beginPath(); c.arc(256,256,218,0,Math.PI*2); c.strokeStyle = "#9e875f"; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(256,256,188,0,Math.PI*2); c.strokeStyle = "rgba(208,187,145,.35)"; c.lineWidth = 2; c.stroke();
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#c9b68b";
    c.font = "25px Georgia";
    const roman = ["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"];
    for (let i=0;i<12;i++) {
      const a = i*Math.PI/6 - Math.PI/2;
      c.fillText(roman[i],256+Math.cos(a)*164,256+Math.sin(a)*164);
    }
    c.strokeStyle = "#cbb990"; c.lineWidth = 5; c.lineCap = "round";
    c.beginPath(); c.moveTo(256,270); c.lineTo(256,155); c.stroke();
    c.strokeStyle = "#dfd1ae"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(256,260); c.lineTo(330,224); c.stroke();
    c.beginPath(); c.arc(256,256,9,0,Math.PI*2); c.fillStyle = "#b89760"; c.fill();
    c.beginPath(); c.arc(256,256,4,0,Math.PI*2); c.fillStyle = "#1d1d1d"; c.fill();
    c.font = "13px Georgia"; c.fillStyle = "rgba(220,207,176,.68)"; c.fillText("TEMPUS",256,335);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
  }

  function makePocketWatch(parent, x, y, z, brass, dark) {
    const group = new THREE.Group();
    group.position.set(x,y,z);
    group.rotation.y = -.18;
    parent.add(group);
    addMesh(group, new THREE.CylinderGeometry(.94,.94,.25,64), dark, [0,0,0]);
    const bezel = addMesh(group, new THREE.TorusGeometry(.9,.075,12,64), brass, [0,.145,0]);
    bezel.rotation.x = -Math.PI/2;
    const face = addMesh(group, new THREE.CircleGeometry(.84,64), new THREE.MeshStandardMaterial({ map: watchTexture(), roughness: .52, metalness: .18 }), [0,.151,0]);
    face.rotation.x = -Math.PI/2;
    addMesh(group, new THREE.CylinderGeometry(.89,.89,.05,64), brass, [0,-.16,0]);
    addMesh(group,new THREE.CylinderGeometry(.13,.13,.3,24),brass,[0,.24,0]);
    const loop = addMesh(group,new THREE.TorusGeometry(.18,.04,10,28),brass,[0,.42,0]);
    loop.rotation.x = Math.PI/2;
    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(.05,.31,0),new THREE.Vector3(.34,.48,-.1),new THREE.Vector3(.62,.55,-.28),new THREE.Vector3(.73,.38,-.55)
    ]);
    const chain = new THREE.Mesh(new THREE.TubeGeometry(chainCurve,36,.027,6,false),brass); group.add(chain);
    return group;
  }

  function makeBook(parent, x, y, z, cover, pages, brass) {
    const group = new THREE.Group();
    group.position.set(x,y,z);
    group.rotation.y = .2;
    group.rotation.z = -.025;
    parent.add(group);
    addMesh(group,new THREE.BoxGeometry(2.4,.22,3.15),pages,[0,-.02,0]);
    addMesh(group,new THREE.BoxGeometry(2.57,.15,3.3),cover,[0,.13,0]);
    addMesh(group,new THREE.BoxGeometry(2.57,.17,3.3),cover,[0,-.18,0]);
    addMesh(group,new THREE.BoxGeometry(.24,.38,3.32),cover,[-1.17,-.01,0]);
    // Fine brass tooling: restrained lines, corner stamps, and a central sigil.
    const lineMat = brass;
    addMesh(group,new THREE.BoxGeometry(.018,.012,2.75),lineMat,[0,.214,0]);
    addMesh(group,new THREE.BoxGeometry(2.18,.012,.018),lineMat,[0,.214,0]);
    addMesh(group,new THREE.TorusGeometry(.31,.018,5,36),lineMat,[0,.222,0]);
    for (const sx of [-1,1]) for (const sz of [-1,1]) {
      addMesh(group,new THREE.BoxGeometry(.22,.014,.022),lineMat,[sx*1.04,.22,sz*1.35],[0,sx*sz*.55,0]);
      addMesh(group,new THREE.BoxGeometry(.022,.014,.22),lineMat,[sx*1.1,.22,sz*1.28]);
    }
    // Page edges catch a little light and keep the object readable as a book.
    for (let i=0;i<4;i++) addMesh(group,new THREE.BoxGeometry(2.36,.012, .012),standard(0x8e8169,.9,0),[0,.04,-1.53+i*.035]);
    return group;
  }

  function makeTable() {
    const group = new THREE.Group();
    group.position.set(0,0,6.8);
    World.scene.add(group);
    const stone = standard(0x46423a,.97,.025);
    const darker = standard(0x292a28,.99,.015);
    const topMat = standard(0x555047,.96,.025);
    const edgeMat = standard(0x343430,.98,.02);
    // Heavy slab with a chipped, offset under-edge.
    addMesh(group,new THREE.BoxGeometry(12.2,.82,7.5),topMat,[0,3.35,0],[0,.015,0]);
    addMesh(group,new THREE.BoxGeometry(12.45,.25,7.75),edgeMat,[0,2.92,0],[0,-.012,0]);
    addMesh(group,new THREE.BoxGeometry(11.7,.18,7.08),stone,[0,2.76,0]);
    // Hand-built pedestal legs: broad stone supports rather than furniture-like cylinders.
    const legs = [[-4.8,0,-2.6],[4.8,0,-2.6],[-4.8,0,2.6],[4.8,0,2.6]];
    for (const [x,_,z] of legs) {
      addMesh(group,new THREE.BoxGeometry(1.35,2.9,1.45),stone,[x,1.3,z],[rand(-.02,.02),rand(-.04,.04),rand(-.025,.025)]);
      addMesh(group,new THREE.BoxGeometry(1.75,.38,1.85),darker,[x,.1,z]);
      addMesh(group,new THREE.BoxGeometry(1.5,.22,1.65),topMat,[x,2.75,z]);
    }
    // Scattered surface fragments, chips, and deliberate crack lines.
    for (let i=0;i<18;i++) {
      const s = rand(.07,.24);
      addMesh(group,new THREE.DodecahedronGeometry(s,0),i%3?edgeMat:darker,[rand(-5.8,5.8),3.78,rand(-3.45,3.45)],[rand(0,3),rand(0,3),rand(0,3)],[1.4,.25,.8]);
    }
    const crackMaterial = standard(0x272825,1,0);
    makeTableCracks(group,crackMaterial,-4.4,3.765,-1.9,2.7,.28);
    makeTableCracks(group,crackMaterial,1.7,3.765,.3,1.4,-.52);
    makeTableCracks(group,crackMaterial,-.8,3.765,2.4,1.0,.32);
    // Objects sit clearly on the top plane, with space between them.
    const brass = standard(0xa68d61,.35,.72);
    const watchDark = standard(0x282725,.28,.58);
    const bookCover = standard(0x302a22,.91,.05);
    const bookPages = standard(0x9a8b6e,.82,.02);
    makePocketWatch(group,-2.45,3.91,-.15,brass,watchDark);
    makeBook(group,2.15,3.91,-.1,bookCover,bookPages,brass);
    return group;
  }

  function makeDust() {
    const count = window.innerWidth < 680 ? 480 : 1050;
    const positions = new Float32Array(count * 3);
    for (let i=0;i<count;i++) {
      positions[i*3] = rand(-31,31);
      positions[i*3+1] = rand(-2,21);
      positions[i*3+2] = rand(-86,15);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions,3));
    const material = new THREE.PointsMaterial({ color: 0xc4bba7, size: .085, transparent: true, opacity: .47, sizeAttenuation: true, depthWrite: false });
    World.dust = new THREE.Points(geometry,material);
    World.scene.add(World.dust);
  }

  function setCamera(progress, immediate = false) {
    const scaled = clamp01(progress) * (World.cameraKeys.length - 1);
    const index = Math.min(World.cameraKeys.length - 2, Math.floor(scaled));
    const local = smooth(0,1,scaled-index);
    const a = World.cameraKeys[index], b = World.cameraKeys[index+1];
    const p = v3(a.p).lerp(v3(b.p),local);
    const t = v3(a.t).lerp(v3(b.t),local);
    if (immediate || !World.cameraGoal) {
      World.cameraGoal = p.clone();
      World.lookGoal = t.clone();
      World.camera.position.copy(p);
      World.camera.lookAt(t);
    } else {
      World.cameraGoal.copy(p);
      World.lookGoal.copy(t);
    }
  }

  function init() {
    if (typeof THREE === "undefined") {
      document.body.classList.add("no-webgl");
      World.available = false;
      return false;
    }
    const host = document.getElementById("world");
    if (!host) return false;
    try {
      const renderer = new THREE.WebGLRenderer({ antialias: window.innerWidth > 680, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 680 ? 1.2 : 1.55));
      renderer.setSize(window.innerWidth,window.innerHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setClearColor(0x090b0e,1);
      host.appendChild(renderer.domElement);
      World.renderer = renderer;

      const scene = new THREE.Scene();
      World.scene = scene;
      const camera = new THREE.PerspectiveCamera(46,window.innerWidth/window.innerHeight,.1,260);
      World.camera = camera;
      camera.position.set(0,9,24);
      camera.lookAt(0,3,-18);

      scene.add(new THREE.HemisphereLight(0x9a9fa3,0x151719,.95));
      const moonLight = new THREE.DirectionalLight(0xc5cbd0,1.55);
      moonLight.position.set(-12,22,8); scene.add(moonLight);
      const coldRim = new THREE.DirectionalLight(0x777f82,.62);
      coldRim.position.set(15,6,-28); scene.add(coldRim);
      const tableLight = new THREE.PointLight(0xb49a6b,1.4,24,2);
      tableLight.position.set(-1,8,9); scene.add(tableLight);
      const deepFill = new THREE.PointLight(0x747a79,.55,42,2);
      deepFill.position.set(0,14,-46); scene.add(deepFill);

      makeStarfield();
      makeAncientArchitecture();
      makeTable();
      makeFog();
      makeDust();

      World.clock = new THREE.Clock();
      World.available = true;
      setCamera(0,true);

      const pointer = (event) => {
        if (World.reducedMotion || window.innerWidth < 680) return;
        World.mouseTarget.x = (event.clientX / window.innerWidth - .5) * 2;
        World.mouseTarget.y = (event.clientY / window.innerHeight - .5) * 2;
      };
      window.addEventListener("pointermove",pointer,{passive:true});
      window.addEventListener("resize",resize,{passive:true});
      animate();
      return true;
    } catch (error) {
      console.warn("The 3D environment could not be started:",error);
      document.body.classList.add("no-webgl");
      if (World.renderer) { World.renderer.dispose(); World.renderer = null; }
      host.innerHTML = "";
      World.available = false;
      return false;
    }
  }

  function resize() {
    if (!World.camera || !World.renderer) return;
    World.camera.aspect = window.innerWidth/window.innerHeight;
    World.camera.updateProjectionMatrix();
    World.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,window.innerWidth < 680 ? 1.2 : 1.55));
    World.renderer.setSize(window.innerWidth,window.innerHeight);
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!World.available) return;
    const time = World.clock.getElapsedTime();
    if (!World.reducedMotion) {
      World.mouse.x += (World.mouseTarget.x-World.mouse.x)*.025;
      World.mouse.y += (World.mouseTarget.y-World.mouse.y)*.025;
      for (const item of World.animated) {
        item.object.position.y = item.baseY + Math.sin(time*.24+item.phase)*item.amplitude;
        item.object.rotation.y += item.rotation*.004;
      }
      for (const fog of World.fogLayers) {
        fog.mesh.position.x = fog.baseX + Math.sin(time*fog.speed+fog.phase)*1.2;
      }
      if (World.dust) World.dust.rotation.y = Math.sin(time*.035)*.018;
    }
    if (World.cameraGoal && World.lookGoal) {
      const parallax = World.reducedMotion ? 0 : 1;
      const cameraTarget = World.cameraGoal.clone();
      cameraTarget.x += World.mouse.x * .22 * parallax;
      cameraTarget.y -= World.mouse.y * .12 * parallax;
      World.camera.position.lerp(cameraTarget, .035);
      const lookTarget = World.lookGoal.clone();
      lookTarget.x += World.mouse.x * .35 * parallax;
      lookTarget.y -= World.mouse.y * .18 * parallax;
      World.camera.lookAt(lookTarget);
    }
    World.renderer.render(World.scene,World.camera);
  }

  World.init = init;
  World.setProgress = (p) => { World.progress = clamp01(p); if (World.available) setCamera(World.progress); };
  World.resize = resize;
  window.World = World;
})();