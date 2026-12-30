import * as THREE from 'three';
import { PHYS } from './constants.js';

export class Avalanche {
  constructor(scene, season) {
    this.scene = scene;
    this.season = season;
    this.gap = PHYS.avalancheStart;
    this.group = new THREE.Group();

    const powder = new THREE.MeshLambertMaterial({ color: 0xf7fbff });
    const shade = new THREE.MeshLambertMaterial({ color: 0xd5e4f2 });
    for (let i = 0; i < 18; i++) {
      const blob = new THREE.Mesh(
        new THREE.SphereGeometry(1.55 + (i % 5) * 0.28, 10, 8),
        i % 3 === 0 ? shade : powder
      );
      blob.position.set((i - 8.5) * 0.72, 1.15 + (i % 4) * 0.42, (i % 4) * 0.28);
      this.group.add(blob);
    }
    const wall = new THREE.Mesh(new THREE.BoxGeometry(13.2, 3.4, 2.2), powder);
    wall.position.set(0, 1.15, -0.35);
    this.group.add(wall);

    const dust = new THREE.Mesh(
      new THREE.SphereGeometry(6.1, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })
    );
    dust.position.y = 1.9;
    this.group.add(dust);
    this.dust = dust;
    this.scene.add(this.group);
    this.z = -this.gap;
    this.recoverLock = 0;
  }

  reset() {
    this.gap = PHYS.avalancheStart;
    this.z = -this.gap;
    this.recoverLock = 0;
    this.group.scale.setScalar(0.72);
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

  visualGapFor(gap) {
    const far = PHYS.avalancheStart;
    const near = PHYS.avalancheCatch;
    const t = THREE.MathUtils.clamp((gap - near) / (far - near), 0, 1);
    return THREE.MathUtils.lerp(4.6, 7.6, t);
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
    const visualGap = this.visualGapFor(this.gap);
    this.group.position.set(player.x * 0.08, -0.15, player.z - visualGap);
    this.group.rotation.x = Math.sin(performance.now() / 70) * (0.05 + closeness * 0.1);
    const pulse = 0.62 + closeness * 0.38 + Math.sin(performance.now() / 70) * 0.03;
    this.group.scale.set(pulse, pulse * (0.92 + closeness * 0.16), pulse);
    this.group.position.y = -0.55 + closeness * 0.25;
    this.dust.material.opacity = 0.38 + closeness * 0.28;
    const rumble = THREE.MathUtils.clamp(0.2 + closeness * 0.8, 0.18, 1);
    return {
      caught: player.mode !== 'crash' && this.gap <= PHYS.avalancheCatch,
      rumble,
      gap: this.gap,
      closeness: THREE.MathUtils.clamp(closeness, 0, 1),
    };
  }
}
