import * as THREE from 'three';

export class Fx {
  constructor(scene) {
    this.scene = scene;
    this.bits = [];
    this.spray = this.makeCloud(90, 0xf4fbff, 0.16);
    this.speed = this.makeCloud(40, 0xd7f6ff, 0.08);
    scene.add(this.spray, this.speed);
  }

  makeCloud(count, color, size) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.9 }));
    pts.userData.vel = Array.from({ length: count }, () => new THREE.Vector3());
    return pts;
  }

  burst(x, y, z, color, n = 22) {
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.08 + Math.random() * 0.08, 6, 6),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
      );
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      this.bits.push({
        mesh,
        vx: (Math.random() - 0.5) * 4,
        vy: 2 + Math.random() * 3,
        vz: (Math.random() - 0.5) * 4,
        life: 0.45 + Math.random() * 0.25,
      });
    }
  }

  update(dt, player, boosting) {
    const sprayPos = this.spray.geometry.attributes.position;
    for (let i = 0; i < sprayPos.count; i++) {
      let x = sprayPos.getX(i);
      let y = sprayPos.getY(i);
      let z = sprayPos.getZ(i);
      if (y <= 0 || z > player.z + 1) {
        x = player.x + (Math.random() - 0.5) * 0.8;
        y = 0.1 + Math.random() * 0.3;
        z = player.z - 0.4 - Math.random() * 1.2;
      } else {
        y += dt * 1.4;
        z -= dt * (player.speed * 0.35);
        x += (Math.random() - 0.5) * dt;
      }
      sprayPos.setXYZ(i, x, y, z);
    }
    sprayPos.needsUpdate = true;
    this.spray.visible = player.mode !== 'crash';

    const speedPos = this.speed.geometry.attributes.position;
    this.speed.visible = boosting || player.speed > 24;
    for (let i = 0; i < speedPos.count; i++) {
      let z = speedPos.getZ(i) - dt * player.speed * 1.4;
      if (z < player.z - 8) {
        speedPos.setXYZ(i, player.x + (Math.random() - 0.5) * 6, 0.6 + Math.random() * 3.2, player.z + 10 + Math.random() * 8);
      } else {
        speedPos.setZ(i, z);
      }
    }
    speedPos.needsUpdate = true;

    this.bits = this.bits.filter((b) => {
      b.life -= dt;
      b.vy -= 10 * dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.mesh.material.opacity = Math.max(0, b.life * 2);
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        return false;
      }
      return true;
    });
  }
}
