export class Input {
  constructor(target) {
    this.target = target;
    this.queue = [];
    this.touch = null;
    this.minSwipe = 28;
    this.bind();
  }

  bind() {
    const el = this.target;
    el.addEventListener('pointerdown', (e) => this.onDown(e), { passive: false });
    el.addEventListener('pointerup', (e) => this.onUp(e), { passive: false });
    el.addEventListener('pointercancel', () => {
      this.touch = null;
    });
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  onDown(e) {
    if (e.target.closest && e.target.closest('button, .panel, .interactive')) return;
    e.preventDefault();
    this.touch = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  }

  onUp(e) {
    if (!this.touch) return;
    e.preventDefault();
    const dx = e.clientX - this.touch.x;
    const dy = e.clientY - this.touch.y;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    this.touch = null;
    if (Math.max(adx, ady) < this.minSwipe) return;
    if (adx > ady) this.queue.push(dx > 0 ? 'right' : 'left');
    else this.queue.push(dy < 0 ? 'up' : 'down');
  }

  onKey(e) {
    const map = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
      KeyA: 'left',
      KeyD: 'right',
      KeyW: 'up',
      KeyS: 'down',
    };
    const action = map[e.code];
    if (!action) return;
    e.preventDefault();
    this.queue.push(action);
  }

  consume() {
    const q = this.queue;
    this.queue = [];
    return q;
  }
}
