import * as THREE from 'three';

function lambert(color) {
  return new THREE.MeshLambertMaterial({ color });
}

/** Winter boost: readable snowmobile silhouette from the chase camera. */
export function createSnowmobile(accent = 0xff4f6d) {
  const g = new THREE.Group();
  g.name = 'snowmobile';
  g.scale.setScalar(1.18);

  const track = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 1.7), lambert(0x1a1f2b));
  track.position.set(0, 0.24, -0.22);
  const tread = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.1, 1.78), lambert(0x4a5568));
  tread.position.set(0, 0.08, -0.22);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.32, 1.15), lambert(accent));
  body.position.set(0, 0.48, 0.05);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.48), lambert(0x121722));
  seat.position.set(0, 0.68, -0.18);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.42), lambert(0x222938));
  nose.position.set(0, 0.42, 0.72);

  const skiL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.95), lambert(0xe8f2fb));
  const skiR = skiL.clone();
  skiL.position.set(-0.52, 0.1, 1.05);
  skiR.position.set(0.52, 0.1, 1.05);
  skiL.rotation.x = -0.18;
  skiR.rotation.x = -0.18;

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.07, 0.07), lambert(0xf4fbff));
  bar.position.set(0, 1.02, 0.32);
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.38, 0.07), lambert(0xdde7f2));
  stem.position.set(0, 0.82, 0.32);
  const gripL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.16), lambert(0x11151e));
  const gripR = gripL.clone();
  gripL.position.set(-0.46, 1.02, 0.32);
  gripR.position.set(0.46, 1.02, 0.32);

  const shield = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.38, 0.05),
    new THREE.MeshLambertMaterial({ color: 0x9fefff, transparent: true, opacity: 0.62 })
  );
  shield.position.set(0, 0.88, 0.5);
  shield.rotation.x = -0.35;

  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff2b0 }));
  lamp.position.set(0, 0.46, 0.94);

  g.add(track, tread, body, seat, nose, skiL, skiR, bar, stem, gripL, gripR, shield, lamp);
  return g;
}

/** Future summer boost. Kept modular even though V1 is winter-only. */
export function createJetSki(accent = 0x3d7cff) {
  const g = new THREE.Group();
  g.name = 'jetski';

  const hull = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), lambert(accent));
  hull.scale.set(0.85, 0.42, 1.7);
  hull.position.y = 0.28;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 1.1), lambert(0xf4fbff));
  deck.position.set(0, 0.46, -0.05);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.42), lambert(0x121722));
  seat.position.set(0, 0.6, -0.22);

  const bars = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), lambert(0xdde7f2));
  bars.position.set(0, 0.78, 0.28);
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.05), lambert(0xdde7f2));
  stem.position.set(0, 0.66, 0.28);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.22, 8), lambert(0x2a3348));
  nozzle.rotation.x = Math.PI / 2;
  nozzle.position.set(0, 0.22, -0.95);

  g.add(hull, deck, seat, bars, stem, nozzle);
  return g;
}

export function createBoostVehicle(season) {
  if (season?.boost?.id === 'jetski') return createJetSki(season.boost.color);
  return createSnowmobile(season?.boost?.color ?? 0xff4f6d);
}
