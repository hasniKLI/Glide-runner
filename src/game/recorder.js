function pickMime() {
  const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
  if (typeof MediaRecorder === 'undefined') return '';
  return types.find((t) => MediaRecorder.isTypeSupported(t)) || '';
}

export class ClipRecorder {
  constructor(canvas) {
    this.canvas = canvas;
    this.supported = false;
    this.recorder = null;
    this.chunks = [];
    this.startedAt = 0;
    this.mime = '';
    this.lastBlob = null;
    this.keepMs = 8000;
  }

  detect() {
    this.mime = pickMime();
    this.supported = Boolean(
      this.mime && this.canvas && typeof this.canvas.captureStream === 'function'
    );
    return this.supported;
  }

  start() {
    this.lastBlob = null;
    if (!this.detect()) return false;
    try {
      const stream = this.canvas.captureStream(30);
      this.chunks = [];
      this.recorder = new MediaRecorder(stream, { mimeType: this.mime, videoBitsPerSecond: 2_500_000 });
      this.recorder.ondataavailable = (e) => {
        if (e.data && e.data.size) this.chunks.push({ t: performance.now(), blob: e.data });
        this.trim();
      };
      this.recorder.start(250);
      this.startedAt = performance.now();
      return true;
    } catch {
      this.supported = false;
      this.recorder = null;
      return false;
    }
  }

  trim() {
    const cutoff = performance.now() - this.keepMs - 400;
    while (this.chunks.length > 2 && this.chunks[0].t < cutoff) this.chunks.shift();
  }

  async stop() {
    if (!this.recorder) return this.lastBlob;
    const rec = this.recorder;
    this.recorder = null;
    const blob = await new Promise((resolve) => {
      rec.onstop = () => {
        const parts = this.chunks.map((c) => c.blob);
        resolve(parts.length ? new Blob(parts, { type: this.mime }) : null);
      };
      try {
        rec.stop();
      } catch {
        resolve(null);
      }
    });
    this.lastBlob = blob;
    return blob;
  }
}
