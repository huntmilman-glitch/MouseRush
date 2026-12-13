const W = 700,
  H = 700,
  R = 12,
  E = 11;
const clamp = (value, limit) => Math.max(R, Math.min(limit - R, value));
const speeds = [100, 170, 260, 300, 350, 400];
const populations = [12, 24, 40, 64, 100];
// Continuous collision test for two moving circles, in normalized segment time.
function impact(rx, ry, dx, dy, radius = R + E) {
  const c = rx * rx + ry * ry - radius * radius;
  if (c <= 0) return 0;
  const a = dx * dx + dy * dy,
    b = rx * dx + ry * dy;
  if (!a || b >= 0) return Infinity;
  const d = b * b - a * c;
  if (d < 0) return Infinity;
  const t = c / (-b + Math.sqrt(d));
  return t <= 1 ? t : Infinity;
}
function createEngine() {
  const records = Array(recordCount).fill(0);
  let mode = 1,
    density = 0,
    state = 0,
    x = W / 2,
    y = H / 2;
  let balls = [],
    now = 0,
    started = 0,
    elapsed = 0,
    rng = 1,
    side = 0;
  const key = () => mode * populations.length + density;
  const population = () => populations[density];
  function random() {
    rng ^= rng << 13;
    rng ^= rng >>> 17;
    rng ^= rng << 5;
    return (rng >>> 0) / 4294967296;
  }
  function spawn() {
    const t = random(),
      s = side++ % 4;
    const [bx, by] = [
      [-E, t * H],
      [t * W, -E],
      [W + E, t * H],
      [t * W, H + E],
    ][s];
    const dx = W * (0.12 + random() * 0.76) - bx,
      dy = H * (0.12 + random() * 0.76) - by;
    const v = speeds[mode] / Math.hypot(dx, dy);
    balls.push({ x: bx, y: by, vx: dx * v, vy: dy * v });
  }
  function seedField() {
    // Bound the random placement loop; a deterministic grid is a fallback.
    function add(bx, by) {
      if (
        (bx - x) ** 2 + (by - y) ** 2 < 95 ** 2 ||
        balls.some((b) => (b.x - bx) ** 2 + (b.y - by) ** 2 < 24 ** 2)
      )
        return;
      const a = random() * Math.PI * 2,
        v = speeds[mode];
      balls.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v });
    }
    for (let i = 0; i < 20000 && balls.length < population(); i++)
      add(E + random() * (W - 2 * E), E + random() * (H - 2 * E));
    for (let by = E; by < H - E && balls.length < population(); by += 25)
      for (let bx = E; bx < W - E && balls.length < population(); bx += 25)
        add(bx, by);
    while (balls.length < population()) spawn();
  }
  function finish(reason) {
    if (state !== 1) return;
    state = reason;
    records[key()] = Math.max(records[key()], elapsed);
  }
  function advance(end, tx, ty) {
    if (state !== 1) return;
    const dt = Math.max(0, end - now),
      px = clamp(tx, W) - x,
      py = clamp(ty, H) - y;
    let f = Infinity;
    for (const b of balls)
      f = Math.min(
        f,
        impact(
          b.x - x,
          b.y - y,
          (b.vx * dt) / 1000 - px,
          (b.vy * dt) / 1000 - py,
        ),
      );
    const t = Math.min(1, f);
    for (const b of balls) {
      b.x += (b.vx * dt * t) / 1000;
      b.y += (b.vy * dt * t) / 1000;
    }
    x = clamp(x + px * t, W);
    y = clamp(y + py * t, H);
    now += dt * t;
    elapsed = (now - started) / 1000;
    if (f !== Infinity) {
      finish(2);
      return;
    }
    // Compact in place to preserve spawn order between pointer samples.
    let kept = 0;
    for (const ball of balls) {
      if (
        ball.x >= -12 &&
        ball.x <= W + 12 &&
        ball.y >= -12 &&
        ball.y <= H + 12
      )
        balls[kept++] = ball;
    }
    balls.length = kept;
    while (balls.length < population()) spawn();
  }
  return {
    reset(m, d) {
      mode = m;
      density = d;
      state = 0;
      elapsed = 0;
      balls = [];
    },
    start(px, py, t, seed) {
      x = clamp(px, W);
      y = clamp(py, H);
      state = 1;
      now = started = t;
      elapsed = 0;
      rng = seed >>> 0 || 1;
      side = Math.floor(random() * 4);
      balls = [];
      seedField();
      advance(t, x, y);
    },
    tick(t) {
      advance(t, x, y);
    },
    pointer(px, py, t) {
      advance(t, px, py);
    },
    stop(reason, t) {
      advance(t, x, y);
      finish(reason);
    },
    status: () => state,
    elapsed: () => elapsed,
    best: () => Math.max(records[key()], elapsed),
    record: (i) => records[i] || 0,
    setRecord(i, v) {
      if (i >= 0 && i < recordCount && Number.isFinite(v) && v >= 0)
        records[i] = v;
    },
    playerX: () => x,
    playerY: () => y,
    balls: () => balls,
  };
}

const recordCount = speeds.length * populations.length;
export { W, H, R, E, speeds, populations, createEngine, recordCount };
