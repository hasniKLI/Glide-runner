import { HATS, SKINS, STORAGE_KEYS } from './constants.js';

export function loadBest() {
  const n = Number(localStorage.getItem(STORAGE_KEYS.best) || 0);
  return Number.isFinite(n) ? n : 0;
}

export function saveBest(score) {
  const best = Math.max(loadBest(), Math.floor(score));
  localStorage.setItem(STORAGE_KEYS.best, String(best));
  return best;
}

export function loadSkin() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.skin) || '{}');
    const color = SKINS.some((s) => s.id === raw.color) ? raw.color : SKINS[0].id;
    const hat = HATS.some((h) => h.id === raw.hat) ? raw.hat : 'none';
    return { color, hat };
  } catch {
    return { color: SKINS[0].id, hat: 'none' };
  }
}

export function saveSkin(skin) {
  localStorage.setItem(STORAGE_KEYS.skin, JSON.stringify(skin));
}

export function tutorialSeen() {
  return localStorage.getItem(STORAGE_KEYS.tutorial) === '1';
}

export function markTutorialSeen() {
  localStorage.setItem(STORAGE_KEYS.tutorial, '1');
}

export function loadPseudo() {
  return (localStorage.getItem(STORAGE_KEYS.pseudo) || '').trim().slice(0, 18);
}

export function savePseudo(name) {
  const clean = String(name || '')
    .trim()
    .slice(0, 18);
  if (clean) localStorage.setItem(STORAGE_KEYS.pseudo, clean);
  return clean;
}

export function loadMute() {
  return localStorage.getItem(STORAGE_KEYS.mute) === '1';
}

export function saveMute(muted) {
  localStorage.setItem(STORAGE_KEYS.mute, muted ? '1' : '0');
}
