import { HATS, SKINS } from '../game/constants.js';

export class UI {
  constructor(root) {
    this.root = root;
    this.root.innerHTML = this.template();
    this.els = {
      title: root.querySelector('#screen-title'),
      skins: root.querySelector('#screen-skins'),
      over: root.querySelector('#screen-over'),
      hud: root.querySelector('#hud'),
      dist: root.querySelector('#hud-dist'),
      coins: root.querySelector('#hud-coins'),
      boost: root.querySelector('#boost-bar'),
      boostFill: root.querySelector('#boost-fill'),
      snow: root.querySelector('#snow-bar'),
      snowFill: root.querySelector('#snow-fill'),
      warn: root.querySelector('#avalanche-warn'),
      meter: root.querySelector('#avalanche-meter'),
      meterFill: root.querySelector('#avalanche-fill'),
      meterGap: root.querySelector('#avalanche-gap'),
      snowCount: root.querySelector('#snow-count'),
      snowHint: root.querySelector('#snow-hint'),
      planche: root.querySelector('#planche-chip'),
      hint: root.querySelector('#hint'),
      toast: root.querySelector('#toast'),
      best: root.querySelector('#title-best'),
      challenge: root.querySelector('#challenge-banner'),
      hudGoal: root.querySelector('#hud-goal'),
      overScore: root.querySelector('#over-score'),
      overKicker: root.querySelector('#over-kicker'),
      overCause: root.querySelector('#over-cause'),
      overChallenge: root.querySelector('#over-challenge'),
      overDist: root.querySelector('#over-dist'),
      overCoins: root.querySelector('#over-coins'),
      overBest: root.querySelector('#over-best'),
      clipNote: root.querySelector('#clip-note'),
      clipPreview: root.querySelector('#clip-preview'),
      engulf: root.querySelector('#engulf'),
      flash: root.querySelector('#hit-flash'),
      tutorial: root.querySelector('#tutorial'),
      tutorialText: root.querySelector('#tutorial-text'),
      tutorialHand: root.querySelector('#tutorial-hand'),
      pause: root.querySelector('#pause-overlay'),
      skinName: root.querySelector('#skin-name'),
      pseudo: root.querySelector('#pseudo-input'),
      swatches: root.querySelector('#swatches'),
      hats: root.querySelector('#hats'),
    };
    this.renderSkinPickers();
  }

  template() {
    return `
      <section id="screen-title" class="screen">
        <h1 class="logo">GLIDE<span>RUNNER</span></h1>
        <p class="tagline">Fuis l'avalanche !</p>
        <p id="challenge-banner" class="challenge-banner" hidden></p>
        <label class="pseudo-label">Ton pseudo
          <input id="pseudo-input" class="interactive" maxlength="18" placeholder="Un pote" />
        </label>
        <div class="howto">
          <span>Gauche / droite</span>
          <span>Haut : sauter</span>
          <span>Bas : rouler</span>
        </div>
        <button class="btn" id="btn-play">JOUER</button>
        <button class="btn secondary" id="btn-skins">SKINS</button>
        <button class="linkish interactive" id="btn-howto">Comment jouer</button>
        <p class="best" id="title-best">Meilleur : 0</p>
      </section>
      <section id="screen-skins" class="screen skins-screen hidden">
        <div class="sheet interactive">
          <h2>SKINS</h2>
          <p id="skin-name" class="skin-name">Givre</p>
          <div class="swatches" id="swatches"></div>
          <div class="hats" id="hats"></div>
          <button class="btn" id="btn-skins-back">RETOUR</button>
        </div>
      </section>
      <div id="hud" class="hud hidden">
        <div class="hud-card"><span class="label">Distance</span><span class="value" id="hud-dist">0 m</span></div>
        <div class="hud-card"><span class="label">Pièces</span><span class="value" id="hud-coins">0</span></div>
        <div class="hud-tools">
          <button class="icon-btn interactive" id="btn-mute" aria-label="Son">♪</button>
          <button class="icon-btn interactive" id="btn-pause" aria-label="Pause">II</button>
        </div>
      </div>
      <div id="hud-goal" class="hud-goal hidden"></div>
      <div id="boost-bar" class="boost-bar hidden"><span class="bar-label">MOTONEIGE</span><span id="boost-fill"></span></div>
      <div id="snow-bar" class="snowball-bar hidden"><span class="bar-label">BOULE</span><span id="snow-fill"></span></div>
      <div id="snow-count" class="snow-count hidden">3</div>
      <div id="snow-hint" class="snow-hint hidden">Glisse ↑ pour sortir !</div>
      <div id="avalanche-meter" class="avalanche-meter hidden">
        <span class="label">Avalanche</span>
        <div class="meter-track"><span id="avalanche-fill"></span></div>
        <span id="avalanche-gap">16 m</span>
      </div>
      <div id="planche-chip" class="planche-chip hidden">Planche néon</div>
      <div id="avalanche-warn" class="hint hidden">AVALANCHE PROCHE !</div>
      <p id="hint" class="hint hidden"></p>
      <div id="toast" class="toast hidden"></div>
      <div id="engulf" class="engulf hidden">Englouti par l'avalanche !</div>
      <div id="hit-flash" class="hit-flash hidden"></div>
      <div id="tutorial" class="tutorial hidden">
        <p id="tutorial-text">Glisse à gauche ou à droite</p>
        <div id="tutorial-hand" class="tutorial-hand">☝</div>
      </div>
      <div id="pause-overlay" class="pause-overlay hidden">
        <div class="panel interactive">
          <h2>PAUSE</h2>
          <button class="btn" id="btn-resume">REPRENDRE</button>
          <button class="btn secondary" id="btn-pause-menu">MENU</button>
        </div>
      </div>
      <section id="screen-over" class="screen hidden">
        <div class="panel interactive over-panel">
          <h2>L'AVALANCHE T'A EU</h2>
          <p class="over-cause" id="over-cause">Crash</p>
          <p class="over-kicker" id="over-kicker">Nouveau record ? Défie tes potes.</p>
          <p class="over-challenge" id="over-challenge" hidden></p>
          <div class="score-xl" id="over-score">0</div>
          <div class="row"><span>Distance</span><strong id="over-dist">0 m</strong></div>
          <div class="row"><span>Pièces</span><strong id="over-coins">0</strong></div>
          <div class="row"><span>Meilleur</span><strong id="over-best">0</strong></div>
          <video id="clip-preview" class="clip-preview hidden" playsinline muted loop></video>
          <div class="share-row">
            <button class="btn magenta" id="btn-share">DÉFIE TES POTES</button>
            <button class="btn secondary" id="btn-clip">PARTAGER LE CLIP</button>
          </div>
          <button class="btn" id="btn-retry">REJOUER</button>
          <button class="btn secondary" id="btn-menu">MENU</button>
          <p class="clip-note" id="clip-note"></p>
        </div>
      </section>
    `;
  }

