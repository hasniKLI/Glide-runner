import * as THREE from 'three';
import { LANES, PHYS } from './constants.js';
import { applyMascotPose, createMascot } from '../models/mascot.js';
import { createBoostVehicle } from '../models/vehicles.js';

export class Player {
  constructor(scene, skin, season) {
    this.scene = scene;
    this.skin = skin;
    this.season = season;
    this.mascot = createMascot(skin);
    this.snowmobile = createBoostVehicle(season);
    this.scene.add(this.mascot);
    this.scene.add(this.snowmobile);
    this.reset();
  }

  reset() {
    this.lane = 1;
    this.x = LANES[1];
    this.y = 0;
    this.z = 0;
    this.vy = 0;
    this.speed = PHYS.baseSpeed;
    this.lean = 0;
    this.mode = 'run';
    this.snowballT = 0;
    this.dizzyT = 0;
    this.stumbleT = 0;
    this.boostT = 0;
    this.invulnT = 0;
    this.alive = true;
    this.distance = 0;
    this.groundY = 0;
    this.landSquash = 0;
    this.crashT = 0;
    this.stumbleChainT = 0;
    this.planche = false;
    this.onRamp = false;
    this.inverted = false;
    this.mascot.position.set(this.x, 0, this.z);
    this.mascot.rotation.set(0, 0, 0);
    this.snowmobile.visible = false;
  }

  rebuild(skin) {
    this.scene.remove(this.mascot);
    this.skin = skin;
    this.mascot = createMascot(skin);
    this.scene.add(this.mascot);
    this.mascot.position.set(this.x, 0, this.z);
  }

  get hitRadius() {
    return this.mode === 'snowball' ? 0.7 : 0.55;
  }

  applyAction(action, audio) {
    if (!this.alive || this.mode === 'explode' || this.mode === 'crash') return;
    const dizzy = this.mode === 'dizzy';
    let act = action;
    this.inverted = false;
    if (dizzy && (act === 'left' || act === 'right') && Math.random() < 0.45) {
      act = act === 'left' ? 'right' : 'left';
      this.inverted = true;
    }

    if (act === 'left' && this.lane > 0) {
      this.lane -= 1;
      this.lean = -1;
      audio?.lane();
    } else if (act === 'right' && this.lane < 2) {
      this.lane += 1;
      this.lean = 1;
      audio?.lane();
    } else if (act === 'up') {
      if (this.mode === 'snowball') {
        this.mode = 'jump';
        this.vy = PHYS.jumpVel;
        this.snowballT = 0;
        audio?.jump();
      } else if (this.y <= 0.02 && this.mode !== 'boost') {
        this.mode = 'jump';
        this.vy = PHYS.jumpVel;
        audio?.jump();
      } else if (this.mode === 'boost' && this.y <= 0.02) {
        this.vy = PHYS.jumpVel;
        audio?.jump();
      }
    } else if (act === 'down') {
      if (this.mode === 'boost') return;
      if (this.y > 0.4) {
        this.vy = Math.min(this.vy, -10);
      }
      this.mode = 'snowball';
      this.snowballT = PHYS.snowballMax;
      this.y = 0;
      this.vy = 0;
      audio?.snowball();
    }
  }

  update(dt, audio) {
    if (!this.alive) return;
    const boosting = this.boostT > 0;
    if (boosting) {
      this.boostT -= dt;
      this.mode = this.y > 0.05 ? 'jump' : 'boost';
      if (this.boostT <= 0) {
        this.boostT = 0;
        this.mode = 'run';
        this.snowmobile.visible = false;
      }
    }

    if (this.stumbleChainT > 0) this.stumbleChainT -= dt;
    if (this.landSquash > 0) this.landSquash = Math.max(0, this.landSquash - dt * 4.5);

    if (this.mode === 'crash') {
      this.crashT += dt;
      this.speed = Math.max(0, this.speed - 28 * dt);
      this.z += this.speed * dt;
      this.mascot.position.set(this.x, 0, this.z);
      applyMascotPose(this.mascot, this, performance.now() / 1000);
      return;
    }

    if (this.stumbleT > 0) {
      this.stumbleT -= dt;
      this.speed = Math.max(PHYS.baseSpeed * 0.38, this.speed - 22 * dt);
    } else {
      const target = Math.min(PHYS.maxSpeed, PHYS.baseSpeed + this.distance * PHYS.accelPerMeter);
      this.speed = THREE.MathUtils.lerp(this.speed, boosting ? target * PHYS.boostMul : target, 1.6 * dt);
    }

    this.z += this.speed * dt;
    this.distance = this.z;
    const targetX = LANES[this.lane];
    const lerp = this.mode === 'dizzy' ? PHYS.laneLerp * 0.45 : PHYS.laneLerp;
    this.x = THREE.MathUtils.lerp(this.x, targetX, 1 - Math.exp(-lerp * dt));
    this.lean = THREE.MathUtils.lerp(this.lean, 0, 6 * dt);

    if (this.mode === 'snowball') {
      this.snowballT -= dt;
      this.y = 0;
      if (this.snowballT <= 0) this.explode(audio);
    } else if (this.mode === 'explode') {
      this.snowballT -= dt;
      if (this.snowballT <= 0) {
        this.mode = 'dizzy';
        this.dizzyT = PHYS.dizzyTime;
      }
    } else {
      this.vy -= PHYS.gravity * dt;
      this.y += this.vy * dt;
      const floor = this.groundY || 0;
      if (this.y <= floor) {
        if (this.vy < -6) this.landSquash = 1;
        this.y = floor;
        this.vy = 0;
        if (this.mode === 'jump') this.mode = boosting ? 'boost' : this.dizzyT > 0 ? 'dizzy' : 'run';
      }
    }

    if (this.dizzyT > 0 && this.mode === 'dizzy') {
      this.dizzyT -= dt;
      if (this.dizzyT <= 0) this.mode = this.y > 0 ? 'jump' : 'run';
    }

    if (this.invulnT > 0) this.invulnT -= dt;

    this.mascot.position.set(this.x, 0, this.z);
    this.snowmobile.position.set(this.x, 0, this.z);
    this.snowmobile.visible = boosting;
    applyMascotPose(this.mascot, this, performance.now() / 1000);
    if (boosting) {
      this.mascot.position.y = 0.18;
      this.snowmobile.position.z = this.z - 0.05;
    }
  }

  explode(audio) {
    this.mode = 'explode';
    this.snowballT = 0.45;
    audio?.boom();
  }

  stumble(audio) {
    if (this.invulnT > 0 || this.boostT > 0 || this.mode === 'crash') return 'ignore';
    if (this.stumbleChainT > 0) {
      this.crash(audio);
      return 'crash';
    }
    this.stumbleT = PHYS.stumbleTime;
    this.stumbleChainT = PHYS.stumbleWindow;
    this.invulnT = 0.9;
    if (this.mode === 'snowball') this.mode = 'run';
    audio?.crash();
    return 'stumble';
  }

  crash(audio) {
    if (this.planche) {
      this.planche = false;
      this.stumbleT = PHYS.stumbleTime;
      this.stumbleChainT = PHYS.stumbleWindow;
      this.invulnT = 1.2;
      audio?.crash();
      return 'planche';
    }
    this.mode = 'crash';
    this.crashT = 0;
    this.alive = false;
    this.snowmobile.visible = false;
    audio?.crash();
    return 'crash';
  }

  startBoost(audio) {
    this.boostT = PHYS.boostTime;
    this.mode = 'boost';
    this.invulnT = PHYS.boostTime;
    this.snowmobile.visible = true;
    audio?.boost();
  }
}
