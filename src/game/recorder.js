function pickMime() {
  const types = [
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  if (typeof MediaRecorder === 'undefined') return '';
  return types.find((t) => MediaRecorder.isTypeSupported(t)) || '';
}

export class ClipRecorder {
  constructor(canvas) {
    this.canvas = canvas;
    this.supported = false;
    this.recorder = null;
    this.header = null;
    this.chunks = [];
    this.startedAt = 0;
    this.mime = '';
    this.lastBlob = null;
    this.keepMs = 11000;
    this.audioTracks = [];
  }

  detect() {
    this.mime = pickMime();
    this.supported = Boolean(
      this.mime && this.canvas && typeof this.canvas.captureStream === 'function'
    );
    return this.supported;
  }

  start(audioTracks = []) {
    this.lastBlob = null;
    this.audioTracks = audioTracks;
    if (!this.detect()) return false;
    try {
      const stream = this.canvas.captureStream(30);
      for (const track of audioTracks) {
        if (track) stream.addTrack(track);
      }
      this.header = null;
      this.chunks = [];
      this.recorder = new MediaRecorder(stream, { mimeType: this.mime, videoBitsPerSecond: 2_800_000 });
      this.recorder.ondataavailable = (e) => {
        if (!e.data || !e.data.size) return;
        if (!this.header) this.header = e.data;
        else this.chunks.push({ t: performance.now(), blob: e.data });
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
    const cutoff = performance.now() - this.keepMs;
    while (this.chunks.length > 1 && this.chunks[0].t < cutoff) this.chunks.shift();
  }

  async stop() {
    if (!this.recorder) return this.lastBlob;
    const rec = this.recorder;
    this.recorder = null;
    const blob = await new Promise((resolve) => {
      const finish = () => {
        const parts = [];
        if (this.header) parts.push(this.header);
        for (const chunk of this.chunks) parts.push(chunk.blob);
        resolve(parts.length ? new Blob(parts, { type: this.mime }) : null);
      };
      rec.onstop = finish;
      try {
        rec.stop();
      } catch {
        finish();
      }
      setTimeout(finish, 800);
    });
    this.lastBlob = blob;
    return blob;
  }
}
