import * as THREE from "../vendor/three.module.js";

export function makeSoldier() {
  const g = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: 0x3a4336, roughness: 0.8 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c211c, roughness: 0.75 });
  const skin = new THREE.MeshStandardMaterial({ color: 0x8d6a52, roughness: 0.7 });
  const vest = new THREE.MeshStandardMaterial({ color: 0x2a3128, roughness: 0.65 });

  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.26), cloth);
  hips.position.y = 0.92;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.3), vest);
  torso.position.y = 1.32;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.28), skin);
  head.position.y = 1.78;
  const helm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.32), dark);
  helm.position.y = 1.94;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, 0.18), cloth);
  legL.position.set(-0.12, 0.42, 0);
  const legR = legL.clone();
  legR.position.x = 0.12;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), cloth);
  armL.position.set(-0.34, 1.28, 0);
  const armR = armL.clone();
  armR.position.x = 0.34;
  const rifle = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.1, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x1a1d1c, metalness: 0.4, roughness: 0.45 })
  );
  rifle.position.set(0.22, 1.22, 0.28);

  [hips, torso, head, helm, legL, legR, armL, armR, rifle].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });
  g.userData.parts = { legL, legR, torso, head };
  return g;
}

export function makeRifle() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x1b1e1c, metalness: 0.55, roughness: 0.38 });
  const poly = new THREE.MeshStandardMaterial({ color: 0x2a2e28, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.55), metal);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), metal);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.02, -0.44);
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.1), poly);
  mag.position.set(0, -0.12, 0.02);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.22), poly);
  stock.position.set(0, -0.01, 0.34);
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.08), metal);
  sight.position.set(0, 0.08, -0.05);
  const hand = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.08, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x6d5344, roughness: 0.7 })
  );
  hand.position.set(0.01, -0.07, 0.1);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, 0.06), poly);
  grip.position.set(0, -0.1, 0.16);
  g.add(body, barrel, mag, stock, sight, grip, hand);
  g.scale.setScalar(0.85);
  g.position.set(0.28, -0.28, -0.55);
  g.rotation.y = 0.04;
  return g;
}

export class Enemy {
  constructor(scene, x, z) {
    this.mesh = makeSoldier();
    this.mesh.position.set(x, 0, z);
    scene.add(this.mesh);
    this.hp = 100;
    this.alive = true;
    this.state = "patrol";
    this.home = new THREE.Vector3(x, 0, z);
    this.yaw = Math.random() * Math.PI * 2;
    this.cooldown = 0.6 + Math.random();
    this.walk = Math.random() * 10;
    this.deadT = 0;
    this.hitFlash = 0;
  }

  eye() {
    return new THREE.Vector3(this.mesh.position.x, 1.65, this.mesh.position.z);
  }

  hurt(amount) {
    if (!this.alive) return false;
    this.hp -= amount;
    this.hitFlash = 0.12;
    this.state = "combat";
    if (this.hp <= 0) {
      this.alive = false;
      this.deadT = 0;
      return true;
    }
    return false;
  }

  update(dt, player, world, audio, onHitPlayer) {
    if (!this.alive) {
      this.deadT += dt;
      this.mesh.rotation.z = Math.min(Math.PI / 2, this.deadT * 3);
      this.mesh.position.y = Math.max(-0.2, -this.deadT * 0.15);
      return;
    }

    const pos = this.mesh.position;
    const toPlayer = new THREE.Vector3(player.x - pos.x, 0, player.z - pos.z);
    const dist = toPlayer.length();
    const sees =
      dist < 28 &&
      world.lineClear(this.eye(), new THREE.Vector3(player.x, 1.5, player.z));

    if (sees) this.state = "combat";
    else if (this.state === "combat" && dist > 34) this.state = "patrol";

    let speed = 0;
    if (this.state === "patrol") {
      this.yaw += dt * 0.4;
      const tx = this.home.x + Math.sin(this.walk * 0.3) * 2.5;
      const tz = this.home.z + Math.cos(this.walk * 0.25) * 2.5;
      this.steer(tx, tz, dt, 1.3, world);
      speed = 1.3;
    } else {
      this.yaw = Math.atan2(toPlayer.x, toPlayer.z);
      if (dist > 9) {
        this.steer(player.x, player.z, dt, 2.3, world);
        speed = 2.3;
      } else if (dist < 5) {
        this.steer(pos.x - toPlayer.x, pos.z - toPlayer.z, dt, 1.6, world);
        speed = 1.6;
      }
      this.cooldown -= dt;
      if (sees && this.cooldown <= 0 && dist < 26) {
        this.cooldown = 0.55 + Math.random() * 0.45;
        audio.enemyShot();
        const moving = Math.hypot(player.vx, player.vz);
        const chance = Math.max(0.12, 0.55 - dist * 0.015 - moving * 0.03);
        if (Math.random() < chance) onHitPlayer(8 + Math.random() * 7, pos);
      }
    }

    this.mesh.rotation.y = this.yaw;
    this.walk += dt * speed * 6;
    const swing = Math.sin(this.walk) * Math.min(0.5, speed * 0.2);
    this.mesh.userData.parts.legL.rotation.x = swing;
    this.mesh.userData.parts.legR.rotation.x = -swing;

    if (this.hitFlash > 0) {
      this.hitFlash -= dt;
      this.mesh.userData.parts.torso.material.emissive = new THREE.Color(0x662211);
    } else {
      this.mesh.userData.parts.torso.material.emissive = new THREE.Color(0x000000);
    }
  }

  steer(tx, tz, dt, speed, world) {
    const pos = this.mesh.position;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    const len = Math.hypot(dx, dz) || 1;
    pos.x += (dx / len) * speed * dt;
    pos.z += (dz / len) * speed * dt;
    world.resolve(pos, 0.38);
  }
}
