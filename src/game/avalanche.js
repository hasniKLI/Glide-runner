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
    const wall = new THREE.Mesh(new THREE.BoxGeometry(9.5, 2.2, 1.6), snowMat);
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
    this.group.scale.setScalar(0.64);
    this.group.rotation.set(0, 0, 0);
  }

  onStumble() {
    this.gap = Math.max(PHYS.avalancheCatch + 0.4, this.gap - 6.2);
  }

  onBoom() {
    this.gap = Math.max(PHYS.avalancheCatch + 0.2, this.gap - 6.8);
  }

  update(dt, player) {
    const recover = player.stumbleT > 0 || player.mode === 'dizzy' || player.mode === 'explode' ? -2.1 : 0.85;
    this.gap = THREE.MathUtils.clamp(this.gap + recover * dt, 1.2, PHYS.avalancheStart + 1.5);
    if (player.boostT > 0) this.gap = Math.min(PHYS.avalancheStart + 2, this.gap + 3.2 * dt);
    this.z = player.z - this.gap;
    const visualGap = THREE.MathUtils.clamp(5.4 + (this.gap - PHYS.avalancheCatch) * 0.05, 5.2, 6.2);
    this.group.position.set(player.x * 0.1, -0.25, player.z - visualGap);
    this.group.rotation.x = Math.sin(performance.now() / 80) * 0.07;
    const pulse = 0.64 + Math.sin(performance.now() / 70) * 0.03;
    this.group.scale.set(pulse, pulse, pulse);
    const rumble = THREE.MathUtils.clamp(1 - (this.gap - PHYS.avalancheCatch) / 12, 0.18, 1);
    return { caught: this.gap <= PHYS.avalancheCatch, rumble, gap: this.gap };
  }
}
