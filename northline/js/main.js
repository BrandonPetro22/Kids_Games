import * as THREE from "../vendor/three.module.js";
import { CAMPAIGN, ENDING, loadProgress, markComplete } from "./campaign.js";
import { AudioBus } from "./audio.js";
import { Input } from "./input.js";
import { World } from "./world.js";
import { Enemy, makeRifle } from "./actors.js";
import { Squadmate } from "./squad.js";

const canvas = document.getElementById("view");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.08, 140);
const world = new World(scene);
const audio = new AudioBus();
const input = new Input(canvas);

const rifle = makeRifle();
camera.add(rifle);
scene.add(camera);

const muzzle = new THREE.PointLight(0xffc27a, 0, 6);
muzzle.position.set(0.22, -0.16, -0.9);
camera.add(muzzle);

const flashlight = new THREE.SpotLight(0xfff3d6, 0, 32, 0.48, 0.35, 1.1);
flashlight.position.set(0.08, -0.05, 0.1);
camera.add(flashlight);
camera.add(flashlight.target);
flashlight.target.position.set(0, -0.05, -1);

const state = {
  mode: "menu",
  progress: loadProgress(),
  missionIndex: 0,
  mission: null,
  enemies: [],
  squad: null,
  player: null,
  yaw: 0,
  pitch: 0,
  health: 100,
  mag: 30,
  reserve: 90,
  reloadT: 0,
  fireCd: 0,
  recoil: 0,
  bob: 0,
  stepT: 0,
  ads: false,
  objective: 0,
  hold: 0,
  startedAt: 0,
  kills: 0,
  shots: 0,
  hits: 0,
  hurtFlash: 0,
  lastDamageFrom: null,
  regenDelay: 0,
  subtitleT: 0,
  menuAngle: 0,
  tracers: [],
};

const ui = {
  screens: [...document.querySelectorAll(".screen")],
  hud: document.getElementById("hud"),
  touch: document.getElementById("touch"),
};

function showScreen(id) {
  ui.screens.forEach((s) => s.classList.toggle("on", s.id === id));
  ui.hud.classList.toggle("on", id === "hud");
  ui.touch.classList.toggle("on", id === "hud" && input.touch);
}

function setSquadLabel(text) {
  const el = document.getElementById("squad-label");
  if (el) el.textContent = text;
}

function setSubtitle(who, line, seconds = 4.5) {
  const el = document.getElementById("subs");
  el.innerHTML = `<span class="who">${who}</span>${line}`;
  state.subtitleT = seconds;
}

function refreshContinue() {
  const btn = document.getElementById("btn-continue");
  btn.disabled = state.progress.completed.length === 0 && state.progress.unlocked === 0;
}

function renderCampaign() {
  const list = document.getElementById("mission-list");
  list.innerHTML = "";
  CAMPAIGN.forEach((mission, i) => {
    const locked = i > state.progress.unlocked;
    const done = state.progress.completed.includes(mission.id);
    const btn = document.createElement("button");
    btn.className = "mission" + (locked ? " locked" : "");
    btn.disabled = locked;
    btn.innerHTML = `<span class="num">${mission.number}</span><span><strong>${mission.title}</strong><div class="meta">${mission.place} · ${mission.time}</div></span><span class="tag">${done ? "COMPLETE" : locked ? "LOCKED" : "READY"}</span>`;
    btn.addEventListener("click", () => openBrief(i));
    list.appendChild(btn);
  });
}

function openBrief(index) {
  state.missionIndex = index;
  const m = CAMPAIGN[index];
  document.getElementById("brief-kicker").textContent = `Mission ${m.number}`;
  document.getElementById("brief-title").textContent = m.title;
  document.getElementById("brief-story").textContent = m.story;
  document.getElementById("brief-conditions").textContent = `${m.place} · ${m.time} · ${m.weather}. ${m.conditions}`;
  const ul = document.getElementById("brief-objectives");
  ul.innerHTML = m.objectives.map((o) => `<li>${o.label}</li>`).join("");
  showScreen("screen-brief");
}

function clearEnemies() {
  state.enemies.forEach((e) => scene.remove(e.mesh));
  state.enemies = [];
  state.squad?.dispose();
  state.squad = null;
  state.tracers.forEach((item) => scene.remove(item.line));
  state.tracers = [];
}

