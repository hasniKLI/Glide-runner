import { loadPseudo } from './storage.js';

export function readChallenge() {
  const params = new URLSearchParams(window.location.search);
  const meters = Number(params.get('defi') || params.get('challenge') || 0);
  if (!Number.isFinite(meters) || meters <= 0) return null;
  const from = (params.get('de') || 'Un pote').slice(0, 24);
  return { meters: Math.floor(meters), from };
}

export function challengeUrl(meters, from = loadPseudo() || 'Un pote') {
  const url = new URL(window.location.href);
  url.searchParams.set('defi', String(Math.floor(meters)));
  url.searchParams.set('de', from);
  return url.toString();
}

export async function shareChallenge(meters, from = loadPseudo() || 'Un pote') {
  const dist = Math.floor(meters);
  const url = challengeUrl(dist, from);
  const text = `${from} te défie sur Glide Runner : bats ${dist} m !`;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Glide Runner', text, url });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    return 'copied';
  } catch {
    window.prompt('Copie ce lien de défi :', url);
    return 'prompt';
  }
}

export async function shareClip(blob, filename, meters) {
  const from = loadPseudo() || 'Un pote';
  const url = challengeUrl(meters || 0, from);
  const text = `Mon run Glide Runner. Défie-moi : bats ${Math.floor(meters || 0)} m ! ${url}`;
  const file = new File([blob], filename, { type: blob.type || 'video/mp4' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Glide Runner', text, url });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  return 'downloaded';
}
