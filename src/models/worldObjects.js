import * as THREE from 'three';


function lambert(color) {
  return new THREE.MeshLambertMaterial({ color });
}

function picto(text, color) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(7,11,22,0.78)';
  ctx.beginPath();
  ctx.arc(64, 64, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = '800 78px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 70);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(0.85, 0.85, 1);
  return sprite;
}

export function createTree(season) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.9, 6), lambert(0x5a3a22));
  trunk.position.y = 0.45;
  const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.35, 7), lambert(season.tree));
  leaves.position.y = 1.7;
  const snow = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.7, 7), lambert(season.treeSnow));
  snow.position.y = 2.45;
  g.add(trunk, leaves, snow);
  g.userData.kind = 'tree';
  return g;
}

export function createRock(season) {
  const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), lambert(season.rock));
  mesh.position.y = 0.42;
  mesh.rotation.set(0.3, 0.5, 0.1);
  const g = new THREE.Group();
  g.add(mesh);
  g.userData.kind = 'rock';
  return g;
}

export function createFence(season) {
  const g = new THREE.Group();
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 0.12), lambert(season.fence));
  const postR = postL.clone();
  postL.position.set(-0.85, 0.52, 0);
  postR.position.set(0.85, 0.52, 0);
  const stripeA = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.12), lambert(0xffd000));
  stripeA.position.y = 0.74;
  const stripeB = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.12), lambert(0x1a1a1a));
  stripeB.position.y = 0.5;
  const stripeC = stripeA.clone();
  stripeC.position.y = 0.26;
  const mark = picto('↑', '#ffe566');
  mark.position.set(0, 1.55, 0);
  g.add(postL, postR, stripeA, stripeB, stripeC, mark);
  g.userData.kind = 'fence';
  return g;
}

export function createBranch(season) {
  const g = new THREE.Group();
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.1, 6), lambert(season.branch));
  const postR = postL.clone();
  postL.position.set(-1.05, 1.05, 0);
  postR.position.set(1.05, 1.05, 0);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 6), lambert(season.branch));
  log.rotation.z = Math.PI / 2;
  log.position.y = 1.55;
  const snow = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.28), lambert(0xf4fbff));
  snow.position.y = 1.7;
  const mark = picto('↓', '#7af0ff');
  mark.position.set(0, 2.35, 0);
  g.add(postL, postR, log, snow, mark);
  g.userData.kind = 'branch';
  return g;
}

export function createCoin(season) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.1, 14),
    new THREE.MeshBasicMaterial({ color: season.coin })
  );
  mesh.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.05, 8, 14),
    new THREE.MeshBasicMaterial({ color: 0xfff1b0 })
  );
  const g = new THREE.Group();
  g.add(mesh, rim);
  g.userData.kind = 'coin';
  return g;
}

export function createBoostPickup(season) {
  const g = new THREE.Group();
  const vehicle = createSnowmobilePickup(season);
  vehicle.scale.setScalar(0.72);
  const glow = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.1, 8, 18),
    new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.95 })
  );
  glow.rotation.x = Math.PI / 2;
  glow.position.y = 0.12;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.55, 2.4, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  beam.position.y = 1.3;
  g.add(vehicle, glow, beam);
  g.userData.kind = 'boost';
  return g;
}

function createSnowmobilePickup(season) {
  const g = new THREE.Group();
  const accent = season.boost.color;
  const track = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.26, 1.45), lambert(0x1a1f2b));
  track.position.y = 0.22;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.3, 1.05), lambert(accent));
  body.position.y = 0.46;
  const skiL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.85), lambert(0xe8f2fb));
  const skiR = skiL.clone();
  skiL.position.set(-0.32, 0.1, 0.85);
  skiR.position.set(0.32, 0.1, 0.85);
  const bars = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.06), lambert(0xdde7f2));
  bars.position.set(0, 0.82, 0.28);
  g.add(track, body, skiL, skiR, bars);
  return g;
}

export function createRamp(season) {
  const g = new THREE.Group();
  const len = 9.2;
  const height = 1.48;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, len), lambert(0xc9a36a));
  deck.position.set(0, height, len * 0.42);
  const slope = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 3.4), lambert(0xb8894e));
  slope.position.set(0, height * 0.48, -0.2);
  slope.rotation.x = -0.42;
  const lip = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 0.22), lambert(season.fence));
  lip.position.set(0, height + 0.08, len * 0.42 + len * 0.48);
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, height, 0.12), lambert(season.fence));
  const postR = postL.clone();
  postL.position.set(-0.85, height * 0.5, len * 0.7);
  postR.position.set(0.85, height * 0.5, len * 0.7);
  g.add(deck, slope, lip, postL, postR);
  g.userData.kind = 'ramp';
  return g;
}

export function createPlanche() {
  const g = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.08, 1.35),
    new THREE.MeshBasicMaterial({ color: 0x7af0ff })
  );
  board.position.y = 0.55;
  const glow = new THREE.Mesh(
    new THREE.TorusGeometry(0.7, 0.06, 8, 16),
    new THREE.MeshBasicMaterial({ color: 0xff4fd8, transparent: true, opacity: 0.8 })
  );
  glow.rotation.x = Math.PI / 2;
  glow.position.y = 0.2;
  g.add(board, glow);
  g.userData.kind = 'planche';
  return g;
}

export function createMountain(season, scale = 1) {
  const g = new THREE.Group();
  const rock = new THREE.Mesh(new THREE.ConeGeometry(8 * scale, 14 * scale, 5), lambert(season.mountain));
  rock.position.y = 5 * scale;
  const snow = new THREE.Mesh(new THREE.ConeGeometry(4.2 * scale, 5 * scale, 5), lambert(season.mountainSnow));
  snow.position.y = 10.2 * scale;
  g.add(rock, snow);
  return g;
}
