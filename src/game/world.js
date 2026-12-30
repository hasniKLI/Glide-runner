import * as THREE from 'three';
import { LANES } from './constants.js';
import {
  createBoostPickup,
  createBranch,
  createCoin,
  createFence,
  createMountain,
  createPlanche,
  createRamp,
  createRock,
  createTree,
} from '../models/worldObjects.js';
import { PHYS } from './constants.js';

function rand(a, b) {
  return a + Math.random() * (b - a);
}

export class World {
  constructor(scene, season) {
    this.scene = scene;
    this.season = season;
    this.chunks = [];
    this.nextZ = 36;
    this.chunkLen = 18;
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.buildDecor();
  }

  buildDecor() {
    const groundMat = new THREE.MeshLambertMaterial({ color: this.season.ground });
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(28, 220), groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.scene.add(this.ground);

    this.lanes = new THREE.Group();
    const laneMat = new THREE.MeshLambertMaterial({ color: this.season.groundAccent });
    for (const x of LANES) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 220), laneMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(x, 0.02, 0);
      this.lanes.add(strip);
    }
    this.scene.add(this.lanes);

    this.mountains = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const left = createMountain(this.season, rand(0.8, 1.5));
      left.position.set(-16 - rand(0, 6), 0, i * 22);
      const right = createMountain(this.season, rand(0.8, 1.6));
      right.position.set(16 + rand(0, 6), 0, i * 22 + 8);
      this.mountains.add(left, right);
    }
    this.scene.add(this.mountains);

    const flakeGeo = new THREE.BufferGeometry();
    const count = 280;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = rand(-12, 12);
      pos[i * 3 + 1] = rand(0, 16);
      pos[i * 3 + 2] = rand(-10, 80);
    }
    flakeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.snow = new THREE.Points(
      flakeGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.85 })
    );
    this.scene.add(this.snow);
  }

  reset() {
    for (const chunk of this.chunks) this.root.remove(chunk.group);
    this.chunks = [];
    this.nextZ = 36;
    for (let i = 0; i < 10; i++) this.spawnChunk(i < 2);
  }

  spawnChunk(safe = false) {
    const group = new THREE.Group();
    const z0 = this.nextZ;
    const items = [];
    const difficulty = Math.min(1, z0 / 700);

    if (!safe) {
      const wantRamp = Math.random() < 0.18 + difficulty * 0.05;
      const pattern = Math.floor(Math.random() * 6);
      if (wantRamp) {
        const lane = Math.floor(Math.random() * 3);
        items.push(this.makeRamp(lane, z0 + 3));
        this.addCoinLine(items, lane, z0 + 5, 4, PHYS.rampHeight + 0.7);
      } else if (pattern === 0) {
        const lane = Math.floor(Math.random() * 3);
        items.push(this.makeObstacle('tree', lane, z0 + 8));
        this.addCoinLine(items, (lane + 1) % 3, z0 + 4, 4);
      } else if (pattern === 1) {
        const lane = Math.floor(Math.random() * 3);
        items.push(this.makeObstacle('rock', lane, z0 + 7));
        items.push(this.makeObstacle('rock', (lane + 2) % 3, z0 + 11));
      } else if (pattern === 2) {
        const open = Math.floor(Math.random() * 3);
        for (let lane = 0; lane < 3; lane++) {
          if (lane !== open) items.push(this.makeObstacle('fence', lane, z0 + 9));
        }
        this.addCoinLine(items, open, z0 + 6, 3);
      } else if (pattern === 3) {
        const lane = Math.floor(Math.random() * 3);
        items.push(this.makeObstacle('branch', lane, z0 + 8));
        if (difficulty > 0.25) items.push(this.makeObstacle('tree', (lane + 1) % 3, z0 + 12));
      } else if (pattern === 4) {
        for (let lane = 0; lane < 3; lane++) items.push(this.makeObstacle('fence', lane, z0 + 9));
        this.addCoinArc(items, 1, z0 + 9);
      } else {
        const lane = Math.floor(Math.random() * 3);
        items.push(this.makeObstacle(Math.random() < 0.5 ? 'tree' : 'branch', lane, z0 + 8));
        items.push(this.makeObstacle('rock', (lane + 1) % 3, z0 + 12));
      }

      if (!wantRamp && Math.random() < 0.16 + difficulty * 0.05) {
        const lane = Math.floor(Math.random() * 3);
        items.push(this.makePickup('boost', lane, z0 + 14));
      } else if (Math.random() < 0.08) {
        items.push(this.makePickup('planche', Math.floor(Math.random() * 3), z0 + 12));
      }
      this.addCoinLine(items, Math.floor(Math.random() * 3), z0 + 2, 5);
    } else {
      this.addCoinLine(items, 1, z0 + 4, 4);
    }

    for (const item of items) group.add(item.mesh);
    this.root.add(group);
    this.chunks.push({ z0, group, items });
    this.nextZ += this.chunkLen;
  }

  makeObstacle(kind, lane, z) {
    const mesh =
      kind === 'tree'
        ? createTree(this.season)
        : kind === 'rock'
          ? createRock(this.season)
          : kind === 'fence'
            ? createFence(this.season)
            : createBranch(this.season);
    mesh.position.set(LANES[lane], 0, z);
    return { kind, lane, z, mesh, alive: true };
  }

  makePickup(kind, lane, z) {
    const mesh =
      kind === 'boost' ? createBoostPickup(this.season) : kind === 'planche' ? createPlanche() : createCoin(this.season);
    mesh.position.set(LANES[lane], kind === 'coin' ? 1.05 : 0, z);
    return { kind, lane, z, mesh, alive: true };
  }

  spawnAhead(kind, lane, z) {
    const group = new THREE.Group();
    const item = kind === 'ramp' ? this.makeRamp(lane, z) : this.makeObstacle(kind, lane, z);
    group.add(item.mesh);
    this.root.add(group);
    this.chunks.push({ z0: z, group, items: [item] });
    return item;
  }

  makeRamp(lane, z) {
    const mesh = createRamp(this.season);
    mesh.position.set(LANES[lane], 0, z);
    return { kind: 'ramp', lane, z, len: PHYS.rampLen, height: PHYS.rampHeight, mesh, alive: true };
  }

  addCoinLine(items, lane, z, n, y = 1.05) {
    for (let i = 0; i < n; i++) {
      const coin = this.makePickup('coin', lane, z + i * 1.5);
      coin.mesh.position.y = y;
      items.push(coin);
    }
  }

  addCoinArc(items, lane, z) {
    for (let i = 0; i < 5; i++) {
      const coin = this.makePickup('coin', lane, z - 2 + i);
      coin.mesh.position.y = 1.1 + Math.sin((i / 4) * Math.PI) * 1.3;
      items.push(coin);
    }
  }

  update(playerZ, dt) {
    this.ground.position.z = playerZ + 40;
    this.lanes.position.z = playerZ + 40;
    this.mountains.position.z = Math.floor((playerZ - 20) / 22) * 22;
    this.snow.position.z = playerZ;
    const positions = this.snow.geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      let y = positions.getY(i) - dt * 2.4;
      let z = positions.getZ(i);
      if (y < 0) y = 16;
      if (z < -8) z += 90;
      positions.setY(i, y);
      positions.setZ(i, z);
    }
    positions.needsUpdate = true;

    while (this.nextZ < playerZ + 150) this.spawnChunk(false);
    this.chunks = this.chunks.filter((chunk) => {
      if (chunk.z0 + this.chunkLen < playerZ - 28) {
        this.root.remove(chunk.group);
        return false;
      }
      for (const item of chunk.items) {
        if (item.kind === 'coin' && item.alive) item.mesh.rotation.y += dt * 4;
        if (item.kind === 'boost' && item.alive) item.mesh.rotation.y += dt * 1.6;
      }
      return true;
    });
  }

  rideHeight(player) {
    let height = 0;
    for (const chunk of this.chunks) {
      for (const item of chunk.items) {
        if (!item.alive || item.kind !== 'ramp') continue;
        if (item.lane !== player.lane) continue;
        const local = player.z - item.z;
        if (local < 0 || local > item.len) continue;
        const surface = local < 3.2 ? (local / 3.2) * item.height : item.height;
        if (player.y >= surface - 0.38) height = Math.max(height, surface);
      }
    }
    return height;
  }

  nearby(playerZ) {
    const list = [];
    for (const chunk of this.chunks) {
      for (const item of chunk.items) {
        if (!item.alive) continue;
        if (item.kind === 'ramp') {
          if (playerZ > item.z - 1.2 && playerZ < item.z + item.len + 0.6) list.push(item);
        } else if (Math.abs(item.z - playerZ) < 2.2) {
          list.push(item);
        }
      }
    }
    return list;
  }
}