  renderSkinPickers() {
    this.els.swatches.innerHTML = SKINS.map(
      (s) =>
        `<button class="swatch" data-color="${s.id}" title="${s.name}" style="background:#${s.color.toString(16).padStart(6, '0')}"></button>`
    ).join('');
    this.els.hats.innerHTML = HATS.map(
      (h) => `<button class="hat" data-hat="${h.id}"><span class="hat-thumb">${hatGlyph(h.id)}</span>${h.name}</button>`
    ).join('');
  }

  show(name) {
    this.els.title.classList.toggle('hidden', name !== 'title');
    this.els.skins.classList.toggle('hidden', name !== 'skins');
    this.els.over.classList.toggle('hidden', name !== 'over');
    this.els.hud.classList.toggle('hidden', name !== 'play');
    this.els.meter.classList.toggle('hidden', name !== 'play');
    if (name !== 'play') {
      this.els.snowCount.classList.add('hidden');
      this.els.snowHint.classList.add('hidden');
      this.els.planche.classList.add('hidden');
      this.els.hudGoal.classList.add('hidden');
      this.els.tutorial.classList.add('hidden');
      this.els.engulf.classList.add('hidden');
    }
  }

  setBest(n) {
    this.els.best.textContent = `Meilleur : ${n}`;
  }

  setPseudo(name) {
    this.els.pseudo.value = name || '';
  }

  setChallenge(challenge) {
    this.challenge = challenge;
    if (!challenge) {
      this.els.challenge.hidden = true;
      this.els.hudGoal.classList.add('hidden');
      return;
    }
    this.els.challenge.hidden = false;
    this.els.challenge.textContent = `${challenge.from} t'a défié : bats ${challenge.meters} m !`;
  }

  setHudGoal(challenge, playing) {
    if (!challenge || !playing) {
      this.els.hudGoal.classList.add('hidden');
      return;
    }
    this.els.hudGoal.classList.remove('hidden');
    this.els.hudGoal.textContent = `Défi : ${challenge.meters} m`;
  }

  setSkinSelection(skin) {
    this.els.swatches.querySelectorAll('.swatch').forEach((el) => {
      el.classList.toggle('selected', el.dataset.color === skin.color);
    });
    this.els.hats.querySelectorAll('.hat').forEach((el) => {
      el.classList.toggle('selected', el.dataset.hat === skin.hat);
    });
    const found = SKINS.find((s) => s.id === skin.color);
    this.els.skinName.textContent = found ? found.name : 'Givre';
  }

