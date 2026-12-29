import * as THREE from 'three';
import { PHYS } from './constants.js';
import { GameAudio } from './audio.js';
import { Input } from './input.js';
import { Player } from './player.js';
import { World } from './world.js';
import { Avalanche } from './avalanche.js';
import { ClipRecorder } from './recorder.js';
import { shareChallenge, shareClip } from './share.js';
import { loadBest, loadSkin, markTutorialSeen, saveBest, saveSkin, tutorialSeen } from './storage.js';
import { getSeason } from '../seasons/index.js';

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ui = ui;
    this.season = getSeason('winter');
    this.skin = loadSkin();
    this.best = loadBest();
    this.state = 'title';
    this.coins = 0;
    this.clock = new THREE.Clock();
    this.audio = new GameAudio();
    this.input = new Input(canvas);
    this.recorder = new ClipRecorder(canvas);
    this.clipBlob = null;
    this.hintT = 0;
    this.shake = 0;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: window.devicePixelRatio < 2,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.season.sky);
    this.scene.fog = new THREE.Fog(this.season.fog, this.season.fogNear, this.season.fogFar);

    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 140);
    this.scene.add(new THREE.HemisphereLight(this.season.ambient, 0x6a7c8c, 1.05));
    const sun = new THREE.DirectionalLight(this.season.sun, 1.15);
    sun.position.set(-8, 16, -6);
    this.scene.add(sun);

    this.world = new World(this.scene, this.season);
    this.player = new Player(this.scene, this.skin, this.season);
    this.avalanche = new Avalanche(this.scene, this.season);
    this.world.reset();

    this.ui.setBest(this.best);
    this.ui.setSkinSelection(this.skin);
    this.bindUi();
    this.onResize();
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('orientationchange', () => this.onResize());

    this.exposeDebug();
    this.loop();
  }

  bindUi() {
    const root = this.ui.root;
    root.querySelector('#btn-play').addEventListener('click', () => this.startRun());
    root.querySelector('#btn-skins').addEventListener('click', () => {
      this.state = 'skins';
      this.ui.show('skins');
    });
    root.querySelector('#btn-skins-back').addEventListener('click', () => {
      this.state = 'title';
      this.ui.show('title');
    });
    root.querySelector('#btn-retry').addEventListener('click', () => this.startRun());
    root.querySelector('#btn-menu').addEventListener('click', () => this.toTitle());
    root.querySelector('#btn-share').addEventListener('click', async () => {
      const result = await shareChallenge(this.lastScore || 0);
      if (result === 'copied') this.ui.toast('Lien copié !');
    });
    root.querySelector('#btn-clip').addEventListener('click', async () => {
      if (!this.clipBlob) return;
      const ext = this.clipBlob.type.includes('mp4') ? 'mp4' : 'webm';
      await shareClip(this.clipBlob, `glide-runner-clip.${ext}`);
    });
    this.ui.els.swatches.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-color]');
      if (!btn) return;
      this.skin = { ...this.skin, color: btn.dataset.color };
      saveSkin(this.skin);
      this.player.rebuild(this.skin);
      this.ui.setSkinSelection(this.skin);
    });
    this.ui.els.hats.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-hat]');
      if (!btn) return;
      this.skin = { ...this.skin, hat: btn.dataset.hat };
      saveSkin(this.skin);
      this.player.rebuild(this.skin);
      this.ui.setSkinSelection(this.skin);
    });
  }

  startRun() {
    this.audio.unlock();
    this.coins = 0;
    this.player.reset();
    this.world.reset();
    this.avalanche.reset();
    this.clipBlob = null;
    this.recorder.start();
    this.state = 'play';
    this.ui.show('play');
    this.hintT = tutorialSeen() ? 0 : 6.5;
    if (this.hintT) {
      this.ui.setHint('Glisse ← → pour les voies · ↑ sauter · ↓ boule de neige (sors en 3 s)');
    } else {
      this.ui.setHint('');
    }
  }

  toTitle() {
    this.state = 'title';
    this.ui.show('title');
    this.ui.setHint('');
    this.player.reset();
    this.world.reset();
    this.avalanche.reset();
  }

  score() {
    return this.player.distance + this.coins;
  }

  handleCollisions() {
    const p = this.player;
    for (const item of this.world.nearby(p.z)) {
      const dx = Math.abs(item.mesh.position.x - p.x);
      if (dx > 1.2) continue;

      if (item.kind === 'coin') {
        if (Math.abs(p.y + 0.85 - item.mesh.position.y) < 1.15) {
          item.alive = false;
          item.mesh.visible = false;
          this.coins += 1;
          this.audio.coin();
        }
        continue;
      }

      if (item.kind === 'boost') {
        item.alive = false;
        item.mesh.visible = false;
        p.startBoost(this.audio);
        this.ui.toast('MOTONEIGE !');
        continue;
      }

      if (p.boostT > 0) {
        item.alive = false;
        item.mesh.visible = false;
        this.audio.smash();
        continue;
      }

      let hit = false;
      if (item.kind === 'tree') hit = true;
      else if (item.kind === 'rock') hit = p.y < 0.85;
      else if (item.kind === 'fence') hit = p.y < 0.95;
      else if (item.kind === 'branch') hit = p.mode !== 'snowball';

      if (!hit) continue;
      item.alive = false;
      if (p.stumble(this.audio)) {
        this.avalanche.onStumble();
        this.shake = 0.45;
        this.ui.toast("Aïe ! L'avalanche se rapproche");
      }
    }
  }

  async endRun() {
    if (this.state !== 'play') return;
    this.state = 'over';
    this.player.alive = false;
    this.audio.over();
    this.audio.setRumble(0.0001);
    this.lastScore = this.score();
    this.best = saveBest(this.lastScore);
    this.ui.setBest(this.best);
    this.clipBlob = await this.recorder.stop();
    this.ui.setHint('');
    this.ui.setAvalancheWarning(99);
    this.ui.els.boost.classList.add('hidden');
    this.ui.els.snow.classList.add('hidden');
    this.ui.showGameOver({
      score: this.lastScore,
      distance: this.player.distance,
      coins: this.coins,
      best: this.best,
      clipSupported: this.recorder.supported || Boolean(this.clipBlob),
      clipReady: Boolean(this.clipBlob && this.clipBlob.size > 0),
    });
    markTutorialSeen();
  }

  updateCamera(dt) {
    const p = this.player;
    if (this.state === 'play' || this.state === 'over') {
      const camX = THREE.MathUtils.lerp(this.camera.position.x, p.x * 0.4, 1 - Math.exp(-6 * dt));
      this.camera.position.set(camX, 4.7 + p.y * 0.2, p.z - 9.1);
      this.camera.lookAt(p.x, 1.15 + p.y * 0.25, p.z + 7.2);
    } else {
      const t = performance.now() / 1000;
      this.camera.position.set(Math.sin(t * 0.25) * 1.8, 2.15, -5.4);
      this.camera.lookAt(0, 1.05, 0.4);
      this.player.mascot.rotation.y = Math.PI + Math.sin(t * 0.4) * 0.18;
      this.avalanche.group.position.set(0, -0.4, -10);
      this.avalanche.group.scale.setScalar(0.55);
    }
    if (this.shake > 0) {
      this.shake -= dt;
      this.camera.position.x += (Math.random() - 0.5) * 0.25;
      this.camera.position.y += (Math.random() - 0.5) * 0.18;
    }
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(0.05, this.clock.getDelta());
    if (document.hidden) return;

    if (this.state === 'play') {
      for (const action of this.input.consume()) this.player.applyAction(action, this.audio);
      this.player.update(dt, this.audio);
      if (this.player.mode === 'explode' && !this._explodeHandled) {
        this._explodeHandled = true;
        const lost = Math.min(this.coins, PHYS.coinLossOnBoom);
        this.coins -= lost;
        this.avalanche.onBoom();
        this.shake = 0.6;
        this.ui.toast(lost ? `Boum ! -${lost} pièces` : 'Boum !');
      }
      if (this.player.mode !== 'explode') this._explodeHandled = false;

      this.world.update(this.player.z, dt);
      this.handleCollisions();
      const av = this.avalanche.update(dt, this.player);
      this.audio.setRumble(0.08 + av.rumble * 0.4);
      if (av.caught) this.endRun();
      this.ui.updateHud(this.player, this.coins, this.score());
      this.ui.setAvalancheWarning(av.gap);
      if (this.hintT > 0) {
        this.hintT -= dt;
        if (this.hintT <= 0) this.ui.setHint('');
      }
    } else {
      this.input.consume();
      this.world.update(0, dt);
      this.player.mascot.position.set(0, 0, 0);
      this.avalanche.group.position.set(0, 0, -16);
      this.audio.setRumble(this.state === 'title' ? 0.05 : 0.0001);
    }

    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    const rotate = document.getElementById('rotate-hint');
    const landscapePhone = w > h && Math.min(w, h) < 540;
    rotate.hidden = !landscapePhone;
  }

  exposeDebug() {
    window.__GLIDE__ = {
      start: () => this.startRun(),
      action: (a) => this.player.applyAction(a, this.audio),
      boost: () => this.player.startBoost(this.audio),
      state: () => this.state,
      snapshot: () => ({
        state: this.state,
        distance: this.player.distance,
        coins: this.coins,
        score: this.score(),
        lane: this.player.lane,
        x: this.player.x,
        z: this.player.z,
        mode: this.player.mode,
        y: this.player.y,
        boostT: this.player.boostT,
        gap: this.avalanche.gap,
        skin: this.skin,
        nearby: this.world.nearby(this.player.z).map((it) => ({
          kind: it.kind,
          lane: it.lane,
          z: it.z,
          x: it.mesh.position.x,
          y: it.mesh.position.y,
          alive: it.alive,
        })),
      }),
    };
  }
}
