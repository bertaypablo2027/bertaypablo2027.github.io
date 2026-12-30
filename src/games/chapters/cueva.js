import { H, W, box, pixels } from '../size.js';

const X = 45;
const WIDTH = 22;
const GAP = 92;
export const TOTAL = 20; // rocas que hay que pasar

const DIVER = [
  '.......yy...',
  '......ykky..',
  '.ttdddsssd..',
  'ff.ddddddd..',
  'ff..dddd....',
  '.....d......',
];
const FISH = ['..ooo...o', '.okooo.oo', 'oooooooo.', '.ooooo.oo', '..ooo...o'];

export default {
  label: 'Buceo en la cueva',
  create(random = Math.random) {
    let gap = 120;
    const rocks = Array.from({ length: TOTAL }, (_, i) => {
      gap = Math.min(Math.max(gap + (random() - 0.5) * 90, 65), 175);
      return { x: 190 + i * 88, gap, hit: false, done: false };
    });
    const fish = Array.from({ length: 9 }, (_, i) => ({ x: 322 + i * 176, y: 60 + random() * 130, hit: false }));
    return { y: 120, vy: 0, started: false, time: 0, inv: 0, lives: 3, passed: 0, rocks, fish, points: 0, info: '♥♥♥', over: null };
  },
  press(g) {
    g.started = true;
    g.vy = -105;
  },
  update(g, dt) {
    if (!g.started) return; // flota hasta el primer toque
    g.time += dt;
    g.inv = Math.max(0, g.inv - dt);
    g.vy = Math.min(g.vy + 300 * dt, 150);
    g.y = Math.min(Math.max(g.y + g.vy * dt, 8), H - 20);
    const speed = 55 + g.passed * 1.2;
    const hurt = () => {
      if (g.inv > 0) return;
      g.lives -= 1;
      g.inv = 1.3;
    };
    g.rocks.forEach((r) => {
      r.x -= speed * dt;
      if (X + 8 > r.x && X - 8 < r.x + WIDTH && (g.y - 4 < r.gap - GAP / 2 || g.y + 4 > r.gap + GAP / 2)) {
        r.hit = true;
        hurt();
      }
      if (!r.done && r.x + WIDTH < X - 12) {
        r.done = true;
        g.passed += 1;
        if (!r.hit) g.points += 50;
      }
    });
    g.fish.forEach((f) => {
      f.x -= (speed + 14) * dt;
      const y = f.y + Math.sin(g.time * 3 + f.y) * 6;
      if (!f.hit && Math.abs(f.x - X) < 13 && Math.abs(y - g.y) < 9) {
        f.hit = true;
        hurt();
      }
    });
    g.info = '♥'.repeat(Math.max(g.lives, 0));
    if (g.lives <= 0) g.over = { won: false };
    else if (g.passed === TOTAL) g.over = { won: true };
  },
  draw(ctx, g) {
    box(ctx, '#1f6f8b', 0, 0, W, H);
    box(ctx, '#1a5f7a', 0, 90, W, 80);
    box(ctx, '#154f68', 0, 170, W, 90);
    for (let i = 0; i < 26; i++) box(ctx, '#8fd0e0', (i * 71) % W, (i * 97 + 240 - ((g.time * 20) % 240)) % 240, 1, 1);
    g.rocks.forEach((r) => {
      if (r.x > W || r.x < -WIDTH) return;
      const up = Math.round(r.gap - GAP / 2);
      const down = Math.round(r.gap + GAP / 2);
      box(ctx, '#3b2f36', r.x, 0, WIDTH, up - 6);
      box(ctx, '#3b2f36', r.x + 4, up - 6, WIDTH - 8, 6);
      box(ctx, '#3b2f36', r.x + 4, down, WIDTH - 8, 6);
      box(ctx, '#3b2f36', r.x, down + 6, WIDTH, H - down);
      box(ctx, '#57464d', r.x + 3, 0, 3, up - 10);
      box(ctx, '#57464d', r.x + 3, down + 10, 3, H - down);
    });
    g.fish.forEach((f) => {
      if (f.x < W && f.x > -20) pixels(ctx, FISH, { o: '#ff9b42', k: '#2a1d33' }, f.x - 9, f.y + Math.sin(g.time * 3 + f.y) * 6 - 5, 2);
    });
    if (!(g.inv > 0 && Math.floor(g.inv * 12) % 2)) {
      pixels(ctx, DIVER, { y: '#ffd23f', k: '#2a1d33', t: '#c9ced6', d: '#2a1d33', s: '#f2c09a', f: '#ffd23f' }, X - 12, g.y - 6, 2);
    }
  },
};
