import * as THREE from 'three';
import { LANES, PHYS } from './constants.js';
import { applyMascotPose, createMascot, createSnowmobile } from '../models/mascot.js';

export class Player {
  constructor(scene, skin, season) {
    this.scene = scene;
    this.skin = skin;
    this.season = season;
    this.mascot = createMascot(skin);
    this.snowmobile = createSnowmobile(season.boost.color);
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
    if (!this.alive || this.mode === 'explode') return;
    const dizzy = this.mode === 'dizzy';
    let act = action;
    if (dizzy && (act === 'left' || act === 'right') && Math.random() < 0.45) {
      act = act === 'left' ? 'right' : 'left';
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

    if (this.stumbleT > 0) {
      this.stumbleT -= dt;
      this.speed = Math.max(PHYS.baseSpeed * 0.45, this.speed - 18 * dt);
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
      if (this.y <= 0) {
        this.y = 0;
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
    if (boosting) this.mascot.position.y = 0.28;
  }

  explode(audio) {
    this.mode = 'explode';
    this.snowballT = 0.45;
    audio?.boom();
  }

  stumble(audio) {
    if (this.invulnT > 0 || this.boostT > 0) return false;
    this.stumbleT = PHYS.stumbleTime;
    this.invulnT = 1.05;
    this.mode = this.mode === 'snowball' ? 'run' : this.mode;
    audio?.crash();
    return true;
  }

  startBoost(audio) {
    this.boostT = PHYS.boostTime;
    this.mode = 'boost';
    this.invulnT = PHYS.boostTime;
    this.snowmobile.visible = true;
    audio?.boost();
  }
}
