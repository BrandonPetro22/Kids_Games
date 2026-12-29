import * as THREE from "../vendor/three.module.js";
import { makeSoldier } from "./figures.js";

export { makeSoldier, makeRifle } from "./figures.js";

export class Enemy {
  constructor(scene, x, z) {
    this.mesh = makeSoldier("hostile");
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