  updateHud(player, coins) {
    this.els.dist.textContent = `${Math.floor(player.distance)} m`;
    this.els.coins.textContent = String(coins);
    const boosting = player.boostT > 0;
    this.els.boost.classList.toggle('hidden', !boosting);
    if (boosting) this.els.boostFill.style.transform = `scaleX(${player.boostT / 7.2})`;
    const rolling = player.mode === 'snowball';
    this.els.snow.classList.toggle('hidden', !rolling);
    this.els.snowCount.classList.toggle('hidden', !rolling);
    this.els.snowHint.classList.toggle('hidden', !rolling);
    this.els.snowCount.classList.toggle('urgent', rolling && player.snowballT <= 1);
    if (rolling) {
      this.els.snowFill.style.transform = `scaleX(${Math.max(0, player.snowballT / 3)})`;
      this.els.snowCount.textContent = String(Math.max(1, Math.ceil(player.snowballT)));
    }
    this.els.planche.classList.toggle('hidden', !player.planche);
  }

  placeSnowball(x, y) {
    this.els.snowCount.style.left = `${x}px`;
    this.els.snowCount.style.top = `${y}px`;
    this.els.snowHint.style.left = `${x}px`;
    this.els.snowHint.style.top = `${y + 42}px`;
  }

  setAvalancheMeter(closeness, gap) {
    const playing = !this.els.hud.classList.contains('hidden');
    this.els.meter.classList.toggle('hidden', !playing);
    if (!playing) return;
    this.els.meterFill.style.transform = `scaleX(${Math.max(0.08, closeness)})`;
    this.els.meterGap.textContent = `${Math.max(0, gap).toFixed(0)} m`;
    this.els.warn.classList.toggle('hidden', gap > 8);
  }

  setHint(text) {
    this.els.hint.classList.toggle('hidden', !text);
    this.els.hint.textContent = text || '';
  }

  toast(text, ms = 1400) {
    this.els.toast.textContent = text;
    this.els.toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.els.toast.classList.add('hidden'), ms);
  }

  flash() {
    this.els.flash.classList.remove('hidden');
    clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => this.els.flash.classList.add('hidden'), 180);
  }

  showEngulf(on) {
    this.els.engulf.classList.toggle('hidden', !on);
    if (on) this.els.warn.classList.add('hidden');
  }

  showTutorial(text, dir) {
    this.els.tutorial.classList.remove('hidden');
    this.els.tutorialText.textContent = text;
    this.els.tutorialHand.dataset.dir = dir || 'side';
  }

  hideTutorial() {
    this.els.tutorial.classList.add('hidden');
  }

  showPause(on) {
    this.els.pause.classList.toggle('hidden', !on);
  }

  setMuted(muted) {
    this.root.querySelector('#btn-mute').textContent = muted ? '∅' : '♪';
  }

  setClipPreview(blob) {
    const video = this.els.clipPreview;
    if (video.src) URL.revokeObjectURL(video.src);
    if (!blob) {
      video.classList.add('hidden');
      video.removeAttribute('src');
      return;
    }
    video.src = URL.createObjectURL(blob);
    video.classList.remove('hidden');
    video.play().catch(() => {});
  }

  showGameOver({
    score,
    distance,
    coins,
    best,
    clipSupported,
    clipReady,
    cause,
    challenge,
    newRecord,
    clipBlob,
  }) {
    this.els.overScore.textContent = String(Math.floor(score));
    this.els.overCause.textContent = cause || "L'avalanche t'a rattrapé";
    this.els.overKicker.textContent = newRecord ? 'NOUVEAU RECORD !' : 'Battu par l’avalanche. Prends ta revanche.';
    if (challenge) {
      const beaten = Math.floor(distance) >= challenge.meters;
      const missing = Math.max(0, challenge.meters - Math.floor(distance));
      this.els.overChallenge.hidden = false;
      this.els.overChallenge.textContent = beaten ? 'Défi battu !' : `Il te manque ${missing} m`;
      this.root.querySelector('#btn-share').textContent = 'DÉFIE-LE À TON TOUR';
    } else {
      this.els.overChallenge.hidden = true;
      this.root.querySelector('#btn-share').textContent = 'DÉFIE TES POTES';
    }
    this.els.overDist.textContent = `${Math.floor(distance)} m`;
    this.els.overCoins.textContent = String(coins);
    this.els.overBest.textContent = String(best);
    const clipBtn = this.root.querySelector('#btn-clip');
    clipBtn.disabled = !clipReady;
    this.setClipPreview(clipReady ? clipBlob : null);
    this.els.clipNote.textContent = clipSupported
      ? clipReady
        ? 'Aperçu des dernières secondes, prêt à partager.'
        : 'Clip indisponible pour cette partie.'
      : 'Enregistrement de clip non supporté sur ce navigateur.';
    this.show('over');
  }
}

function hatGlyph(id) {
  if (id === 'bonnet') return '●';
  if (id === 'casque') return '◉';
  if (id === 'pompom') return '❄';
  return '○';
}
