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
      score: root.querySelector('#hud-score'),
      boost: root.querySelector('#boost-bar'),
      boostFill: root.querySelector('#boost-fill'),
      snow: root.querySelector('#snow-bar'),
      snowFill: root.querySelector('#snow-fill'),
      warn: root.querySelector('#avalanche-warn'),
      meter: root.querySelector('#avalanche-meter'),
      meterFill: root.querySelector('#avalanche-fill'),
      meterGap: root.querySelector('#avalanche-gap'),
      snowCount: root.querySelector('#snow-count'),
      planche: root.querySelector('#planche-chip'),
      hint: root.querySelector('#hint'),
      toast: root.querySelector('#toast'),
      best: root.querySelector('#title-best'),
      challenge: root.querySelector('#challenge-banner'),
      overScore: root.querySelector('#over-score'),
      overKicker: root.querySelector('#over-kicker'),
      overDist: root.querySelector('#over-dist'),
      overCoins: root.querySelector('#over-coins'),
      overBest: root.querySelector('#over-best'),
      clipNote: root.querySelector('#clip-note'),
      swatches: root.querySelector('#swatches'),
      hats: root.querySelector('#hats'),
    };
    this.renderSkinPickers();
  }

  template() {
    return `
      <section id="screen-title" class="screen">
        <h1 class="logo">GLIDE<span>RUNNER</span></h1>
        <p class="tagline">Saison Hiver · Fuite néon</p>
        <p id="challenge-banner" class="challenge-banner" hidden></p>
        <div class="howto">
          <span>← → voies</span>
          <span>↑ sauter</span>
          <span>↓ rouler</span>
        </div>
        <button class="btn" id="btn-play">JOUER</button>
        <button class="btn secondary" id="btn-skins">SKINS</button>
        <p class="best" id="title-best">Meilleur : 0</p>
      </section>
      <section id="screen-skins" class="screen hidden">
        <div class="panel interactive">
          <h2>SKINS</h2>
          <div class="swatches" id="swatches"></div>
          <div class="hats" id="hats"></div>
          <button class="btn" id="btn-skins-back">RETOUR</button>
        </div>
      </section>
      <div id="hud" class="hud hidden">
        <div class="hud-card"><span class="label">Distance</span><span class="value" id="hud-dist">0 m</span></div>
        <div class="hud-card"><span class="label">Score</span><span class="value" id="hud-score">0</span></div>
        <div class="hud-card"><span class="label">Pièces</span><span class="value" id="hud-coins">0</span></div>
      </div>
      <div id="boost-bar" class="boost-bar hidden"><span id="boost-fill"></span></div>
      <div id="snow-bar" class="snowball-bar hidden"><span id="snow-fill"></span></div>
      <div id="snow-count" class="snow-count hidden">3</div>
      <div id="avalanche-meter" class="avalanche-meter hidden">
        <span class="label">Avalanche</span>
        <div class="meter-track"><span id="avalanche-fill"></span></div>
        <span id="avalanche-gap">16 m</span>
      </div>
      <div id="planche-chip" class="planche-chip hidden">Planche néon</div>
      <div id="avalanche-warn" class="hint hidden">AVALANCHE PROCHE !</div>
      <p id="hint" class="hint hidden"></p>
      <div id="toast" class="toast hidden"></div>
      <section id="screen-over" class="screen hidden">
        <div class="panel interactive">
          <h2>L'AVALANCHE T'A EU</h2>
          <p class="over-kicker" id="over-kicker">Nouveau record ? Défie tes potes.</p>
          <div class="score-xl" id="over-score">0</div>
          <div class="row"><span>Distance</span><strong id="over-dist">0 m</strong></div>
          <div class="row"><span>Pièces</span><strong id="over-coins">0</strong></div>
          <div class="row"><span>Meilleur</span><strong id="over-best">0</strong></div>
          <button class="btn magenta" id="btn-share">DÉFIE TES POTES</button>
          <button class="btn" id="btn-retry">REJOUER</button>
          <button class="btn secondary" id="btn-clip">SAUVER LE CLIP</button>
          <button class="btn secondary" id="btn-menu">MENU</button>
          <p class="clip-note" id="clip-note"></p>
        </div>
      </section>
    `;
  }

  renderSkinPickers() {
    this.els.swatches.innerHTML = SKINS.map(
      (s) => `<button class="swatch" data-color="${s.id}" title="${s.name}" style="background:#${s.color.toString(16).padStart(6, '0')}"></button>`
    ).join('');
    this.els.hats.innerHTML = HATS.map((h) => `<button class="hat" data-hat="${h.id}">${h.name}</button>`).join('');
  }

  show(name) {
    this.els.title.classList.toggle('hidden', name !== 'title');
    this.els.skins.classList.toggle('hidden', name !== 'skins');
    this.els.over.classList.toggle('hidden', name !== 'over');
    this.els.hud.classList.toggle('hidden', name !== 'play');
    this.els.meter.classList.toggle('hidden', name !== 'play');
    if (name !== 'play') {
      this.els.snowCount.classList.add('hidden');
      this.els.planche.classList.add('hidden');
    }
  }

  setBest(n) {
    this.els.best.textContent = `Meilleur : ${n}`;
  }

  setChallenge(challenge) {
    if (!challenge) {
      this.els.challenge.hidden = true;
      return;
    }
    this.els.challenge.hidden = false;
    this.els.challenge.textContent = `${challenge.from} t'a défié : bats ${challenge.score} m !`;
  }

  setSkinSelection(skin) {
    this.els.swatches.querySelectorAll('.swatch').forEach((el) => {
      el.classList.toggle('selected', el.dataset.color === skin.color);
    });
    this.els.hats.querySelectorAll('.hat').forEach((el) => {
      el.classList.toggle('selected', el.dataset.hat === skin.hat);
    });
  }

  updateHud(player, coins, score) {
    this.els.dist.textContent = `${Math.floor(player.distance)} m`;
    this.els.coins.textContent = String(coins);
    this.els.score.textContent = String(Math.floor(score));
    const boosting = player.boostT > 0;
    this.els.boost.classList.toggle('hidden', !boosting);
    if (boosting) this.els.boostFill.style.transform = `scaleX(${player.boostT / 7.2})`;
    const rolling = player.mode === 'snowball';
    this.els.snow.classList.toggle('hidden', !rolling);
    this.els.snowCount.classList.toggle('hidden', !rolling);
    if (rolling) {
      this.els.snowFill.style.transform = `scaleX(${Math.max(0, player.snowballT / 3)})`;
      this.els.snowCount.textContent = String(Math.max(1, Math.ceil(player.snowballT)));
    }
    this.els.planche.classList.toggle('hidden', !player.planche);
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

  showGameOver({ score, distance, coins, best, clipSupported, clipReady }) {
    this.els.overScore.textContent = String(Math.floor(score));
    this.els.overKicker.textContent =
      Math.floor(score) >= best ? 'Record battu ! Envoie le défi.' : 'Battu par l’avalanche. Prends ta revanche.';
    this.els.overDist.textContent = `${Math.floor(distance)} m`;
    this.els.overCoins.textContent = String(coins);
    this.els.overBest.textContent = String(best);
    const clipBtn = this.root.querySelector('#btn-clip');
    clipBtn.disabled = !clipReady;
    this.els.clipNote.textContent = clipSupported
      ? clipReady
        ? 'Clip des dernières secondes prêt à sauver / partager.'
        : 'Clip indisponible pour cette partie.'
      : 'Enregistrement de clip non supporté sur ce navigateur.';
    this.show('over');
  }
}
