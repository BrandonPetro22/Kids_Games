import * as THREE from "../vendor/three.module.js";

function canvasTexture(draw, size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  draw(g, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function sandTexture() {
  return canvasTexture((g, s) => {
    g.fillStyle = "#6d624c";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 1800; i++) {
      const shade = 90 + Math.random() * 50;
      g.fillStyle = `rgba(${shade + 20},${shade},${shade - 20},0.35)`;
      g.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
  });
}

function concreteTexture() {
  return canvasTexture((g, s) => {
    g.fillStyle = "#4c5154";
    g.fillRect(0, 0, s, s);
    g.strokeStyle = "rgba(20,22,24,0.35)";
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.moveTo(0, (i * s) / 8);
      g.lineTo(s, (i * s) / 8);
      g.stroke();
    }
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
      g.fillRect(Math.random() * s, Math.random() * s, 3, 2);
    }
  });
}

function metalTexture(color) {
  return canvasTexture((g, s) => {
    g.fillStyle = color;
    g.fillRect(0, 0, s, s);
    g.fillStyle = "rgba(255,255,255,0.08)";
    for (let y = 0; y < s; y += 16) g.fillRect(0, y, s, 2);
    g.strokeStyle = "rgba(0,0,0,0.35)";
    g.strokeRect(8, 8, s - 16, s - 16);
  });
}

