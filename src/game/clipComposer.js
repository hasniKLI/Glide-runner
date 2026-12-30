export class ClipComposer {
  constructor(sourceCanvas) {
    this.source = sourceCanvas;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.meta = { distance: 0, score: 0, coins: 0, link: '' };
    this.resize();
  }

  resize() {
    const w = this.source.width || window.innerWidth;
    const h = this.source.height || window.innerHeight;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  setMeta(meta) {
    this.meta = { ...this.meta, ...meta };
  }

  draw() {
    this.resize();
    const { ctx, canvas, source, meta } = this;
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

    const pad = Math.round(canvas.width * 0.04);
    ctx.fillStyle = 'rgba(7, 11, 22, 0.62)';
    ctx.fillRect(0, 0, canvas.width, Math.round(canvas.height * 0.11));
    ctx.fillStyle = '#f4feff';
    ctx.font = `800 ${Math.round(canvas.width * 0.045)}px Trebuchet MS, sans-serif`;
    ctx.fillText('GLIDE RUNNER', pad, Math.round(canvas.height * 0.055));
    ctx.font = `700 ${Math.round(canvas.width * 0.038)}px Trebuchet MS, sans-serif`;
    ctx.fillStyle = '#ffd56a';
    ctx.fillText(`${Math.floor(meta.distance)} m`, pad, Math.round(canvas.height * 0.095));
    ctx.fillStyle = '#7af0ff';
    ctx.fillText(`${Math.floor(meta.score)} pts`, pad + canvas.width * 0.28, Math.round(canvas.height * 0.095));
    ctx.fillStyle = '#ffd6f6';
    ctx.fillText(`${meta.coins} pièces`, pad + canvas.width * 0.55, Math.round(canvas.height * 0.095));

    ctx.fillStyle = 'rgba(7, 11, 22, 0.7)';
    ctx.fillRect(0, canvas.height - Math.round(canvas.height * 0.07), canvas.width, Math.round(canvas.height * 0.07));
    ctx.fillStyle = '#eef7ff';
    ctx.font = `700 ${Math.round(canvas.width * 0.032)}px Trebuchet MS, sans-serif`;
    const link = meta.link || 'Défie-moi sur Glide Runner';
    ctx.fillText(link, pad, canvas.height - Math.round(canvas.height * 0.028));
  }
}