function startMission(index) {
  audio.resume();
  clearEnemies();
  state.missionIndex = index;
  state.mission = CAMPAIGN[index];
  const spawn = world.buildMission(state.mission);
  state.player = { x: spawn.x, y: 0, z: spawn.z, vx: 0, vz: 0, vy: 0 };
  state.yaw = spawn.yaw;
  state.pitch = 0;
  state.health = 100;
  state.mag = 30;
  state.reserve = 90;
  state.reloadT = 0;
  state.fireCd = 0;
  state.objective = 0;
  state.hold = 0;
  state.kills = 0;
  state.shots = 0;
  state.hits = 0;
  state.startedAt = performance.now();
  state.hurtFlash = 0;
  state.regenDelay = 0;
  world.enemySpawns.forEach((s) => state.enemies.push(new Enemy(scene, s.x, s.z)));
  state.squad = new Squadmate(scene, spawn.x - 2.15, spawn.z - 3.4);
  setSquadLabel("ROOK · WITH YOU");
  flashlight.intensity = state.mission.theme === "dusk" || state.mission.theme === "dawn" ? 0.05 : 2.4;
  renderer.toneMappingExposure = state.mission.theme === "dawn" ? 1.42 : state.mission.theme === "bunker" ? 1.48 : state.mission.theme === "night" ? 1.22 : 1.28;
  state.mode = "playing";
  showScreen("hud");
  updateObjectiveHud();
  setSubtitle("OVERLORD", state.mission.radio || state.mission.story, 6);
  input.requestLock();
}

function currentObjective() {
  return state.mission?.objectives[state.objective] || null;
}

function updateObjectiveHud() {
  const obj = currentObjective();
  document.getElementById("obj-label").textContent = obj ? `Objective ${state.objective + 1} / ${state.mission.objectives.length}` : "Complete";
  document.getElementById("obj-text").textContent = obj ? obj.label : "Mission complete";
}

function completeObjective() {
  const obj = currentObjective();
  if (!obj) return;
  const live = world.interactables.find((i) => i.id === obj.id);
  if (live) {
    live.done = true;
    live.marker.material.emissiveIntensity = 0.05;
    live.marker.material.color.set(0x667066);
  }
  audio.objective();
  state.objective += 1;
  state.hold = 0;
  if (state.objective >= state.mission.objectives.length) finishMission();
  else {
    updateObjectiveHud();
    setSubtitle("OVERLORD", currentObjective().label, 4);
  }
}

function finishMission() {
  state.progress = markComplete(state.progress, state.missionIndex);
  refreshContinue();
  const elapsed = Math.round((performance.now() - state.startedAt) / 1000);
  document.exitPointerLock?.();
  if (state.missionIndex >= CAMPAIGN.length - 1) {
    document.getElementById("ending-story").textContent = ENDING;
    state.mode = "ending";
    showScreen("screen-ending");
    return;
  }
  document.getElementById("debrief-title").textContent = `${state.mission.title} complete`;
  document.getElementById("debrief-story").textContent = state.mission.debrief;
  document.getElementById("debrief-stats").textContent = `Time ${elapsed}s · Hits ${state.hits}/${state.shots} · Hostiles down ${state.kills}`;
  document.getElementById("btn-next").style.display = "";
  state.mode = "debrief";
  showScreen("screen-debrief");
}

function failMission() {
  document.exitPointerLock?.();
  state.mode = "dead";
  showScreen("screen-dead");
}

function pauseGame() {
  if (state.mode !== "playing") return;
  document.exitPointerLock?.();
  state.mode = "paused";
  document.getElementById("pause-title").textContent = state.mission.title;
  showScreen("screen-pause");
}

function resumeGame() {
  state.mode = "playing";
  showScreen("hud");
  input.requestLock();
}

function playerHit(amount, from) {
  if (state.mode !== "playing") return;
  state.health -= amount;
  state.hurtFlash = 0.45;
  state.regenDelay = 3.2;
  state.lastDamageFrom = from;
  audio.hurt();
  if (state.health <= 0) {
    state.health = 0;
    failMission();
  }
}

