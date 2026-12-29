export function readChallenge() {
  const params = new URLSearchParams(window.location.search);
  const score = Number(params.get('defi') || params.get('challenge') || 0);
  if (!Number.isFinite(score) || score <= 0) return null;
  const from = (params.get('de') || 'Un pote').slice(0, 24);
  return { score: Math.floor(score), from };
}

export function challengeUrl(score) {
  const url = new URL(window.location.href);
  url.searchParams.set('defi', String(Math.floor(score)));
  url.searchParams.set('de', 'Un pote');
  return url.toString();
}

export async function shareChallenge(score) {
  const meters = Math.floor(score);
  const url = challengeUrl(meters);
  const text = `Je t'ai défié sur Glide Runner : bats ${meters} m !`;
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

export async function shareClip(blob, filename) {
  const file = new File([blob], filename, { type: blob.type || 'video/webm' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Glide Runner', text: 'Mon run Glide Runner' });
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
