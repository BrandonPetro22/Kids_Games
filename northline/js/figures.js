import * as THREE from "../vendor/three.module.js";

function mat(color, roughness = 0.75, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function mesh(geo, material, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function limbGroup(x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  return g;
}

/**
 * @param {"hostile" | "ally"} role
 * @returns {THREE.Group}
 */
export function makeSoldier(role) {
  const ally = role === "ally";
  const cloth = mat(ally ? 0x3d5870 : 0x4a4f38, 0.86);
  const clothDark = mat(ally ? 0x324a60 : 0x3d4030, 0.88);
  const vest = mat(0x252820, 0.72, 0.12);
  const vestPanel = mat(0x1e221c, 0.65, 0.08);
  const skin = mat(0x8d6a52, 0.68);
  const bootMat = mat(0x1a1c1a, 0.82);
  const bootSole = mat(0x121412, 0.9);
  const metal = mat(0x2a2e28, 0.38, 0.55);
  const helmet = mat(0x2c3028, 0.55, 0.18);
  const helmetStrap = mat(0x1a1c18, 0.7);
  const pouch = mat(0x1c2018, 0.78);
  const pack = mat(0x222820, 0.8);
  const bandMat = ally
    ? new THREE.MeshStandardMaterial({
        color: 0x7ec8ff,
        roughness: 0.65,
        metalness: 0.1,
        emissive: 0x1d4f73,
        emissiveIntensity: 0.55,
      })
    : mat(0x8b4a32, 0.82);

  const g = new THREE.Group();

  const hips = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.18, 10), clothDark, 0, 0.92, 0);
  const belt = mesh(new THREE.TorusGeometry(0.23, 0.028, 8, 16), metal, 0, 0.98, 0, Math.PI / 2);

  const torso = mesh(new THREE.BoxGeometry(0.5, 0.56, 0.3), vest, 0, 1.3, 0);
  torso.material.emissive = new THREE.Color(0x000000);

  const plateL = mesh(new THREE.BoxGeometry(0.08, 0.42, 0.04), vestPanel, -0.22, 1.28, 0.14);
  const plateR = mesh(new THREE.BoxGeometry(0.08, 0.42, 0.04), vestPanel, 0.22, 1.28, 0.14);
  const collar = mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.08, 10), vest, 0, 1.58, 0);

  const pouchL = mesh(new THREE.BoxGeometry(0.1, 0.12, 0.06), pouch, -0.14, 1.18, 0.16);
  const pouchR = mesh(new THREE.BoxGeometry(0.1, 0.1, 0.05), pouch, 0.14, 1.2, 0.16);
  const packMesh = mesh(new THREE.BoxGeometry(0.36, 0.4, 0.18), pack, 0, 1.32, -0.2);
  const bedroll = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.38, 8), clothDark, 0.08, 1.48, -0.26, 0, 0, Math.PI / 2);

  const shoulderBand = mesh(new THREE.BoxGeometry(0.14, 0.07, 0.14), bandMat, -0.36, 1.44, 0.02);

  const neck = mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 8), skin, 0, 1.62, 0);
  const head = mesh(new THREE.SphereGeometry(0.14, 14, 12), skin, 0, 1.76, 0);

  const helm = mesh(
    new THREE.SphereGeometry(0.165, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65),
    helmet,
    0,
    1.8,
    0
  );
  const helmRim = mesh(new THREE.TorusGeometry(0.17, 0.018, 6, 20), helmet, 0, 1.72, 0, Math.PI / 2);
  const visor = mesh(new THREE.BoxGeometry(0.26, 0.04, 0.1), helmetStrap, 0, 1.74, 0.11);

  const legL = limbGroup(-0.12, 0.84, 0);
  const legLUpper = mesh(new THREE.CapsuleGeometry(0.075, 0.34, 6, 10), cloth, 0, -0.2, 0);
  const legLLower = mesh(new THREE.CapsuleGeometry(0.07, 0.32, 6, 10), clothDark, 0, -0.52, 0);
  const bootL = mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), bootMat, 0, -0.76, 0.04);
  const soleL = mesh(new THREE.BoxGeometry(0.15, 0.03, 0.26), bootSole, 0, -0.82, 0.05);
  legL.add(legLUpper, legLLower, bootL, soleL);

  const legR = limbGroup(0.12, 0.84, 0);
  const legRUpper = mesh(new THREE.CapsuleGeometry(0.075, 0.34, 6, 10), cloth, 0, -0.2, 0);
  const legRLower = mesh(new THREE.CapsuleGeometry(0.07, 0.32, 6, 10), clothDark, 0, -0.52, 0);
  const bootR = mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), bootMat, 0, -0.76, 0.04);
  const soleR = mesh(new THREE.BoxGeometry(0.15, 0.03, 0.26), bootSole, 0, -0.82, 0.05);
  legR.add(legRUpper, legRLower, bootR, soleR);

  const armL = limbGroup(-0.36, 1.48, 0.02);
  const armLUpper = mesh(new THREE.CapsuleGeometry(0.055, 0.24, 6, 8), cloth, 0, -0.14, 0);
  const armLLower = mesh(new THREE.CapsuleGeometry(0.05, 0.22, 6, 8), cloth, 0, -0.38, 0);
  const gloveL = mesh(new THREE.SphereGeometry(0.06, 8, 8), mat(0x2a2e28, 0.78), 0, -0.52, 0);
  armL.add(armLUpper, armLLower, gloveL);

  const armR = limbGroup(0.32, 1.46, 0.1);
  armR.rotation.x = -0.85;
  const armRUpper = mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 8), cloth, 0, -0.12, 0);
  const armRLower = mesh(new THREE.CapsuleGeometry(0.05, 0.2, 6, 8), cloth, 0, -0.32, 0.04);
  const gloveR = mesh(new THREE.SphereGeometry(0.06, 8, 8), mat(0x2a2e28, 0.78), 0, -0.44, 0.08);
  armR.add(armRUpper, armRLower, gloveR);

  const carried = new THREE.Group();
  carried.position.set(0.2, 1.16, 0.18);
  const rifleBody = mesh(new THREE.BoxGeometry(0.05, 0.07, 0.48), metal, 0, 0, 0.16);
  const rifleGuard = mesh(new THREE.BoxGeometry(0.045, 0.055, 0.22), mat(0x3a4038, 0.75), 0, 0.01, 0.42);
  const rifleBarrel = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), metal, 0, 0.02, 0.68, Math.PI / 2);
  const rifleMag = mesh(new THREE.BoxGeometry(0.035, 0.12, 0.07), mat(0x2c312b, 0.7), 0, -0.09, 0.12);
  rifleMag.rotation.x = 0.2;
  const rifleStock = mesh(new THREE.BoxGeometry(0.04, 0.06, 0.18), mat(0x3a3428, 0.8), 0, 0.01, -0.16);
  carried.add(rifleBody, rifleGuard, rifleBarrel, rifleMag, rifleStock);

  g.add(
    hips,
    belt,
    torso,
    plateL,
    plateR,
    collar,
    pouchL,
    pouchR,
    packMesh,
    bedroll,
    shoulderBand,
    neck,
    head,
    helm,
    helmRim,
    visor,
    legL,
    legR,
    armL,
    armR,
    carried
  );

  g.userData.parts = { legL, legR, torso, head, armL, armR };
  return g;
}