function tryShoot() {
  if (state.reloadT > 0 || state.fireCd > 0) return;
  if (state.mag <= 0) {
    beginReload();
    return;
  }
  state.mag -= 1;
  state.shots += 1;
  state.fireCd = 0.1;
  state.recoil = Math.min(0.12, state.recoil + 0.035);
  state.shake = Math.min(0.08, (state.shake || 0) + 0.025);
  muzzle.intensity = 3.5;
  if (rifle.userData.flash) rifle.userData.flash.material.opacity = 0.95;
  audio.shot();

  const spread = (state.ads ? 0.004 : 0.014) + Math.hypot(state.player.vx, state.player.vz) * 0.0015;
  const dir = new THREE.Vector3(
    (Math.random() - 0.5) * spread,
    (Math.random() - 0.5) * spread,
    -1
  ).applyQuaternion(camera.quaternion).normalize();
  const ray = new THREE.Raycaster(camera.position.clone(), dir, 0.1, 80);

  let bestEnemy = null;
  let bestDist = 80;
  let headshot = false;
  for (const enemy of state.enemies) {
    if (!enemy.alive) continue;
    const body = new THREE.Sphere(new THREE.Vector3(enemy.mesh.position.x, 1.15, enemy.mesh.position.z), 0.42);
    const head = new THREE.Sphere(new THREE.Vector3(enemy.mesh.position.x, 1.78, enemy.mesh.position.z), 0.22);
    const hitHead = ray.ray.intersectSphere(head, new THREE.Vector3());
    const hitBody = ray.ray.intersectSphere(body, new THREE.Vector3());
    const point = hitHead || hitBody;
    if (!point) continue;
    const dist = point.distanceTo(camera.position);
    if (dist < bestDist && world.lineClear(camera.position, point)) {
      bestDist = dist;
      bestEnemy = enemy;
      headshot = Boolean(hitHead);
    }
  }

  const worldHit = ray.intersectObjects(world.solids, false)[0];
  const end = bestEnemy && (!worldHit || bestDist < worldHit.distance)
    ? camera.position.clone().addScaledVector(dir, bestDist)
    : worldHit
      ? worldHit.point
      : camera.position.clone().addScaledVector(dir, 40);
  spawnTracer(camera.position.clone().add(new THREE.Vector3(0.15, -0.12, 0).applyQuaternion(camera.quaternion)), end);

  if (bestEnemy && (!worldHit || bestDist < worldHit.distance)) {
    state.hits += 1;
    audio.hit();
    flashHit();
    const killed = bestEnemy.hurt(headshot ? 100 : 34);
    if (killed) state.kills += 1;
  } else if (worldHit) {
    spawnSpark(worldHit.point);
  }
}

function spawnTracer(from, to) {
  const geo = new THREE.BufferGeometry().setFromPoints([from, to]);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffe0a8, transparent: true, opacity: 0.85 }));
  scene.add(line);
  state.tracers.push({ line, life: 0.06 });
}

function spawnSpark(point) {
  const spark = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xffc27a })
  );
  spark.position.copy(point);
  scene.add(spark);
  state.tracers.push({ line: spark, life: 0.12 });
}

function flashHit() {
  const el = document.getElementById("hitmarker");
  el.classList.add("on");
  setTimeout(() => el.classList.remove("on"), 80);
}

function beginReload() {
  if (state.reloadT > 0 || state.mag === 30 || state.reserve <= 0) return;
  state.reloadT = 1.7;
  audio.reload();
}

function nearestUsable() {
  const obj = currentObjective();
  if (!obj || obj.type !== "use" || !state.player) return null;
  const dx = state.player.x - obj.x;
  const dz = state.player.z - obj.z;
  if (Math.hypot(dx, dz) < 2.4) return obj;
  return null;
}

