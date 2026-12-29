import * as THREE from 'three';

function lambert(color) {
  return new THREE.MeshLambertMaterial({ color });
}

export function createTree(season) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.9, 6), lambert(0x5a3a22));
  trunk.position.y = 0.45;
  const leaves = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.1, 7), lambert(season.tree));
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
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.1), lambert(season.fence));
  bar.position.y = 0.72;
  const bar2 = bar.clone();
  bar2.position.y = 0.38;
  g.add(postL, postR, bar, bar2);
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
  g.add(postL, postR, log, snow);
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
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.32, 1.2), lambert(season.boost.color));
  body.position.y = 0.4;
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 10, 8),
    new THREE.MeshBasicMaterial({ color: season.boost.color, transparent: true, opacity: 0.18 })
  );
  glow.position.y = 0.5;
  g.add(body, glow);
  g.userData.kind = 'boost';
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