export function makeRifle() {
  const g = new THREE.Group();
  const metal = mat(0x1a1d1b, 0.34, 0.62);
  const metalLight = mat(0x2a302c, 0.3, 0.58);
  const poly = mat(0x2c312b, 0.68, 0.08);
  const polyDark = mat(0x222820, 0.72);
  const skin = mat(0x6e5344, 0.7);
  const glove = mat(0x2a2e28, 0.78);

  const receiver = mesh(new THREE.BoxGeometry(0.075, 0.095, 0.44), metal, 0, 0, 0);
  const ejection = mesh(new THREE.BoxGeometry(0.04, 0.025, 0.08), metalLight, 0.04, 0.04, -0.02);
  const charge = mesh(new THREE.BoxGeometry(0.035, 0.02, 0.06), metalLight, -0.042, 0.045, 0.06);

  const handguard = mesh(new THREE.BoxGeometry(0.062, 0.072, 0.3), poly, 0, -0.006, -0.34);
  const rail = mesh(new THREE.BoxGeometry(0.05, 0.012, 0.26), metalLight, 0, 0.045, -0.34);

  const barrel = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.36, 10), metal, 0, 0.016, -0.6, Math.PI / 2);
  const gas = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), metalLight, 0.03, 0.014, -0.48, Math.PI / 2);

  const muzzle = mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.07, 8), metal, 0, 0.016, -0.8, Math.PI / 2);
  const muzzleBrake = mesh(new THREE.BoxGeometry(0.036, 0.036, 0.04), metalLight, 0, 0.016, -0.83);

  const mag = mesh(new THREE.BoxGeometry(0.048, 0.19, 0.092), polyDark, 0, -0.135, 0.02);
  mag.rotation.x = 0.16;

  const stock = mesh(new THREE.BoxGeometry(0.052, 0.085, 0.26), poly, 0, -0.012, 0.32);
  const buttpad = mesh(new THREE.BoxGeometry(0.058, 0.1, 0.04), mat(0x1a1a18, 0.85), 0, -0.01, 0.46);
  const cheek = mesh(new THREE.BoxGeometry(0.04, 0.05, 0.14), polyDark, 0, 0.05, 0.24);

  const rearSight = mesh(new THREE.BoxGeometry(0.024, 0.05, 0.05), metal, 0, 0.078, 0.04);
  const frontSight = mesh(new THREE.BoxGeometry(0.018, 0.04, 0.03), metal, 0, 0.07, -0.52);
  const frontPost = mesh(new THREE.BoxGeometry(0.006, 0.028, 0.006), mat(0x111111, 0.5), 0, 0.088, -0.52);

  const grip = mesh(new THREE.BoxGeometry(0.042, 0.125, 0.052), poly, 0, -0.105, 0.13);
  grip.rotation.x = 0.32;

  const trigger = mesh(new THREE.BoxGeometry(0.018, 0.04, 0.02), metalLight, 0, -0.06, 0.08);
  const guard = mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI), metal, 0, -0.055, 0.1, 0, Math.PI, 0);

  const handR = mesh(new THREE.BoxGeometry(0.072, 0.082, 0.105), glove, 0.012, -0.082, 0.11);
  const handL = mesh(new THREE.BoxGeometry(0.068, 0.072, 0.125), skin, -0.012, -0.052, -0.3);
  const fingerL = mesh(new THREE.BoxGeometry(0.06, 0.04, 0.035), skin, -0.01, -0.06, -0.36);

  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd19a, transparent: true, opacity: 0 })
  );
  flash.position.set(0, 0.016, -0.86);

  g.add(
    receiver,
    ejection,
    charge,
    handguard,
    rail,
    barrel,
    gas,
    muzzle,
    muzzleBrake,
    mag,
    stock,
    buttpad,
    cheek,
    rearSight,
    frontSight,
    frontPost,
    grip,
    trigger,
    guard,
    handR,
    handL,
    fingerL,
    flash
  );

  g.userData.flash = flash;
  g.scale.setScalar(0.92);
  g.position.set(0.26, -0.26, -0.52);
  return g;
}