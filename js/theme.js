/* Cinematic day/night: a feathered "ink" mask spreads from the toggle (View Transitions + @property),
   with a glowing expanding-circle fallback for browsers without them. */
(() => {
  const d = document.documentElement, btn = document.getElementById("themeBtn");
  const rm = matchMedia("(prefers-reduced-motion: reduce)");
  let busy = false;
  const set = (t) => {
    d.dataset.theme = t;
    try { localStorage.setItem("pb-theme", t); } catch (e) {}
    btn.setAttribute("aria-label", t === "dark" ? "Switch to day mode" : "Switch to night mode");
  };
  set(d.dataset.theme || "light");
  btn.addEventListener("click", async () => {
    if (busy) return;
    const to = d.dataset.theme === "dark" ? "light" : "dark";
    if (rm.matches) return set(to);
    busy = true;
    const b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), D = 1000, FEATHER = 180;
    const easing = "cubic-bezier(.6,.05,.2,1)";
    if (document.startViewTransition && window.CSS && CSS.registerProperty !== undefined) {
      d.style.setProperty("--x", x + "px"); d.style.setProperty("--y", y + "px");
      const vt = document.startViewTransition(() => set(to));
      try {
        await vt.ready;
        d.animate({ "--r": ["0px", R + FEATHER + "px"] }, { duration: D, easing, pseudoElement: "::view-transition-new(root)" });
      } catch (e) {}
      await vt.finished.catch(() => {});
      return (busy = false);
    }
    const ink = document.createElement("div");
    ink.className = "ink"; ink.dataset.to = to;
    Object.assign(ink.style, { left: x - R + "px", top: y - R + "px", width: 2 * R + "px", height: 2 * R + "px" });
    document.body.append(ink);
    await ink.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: D, easing, fill: "forwards" }).finished;
    set(to);
    await ink.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" }).finished;
    ink.remove(); busy = false;
  });
})();
