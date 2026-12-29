import * as THREE from "../vendor/three.module.js";
import { makeSoldier } from "./figures.js";

/** Allied squadmate Rook — follows the player and engages visible enemies. */
export class Squadmate {
  constructor(scene, x, z) {
    this.mesh = makeSoldier("ally");
    this.mesh.position.set(x, 0, z);
    scene.add(this.mesh);
    this.lastYaw = 0;
    this.walk = 0;
    this.shootCooldown = 0.35;
    this.tag = makeNameTag("ROOK");
    this.tag.position.set(0, 2.28, 0);
    this.mesh.add(this.tag);
  }

  eye() {
    const p = this.mesh.position;
    return new THREE.Vector3(p.x, 1.65, p.z);
  }

  _slotAheadLeft(player, facingYaw) {
    const yaw = typeof facingYaw === "number" ? facingYaw : this.lastYaw;
    this.lastYaw = yaw;
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const lx = -Math.cos(yaw);
    const lz = Math.sin(yaw);
    return {
      x: player.x + fx * 3.4 + lx * 2.15,
      z: player.z + fz * 3.4 + lz * 2.15,
    };
  }

  _nearestVisibleEnemy(enemies, world, maxRange) {
    const eye = this.eye();
    let best = null;
    let bestDist = maxRange + 1;
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      const ep = enemy.mesh.position;
      const d = Math.hypot(ep.x - eye.x, ep.z - eye.z);
      if (d > maxRange) continue;
      const target = enemy.eye ? enemy.eye() : new THREE.Vector3(ep.x, 1.65, ep.z);
      if (!world.lineClear(eye, target)) continue;
      if (d < bestDist) {
        bestDist = d;
        best = enemy;
      }
    }
    return best;
  }

  update(dt, player, world, enemies, audio, facingYaw) {
    const pos = this.mesh.position;
    const slot = this._slotAheadLeft(player, facingYaw);
    const dx = slot.x - pos.x;
    const dz = slot.z - pos.z;
    const gap = Math.hypot(dx, dz);
    let speed = 0;
    const run = 3.15;
    if (gap > 0.12) {
      const step = Math.min(gap, run * dt);
      pos.x += (dx / gap) * step;
      pos.z += (dz / gap) * step;
      speed = step / dt;
    }
    world.resolve(pos, 0.38);

    const moveYaw = gap > 0.02 ? Math.atan2(dx, dz) : this.lastYaw;
    const aimTarget = this._nearestVisibleEnemy(enemies, world, 26);
    if (aimTarget) {
      const ep = aimTarget.mesh.position;
      this.mesh.rotation.y = Math.atan2(ep.x - pos.x, ep.z - pos.z);
    } else {
      this.mesh.rotation.y = moveYaw;
    }

    this.shootCooldown -= dt;
    let kills = 0;
    if (aimTarget) {
      const ep = aimTarget.mesh.position;
      const shootDist = Math.hypot(ep.x - pos.x, ep.z - pos.z);
      if (shootDist < 24 && this.shootCooldown <= 0) {
        this.shootCooldown = 0.7;
        if (typeof audio?.enemyShot === "function") audio.enemyShot();
        if (Math.random() < 0.45 && aimTarget.hurt(22)) kills += 1;
      }
    }

    this.walk += dt * speed * 6;
    const parts = this.mesh.userData.parts;
    const swing = Math.sin(this.walk) * Math.min(0.55, speed * 0.22);
    if (parts.legL) parts.legL.rotation.x = swing;
    if (parts.legR) parts.legR.rotation.x = -swing;
    return kills;
  }

  dispose() {
    this.mesh.parent?.remove(this.mesh);
  }
}

function makeNameTag(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const g = canvas.getContext("2d");
  g.fillStyle = "rgba(8, 16, 22, 0.72)";
  g.fillRect(16, 12, 224, 40);
  g.strokeStyle = "rgba(126, 200, 255, 0.9)";
  g.strokeRect(16, 12, 224, 40);
  g.fillStyle = "#d7f0ff";
  g.font = "bold 28px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 128, 34);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(0.62, 0.155, 1);
  sprite.renderOrder = 2;
  return sprite;
}