function updatePlaying(dt) {
  const look = input.consumeLook();
  const sens = state.ads ? 0.0014 : 0.0022;
  state.yaw -= look.dx * sens;
  state.pitch -= look.dy * sens;
  state.pitch = Math.max(-1.25, Math.min(1.25, state.pitch));

  const axis = input.axis();
  const crouch = input.crouch();
  const sprint = input.sprint() && axis.y < -0.2 && !crouch && !state.ads;
  const speed = crouch ? 2.1 : sprint ? 6.4 : 4.1;
  const sin = Math.sin(state.yaw);
  const cos = Math.cos(state.yaw);
  const wishX = axis.x * cos + axis.y * sin;
  const wishZ = -axis.x * sin + axis.y * cos;
  state.player.vx = wishX * speed;
  state.player.vz = wishZ * speed;
  state.player.x += state.player.vx * dt;
  state.player.z += state.player.vz * dt;

  if (input.consumeJump() && state.player.y <= 0.001) state.player.vy = 5.2;
  state.player.vy -= 16 * dt;
  state.player.y += state.player.vy * dt;
  if (state.player.y < 0) {
    state.player.y = 0;
    state.player.vy = 0;
  }
  world.resolve(state.player, 0.36);

  const eye = crouch ? 1.15 : 1.64;
  camera.position.set(state.player.x, state.player.y + eye, state.player.z);
  camera.rotation.order = "YXZ";
  camera.rotation.y = state.yaw;
  state.shake = Math.max(0, (state.shake || 0) - dt * 0.4);
  camera.rotation.x = state.pitch - state.recoil + Math.sin(performance.now() * 0.04) * state.shake;
  camera.rotation.z = Math.cos(performance.now() * 0.05) * state.shake * 0.4;
  state.recoil = Math.max(0, state.recoil - dt * 0.35);

  const moving = Math.hypot(state.player.vx, state.player.vz);
  state.bob += dt * moving * 1.6;
  state.ads = input.ads;
  const adsZ = state.ads ? -0.32 : -0.45;
  const adsX = state.ads ? 0.0 : 0.22;
  rifle.position.x += (adsX - rifle.position.x) * Math.min(1, dt * 10);
  rifle.position.z += (adsZ - rifle.position.z) * Math.min(1, dt * 10);
  rifle.position.y = -0.22 + Math.sin(state.bob) * 0.012 - state.recoil * 0.4;
  rifle.rotation.x = state.recoil * 1.4;
  camera.fov += ((state.ads ? 52 : 72) - camera.fov) * Math.min(1, dt * 8);
  camera.updateProjectionMatrix();

  if (moving > 0.4) {
    state.stepT -= dt;
    if (state.stepT <= 0) {
      audio.step();
      state.stepT = sprint ? 0.28 : 0.4;
    }
  }

  state.fireCd = Math.max(0, state.fireCd - dt);
  muzzle.intensity = Math.max(0, muzzle.intensity - dt * 28);
  if (input.firing) tryShoot();
  if (input.consumeReload()) beginReload();
  if (state.reloadT > 0) {
    state.reloadT -= dt;
    rifle.rotation.z = Math.sin((1.7 - state.reloadT) * 8) * 0.2;
    if (state.reloadT <= 0) {
      const need = 30 - state.mag;
      const take = Math.min(need, state.reserve);
      state.mag += take;
      state.reserve -= take;
      rifle.rotation.z = 0;
    }
  }

  if (input.consumePause()) pauseGame();

  const usable = nearestUsable();
  const prompt = document.getElementById("prompt");
  const needsReload = state.mag === 0 && state.reserve > 0 && state.reloadT <= 0;
  prompt.classList.toggle("on", Boolean(usable) || needsReload);
  prompt.textContent = usable ? (input.touch ? "USE" : "PRESS E TO USE") : (input.touch ? "RELOAD" : "PRESS R TO RELOAD");
  if (usable && input.consumeUse()) completeObjective();
  else input.consumeUse();

  const obj = currentObjective();
  if (obj && (obj.type === "reach" || obj.type === "hold") && state.player) {
    const dist = Math.hypot(state.player.x - obj.x, state.player.z - obj.z);
    if (obj.type === "reach" && dist < (obj.radius || 3)) completeObjective();
    if (obj.type === "hold") {
      if (dist < obj.radius) {
        state.hold += dt;
        document.getElementById("obj-text").textContent = `${obj.label} · ${Math.ceil(obj.seconds - state.hold)}s`;
        if (state.hold >= obj.seconds) completeObjective();
      } else {
        state.hold = Math.max(0, state.hold - dt * 0.5);
        updateObjectiveHud();
      }
    }
  }

  state.enemies.forEach((enemy) => {
    enemy.update(dt, state.player, world, audio, playerHit, state.enemies);
  });
  state.kills += state.squad?.update(dt, state.player, world, state.enemies, audio, state.yaw) || 0;
  world.tick(dt);
  updateTracers(dt);
  if (rifle.userData.flash) {
    rifle.userData.flash.material.opacity = Math.max(0, rifle.userData.flash.material.opacity - dt * 14);
  }

  if (state.regenDelay > 0) state.regenDelay -= dt;
  else if (state.health < 100) state.health = Math.min(100, state.health + dt * 12);

  state.hurtFlash = Math.max(0, state.hurtFlash - dt);
  document.getElementById("damage").style.opacity = String(Math.min(0.85, state.hurtFlash * 1.6 + (100 - state.health) / 180));
  const bar = document.querySelector("#health-bar span");
  bar.style.width = `${state.health}%`;
  document.getElementById("health-bar").classList.toggle("hurt", state.health < 40);
  document.getElementById("ammo-mag").textContent = String(state.mag);
  document.getElementById("ammo-reserve").textContent = `/ ${state.reserve}`;

  updateCompass();
  updateMinimap();
  updateHurtDir();
}

