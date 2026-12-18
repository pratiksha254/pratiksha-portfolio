/* Interactive hero character — the supplied canvas/sprite engine (cursor -> frame interpolation), unchanged in logic. */
(() => {
  const H = SITE.HERO, cv = document.getElementById("heroCanvas"), ctx = cv.getContext("2d", { alpha: false });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(hover: none)").matches;
  const CFG = { reach: .9, deadZone: .02, trackTime: .06, returnTime: .35, maxSpeed: 60 };
  const sheet = new Image(); let cw, ch, target = 0, pos = 0, vel = 0, inside = false, running = false, last = 0, lf = NaN;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const damp = (cur, to, v, st, dt, ms) => {
    st = Math.max(1e-4, st); const o = 2 / st, x = o * dt, k = 1 / (1 + x + .48 * x * x + .235 * x * x * x);
    const mc = ms * st, c = clamp(cur - to, -mc, mc), t = (v + o * c) * dt;
    let nv = (v - o * t) * k, out = cur - c + (c + t) * k;
    if ((to - cur > 0) === (out > to)) { out = to; nv = 0; } return [out, nv];
  };
  const frameOf = (p) => p < 0 ? H.idle - Math.abs(p) * H.idle : H.idle + p * (H.frames - 1 - H.idle);
  function resize() {
    const r = cv.getBoundingClientRect(), s = Math.min(window.devicePixelRatio || 1, 2, H.h / Math.max(1, r.height));
    cw = Math.max(1, Math.round(r.width * s)); ch = Math.max(1, Math.round(r.height * s));
    cv.width = cw; cv.height = ch; lf = NaN; draw(true);
  }
  function draw(force) {
    const f = clamp(frameOf(pos), 0, H.frames - 1);
    if (!force && Math.abs(f - lf) < 1e-4) return; lf = f;
    const a = Math.floor(f), b = Math.min(a + 1, H.frames - 1), t = f - a;
    ctx.globalAlpha = 1; ctx.drawImage(sheet, a * H.w, 0, H.w, H.h, 0, 0, cw, ch);
    if (t > .002 && b !== a) { ctx.globalAlpha = t; ctx.drawImage(sheet, b * H.w, 0, H.w, H.h, 0, 0, cw, ch); ctx.globalAlpha = 1; }
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    [pos, vel] = damp(pos, target, vel, inside ? CFG.trackTime : CFG.returnTime, dt, CFG.maxSpeed); draw();
    if (Math.abs(pos - target) < 4e-4 && Math.abs(vel) < 4e-3) { pos = target; vel = 0; draw(); running = false; return; }
    requestAnimationFrame(tick);
  }
  const wake = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
  function follow(x) {
    const half = innerWidth / 2; let d = (x - half) / (half * CFG.reach); const s = Math.sign(d); d = Math.abs(d);
    d = d < CFG.deadZone ? 0 : (d - CFG.deadZone) / (1 - CFG.deadZone);
    target = clamp(s * d, -1, 1); inside = true; wake();
  }
  const release = () => { inside = false; target = 0; wake(); };
  sheet.decoding = "async"; sheet.src = H.sprite;
  sheet.decode().then(() => {
    resize(); new ResizeObserver(resize).observe(cv); cv.parentElement.classList.add("ready");
    if (reduce || touch) return; // static idle pose, no cursor tracking
    addEventListener("pointermove", (e) => follow(e.clientX), { passive: true });
    document.documentElement.addEventListener("mouseleave", release);
    addEventListener("blur", release);
    document.addEventListener("visibilitychange", () => document.hidden && release());
  }).catch(() => cv.parentElement.classList.add("ready"));
})();
