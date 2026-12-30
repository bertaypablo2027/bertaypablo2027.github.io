import { H, W, box, pixels } from '../size.js';

const X = 24;
const GROUND = 190;
export const TOTAL = 20; // obstáculos

const HORSE = [
  '.........rr.........',
  '........rrrr........',
  '........ssss....mm..',
  '.........gg....mhhm.',
  '........gggg..mhhhkh',
  'mm......gggg.mmhhhhh',
  '.mmhhhhhbbhhhhhh....',
  '..mhhhhhbbhhhhh.....',
  '...hhhhhbhhhhhh.....',
  '...hhhhhhhhhhh......',
];
const LEGS = [
  ['...h.h......h.h.....', '..h..h......h..h....', '.h...h.....h....h...', '.k...k.....k....k...'],
  ['....hh.......hh.....', '....hh.......hh.....', '....h.h......h.h....', '....k.k......k.k....'],
];
const COLORS = { r: '#2a1d33', s: '#f2c09a', g: '#7fa88a', b: '#3b4a6b', h: '#9a5b32', m: '#3b2418', k: '#2a1d33' };

export default {
  label: 'Carrera a caballo',
  create(random = Math.random) {
    let x = 230;
    const obstacles = Array.from({ length: TOTAL }, () => {
      const kind = Math.floor(random() * 3); // valla, roca o paja
      const o = { x, kind, w: [8, 18, 16][kind], h: [20, 14, 18][kind], hit: false, done: false };
      x += 105 + random() * 60;
      return o;
    });
    return { y: 0, vy: 0, time: 0, inv: 0, lives: 3, passed: 0, run: 0, obstacles, points: 0, info: '♥♥♥', over: null };
  },
  press(g) {
    if (g.y === 0) g.vy = 240;
  },
  update(g, dt) {
    g.time += dt;
    g.inv = Math.max(0, g.inv - dt);
    g.vy -= 650 * dt;
    g.y = Math.max(0, g.y + g.vy * dt); // altura sobre el suelo
    if (g.y === 0) g.vy = 0;
    const speed = 85 + g.passed * 2.2;
    g.run += speed * dt;
    g.obstacles.forEach((o) => {
      o.x -= speed * dt;
      if (!o.hit && o.x < X + 28 && o.x + o.w > X + 12 && g.y < o.h - 5) {
        o.hit = true;
        if (g.inv === 0) {
          g.lives -= 1;
          g.inv = 1;
        }
      }
      if (!o.done && o.x + o.w < X) {
        o.done = true;
        g.passed += 1;
        if (!o.hit) g.points += 50;
      }
    });
    g.info = '♥'.repeat(Math.max(g.lives, 0));
    if (g.lives <= 0) g.over = { won: false };
    else if (g.passed === TOTAL) g.over = { won: true };
  },
  draw(ctx, g) {
    box(ctx, '#f8dcae', 0, 0, W, H);
    box(ctx, '#ffc53d', 130, 40, 22, 22);
    for (let i = 0; i < 4; i++) {
      const x = ((i * 70 - g.run * 0.2) % 280 + 280) % 280 - 50;
      box(ctx, '#c7a36b', x, 150, 60, 40);
      box(ctx, '#c7a36b', x + 14, 138, 32, 12);
    }
    box(ctx, '#a9713f', 0, GROUND, W, H - GROUND);
    box(ctx, '#7d9a4a', 0, GROUND, W, 4);
    for (let i = 0; i < 12; i++) box(ctx, '#8a5a30', ((i * 31 - g.run) % 200 + 200) % 200 - 10, GROUND + 10 + ((i * 17) % 40), 5, 2);
    g.obstacles.forEach((o) => {
      if (o.x > W || o.x < -20) return;
      const top = GROUND - o.h;
      if (o.kind === 0) {
        box(ctx, '#fff4d6', o.x, top, 2, o.h);
        box(ctx, '#fff4d6', o.x + 6, top, 2, o.h);
        box(ctx, '#c8503c', o.x - 1, top + 3, 10, 3);
      } else if (o.kind === 1) {
        box(ctx, '#77737f', o.x, top + 4, o.w, o.h - 4);
        box(ctx, '#77737f', o.x + 3, top, o.w - 6, 4);
      } else {
        box(ctx, '#e8b23a', o.x, top, o.w, o.h);
        box(ctx, '#b98a22', o.x, top + 4, o.w, 1);
        box(ctx, '#b98a22', o.x, top + 9, o.w, 1);
      }
    });
    if (!(g.inv > 0 && Math.floor(g.inv * 12) % 2)) {
      const legs = LEGS[g.y > 0 ? 0 : Math.floor(g.run / 9) % 2];
      pixels(ctx, [...HORSE, ...legs], COLORS, X, GROUND - 28 - g.y, 2);
    }
  },
};
