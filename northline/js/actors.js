import * as THREE from "../vendor/three.module.js";

function mat(color, roughness = 0.75, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function part(geo, material, x, y, z) {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function makeSoldier() {
  const g = new THREE.Group();
  const cloth = mat(0x3d4638, 0.86);
  const vest = mat(0x2a3128, 0.7);
  const dark = mat(0x171b18, 0.62, 0.15);
  const skin = mat(0x8d6a52, 0.68);
  const boot = mat(0x1a1c1a, 0.8);
  const metal = mat(0x1c201e, 0.4, 0.45);

  const hips = part(new THREE.BoxGeometry(0.4, 0.2, 0.24), cloth, 0, 0.94, 0);
  const torso = part(new THREE.BoxGeometry(0.48, 0.58, 0.28), vest, 0, 1.32, 0);
  const pouch = part(new THREE.BoxGeometry(0.16, 0.14, 0.08), dark, 0.16, 1.22, 0.16);
  const pack = part(new THREE.BoxGeometry(0.34, 0.38, 0.16), dark, 0, 1.34, -0.22);
  const neck = part(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 8), skin, 0, 1.64, 0);
  const head = part(new THREE.SphereGeometry(0.15, 12, 10), skin, 0, 1.8, 0);
  const helm = part(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), dark, 0, 1.84, 0);
  const brim = part(new THREE.BoxGeometry(0.28, 0.03, 0.12), dark, 0, 1.78, 0.12);
  const legL = part(new THREE.BoxGeometry(0.15, 0.72, 0.17), cloth, -0.12, 0.46, 0);
  const legR = part(new THREE.BoxGeometry(0.15, 0.72, 0.17), cloth, 0.12, 0.46, 0);
  const bootL = part(new THREE.BoxGeometry(0.16, 0.12, 0.26), boot, -0.12, 0.08, 0.03);
  const bootR = part(new THREE.BoxGeometry(0.16, 0.12, 0.26), boot, 0.12, 0.08, 0.03);
  const armL = part(new THREE.BoxGeometry(0.12, 0.52, 0.12), cloth, -0.34, 1.28, 0.02);
  const armR = part(new THREE.BoxGeometry(0.12, 0.46, 0.12), cloth, 0.3, 1.26, 0.12);
  armR.rotation.x = -0.7;
  const rifle = part(new THREE.BoxGeometry(0.06, 0.08, 0.72), metal, 0.22, 1.18, 0.34);
  const barrel = part(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 6), metal, 0.22, 1.2, 0.78);
  barrel.rotation.x = Math.PI / 2;

  g.add(hips, torso, pouch, pack, neck, head, helm, brim, legL, legR, bootL, bootR, armL, armR, rifle, barrel);
  g.userData.parts = { legL, legR, torso, head, armL, armR };
  return g;
}

export function makeRifle() {
  const g = new THREE.Group();
  const metal = mat(0x1a1d1b, 0.34, 0.62);
  const poly = mat(0x2c312b, 0.68, 0.08);
  const skin = mat(0x6e5344, 0.7);
  const glove = mat(0x2a2e28, 0.78);

  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.42), metal);
  const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.28), poly);
  handguard.position.set(0, -0.005, -0.32);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), metal);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.015, -0.58);
  const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.06, 8), metal);
  brake.rotation.x = Math.PI / 2;
  brake.position.set(0, 0.015, -0.76);
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.18, 0.09), poly);
  mag.position.set(0, -0.13, 0.02);
  mag.rotation.x = 0.15;
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.24), poly);
  stock.position.set(0, -0.01, 0.3);
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.045, 0.1), metal);
  sight.position.set(0, 0.07, -0.04);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.05), poly);
  grip.position.set(0, -0.1, 0.14);
  grip.rotation.x = 0.3;
  const handR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.1), glove);
  handR.position.set(0.01, -0.08, 0.12);
  const handL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.12), skin);
  handL.position.set(-0.01, -0.05, -0.28);
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd19a, transparent: true, opacity: 0 })
  );
  flash.position.set(0, 0.015, -0.82);

  g.add(receiver, handguard, barrel, brake, mag, stock, sight, grip, handR, handL, flash);
  g.userData.flash = flash;
  g.scale.setScalar(0.92);
  g.position.set(0.26, -0.26, -0.52);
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
    this.strafe = Math.random() > 0.5 ? 1 : -1;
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

  update(dt, player, world, audio, onHitPlayer, allies) {
    if (!this.alive) {
      this.deadT += dt;
      this.mesh.rotation.z = Math.min(Math.PI / 2, this.deadT * 3);
      this.mesh.position.y = Math.max(-0.15, -this.deadT * 0.12);
      return;
    }

    const pos = this.mesh.position;
    const toPlayer = new THREE.Vector3(player.x - pos.x, 0, player.z - pos.z);
    const dist = toPlayer.length();
    const sees =
      dist < 30 &&
      world.lineClear(this.eye(), new THREE.Vector3(player.x, 1.5, player.z));

    if (sees) {
      this.state = "combat";
      allies?.forEach((other) => {
        if (other !== this && other.alive && other.mesh.position.distanceTo(pos) < 14) other.state = "combat";
      });
    } else if (this.state === "combat" && dist > 36) this.state = "patrol";

    let speed = 0;
    if (this.state === "patrol") {
      this.yaw += dt * 0.35;
      const tx = this.home.x + Math.sin(this.walk * 0.3) * 2.8;
      const tz = this.home.z + Math.cos(this.walk * 0.25) * 2.8;
      this.steer(tx, tz, dt, 1.35, world);
      speed = 1.35;
    } else {
      this.yaw = Math.atan2(toPlayer.x, toPlayer.z);
      const sideX = -toPlayer.z / (dist || 1);
      const sideZ = toPlayer.x / (dist || 1);
      if (dist > 11) {
        this.steer(player.x, player.z, dt, 2.45, world);
        speed = 2.45;
      } else if (dist < 5.5) {
        this.steer(pos.x - toPlayer.x, pos.z - toPlayer.z, dt, 1.7, world);
        speed = 1.7;
      } else {
        this.steer(pos.x + sideX * this.strafe * 3, pos.z + sideZ * this.strafe * 3, dt, 1.8, world);
        speed = 1.8;
        if (Math.random() < dt * 0.4) this.strafe *= -1;
      }
      this.cooldown -= dt;
      if (sees && this.cooldown <= 0 && dist < 28) {
        this.cooldown = 0.48 + Math.random() * 0.4;
        audio.enemyShot();
        const moving = Math.hypot(player.vx, player.vz);
        const chance = Math.max(0.14, 0.58 - dist * 0.014 - moving * 0.03);
        if (Math.random() < chance) onHitPlayer(8 + Math.random() * 7, pos);
      }
    }

    this.mesh.rotation.y = this.yaw;
    this.walk += dt * speed * 6;
    const swing = Math.sin(this.walk) * Math.min(0.55, speed * 0.22);
    this.mesh.userData.parts.legL.rotation.x = swing;
    this.mesh.userData.parts.legR.rotation.x = -swing;
    this.mesh.userData.parts.armL.rotation.x = -swing * 0.4;

    const torso = this.mesh.userData.parts.torso.material;
    torso.emissive = new THREE.Color(this.hitFlash > 0 ? 0x662211 : 0x000000);
    if (this.hitFlash > 0) this.hitFlash -= dt;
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