function skyMaterial(theme) {
  const uniforms = {
    top: { value: new THREE.Color(theme === "dusk" ? 0x1b2438 : theme === "dawn" ? 0x6f8fb0 : theme === "bunker" ? 0x101418 : 0x050814) },
    horizon: { value: new THREE.Color(theme === "dusk" ? 0xe08a4a : theme === "dawn" ? 0xf0b27a : theme === "bunker" ? 0x1a2228 : 0x3a5570) },
    sun: { value: new THREE.Vector3(theme === "dusk" || theme === "dawn" ? -0.45 : 0.25, theme === "dusk" ? 0.18 : theme === "dawn" ? 0.12 : 0.42, -0.7).normalize() },
    starAmt: { value: theme === "night" ? 0.7 : theme === "dusk" ? 0.12 : 0.0 },
  };
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vPos;
      uniform vec3 top;
      uniform vec3 horizon;
      uniform vec3 sun;
      uniform float starAmt;
      void main() {
        vec3 dir = normalize(vPos);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(horizon, top, pow(h, 0.85));
        float s = pow(max(dot(dir, normalize(sun)), 0.0), 90.0);
        col += vec3(1.0, 0.86, 0.62) * s * 0.55;
        float stars = step(0.992, fract(sin(dot(dir.xz, vec2(12.9898, 78.233))) * 43758.5453));
        col += vec3(stars * step(0.15, dir.y) * starAmt);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export class World {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.interactables = [];
    this.enemySpawns = [];
    this.solids = [];
    this.rain = null;
    this.water = null;
    this.root = new THREE.Group();
    scene.add(this.root);
  }

  clear() {
    this.scene.remove(this.root);
    this.root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose?.());
      }
    });
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.colliders = [];
    this.interactables = [];
    this.enemySpawns = [];
    this.solids = [];
    this.rain = null;
    this.water = null;
  }

  addCollider(x, z, w, d, h = 3) {
    this.colliders.push({
      minx: x - w / 2,
      maxx: x + w / 2,
      minz: z - d / 2,
      maxz: z + d / 2,
      h,
    });
  }

  mesh(geo, mat, x, y, z, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    this.root.add(m);
    this.solids.push(m);
    return m;
  }

  box(w, h, d, x, y, z, mat, collide = true) {
    const m = this.mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
    if (collide) this.addCollider(x, z, w, d, h);
    return m;
  }

  buildMenu() {
    this.clear();
    this.scene.background = new THREE.Color(0x07090b);
    this.scene.fog = new THREE.Fog(0x15202a, 22, 90);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), skyMaterial("night"));
    this.root.add(sky);
    const sand = sandTexture();
    sand.repeat.set(18, 18);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(70, 40),
      new THREE.MeshStandardMaterial({ map: sand, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(70, 40),
      new THREE.MeshStandardMaterial({ color: 0x0c2430, roughness: 0.25, metalness: 0.4 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.05, 48);
    this.root.add(water);
    const concrete = new THREE.MeshStandardMaterial({ map: concreteTexture(), roughness: 0.8 });
    this.box(6, 8, 6, -10, 4, -6, concrete, false);
    this.box(4, 12, 4, 8, 6, -12, concrete, false);
    const dish = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 16, 12, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xb9c0c4, metalness: 0.6, roughness: 0.35 })
    );
    dish.position.set(8, 12.4, -12);
    dish.rotation.x = -0.6;
    this.root.add(dish);
    this.lights("night");
    return { spawn: new THREE.Vector3(0, 3.2, 22), look: new THREE.Vector3(0, 4, -4) };
  }

  lights(theme) {
    const hemi = new THREE.HemisphereLight(
      theme === "dusk" ? 0xffd2b0 : theme === "dawn" ? 0xffe0c2 : theme === "bunker" ? 0xc5d4e0 : 0xc5d4ee,
      theme === "bunker" ? 0x3a342c : 0x3a4034,
      theme === "bunker" ? 0.85 : 1.05
    );
    this.root.add(hemi);
    const sun = new THREE.DirectionalLight(
      theme === "dusk" ? 0xffc090 : theme === "dawn" ? 0xffd2a8 : theme === "bunker" ? 0xe8eef4 : 0xd5e2ff,
      theme === "night" ? 1.15 : theme === "bunker" ? 0.55 : theme === "dawn" ? 1.55 : 1.25
    );
    sun.position.set(theme === "dusk" || theme === "dawn" ? -18 : 12, theme === "dawn" ? 16 : 24, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 80;
    sun.shadow.camera.left = -40;
    sun.shadow.camera.right = 40;
    sun.shadow.camera.top = 40;
    sun.shadow.camera.bottom = -40;
    this.root.add(sun);
    if (theme === "night") {
      const moon = new THREE.PointLight(0xc5d6ff, 1.4, 70);
      moon.position.set(-8, 18, 10);
      this.root.add(moon);
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(2.4, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xe7eefc })
      );
      moonMesh.position.set(18, 22, -30);
      this.root.add(moonMesh);
    }
  }

  buildMission(mission) {
    this.clear();
    const theme = mission.theme;
    this.scene.background = new THREE.Color(theme === "bunker" ? 0x0c1012 : theme === "dawn" ? 0x8aa0b4 : 0x0a1016);
    this.scene.fog = new THREE.Fog(
      theme === "dusk" ? 0x8a5a40 : theme === "dawn" ? 0xc4b09a : theme === "bunker" ? 0x1a2228 : 0x1a2836,
      theme === "bunker" ? 10 : 22,
      theme === "bunker" ? 42 : 78
    );
    if (theme !== "bunker") {
      const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16), skyMaterial(theme));
      this.root.add(sky);
    }
    this.lights(theme);

    if (theme === "night") this.buildBeach();
    else if (theme === "dusk") this.buildYard();
    else if (theme === "dawn") this.buildRoof();
    else this.buildBunker();

    mission.objectives.forEach((obj) => this.placeObjective(obj, theme));
    return this.spawnFor(theme);
  }

  spawnFor(theme) {
    if (theme === "night") return { x: 0, z: 36, yaw: 0 };
    if (theme === "dusk") return { x: 0, z: 26, yaw: 0 };
    if (theme === "dawn") return { x: 0, z: 12, yaw: 0 };
    return { x: 0, z: 14, yaw: 0 };
  }

  buildBeach() {
    const sand = sandTexture();
    sand.repeat.set(24, 24);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({ map: sand, roughness: 0.96 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 50),
      new THREE.MeshStandardMaterial({ color: 0x0b2430, roughness: 0.18, metalness: 0.45 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.08, 62);
    this.root.add(water);
    this.water = water;
    this.addRain();

    const concrete = new THREE.MeshStandardMaterial({ map: concreteTexture(), roughness: 0.82 });
    const rust = new THREE.MeshStandardMaterial({ map: metalTexture("#5a4638"), roughness: 0.7, metalness: 0.3 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a3034, roughness: 0.75 });

    this.box(46, 1.4, 1.2, 0, 0.7, 22, concrete);
    this.fenceRun(-22, 22, 22, 22);
    this.box(8, 3.2, 6, -18, 1.6, 8, concrete);
    this.box(7, 2.6, 5, 18, 1.3, 2, concrete);
    this.box(10, 3.8, 8, -4, 1.9, -16, concrete);
    this.box(3.2, 1.4, 2.2, -8, 0.7, 12, rust);
    this.box(3.2, 1.4, 2.2, 6, 0.7, 10, rust);
    this.box(2.4, 1.1, 2.4, 2, 0.55, -2, dark);
    this.box(2.4, 1.1, 2.4, 4.6, 0.55, -2, dark);
    this.sandbags(-12, 16);
    this.sandbags(9, 15);
    this.sandbags(-6, -6);
    this.grassField();
    this.radar(-16, 4);
    this.radar(15, -10);
    this.boat(0, 50);
    this.scatterRocks();
    this.windows(-18, 1.8, 8, 3);
    this.windows(18, 1.6, 2, 2);
    this.lamp(-10, 14, 0xffd2a0);
    this.lamp(12, 6, 0xffd2a0);
    this.bounds(52);

    this.enemySpawns = [
      { x: -10, z: 10 },
      { x: 8, z: 8 },
      { x: -14, z: -2 },
      { x: 12, z: -6 },
      { x: -2, z: -12 },
      { x: 4, z: -18 },
    ];
  }

  buildYard() {
    const concrete = concreteTexture();
    concrete.repeat.set(16, 16);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({ map: concrete, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);

    const colors = ["#8a3b2a", "#2f4d63", "#6a6238", "#3d4a3a", "#5a4638"];
    const place = [
      [-16, 8], [-16, 2], [-16, -4], [-8, 10], [8, 8], [16, 4], [16, -2],
      [-6, -6], [4, -2], [12, -10], [-12, -12], [2, -16],
    ];
    place.forEach(([x, z], i) => {
      const mat = new THREE.MeshStandardMaterial({
        map: metalTexture(colors[i % colors.length]),
        roughness: 0.62,
        metalness: 0.25,
      });
      const h = i % 3 === 0 ? 2.6 : 2.4;
      this.box(6.2, h, 2.5, x, h / 2, z, mat);
    });

    const wall = new THREE.MeshStandardMaterial({ color: 0x3a4044, roughness: 0.85 });
    this.box(50, 3.2, 1, 0, 1.6, -24, wall);
    this.box(1, 3.2, 50, -26, 1.6, 0, wall);
    this.box(1, 3.2, 50, 26, 1.6, 0, wall);
    this.lamp(-4, 14, 0xffc48a);
    this.lamp(8, 2, 0xffc48a);
    this.lamp(-10, -8, 0x9ecbff);
    this.box(50, 3.2, 1, 0, 1.6, 32, wall);
    this.sandbags(-2, 18);
    this.sandbags(11, -6);
    this.crateStack( -18, 16);
    this.crateStack(18, -16);
    this.bounds(34);

    this.enemySpawns = [
      { x: -4, z: 12 },
      { x: 6, z: 6 },
      { x: -10, z: 0 },
      { x: 10, z: -4 },
      { x: -2, z: -10 },
      { x: 14, z: -14 },
      { x: -14, z: -16 },
      { x: 0, z: 2 },
    ];
  }

  buildBunker() {
    const floorMat = new THREE.MeshStandardMaterial({ map: concreteTexture(), roughness: 0.88 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.root.add(floor);

    const wall = new THREE.MeshStandardMaterial({ color: 0x2c3338, roughness: 0.8 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x1a1f22, roughness: 0.7 });
    // outer shell
    this.box(28, 4.2, 1, 0, 2.1, 20, wall);
    this.box(28, 4.2, 1, 0, 2.1, -22, wall);
    this.box(1, 4.2, 42, -14, 2.1, -1, wall);
    this.box(1, 4.2, 42, 14, 2.1, -1, wall);
    // inner rooms with gaps
    this.box(10, 3.6, 0.6, -8, 1.8, 6, wall);
    this.box(10, 3.6, 0.6, 8, 1.8, 6, wall);
    this.box(0.6, 3.6, 8, -4, 1.8, -4, wall);
    this.box(0.6, 3.6, 8, 5, 1.8, -10, wall);
    this.box(8, 3.6, 0.6, -6, 1.8, -14, wall);
    this.box(3.2, 1.2, 1.4, -2, 0.6, 2, trim);
    this.box(3.2, 1.2, 1.4, 3, 0.6, -6, trim);
    this.crateStack(-9, 12);
    this.crateStack(9, -14);
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x6a7378, metalness: 0.55, roughness: 0.35 });
    [[-12.4, 8], [12.4, -6], [-12.4, -12]].forEach(([x, z]) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 8), pipeMat);
      pipe.position.set(x, 2.4, z);
      pipe.castShadow = true;
      this.root.add(pipe);
    });

    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 42),
      new THREE.MeshStandardMaterial({ color: 0x171c20, roughness: 0.9 })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, 4.2, -1);
    this.root.add(ceil);

    [[-8, 10], [8, 10], [-8, -4], [8, -10], [0, -18], [0, 2]].forEach(([x, z]) => {
      const light = new THREE.PointLight(0xe7f1fa, 2.7, 18);
      light.position.set(x, 3.6, z);
      this.root.add(light);
      const fixture = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.08, 0.3),
        new THREE.MeshStandardMaterial({ color: 0xe8f2ff, emissive: 0xb9d4ee, emissiveIntensity: 1.4 })
      );
      fixture.position.set(x, 4.05, z);
      this.root.add(fixture);
    });

    this.enemySpawns = [
      { x: -8, z: 8 },
      { x: 8, z: 4 },
      { x: -7, z: -2 },
      { x: 8, z: -8 },
      { x: -2, z: -12 },
      { x: 2, z: -18 },
      { x: 0, z: 0 },
    ];
  }

  radar(x, z) {
    const base = new THREE.MeshStandardMaterial({ color: 0x4a5156, roughness: 0.7, metalness: 0.3 });
    this.box(1.2, 4.5, 1.2, x, 2.25, z, base);
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xd5dee3, metalness: 0.55, roughness: 0.28, side: THREE.DoubleSide });
    const points = [];
    for (let i = 0; i <= 10; i++) {
      const r = (i / 10) * 1.85;
      points.push(new THREE.Vector2(r, (r * r) / 4.2));
    }
    const dish = new THREE.Mesh(new THREE.LatheGeometry(points, 24), dishMat);
    dish.position.set(x, 5.15, z);
    dish.rotation.x = 1.05;
    dish.castShadow = true;
    this.root.add(dish);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.045, 8, 28), dishMat);
    rim.position.set(x, 5.7, z - 0.9);
    rim.rotation.x = 1.05;
    rim.position.set(x, 5.85, z - 1.05);
    this.root.add(rim);
    const feed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 1.15, 6),
      new THREE.MeshStandardMaterial({ color: 0x8d969c, metalness: 0.5, roughness: 0.4 })
    );
    feed.position.set(x, 5.7, z - 0.7);
    feed.rotation.x = -1.05;
    this.root.add(feed);
  }

  fenceRun(x0, z0, x1, z1) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x3a4036, roughness: 0.8 });
    const posts = 12;
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const x = x0 + (x1 - x0) * t;
      const z = z0 + (z1 - z0) * t;
      this.mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), mat, x, 1.95, z, false);
    }
    const rail = this.mesh(new THREE.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), 0.05, 0.05), mat, (x0 + x1) / 2, 2.25, (z0 + z1) / 2, false);
    rail.rotation.y = Math.atan2(x1 - x0, z1 - z0);
  }

  sandbags(x, z) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x6d6248, roughness: 0.92 });
    for (let i = 0; i < 4; i++) {
      const bag = this.mesh(new THREE.BoxGeometry(0.7, 0.28, 0.38), mat, x + (i % 2) * 0.15, 0.16 + Math.floor(i / 2) * 0.26, z + (i % 2) * 0.08);
      bag.rotation.y = (i - 1.5) * 0.08;
    }
    this.addCollider(x, z, 1.5, 0.7, 0.6);
  }

  crateStack(x, z) {
    const mat = new THREE.MeshStandardMaterial({ map: metalTexture("#4d4336"), roughness: 0.7 });
    this.box(1.2, 1.1, 1.2, x, 0.55, z, mat);
    this.box(1.1, 1.0, 1.1, x + 0.15, 1.55, z - 0.05, mat);
  }

  grassField() {
    const mat = new THREE.MeshStandardMaterial({ color: 0x4a6840, roughness: 0.95, side: THREE.DoubleSide });
    for (let i = 0; i < 36; i++) {
      const tuft = new THREE.Group();
      const h = 0.38 + (i % 4) * 0.08;
      for (let p = 0; p < 3; p++) {
        const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.16, h), mat);
        blade.position.y = h / 2;
        blade.rotation.y = (p * Math.PI) / 3;
        tuft.add(blade);
      }
      tuft.position.set(-26 + (i * 11) % 52, 0, 6 + (i * 7) % 28);
      this.root.add(tuft);
    }
  }

  addRain() {
    const count = 700;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 70;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 70;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.rain = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb7c6d4, size: 0.06, transparent: true, opacity: 0.55 }));
    this.root.add(this.rain);
  }

  buildRoof() {
    const concrete = concreteTexture();
    concrete.repeat.set(10, 10);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ map: concrete, roughness: 0.88 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);
    const wall = new THREE.MeshStandardMaterial({ color: 0x3a4146, roughness: 0.82 });
    this.box(22, 1.1, 0.5, 0, 0.55, 16, wall);
    this.box(22, 1.1, 0.5, 0, 0.55, -16, wall);
    this.box(0.5, 1.1, 32, -11, 0.55, 0, wall);
    this.box(0.5, 1.1, 32, 11, 0.55, 0, wall);
    this.radar(0, -4);
    this.box(3.4, 1.4, 2.2, -6, 0.7, 4, wall);
    this.box(3.4, 1.4, 2.2, 6, 0.7, 2, wall);
    this.sandbags(-3, 6);
    this.sandbags(4, 5);
    this.lamp(-7, 10, 0xffd2a8);
    this.lamp(7, 10, 0xffd2a8);
    this.roofDressing();
    this.distantCoast();
    this.enemySpawns = [
      { x: -6, z: 8 },
      { x: 6, z: 7 },
      { x: -4, z: 1 },
      { x: 5, z: -1 },
      { x: -2, z: -8 },
      { x: 3, z: -10 },
    ];
  }

  roofDressing() {
    const steel = new THREE.MeshStandardMaterial({ color: 0x3e474c, metalness: 0.45, roughness: 0.42 });
    const rust = new THREE.MeshStandardMaterial({ color: 0x5c4638, roughness: 0.72, metalness: 0.2 });
    [[-8.2, -10], [8.4, -8], [-7.5, 11], [8, 12]].forEach(([x, z], i) => {
      const vent = this.mesh(new THREE.BoxGeometry(1.3, 0.7, 1.1), i % 2 ? steel : rust, x, 0.35, z, true);
      vent.rotation.y = i * 0.2;
      const cap = this.mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.22, 10), steel, x, 0.82, z);
      cap.rotation.y = i;
    });
    const rail = new THREE.MeshStandardMaterial({ color: 0x2c3338, metalness: 0.35, roughness: 0.5 });
    for (let i = -10; i <= 10; i += 2) {
      this.mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), rail, i, 1.45, 15.7, false);
      this.mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), rail, i, 1.45, -15.7, false);
    }
    this.mesh(new THREE.BoxGeometry(21.2, 0.06, 0.06), rail, 0, 1.85, 15.7, false);
    this.mesh(new THREE.BoxGeometry(21.2, 0.06, 0.06), rail, 0, 1.85, -15.7, false);
    const mast = this.mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.4, 8), steel, -9.2, 2.6, -13.5);
    mast.castShadow = true;
    this.mesh(new THREE.BoxGeometry(0.9, 0.08, 0.08), steel, -9.2, 4.1, -13.5, false);
  }

  distantCoast() {
    const hill = new THREE.MeshStandardMaterial({ color: 0x3d4a46, roughness: 1 });
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 80),
      new THREE.MeshStandardMaterial({ color: 0x6d8794, roughness: 0.28, metalness: 0.35 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -3.2, -48);
    this.root.add(sea);
    [[-28, -36, 7], [6, -42, 9], [30, -34, 6], [-8, -46, 5]].forEach(([x, z, h], i) => {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(h, 10, 8), hill);
      mound.position.set(x, -1.4, z);
      mound.scale.set(1.8, 0.7 + (i % 2) * 0.15, 1.2);
      this.root.add(mound);
    });
  }

  tick(dt) {
    if (this.water) this.water.position.y = -0.08 + Math.sin(performance.now() * 0.0015) * 0.03;
    if (!this.rain) return;
    const pos = this.rain.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) - dt * 14;
      if (y < 0) y = 16 + Math.random() * 3;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
  }

  windows(x, y, z, count) {
    for (let i = 0; i < count; i++) {
      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.5, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xffe0a8, emissive: 0xffc878, emissiveIntensity: 1.1 })
      );
      pane.position.set(x - 1.2 + i * 1.1, y, z + 3.05);
      this.root.add(pane);
    }
  }

  scatterRocks() {
    const mat = new THREE.MeshStandardMaterial({ color: 0x5c564c, roughness: 0.95 });
    [[-22, 30], [-8, 33], [11, 31], [20, 27], [-26, 18], [24, 16], [-6, 24], [7, 20]].forEach(([x, z], i) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + (i % 3) * 0.18, 0), mat);
      rock.position.set(x, 0.28, z);
      rock.rotation.set(i, i * 0.7, 0.2);
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.root.add(rock);
    });
  }

  boat(x, z) {
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.8, 7),
      new THREE.MeshStandardMaterial({ color: 0x243038, roughness: 0.55, metalness: 0.15 })
    );
    hull.position.set(x, 0.25, z);
    hull.castShadow = true;
    this.root.add(hull);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.1, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x314049, roughness: 0.5 })
    );
    cabin.position.set(x, 1.1, z - 1.2);
    cabin.castShadow = true;
    this.root.add(cabin);
    const lamp = new THREE.PointLight(0xffe0b0, 0.8, 10);
    lamp.position.set(x, 1.8, z - 1.2);
    this.root.add(lamp);
  }

  lamp(x, z, color) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 4.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x22282c })
    );
    pole.position.set(x, 2.1, z);
    pole.castShadow = true;
    this.root.add(pole);
    const light = new THREE.PointLight(color, 1.3, 16);
    light.position.set(x, 4.1, z);
    this.root.add(light);
    this.addCollider(x, z, 0.4, 0.4, 4);
  }

  bounds(limit) {
    const t = 2;
    this.addCollider(0, -limit - t, limit * 2 + 8, t, 4);
    this.addCollider(0, limit + t, limit * 2 + 8, t, 4);
    this.addCollider(-limit - t, 0, t, limit * 2 + 8, 4);
    this.addCollider(limit + t, 0, t, limit * 2 + 8, 4);
  }

  placeObjective(obj, theme) {
    const color = obj.type === "reach" || obj.type === "hold" ? 0xe0a24a : 0x7ec8e3;
    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 1.1, 10),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.4 })
    );
    marker.position.set(obj.x, 0.7, obj.z);
    this.root.add(marker);
    if (obj.type === "use") {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 1.1, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x1c2428, emissive: 0x14303a, emissiveIntensity: 0.4 })
      );
      panel.position.set(obj.x, 1.1, obj.z + 0.7);
      panel.castShadow = true;
      this.root.add(panel);
      this.addCollider(obj.x, obj.z + 0.7, 0.8, 0.3, 1.2);
    }
    if (obj.type === "hold") {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(obj.radius - 0.15, obj.radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xe0a24a, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(obj.x, 0.05, obj.z);
      this.root.add(ring);
    }
    this.interactables.push({ ...obj, marker, done: false });
  }

  resolve(pos, radius) {
    for (const c of this.colliders) {
      const cx = Math.max(c.minx, Math.min(pos.x, c.maxx));
      const cz = Math.max(c.minz, Math.min(pos.z, c.maxz));
      let dx = pos.x - cx;
      let dz = pos.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= radius * radius) continue;
      if (d2 < 1e-8) {
        const left = pos.x - c.minx;
        const right = c.maxx - pos.x;
        const near = pos.z - c.minz;
        const far = c.maxz - pos.z;
        const m = Math.min(left, right, near, far);
        if (m === left) pos.x = c.minx - radius;
        else if (m === right) pos.x = c.maxx + radius;
        else if (m === near) pos.z = c.minz - radius;
        else pos.z = c.maxz + radius;
      } else {
        const d = Math.sqrt(d2);
        const push = (radius - d) / d;
        pos.x += dx * push;
        pos.z += dz * push;
      }
    }
  }

  lineClear(from, to) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const dist = dir.length();
    if (dist < 0.001) return true;
    dir.multiplyScalar(1 / dist);
    const ray = new THREE.Raycaster(from, dir, 0.05, dist - 0.05);
    const hits = ray.intersectObjects(this.solids, false);
    return hits.length === 0;
  }
}
