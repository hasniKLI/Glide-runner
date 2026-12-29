import * as THREE from 'three';
import { PHYS } from './constants.js';

export class Avalanche {
  constructor(scene, season) {
    this.scene = scene;
    this.season = season;
    this.gap = PHYS.avalancheStart;
    this.group = new THREE.Group();

    const snowMat = new THREE.MeshLambertMaterial({ color: season.chaser.color });
    const iceMat = new THREE.MeshLambertMaterial({ color: 0x7f93a8 });
    for (let i = 0; i < 11; i++) {
      const blob = new THREE.Mesh(new THREE.SphereGeometry(1.85 + (i % 4) * 0.35, 10, 8), i % 3 === 0 ? iceMat : snowMat);
      blob.position.set((i - 5) * 0.95, 1.35 + (i % 3) * 0.45, (i % 3) * 0.35);
      this.group.add(blob);
    }
    const wall = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.8, 1.8), snowMat);
    wall.position.set(0, 1.0, -0.4);
    this.group.add(wall);

    const dust = new THREE.Mesh(
      new THREE.SphereGeometry(5.2, 10, 8),
      new THREE.MeshBasicMaterial({ color: season.chaser.dust, transparent: true, opacity: 0.42 })
    );
    dust.position.y = 1.8;
    this.group.add(dust);
    this.scene.add(this.group);
    this.z = -this.gap;
  }

  reset() {
    this.gap = PHYS.avalancheStart;
    this.z = -this.gap;
    this.recoverLock = 0;
    this.group.scale.setScalar(0.52);
    this.group.rotation.set(0, 0, 0);
  }

  onStumble() {
    this.recoverLock = PHYS.recoverDelay;
    this.gap = Math.max(PHYS.avalancheCatch + 0.55, this.gap - 5.4);
  }

  onBoom() {
    this.recoverLock = PHYS.recoverDelay;
    this.gap = Math.max(PHYS.avalancheCatch + 0.35, this.gap - 6.2);
  }

  onCrash() {
    this.gap = PHYS.avalancheCatch;
  }

  update(dt, player) {
    if (this.recoverLock > 0) this.recoverLock -= dt;
    if (player.mode === 'crash') {
      this.gap = Math.max(1.1, this.gap - 10 * dt);
    } else {
      const hurting = player.stumbleT > 0 || player.mode === 'dizzy' || player.mode === 'explode';
      let recover = 0;
      if (hurting) recover = -1.6;
      else if (this.recoverLock <= 0) recover = 1.05;
      this.gap = THREE.MathUtils.clamp(this.gap + recover * dt, 1.15, PHYS.avalancheStart + 1.2);
      if (player.boostT > 0) this.gap = Math.min(PHYS.avalancheStart + 1.5, this.gap + 2.8 * dt);
    }
    this.z = player.z - this.gap;
    const closeness = 1 - (this.gap - PHYS.avalancheCatch) / (PHYS.avalancheStart - PHYS.avalancheCatch);
    const visualGap = THREE.MathUtils.clamp(6.6 + this.gap * 0.04, 6.5, 7.4);
    this.group.position.set(player.x * 0.08, -0.42, player.z - visualGap);
    this.group.rotation.x = Math.sin(performance.now() / 70) * (0.05 + closeness * 0.08);
    const pulse = 0.62 + closeness * 0.18 + Math.sin(performance.now() / 70) * 0.025;
    this.group.scale.set(pulse, pulse, pulse);
    const rumble = THREE.MathUtils.clamp(0.2 + closeness * 0.8, 0.18, 1);
    return {
      caught: player.mode !== 'crash' && this.gap <= PHYS.avalancheCatch,
      rumble,
      gap: this.gap,
      closeness: THREE.MathUtils.clamp(closeness, 0, 1),
    };
  }
}
