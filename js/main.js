import {
  W,
  H,
  R,
  E,
  speeds,
  populations,
  createEngine,
  recordCount,
} from "./engine.js";
import { createSound } from "./audio.js";
function init() {
  const $ = (id) => document.getElementById(id);
  const canvas = $("game"),
    ctx = canvas.getContext("2d", { alpha: false }),
    stage = $("stage"),
    overlay = $("overlay");
  if (!ctx) {
    $("status").classList.remove("sr-only");
    $("status").textContent = "Canvas is unavailable.";
    $("start").disabled = true;
    return;
  }
  const engine = createEngine();
  const recordKey = "mouse-dodge-v5",
    soundKey = "mouse-dash-sound";
  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }
  let mode = 1,
    density = 0,
    sound = read(soundKey, false) === true;
  let rect,
    lastInput = -Infinity,
    lastX = NaN,
    lastY = NaN;
  let previous = 0,
    frameId = 0;
  const soundEngine = createSound(() => {
    sound = false;
    write(soundKey, false);
    soundUI();
    $("status").textContent = "Sound is unavailable in this browser.";
  });
  const records = read(recordKey, []);
  if (Array.isArray(records))
    records
      .slice(0, recordCount)
      .forEach((v, i) =>
        engine.setRecord(i, typeof v === "string" ? Number(v) : v),
      );
  function save() {
    write(
      recordKey,
      Array.from({ length: recordCount }, (_, i) => engine.record(i)),
    );
  }
  function soundUI() {
    $("sound").setAttribute("aria-pressed", String(sound));
    $("sound").title = sound ? "Mute sound" : "Enable sound";
    $("sound-on").toggleAttribute("hidden", !sound);
    $("sound-off").toggleAttribute("hidden", sound);
  }
  const about = $("about");
  $("info").addEventListener("click", () => {
    if (about.open) return;
    if (engine.status() === 1) stop(4);
    about.showModal();
  });
  $("close-info").addEventListener("click", () => about.close());
  about.addEventListener("close", () =>
    $("info").focus({ preventScroll: true }),
  );
  $("sound").addEventListener("click", () => {
    sound = !sound;
    write(soundKey, sound);
    soundUI();
    void soundEngine.setEnabled(sound);
  });
  // A native cursor cannot be constrained by the browser. At a wall, draw the
  // clamped player in Canvas; inside the safe area, keep the native cursor.
  function useNative() {
    return lastX >= R && lastX <= W - R && lastY >= R && lastY <= H - R;
  }
  function circle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function draw() {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    for (const b of engine.balls()) circle(b.x, b.y, E, "#aaa");
    if (engine.status() !== 0 && (engine.status() !== 1 || !useNative()))
      circle(engine.playerX(), engine.playerY(), R, "#111");
  }
  function cursor() {
    if (!rect || !useNative()) {
      stage.style.setProperty("--game-cursor", "none");
      return;
    }
    const r = (R * rect.width) / W,
      hot = Math.ceil(r) + 1,
      size = hot * 2 + 1;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${hot}" cy="${hot}" r="${r}" fill="#111"/></svg>`;
    stage.style.setProperty(
      "--game-cursor",
      `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${hot} ${hot}, none`,
    );
  }
  function size() {
    rect = canvas.getBoundingClientRect();
    const d = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(rect.width * d));
    canvas.height = Math.max(1, Math.round(rect.height * d));
    cursor();
    draw();
  }
  function pos(e) {
    return [
      ((e.clientX - rect.left) * W) / rect.width,
      ((e.clientY - rect.top) * H) / rect.height,
    ];
  }
  function time(e) {
    const t = e.timeStamp,
      n = performance.now();
    return Number.isFinite(t) && Math.abs(t - n) < 60000 ? Math.min(t, n) : n;
  }
  function text(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }
  function stats() {
    text($("score"), engine.elapsed().toFixed(2));
    text($("best"), engine.best().toFixed(2));
    let visible = 0;
    for (const b of engine.balls())
      if (b.x >= 0 && b.x <= W && b.y >= 0 && b.y <= H) visible++;
    text($("count"), String(visible));
  }
  function update() {
    const s = engine.status();
    stats();
    if (s === previous) return;
    if (s === 1) {
      overlay.hidden = true;
      stage.classList.add("play");
      $("status").textContent = "Game started.";
    } else if (s !== 0) {
      if (s === 2) soundEngine.play();
      save();
      stage.classList.remove("play");
      overlay.hidden = false;
      $("start").setAttribute("aria-label", "Try again");
      $("start").title = "Try again";
      $("status").textContent =
        ({ 2: "Collision", 4: "Attempt interrupted" }[s] || "Game over") +
        ". " +
        engine.elapsed().toFixed(2) +
        " s.";
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }
    previous = s;
  }
  function reset() {
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
    soundEngine.silence();
    engine.reset(mode, density);
    previous = 0;
    overlay.hidden = false;
    stage.classList.remove("play");
    $("start").setAttribute("aria-label", "Start game");
    $("start").title = "Start game";
    $("status").textContent = "Ready to play.";
    stats();
    draw();
  }
  function begin(x, y, t, mouse = true) {
    if (engine.status() === 1) return;
    soundEngine.silence();
    if (sound) void soundEngine.setEnabled(true);
    lastInput = t;
    if (mouse) {
      lastX = x;
      lastY = y;
    }
    const a = new Uint32Array(1);
    if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(a);
    else a[0] = Math.random() * 4294967296;
    previous = 0;
    engine.start(x, y, t, a[0]);
    cursor();
    update();
    draw();
    if (engine.status() === 1) frameId = requestAnimationFrame(frame);
  }
  function start(e) {
    if (
      e.pointerType !== "mouse" ||
      e.button !== 0 ||
      !e.isPrimary ||
      engine.status() === 1
    )
      return;
    rect = canvas.getBoundingClientRect();
    const [x, y] = pos(e);
    begin(x, y, time(e));
  }
  function stop(reason) {
    if (engine.status() !== 1) return;
    engine.stop(reason, performance.now());
    update();
    draw();
  }
  function input(e) {
    if (engine.status() !== 1 || e.pointerType !== "mouse" || !e.isPrimary)
      return;
    rect = canvas.getBoundingClientRect();
    const wasNative = useNative();
    const samples = e.getCoalescedEvents?.();
    const count = samples?.length ?? 0;
    for (let i = 0; i <= count; i++) {
      const sample = i === count ? e : samples[i];
      const t = time(sample),
        [x, y] = pos(sample);
      if (t < lastInput || (t === lastInput && x === lastX && y === lastY))
        continue;
      lastInput = t;
      lastX = x;
      lastY = y;
      engine.pointer(x, y, t);
      if (engine.status() !== 1) break;
    }
    if (wasNative !== useNative()) cursor();
    if (engine.status() !== 1) {
      update();
      draw();
    } else if (!useNative() || wasNative !== useNative()) draw();
  }
  canvas.addEventListener("pointerdown", start);
  // Track movement outside the field so the player slides along its walls.
  window.addEventListener("pointermove", input, {
    passive: true,
    capture: true,
  });
  if ("onpointerrawupdate" in window)
    window.addEventListener("pointerrawupdate", input, {
      passive: true,
      capture: true,
    });
  canvas.addEventListener("pointerleave", input, { passive: true });
  $("start").addEventListener("pointerdown", start);
  $("start").addEventListener("click", (event) => {
    if (event.detail === 0) {
      lastX = lastY = NaN;
      begin(W / 2, H / 2, performance.now(), false);
    }
  });
  window.addEventListener("blur", () => stop(4));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop(4);
  });
  function controls(id, values, selected, apply, label) {
    const parent = $(id);
    values.forEach((value, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = String(value);
      b.title = label(value);
      b.setAttribute("aria-label", label(value));
      b.setAttribute("aria-pressed", String(i === selected));
      b.addEventListener("click", () => {
        if (engine.status() === 1) stop(4);
        apply(i);
        for (const other of parent.children)
          other.setAttribute("aria-pressed", String(other === b));
        reset();
      });
      parent.append(b);
    });
  }
  controls(
    "speeds",
    speeds,
    mode,
    (v) => (mode = v),
    (v) => `Speed: ${v} pixels per second`,
  );
  controls(
    "densities",
    populations,
    density,
    (v) => (density = v),
    (v) => `${v} balls`,
  );
  function frame(t) {
    frameId = 0;
    if (engine.status() !== 1) return;
    engine.tick(t);
    update();
    draw();
    if (engine.status() === 1) frameId = requestAnimationFrame(frame);
  }
  soundUI();
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(stage);
  else window.addEventListener("resize", size);
  size();
  reset();
}
init();