function updateTracers(dt) {
  state.tracers = state.tracers.filter((item) => {
    item.life -= dt;
    if (item.life > 0) return true;
    scene.remove(item.line);
    item.line.geometry?.dispose?.();
    item.line.material?.dispose?.();
    return false;
  });
}

function updateHurtDir() {
  const el = document.getElementById("hurt-dir");
  if (!state.lastDamageFrom || state.hurtFlash <= 0 || !state.player) {
    el.style.opacity = "0";
    return;
  }
  const ang = Math.atan2(state.lastDamageFrom.x - state.player.x, state.lastDamageFrom.z - state.player.z);
  const face = Math.atan2(-Math.sin(state.yaw), -Math.cos(state.yaw));
  let rel = ang - face;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  el.style.opacity = String(Math.min(1, state.hurtFlash * 2));
  el.style.transform = `rotate(${rel}rad)`;
}

function updateMinimap() {
  const canvas = document.getElementById("minimap");
  if (!canvas || !state.player || !state.mission) return;
  const g = canvas.getContext("2d");
  const w = canvas.width;
  g.clearRect(0, 0, w, w);
  g.fillStyle = "rgba(8,12,14,0.2)";
  g.beginPath();
  g.arc(w / 2, w / 2, w / 2 - 2, 0, Math.PI * 2);
  g.fill();
  const scale = 1.7;
  const plot = (x, z, color, size) => {
    const dx = (x - state.player.x) * scale;
    const dz = (z - state.player.z) * scale;
    const rx = dx * Math.cos(state.yaw) - dz * Math.sin(state.yaw);
    const rz = dx * Math.sin(state.yaw) + dz * Math.cos(state.yaw);
    g.fillStyle = color;
    g.beginPath();
    g.arc(w / 2 + rx, w / 2 + rz, size, 0, Math.PI * 2);
    g.fill();
  };
  state.enemies.forEach((enemy) => {
    if (enemy.alive) plot(enemy.mesh.position.x, enemy.mesh.position.z, "#d4543c", 3);
  });
  if (state.squad) plot(state.squad.mesh.position.x, state.squad.mesh.position.z, "#7eb6e0", 3.4);
  const obj = currentObjective();
  if (obj) plot(obj.x, obj.z, "#e0a24a", 4);
  g.fillStyle = "#e8e2d4";
  g.beginPath();
  g.moveTo(w / 2, w / 2 - 6);
  g.lineTo(w / 2 - 4, w / 2 + 5);
  g.lineTo(w / 2 + 4, w / 2 + 5);
  g.fill();
}

function updateCompass() {
  const el = document.getElementById("compass");
  const obj = currentObjective();
  const face = Math.atan2(-Math.sin(state.yaw), -Math.cos(state.yaw));
  const dirs = [
    ["N", Math.PI],
    ["E", Math.PI / 2],
    ["S", 0],
    ["W", -Math.PI / 2],
  ];
  el.innerHTML = "";
  dirs.forEach(([label, ang]) => {
    let rel = ang - face;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.1) return;
    const tick = document.createElement("div");
    tick.className = "tick";
    tick.style.left = `${50 + rel * 40}%`;
    tick.textContent = label;
    el.appendChild(tick);
  });
  if (obj && state.player) {
    const ang = Math.atan2(obj.x - state.player.x, obj.z - state.player.z);
    let rel = ang - face;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) < 1.2) {
      const pip = document.createElement("div");
      pip.className = "pip";
      pip.style.left = `${50 + rel * 40}%`;
      el.appendChild(pip);
    }
  }
}

