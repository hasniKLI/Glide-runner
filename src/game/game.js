import * as THREE from 'three';
import { LANES, PHYS } from './constants.js';
import { GameAudio } from './audio.js';
import { Input } from './input.js';
import { Player } from './player.js';
import { World } from './world.js';
import { Avalanche } from './avalanche.js';
import { ClipRecorder } from './recorder.js';
import { ClipComposer } from './clipComposer.js';
import { challengeUrl, readChallenge, shareChallenge, shareClip } from './share.js';
import {
  loadBest,
  loadMute,
  loadPseudo,
  loadSkin,
  markTutorialSeen,
  saveBest,
  saveMute,
  savePseudo,
  saveSkin,
  tutorialSeen,
} from './storage.js';
import { getSeason } from '../seasons/index.js';
import { Fx } from './fx.js';

const TUTORIAL_STEPS = [
  { text: 'Glisse à gauche ou à droite pour changer de voie', dir: 'side', need: ['left', 'right'] },
  { text: 'Glisse vers le haut pour sauter', dir: 'up', need: ['up'] },
  { text: 'Glisse vers le bas pour passer sous la branche', dir: 'down', need: ['down'] },
  { text: 'Glisse ↑ avant 3 s pour sortir de la boule !', dir: 'up', need: ['up'] },
];

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ui = ui;
    this.season = getSeason('winter');
    this.skin = loadSkin();
    this.best = loadBest();
    this.muted = loadMute();
    this.pseudo = loadPseudo();
    this.challenge = readChallenge();
    this.state = 'title';
    this.coins = 0;
    this.clock = new THREE.Clock();
    this.audio = new GameAudio();
    this.audio.setMuted(this.muted);
    this.input = new Input(canvas);
    this.composer = new ClipComposer(canvas);
    this.recorder = new ClipRecorder(this.composer.canvas);
    this.clipBlob = null;
    this.hintT = 0;
    this.shake = 0;
    this.paused = false;
    this.tutorial = null;
    this.deathCause = '';
    this.seenHints = { fence: false, branch: false };
    this.lastScore = 0;
    this.lastDistance = 0;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: window.devicePixelRatio < 2,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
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
    this.fx = new Fx(this.scene);
    this.world.reset();

    this.ui.setBest(this.best);
    this.ui.setSkinSelection(this.skin);
    this.ui.setPseudo(this.pseudo);
    this.ui.setMuted(this.muted);
    this.ui.setChallenge(this.challenge);
    this.bindUi();
    this.onResize();
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('orientationchange', () => this.onResize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'play') this.setPaused(true);
    });

    this.exposeDebug();
    this.loop();
  }

  persistPseudo() {
    const value = this.ui.els.pseudo.value;
    this.pseudo = savePseudo(value) || this.pseudo;
  }

  bindUi() {
    const root = this.ui.root;
    root.querySelector('#btn-play').addEventListener('click', () => {
      this.persistPseudo();
      if (!tutorialSeen()) this.startTutorial();
      else this.startRun();
    });
    root.querySelector('#btn-howto').addEventListener('click', () => {
      this.persistPseudo();
      this.startTutorial();
    });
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
    root.querySelector('#btn-pause-menu').addEventListener('click', () => this.toTitle());
    root.querySelector('#btn-pause').addEventListener('click', () => this.setPaused(true));
    root.querySelector('#btn-resume').addEventListener('click', () => this.setPaused(false));
    root.querySelector('#btn-mute').addEventListener('click', () => {
      this.muted = !this.muted;
      saveMute(this.muted);
      this.audio.setMuted(this.muted);
      this.ui.setMuted(this.muted);
    });
    root.querySelector('#btn-share').addEventListener('click', async () => {
      this.persistPseudo();
      const result = await shareChallenge(this.lastDistance || 0, this.pseudo || 'Un pote');
      if (result === 'copied') this.ui.toast('Lien copié !');
    });
    root.querySelector('#btn-clip').addEventListener('click', async () => {
      if (!this.clipBlob) return;
      const ext = this.clipBlob.type.includes('mp4') ? 'mp4' : 'webm';
      await shareClip(this.clipBlob, `glide-runner-clip.${ext}`, this.lastDistance || 0);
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

  setPaused(on) {
    if (this.state !== 'play' && on) return;
    this.paused = on;
    this.ui.showPause(on);
    if (!on) this.clock.getDelta();
  }

  beginRun({ tutorial = false } = {}) {
    this.audio.unlock();
    this.coins = 0;
    this.player.reset();
    this.world.reset();
    this.avalanche.reset();
    this.clipBlob = null;
    this.crashT = 0;
    this.paused = false;
    this.deathCause = '';
    this.seenHints = { fence: false, branch: false };
    this.ui.showPause(false);
    this.ui.showEngulf(false);
    this.composer.setMeta({
      distance: 0,
      score: 0,
      coins: 0,
      link: `Défie-moi : ${challengeUrl(0, this.pseudo || 'Un pote')}`,
    });
    this.recorder.start(this.audio.captureTracks());
    this.state = 'play';
    this.ui.show('play');
    this.ui.setHudGoal(this.challenge, true);
    this.tutorial = tutorial ? { step: 0, branch: null } : null;
    if (tutorial) {
      this.showTutorialStep();
      this.ui.setHint('');
    } else {
      this.ui.hideTutorial();
      this.ui.setHint('');
    }
  }

  startRun() {
    this.beginRun({ tutorial: false });
  }

  startTutorial() {
    this.beginRun({ tutorial: true });
  }

  showTutorialStep() {
    const step = TUTORIAL_STEPS[this.tutorial.step];
    this.ui.showTutorial(step.text, step.dir);
    if (this.tutorial.step === 2 && !this.tutorial.branch) {
      this.tutorial.branch = this.world.spawnAhead('branch', this.player.lane, this.player.z + 16);
    }
  }

  advanceTutorial(action) {
    if (!this.tutorial) return;
    const step = TUTORIAL_STEPS[this.tutorial.step];
    if (!step.need.includes(action)) return;
    if (this.tutorial.step === 3 && this.player.mode === 'snowball') return;
    this.tutorial.step += 1;
    if (this.tutorial.step >= TUTORIAL_STEPS.length) {
      this.tutorial = null;
      this.ui.hideTutorial();
      markTutorialSeen();
      this.ui.toast('C’est parti !');
      return;
    }
    this.showTutorialStep();
  }

  toTitle() {
    this.state = 'title';
    this.paused = false;
    this.tutorial = null;
    this.ui.show('title');
    this.ui.setHint('');
    this.ui.hideTutorial();
    this.ui.showPause(false);
    this.ui.showEngulf(false);
    this.ui.setChallenge(this.challenge);
    this.player.reset();
    this.world.reset();
    this.avalanche.reset();
  }

  score() {
    return this.player.distance + this.coins;
  }

  buzz(pattern) {
    try {
      navigator.vibrate?.(pattern);
    } catch {
      /* haptics optional */
    }
  }

  resolveHit(kind) {
    const p = this.player;
    const result = kind === 'crash' ? p.crash(this.audio) : p.stumble(this.audio);
    if (result === 'ignore') return;
    this.ui.flash();
    this.fx.burst(p.x, p.y + 1, p.z, 0xffffff, 20);
    if (result === 'planche') {
      this.avalanche.onStumble();
      this.shake = 0.4;
      this.ui.toast('Planche néon ! Seconde chance');
      this.buzz([20, 30, 20]);
      return;
    }
    if (result === 'crash') {
      this.deathCause = p.stumbleChainT > 0 ? 'Deuxième choc : l’avalanche t’a eu' : 'Crash contre un obstacle';
      this.avalanche.onCrash();
      this.shake = 0.9;
      this.crashT = PHYS.crashTime;
      this.crashUntil = performance.now() + PHYS.crashTime * 1000;
      this.ui.toast('Crash !');
      this.ui.showEngulf(true);
      this.buzz([40, 40, 80]);
      this.fx.burst(this.player.x, 1, this.player.z, 0xff4fd8, 24);
      return;
    }
    this.avalanche.onStumble();
    this.shake = 0.5;
    this.ui.toast(p.stumbleChainT > PHYS.stumbleWindow - 0.2 ? "Trébuche ! L'avalanche fond sur toi" : 'Encore un choc = fini');
    this.buzz(30);
  }

  hitsObstacle(item, p) {
    const dx = Math.abs(item.mesh.position.x - p.x);
    const pickup = item.kind === 'coin' || item.kind === 'boost' || item.kind === 'planche';
    if (pickup) return dx <= 1.15;
    const targetX = LANES[p.lane];
    const progress = 1 - Math.min(1, Math.abs(p.x - targetX) / 2.35);
    const committed = item.lane === p.lane && progress >= 0.5;
    return dx <= 0.95 || committed;
  }

  handleCollisions() {
    const p = this.player;
    if (p.mode === 'crash') return;
    p.groundY = this.world.rideHeight(p);
    p.onRamp = p.groundY > 0.2;

    for (const item of this.world.nearby(p.z)) {
      if (!this.hitsObstacle(item, p)) continue;

      if (item.kind === 'coin') {
        if (Math.abs(p.y + 0.85 - item.mesh.position.y) < 1.2) {
          item.alive = false;
          item.mesh.visible = false;
          this.coins += 1;
          this.audio.coin();
          this.buzz(12);
          this.fx.burst(p.x, p.y + 1, p.z, 0xffd56a, 12);
        }
        continue;
      }

      if (item.kind === 'boost') {
        item.alive = false;
        item.mesh.visible = false;
        p.startBoost(this.audio);
        this.ui.toast('MOTONEIGE !');
        this.buzz([18, 24, 18]);
        continue;
      }

      if (item.kind === 'planche') {
        item.alive = false;
        item.mesh.visible = false;
        p.planche = true;
        this.ui.toast('Planche néon prête');
        this.buzz(20);
        continue;
      }

      if (item.kind === 'ramp') {
        const local = p.z - item.z;
        const hittingFront = local > -0.4 && local < 1.1 && p.y < 0.7 && p.lane === item.lane;
        if (hittingFront && p.boostT <= 0) this.resolveHit('stumble');
        continue;
      }

      if (p.boostT > 0) {
        item.alive = false;
        item.mesh.visible = false;
        this.audio.smash();
        continue;
      }

      if (item.kind === 'fence' && !this.seenHints.fence) {
        this.seenHints.fence = true;
        this.ui.setHint('Barrière : glisse ↑ pour sauter');
        this.hintT = 2.4;
      }
      if (item.kind === 'branch' && !this.seenHints.branch) {
        this.seenHints.branch = true;
        this.ui.setHint('Branche : glisse ↓ pour rouler dessous');
        this.hintT = 2.4;
      }

      const jumpingClear =
        (item.kind === 'rock' && p.y > 0.85) ||
        (item.kind === 'fence' && p.y > 0.95) ||
        (item.kind === 'branch' && p.y > 1.35) ||
        (p.onRamp && p.y > 1.1);
      const rollingClear = item.kind === 'branch' && p.mode === 'snowball';
      if (jumpingClear || rollingClear) continue;

      const settled = Math.abs(p.x - LANES[p.lane]) < 0.42;
      const headOn = settled && item.lane === p.lane;
      item.alive = false;
      item.mesh.visible = false;

      if (this.tutorial) {
        this.resolveHit('stumble');
        continue;
      }

      if (item.kind === 'tree' && headOn) this.resolveHit('crash');
      else this.resolveHit('stumble');
    }
  }

  async endRun() {
    if (this.state !== 'play') return;
    this.state = 'over';
    this.player.alive = false;
    this.audio.over();
    this.audio.setRumble(0.0001);
    this.lastScore = this.score();
    this.lastDistance = this.player.distance;
    const previousBest = this.best;
    this.best = saveBest(this.lastScore);
    this.ui.setBest(this.best);
    this.clipBlob = await this.recorder.stop();
    this.ui.setHint('');
    this.ui.setAvalancheMeter(0, 99);
    this.ui.els.boost.classList.add('hidden');
    this.ui.els.snow.classList.add('hidden');
    this.ui.showEngulf(false);
    this.ui.showGameOver({
      score: this.lastScore,
      distance: this.player.distance,
      coins: this.coins,
      best: this.best,
      clipSupported: this.recorder.supported || Boolean(this.clipBlob),
      clipReady: Boolean(this.clipBlob && this.clipBlob.size > 0),
      clipBlob: this.clipBlob,
      cause: this.deathCause || "Englouti par l'avalanche !",
      challenge: this.challenge,
      newRecord: Math.floor(this.lastScore) > previousBest,
    });
  }

  projectAbovePlayer() {
    const v = this.player.mascot.position.clone();
    v.y += 2.15 + this.player.y;
    v.project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
    };
  }

  updateCamera(dt) {
    const p = this.player;
    if (this.state === 'play' || this.state === 'over') {
      const camX = THREE.MathUtils.lerp(this.camera.position.x, p.x * 0.4, 1 - Math.exp(-6 * dt));
      this.camera.position.set(camX, 5.05 + p.y * 0.22, p.z - 9.6);
      this.camera.lookAt(p.x, 1.25 + p.y * 0.28, p.z + 6.4);
    } else {
      const t = performance.now() / 1000;
      if (this.state === 'skins') {
        this.camera.position.set(Math.sin(t * 0.35) * 0.5, 2.35, -5.1);
        this.camera.lookAt(0, 0.05, 0.3);
      } else {
        this.camera.position.set(Math.sin(t * 0.25) * 1.8, 2.15, -5.4);
        this.camera.lookAt(0, 1.05, 0.4);
      }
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
    const rawDt = Math.min(0.05, this.clock.getDelta());
    if (this.paused) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    const dt = this.tutorial ? rawDt * 0.42 : rawDt;
    this.audio.tickMusic(rawDt, this.state === 'play' || this.state === 'title');

    if (this.state === 'play') {
      if (this.player.mode !== 'crash') {
        for (const action of this.input.consume()) {
          this.player.applyAction(action, this.audio);
          if (this.player.inverted) this.ui.toast('COMMANDES INVERSÉES !');
          if (this.tutorial) this.advanceTutorial(action);
        }
      } else {
        this.input.consume();
      }
      if (this.tutorial && this.tutorial.step === 3 && this.player.mode !== 'snowball' && this.player.snowballT === 0) {
        /* exit validated in advanceTutorial after jump from snowball */
      }
      this.player.update(dt, this.audio);
      if (this.tutorial && this.player.mode === 'explode') {
        this.player.mode = 'run';
        this.player.snowballT = 0;
        this.ui.toast('Trop tard, réessaie : glisse ↑');
        this.tutorial.step = 2;
        this.showTutorialStep();
      }
      if (this.player.mode === 'explode' && !this._explodeHandled) {
        this._explodeHandled = true;
        const lost = Math.min(this.coins, PHYS.coinLossOnBoom);
        this.coins -= lost;
        this.avalanche.onBoom();
        this.shake = 0.6;
        this.ui.toast(lost ? `Boum ! -${lost} pièces` : 'Boum !');
        this.buzz([30, 40, 50]);
      }
      if (this.player.mode !== 'explode') this._explodeHandled = false;

      this.world.update(this.player.z, dt);
      this.handleCollisions();
      const av = this.tutorial
        ? { caught: false, rumble: 0.1, gap: this.avalanche.gap, closeness: 0.15 }
        : this.avalanche.update(dt, this.player);
      if (this.tutorial) {
        this.avalanche.group.position.set(0, -0.4, this.player.z - 14);
      }
      this.audio.setRumble(0.08 + av.rumble * 0.4);
      if (this.player.mode === 'crash') {
        this.crashT -= dt;
        this.ui.showEngulf(true);
        if (performance.now() >= (this.crashUntil || 0)) this.endRun();
      } else if (av.caught) {
        this.deathCause = "Englouti par l'avalanche !";
        this.player.crash(this.audio);
        this.avalanche.onCrash();
        this.crashT = PHYS.crashTime;
        this.crashUntil = performance.now() + PHYS.crashTime * 1000;
        this.ui.toast("Englouti par l'avalanche !");
        this.ui.showEngulf(true);
      }
      this.ui.updateHud(this.player, this.coins);
      if (this.player.mode === 'snowball') {
        const pos = this.projectAbovePlayer();
        this.ui.placeSnowball(pos.x, pos.y);
      }
      this.ui.setAvalancheMeter(av.closeness, av.gap);
      this.ui.setHudGoal(this.challenge, true);
      if (this.hintT > 0) {
        this.hintT -= dt;
        if (this.hintT <= 0) this.ui.setHint('');
      }
      this.composer.setMeta({
        distance: this.player.distance,
        score: this.score(),
        coins: this.coins,
        link: `Défie-moi : ${challengeUrl(Math.floor(this.player.distance), this.pseudo || 'Un pote')}`,
      });
    } else {
      this.input.consume();
      this.world.update(0, dt);
      this.player.mascot.position.set(0, 0, 0);
      this.avalanche.group.position.set(0, 0, -16);
      this.audio.setRumble(this.state === 'title' ? 0.05 : 0.0001);
    }

    if (this.state === 'play') this.fx.update(dt, this.player, this.player.boostT > 0);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
    if (this.state === 'play' || this.state === 'over') this.composer.draw();
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.resize();
    const rotate = document.getElementById('rotate-hint');
    const landscapePhone = w > h && Math.min(w, h) < 540;
    rotate.hidden = !landscapePhone;
  }

  exposeDebug() {
    window.__GLIDE__ = {
      start: () => this.startRun(),
      tutorial: () => this.startTutorial(),
      action: (a) => this.player.applyAction(a, this.audio),
      boost: () => this.player.startBoost(this.audio),
      state: () => this.state,
      crash: () => this.resolveHit('crash'),
      stumble: () => this.resolveHit('stumble'),
      clip: () => this.clipBlob,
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
        tutorial: this.tutorial,
        paused: this.paused,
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
