export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouseDX = 0;
    this.mouseDY = 0;
    this.firing = false;
    this.ads = false;
    this.usePressed = false;
    this.reloadPressed = false;
    this.jumpPressed = false;
    this.pausePressed = false;
    this.locked = false;
    this.touch = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
    this.move = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.bind();
  }

  bind() {
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
      if (e.code === "KeyE") this.usePressed = true;
      if (e.code === "KeyR") this.reloadPressed = true;
      if (e.code === "Space") {
        this.jumpPressed = true;
        e.preventDefault();
      }
      if (e.code === "Escape") this.pausePressed = true;
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
    window.addEventListener("mousedown", (e) => {
      if (e.button === 0) this.firing = true;
      if (e.button === 2) this.ads = true;
    });
    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) this.firing = false;
      if (e.button === 2) this.ads = false;
    });
    window.addEventListener("mousemove", (e) => {
      if (!this.locked) return;
      this.mouseDX += e.movementX;
      this.mouseDY += e.movementY;
    });
    window.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("pointerlockchange", () => {
      this.locked = document.pointerLockElement === this.canvas;
    });

    this.bindStick("stick-move", this.move);
    this.bindStick("stick-look", this.look, true);
    const fire = document.getElementById("btn-fire");
    const use = document.getElementById("btn-use");
    const reload = document.getElementById("btn-reload");
    const pause = document.getElementById("btn-pause");
    const hold = (el, on, off) => {
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        on();
      });
      el.addEventListener("pointerup", off);
      el.addEventListener("pointercancel", off);
      el.addEventListener("pointerleave", off);
    };
    hold(fire, () => { this.firing = true; }, () => { this.firing = false; });
    use.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.usePressed = true;
    });
    reload.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.reloadPressed = true;
    });
    pause.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.pausePressed = true;
    });
  }

  bindStick(id, target, look) {
    const el = document.getElementById(id);
    const knob = el.querySelector(".knob");
    let pid = null;
    const setKnob = (x, y) => {
      knob.style.transform = `translate(${x}px, ${y}px)`;
    };
    const reset = () => {
      pid = null;
      target.x = 0;
      target.y = 0;
      setKnob(0, 0);
    };
    el.addEventListener("pointerdown", (e) => {
      pid = e.pointerId;
      el.setPointerCapture(pid);
      this.dragStick(el, e, target, setKnob, look);
    });
    el.addEventListener("pointermove", (e) => {
      if (pid !== e.pointerId) return;
      this.dragStick(el, e, target, setKnob, look);
    });
    el.addEventListener("pointerup", reset);
    el.addEventListener("pointercancel", reset);
  }

  dragStick(el, e, target, setKnob) {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const max = 42;
    const len = Math.hypot(dx, dy) || 1;
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    target.x = dx / max;
    target.y = dy / max;
    setKnob(dx, dy);
  }

  requestLock() {
    if (this.touch) return;
    const req = this.canvas.requestPointerLock?.();
    if (req && typeof req.catch === "function") req.catch(() => {});
  }

  axis() {
    let x = this.move.x;
    let y = this.move.y;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) y -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) y += 1;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  consumeLook() {
    const dx = this.mouseDX + this.look.x * 18;
    const dy = this.mouseDY + this.look.y * 14;
    this.mouseDX = 0;
    this.mouseDY = 0;
    return { dx, dy };
  }

  consumeUse() {
    const v = this.usePressed;
    this.usePressed = false;
    return v;
  }

  consumeReload() {
    const v = this.reloadPressed;
    this.reloadPressed = false;
    return v;
  }

  consumeJump() {
    const v = this.jumpPressed;
    this.jumpPressed = false;
    return v;
  }

  consumePause() {
    const v = this.pausePressed;
    this.pausePressed = false;
    return v;
  }

  sprint() {
    return this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
  }

  crouch() {
    return this.keys.has("KeyC") || this.keys.has("ControlLeft");
  }
}
