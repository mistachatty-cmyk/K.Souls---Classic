/** Grid-based army sim. Each frame is a few straight passes over typed arrays. */
const CELL = 12;
export interface SwarmState {
  w: number; h: number; cols: number; rows: number; cap: number; n: number;
  x: Float32Array; y: Float32Array; team: Uint8Array;
  count: [number, number];
  dens: [Uint32Array, Uint32Array];
  flow: [Float32Array, Float32Array];
  dist: Int16Array; queue: Int32Array;
  flash: { x: number; y: number; r: number; t: number }[];
  tick: number;
}

export function createSwarm(w: number, h: number, dots: number): SwarmState {
  const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL), cells = cols * rows, cap = dots * 2;
  const s: SwarmState = {
    w, h, cols, rows, cap, n: 0, x: new Float32Array(cap), y: new Float32Array(cap), team: new Uint8Array(cap),
    count: [0, 0], dens: [new Uint32Array(cells), new Uint32Array(cells)], flow: [new Float32Array(cells * 2), new Float32Array(cells * 2)],
    dist: new Int16Array(cells), queue: new Int32Array(cells), flash: [], tick: 0,
  };
  reinforce(s, 0, dots / 2); reinforce(s, 1, dots / 2);
  return s;
}

export function reinforce(s: SwarmState, team: 0 | 1, amount: number) {
  const tall = s.h > s.w;
  for (let i = 0; i < amount && s.n < s.cap; i++) {
    const along = Math.random(), depth = Math.random() * 0.28;
    const d = team === 0 ? depth : 1 - depth;
    s.x[s.n] = (tall ? along : d) * (s.w - 2) + 1;
    s.y[s.n] = (tall ? d : along) * (s.h - 2) + 1;
    s.team[s.n] = team; s.n++; s.count[team]++;
  }
}

/** For each cell, the step toward the nearest enemy (breadth-first from every enemy cell at once). */
function buildFlow(s: SwarmState, team: 0 | 1) {
  const { cols, rows, dist, queue } = s, enemy = s.dens[1 - team], flow = s.flow[team];
  let head = 0, tail = 0;
  dist.fill(-1);
  for (let i = 0; i < enemy.length; i++) if (enemy[i]) { dist[i] = 0; queue[tail++] = i; }
  while (head < tail) {
    const c = queue[head++], cx = c % cols, cy = (c / cols) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
      const k = y * cols + x;
      if (dist[k] === -1) { dist[k] = dist[c] + 1; queue[tail++] = k; }
    }
  }
  // Average every downhill neighbour, so no direction is favoured.
  for (let c = 0; c < dist.length; c++) {
    let fx = 0, fy = 0;
    const cx = c % cols, cy = (c / cols) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x >= 0 && y >= 0 && x < cols && y < rows && dist[y * cols + x] < dist[c]) { fx += dx; fy += dy; }
    }
    const len = Math.hypot(fx, fy) || 1;
    flow[c * 2] = fx / len; flow[c * 2 + 1] = fy / len;
  }
}

function remove(s: SwarmState, i: number) {
  s.count[s.team[i]]--;
  const last = --s.n;
  s.x[i] = s.x[last]; s.y[i] = s.y[last]; s.team[i] = s.team[last];
}

export function strike(s: SwarmState, x: number, y: number, r: number) {
  for (let i = s.n - 1; i >= 0; i--) if ((s.x[i] - x) ** 2 + (s.y[i] - y) ** 2 < r * r) remove(s, i);
  s.flash.push({ x, y, r, t: 250 });
}

export function stepSwarm(s: SwarmState, dt: number) {
  const { cols, rows, x, y, team, w, h } = s;
  const [a, b] = s.dens;
  a.fill(0); b.fill(0);
  for (let i = 0; i < s.n; i++) (team[i] ? b : a)[((y[i] / CELL) | 0) * cols + ((x[i] / CELL) | 0)]++;
  if (s.tick++ % 8 === 0) { buildFlow(s, 0); buildFlow(s, 1); }
  const speed = dt * 0.035, deadly = dt * 0.0011;
  // Room per cell before fighters start spreading out.
  const roomy = Math.max(6, (s.cap / (cols * rows)) * 1.6);
  for (let i = s.n - 1; i >= 0; i--) {
    const t = team[i] as 0 | 1;
    const cx = (x[i] / CELL) | 0, cy = (y[i] / CELL) | 0, c = cy * cols + cx;
    const own = s.dens[t][c], foe = s.dens[1 - t][c];
    if (foe && Math.random() < (deadly * foe) / (own + foe)) { remove(s, i); continue; }
    let vx = foe ? 0 : s.flow[t][c * 2], vy = foe ? 0 : s.flow[t][c * 2 + 1];
    if (own > roomy) {
      // Push away from the crowd instead of colliding with each neighbour.
      const d = s.dens[t];
      // The edge counts as crowded, so nobody piles up along the walls.
      const wall = own * 1.5;
      const l = cx > 0 ? d[c - 1] : wall, r = cx < cols - 1 ? d[c + 1] : wall, u = cy > 0 ? d[c - cols] : wall, dn = cy < rows - 1 ? d[c + cols] : wall;
      vx += (l - r) / own; vy += (u - dn) / own;
    }
    const nx = x[i] + (vx + Math.random() * 1.4 - 0.7) * speed, ny = y[i] + (vy + Math.random() * 1.4 - 0.7) * speed;
    x[i] = nx < 0 ? 0 : nx > w - 1.01 ? w - 1.01 : nx;
    y[i] = ny < 0 ? 0 : ny > h - 1.01 ? h - 1.01 : ny;
  }
  for (const f of s.flash) f.t -= dt;
  s.flash = s.flash.filter((f) => f.t > 0);
}

export function renderSwarm(s: SwarmState, img: ImageData) {
  const px = new Uint32Array(img.data.buffer), w = s.w;
  px.fill(0xff07030a);
  const red = 0xff5555ff, blue = 0xffff9a55, big = s.cap < 50000;
  for (let i = 0; i < s.n; i++) {
    const k = (s.y[i] | 0) * w + (s.x[i] | 0), color = s.team[i] ? blue : red;
    px[k] = color;
    if (big && k + w + 1 < px.length) { px[k + 1] = color; px[k + w] = color; px[k + w + 1] = color; }
  }
  for (const f of s.flash) {
    for (let a = 0; a < 90; a++) {
      const fx = (f.x + Math.cos((a / 90) * 6.283) * f.r) | 0, fy = (f.y + Math.sin((a / 90) * 6.283) * f.r) | 0;
      if (fx >= 0 && fy >= 0 && fx < w && fy < s.h) px[fy * w + fx] = 0xff66d7ff;
    }
  }
}
