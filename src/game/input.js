export class Input {
  constructor(target) {
    this.target = target;
    this.queue = [];
    this.touch = null;
    this.minSwipe = 24;
    this.bufferMs = 120;
    this.bind();
  }

  bind() {
    const el = this.target;
    el.addEventListener('pointerdown', (e) => this.onDown(e), { passive: false });
    el.addEventListener('pointermove', (e) => this.onMove(e), { passive: false });
    el.addEventListener('pointerup', (e) => this.onUp(e), { passive: false });
    el.addEventListener('pointercancel', () => {
      this.touch = null;
    });
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  onDown(e) {
    if (e.target.closest && e.target.closest('button, .panel, .interactive, input, a')) return;
    e.preventDefault();
    this.touch = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, fired: false };
  }

  swipeAction(dx, dy) {
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    if (Math.max(adx, ady) < this.minSwipe) return null;
    if (adx > ady) return dx > 0 ? 'right' : 'left';
    return dy < 0 ? 'up' : 'down';
  }

  push(action) {
    if (!action) return;
    this.queue.push({ action, t: performance.now() });
    try {
      navigator.vibrate?.(10);
    } catch {
      /* haptics optional */
    }
  }

  onMove(e) {
    if (!this.touch || this.touch.fired) return;
    const action = this.swipeAction(e.clientX - this.touch.x, e.clientY - this.touch.y);
    if (!action) return;
    e.preventDefault();
    this.touch.fired = true;
    this.push(action);
  }

  onUp(e) {
    if (!this.touch) return;
    e.preventDefault();
    if (!this.touch.fired) {
      this.push(this.swipeAction(e.clientX - this.touch.x, e.clientY - this.touch.y));
    }
    this.touch = null;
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
    this.push(action);
  }

  consume() {
    const now = performance.now();
    const ready = this.queue.filter((item) => now - item.t <= this.bufferMs + 280).map((item) => item.action);
    this.queue = [];
    return ready;
  }
}