function updateMenu(dt) {
  state.menuAngle += dt * 0.08;
  const r = 18;
  camera.position.set(Math.sin(state.menuAngle) * r, 4.2, Math.cos(state.menuAngle) * r + 6);
  camera.lookAt(0, 3.5, -4);
  rifle.visible = false;
}

function showMenuScene() {
  clearEnemies();
  world.buildMenu();
  rifle.visible = false;
  flashlight.intensity = 0;
  state.mode = "menu";
  showScreen("screen-menu");
  refreshContinue();
}

function bindUi() {
  const click = (id, fn) => document.getElementById(id).addEventListener("click", () => {
    audio.ui();
    fn();
  });
  click("btn-campaign", () => {
    renderCampaign();
    showScreen("screen-campaign");
  });
  click("btn-continue", () => {
    const next = Math.min(state.progress.unlocked, CAMPAIGN.length - 1);
    openBrief(next);
  });
  click("btn-how", () => showScreen("screen-how"));
  click("btn-how-back", () => showScreen("screen-menu"));
  click("btn-campaign-back", () => showScreen("screen-menu"));
  click("btn-brief-back", () => {
    renderCampaign();
    showScreen("screen-campaign");
  });
  click("btn-deploy", () => startMission(state.missionIndex));
  click("btn-resume", resumeGame);
  click("btn-restart", () => startMission(state.missionIndex));
  click("btn-abort", () => {
    clearEnemies();
    renderCampaign();
    state.mode = "menu";
    world.buildMenu();
    showScreen("screen-campaign");
  });
  click("btn-retry", () => startMission(state.missionIndex));
  click("btn-dead-abort", () => {
    clearEnemies();
    renderCampaign();
    state.mode = "menu";
    world.buildMenu();
    showScreen("screen-campaign");
  });
  click("btn-next", () => openBrief(state.missionIndex + 1));
  click("btn-debrief-campaign", () => {
    clearEnemies();
    renderCampaign();
    state.mode = "menu";
    world.buildMenu();
    showScreen("screen-campaign");
  });
  click("btn-ending-campaign", () => {
    clearEnemies();
    renderCampaign();
    state.mode = "menu";
    world.buildMenu();
    showScreen("screen-campaign");
  });
  canvas.addEventListener("click", () => {
    if (state.mode === "playing") input.requestLock();
  });
}

let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  if (state.subtitleT > 0) {
    state.subtitleT -= dt;
    if (state.subtitleT <= 0) document.getElementById("subs").textContent = "";
  }
  if (state.mode === "playing") {
    rifle.visible = true;
    updatePlaying(dt);
  } else if (state.mode === "menu" || state.mode === "debrief" || state.mode === "ending" || document.getElementById("screen-menu").classList.contains("on") || document.getElementById("screen-campaign").classList.contains("on") || document.getElementById("screen-brief").classList.contains("on") || document.getElementById("screen-how").classList.contains("on")) {
    if (state.mode !== "playing" && state.mode !== "paused" && state.mode !== "dead") updateMenu(dt);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

window.__northline = {
  snapshot() {
    return {
      mode: state.mode,
      mission: state.mission?.id || null,
      objective: state.objective,
      health: state.health,
      mag: state.mag,
      enemiesAlive: state.enemies.filter((e) => e.alive).length,
      player: state.player,
    };
  },
  startMission,
  completeObjective,
  hurt(n) { playerHit(n, { x: 0, z: 0 }); },
};

bindUi();
showMenuScene();
requestAnimationFrame(frame);

const params = new URLSearchParams(location.search);
if (params.get("mission") != null) {
  const idx = Math.max(0, Math.min(CAMPAIGN.length - 1, Number(params.get("mission")) || 0));
  openBrief(idx);
  if (params.get("play") === "1") startMission(idx);
}
