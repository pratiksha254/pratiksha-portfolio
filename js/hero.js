
/* Interactive hero character — desktop cursor + mobile touch interaction */
(() => {
  const H = SITE.HERO;
  const cv = document.getElementById("heroCanvas");

  if (!cv || !H) return;

  const ctx = cv.getContext("2d", { alpha: false });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none)").matches;

  const CFG = {
    reach: 0.9,
    deadZone: 0.02,
    trackTime: 0.06,
    returnTime: 0.35,
    maxSpeed: 60
  };

  const sheet = new Image();

  let cw, ch;
  let target = 0;
  let pos = 0;
  let vel = 0;
  let inside = false;
  let running = false;
  let last = 0;
  let lf = NaN;
  let touching = false;

  const interactionArea = cv.parentElement;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const damp = (cur, to, v, st, dt, ms) => {
    st = Math.max(1e-4, st);

    const o = 2 / st;
    const x = o * dt;
    const k = 1 / (1 + x + .48 * x * x + .235 * x * x * x);

    const mc = ms * st;
    const c = clamp(cur - to, -mc, mc);
    const t = (v + o * c) * dt;

    let nv = (v - o * t) * k;
    let out = cur - c + (c + t) * k;

    if ((to - cur > 0) === (out > to)) {
      out = to;
      nv = 0;
    }

    return [out, nv];
  };

  const frameOf = p =>
    p < 0
      ? H.idle - Math.abs(p) * H.idle
      : H.idle + p * (H.frames - 1 - H.idle);

  function resize() {
    const r = cv.getBoundingClientRect();
    const s = Math.min(
      window.devicePixelRatio || 1,
      2,
      H.h / Math.max(1, r.height)
    );

    cw = Math.max(1, Math.round(r.width * s));
    ch = Math.max(1, Math.round(r.height * s));

    cv.width = cw;
    cv.height = ch;

    lf = NaN;
    draw(true);
  }

  function draw(force) {
    const f = clamp(frameOf(pos), 0, H.frames - 1);

    if (!force && Math.abs(f - lf) < 1e-4) return;

    lf = f;

    const a = Math.floor(f);
    const b = Math.min(a + 1, H.frames - 1);
    const t = f - a;

    ctx.globalAlpha = 1;

    ctx.drawImage(
      sheet,
      a * H.w, 0, H.w, H.h,
      0, 0, cw, ch
    );

    if (t > .002 && b !== a) {
      ctx.globalAlpha = t;

      ctx.drawImage(
        sheet,
        b * H.w, 0, H.w, H.h,
        0, 0, cw, ch
      );

      ctx.globalAlpha = 1;
    }
  }

  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016);
    last = now;

    [pos, vel] = damp(
      pos,
      target,
      vel,
      inside ? CFG.trackTime : CFG.returnTime,
      dt,
      CFG.maxSpeed
    );

    draw();

    if (
      Math.abs(pos - target) < 4e-4 &&
      Math.abs(vel) < 4e-3
    ) {
      pos = target;
      vel = 0;
      draw();
      running = false;
      return;
    }

    requestAnimationFrame(tick);
  }

  const wake = () => {
    if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(tick);
    }
  };

  // Desktop: follow cursor across the viewport.
  function followDesktop(x) {
    const half = innerWidth / 2;

    let d = (x - half) / (half * CFG.reach);
    const s = Math.sign(d);

    d = Math.abs(d);
    d = d < CFG.deadZone
      ? 0
      : (d - CFG.deadZone) / (1 - CFG.deadZone);

    target = clamp(s * d, -1, 1);
    inside = true;

    wake();
  }

  // Mobile: follow the finger relative to the hero area.
  function followTouch(x) {
    const r = interactionArea.getBoundingClientRect();
    const half = r.width / 2;

    if (half <= 0) return;

    let d = (x - (r.left + half)) / (half * CFG.reach);
    const s = Math.sign(d);

    d = Math.abs(d);
    d = d < CFG.deadZone
      ? 0
      : (d - CFG.deadZone) / (1 - CFG.deadZone);

    target = clamp(s * d, -1, 1);
    inside = true;

    wake();
  }

  const release = () => {
    touching = false;
    inside = false;
    target = 0;
    wake();
  };

  sheet.decoding = "async";
  sheet.src = H.sprite;

  sheet.decode().then(() => {
    resize();

    new ResizeObserver(resize).observe(cv);

    interactionArea.classList.add("ready");

    if (reduce) return;

    if (touch) {
      // Keep vertical page scrolling natural.
      interactionArea.style.touchAction = "pan-y";

      interactionArea.addEventListener("pointerdown", e => {
        if (e.pointerType === "mouse") return;

        touching = true;
        followTouch(e.clientX);
      }, { passive: true });

      interactionArea.addEventListener("pointermove", e => {
        if (!touching || e.pointerType === "mouse") return;

        followTouch(e.clientX);
      }, { passive: true });

      interactionArea.addEventListener("pointerup", release);
      interactionArea.addEventListener("pointercancel", release);
      interactionArea.addEventListener("lostpointercapture", release);

    } else {
      // Preserve existing desktop cursor interaction.
      addEventListener("pointermove", e => {
        if (e.pointerType === "touch") return;
        followDesktop(e.clientX);
      }, { passive: true });

      document.documentElement.addEventListener("mouseleave", release);
      addEventListener("blur", release);

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) release();
      });
    }

  }).catch(() => {
    interactionArea.classList.add("ready");
  });

})();
