import { H, W, box, clamp, pixels } from '../size.js';

export const LIMIT = 45;
const SPEED = 64;
const BEAR_SPEED = 50;
const field = { left: 9, right: W - 9, top: 28, bottom: H - 22 };

// Cada zona tiene sus obstáculos: [x, y, radio, dibujo]
export const ZONES = [
  { name: 'Camping', ground: '#a8c47a', solid: [[45, 80, 12, 'tent'], [130, 110, 12, 'tent'], [70, 180, 12, 'tent'], [125, 195, 7, 'fire']] },
  { name: 'Montaña', ground: '#c9b48f', solid: [[55, 75, 14, 'peak'], [125, 140, 17, 'peak'], [50, 175, 12, 'rock'], [140, 60, 8, 'rock']] },
  { name: 'Lago Tahoe', ground: '#9fc28a', solid: [[90, 130, 36, 'lake'], [35, 60, 9, 'pine'], [145, 205, 9, 'pine'], [35, 205, 9, 'pine']] },
];

const BEAR = ['.mm....mm.', 'mmmm..mmmm', '.mmmmmmmm.', 'mmkmmmmkmm', 'mmmccccmmm', '.mmckkcmm.', '.mmmccmmm.', 'mmmmmmmmmm', 'mmm....mmm'];

function push(p, solid) {
  p.x = clamp(p.x, field.left, field.right);
  p.y = clamp(p.y, field.top, field.bottom);
  solid.forEach(([x, y, r]) => {
    const d = Math.hypot(p.x - x, p.y - y) || 1;
    if (d < r + 5) {
      p.x = x + ((p.x - x) / d) * (r + 5);
      p.y = y + ((p.y - y) / d) * (r + 5);
    }
  });
}

// El oso elige hacia dónde alejarse, evitando paredes y obstáculos
function flee(bear, me, solid) {
  let best = null;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const to = { x: bear.x + Math.cos(a) * 34, y: bear.y + Math.sin(a) * 34 };
    const want = { ...to };
    push(to, solid);
    const score = Math.hypot(to.x - me.x, to.y - me.y) - Math.hypot(to.x - want.x, to.y - want.y) * 1.5 + Math.cos(a - bear.a) * 8;
    if (!best || score > best.score) best = { a, score };
  }
  bear.a = best.a;
}

const zoneStart = () => ({ me: { x: 90, y: 232 }, bear: { x: 90, y: 45, a: 0 } });

export default {
  label: 'Persecución del oso',
  create: () => ({ ...zoneStart(), zone: 0, time: 0, zoneTime: 0, think: 0, points: 0, info: `${LIMIT}s`, over: null }),
  update(g, dt, input) {
    const { solid } = ZONES[g.zone];
    g.time += dt;
    g.zoneTime += dt;

    let dx = (input.keys.has('ArrowRight') ? 1 : 0) - (input.keys.has('ArrowLeft') ? 1 : 0);
    let dy = (input.keys.has('ArrowDown') ? 1 : 0) - (input.keys.has('ArrowUp') ? 1 : 0);
    if (!dx && !dy && input.down) {
      dx = input.x - g.me.x;
      dy = input.y - g.me.y;
    }
    const d = Math.hypot(dx, dy);
    if (d > 2) {
      g.me.x += (dx / d) * SPEED * dt;
      g.me.y += (dy / d) * SPEED * dt;
    }
    push(g.me, solid);

    // Cada pocos segundos el oso se para a olisquear
    if (g.zoneTime % 4 < 3.1) {
      g.think -= dt;
      if (g.think <= 0) {
        flee(g.bear, g.me, solid);
        g.think = 0.25;
      }
      g.bear.x += Math.cos(g.bear.a) * BEAR_SPEED * dt;
      g.bear.y += Math.sin(g.bear.a) * BEAR_SPEED * dt;
      push(g.bear, solid);
    }

    g.info = `${Math.max(0, Math.ceil(LIMIT - g.time))}s`;
    if (Math.hypot(g.me.x - g.bear.x, g.me.y - g.bear.y) < 16) {
      g.points += 250;
      if (g.zone === ZONES.length - 1) {
        g.points += clamp(Math.round((LIMIT - g.time) * 10), 0, 250);
        g.over = { won: true };
        return;
      }
      Object.assign(g, zoneStart(), { zone: g.zone + 1, zoneTime: 0, think: 0 });
    }
    if (g.time >= LIMIT) g.over = { won: false };
  },
  draw(ctx, g) {
    const zone = ZONES[g.zone];
    box(ctx, zone.ground, 0, 0, W, H);
    for (let i = 0; i < 70; i++) box(ctx, 'rgba(60,70,30,0.18)', (i * 53) % W, (i * 89) % H, 2, 2);
    zone.solid.forEach(([x, y, r, kind]) => {
      if (kind === 'lake') {
        for (let j = -r; j < r; j += 2) {
          const half = Math.round(Math.sqrt(r * r - j * j));
          box(ctx, '#3f8fc0', x - half, y + j, half * 2, 2);
        }
        box(ctx, '#bfe0f5', x - 18, y - 8, 14, 2);
        box(ctx, '#bfe0f5', x + 4, y + 12, 18, 2);
      } else if (kind === 'fire') {
        box(ctx, '#6b4527', x - 6, y + 2, 12, 3);
        box(ctx, '#f26b1f', x - 3, y - 5, 6, 7);
        box(ctx, '#ffc53d', x - 1, y - 2, 2, 4);
      } else {
        const color = { tent: '#d0663f', peak: '#7d7484', rock: '#77737f', pine: '#2f6b45' }[kind];
        for (let j = 0; j < r * 2; j += 2) {
          const half = kind === 'rock' ? Math.round(Math.sqrt(r * r - (j - r) ** 2)) : Math.round((j / 2) + 1);
          box(ctx, color, x - half, y - r + j, half * 2, 2);
        }
        if (kind === 'peak') box(ctx, '#fff4d6', x - 3, y - r, 6, 6);
        if (kind === 'tent') box(ctx, '#2a1d33', x - 3, y + 2, 6, r - 2);
      }
    });
    pixels(ctx, BEAR, { m: '#6b4527', c: '#c79a6b', k: '#2a1d33' }, g.bear.x - 10, g.bear.y - 9, 2);
    const { x, y } = g.me;
    box(ctx, '#4a2c1d', x - 3, y - 7, 6, 3);
    box(ctx, '#f2c09a', x - 3, y - 4, 6, 4);
    box(ctx, '#e2557b', x - 3, y, 6, 6);
    box(ctx, '#2a1d33', x - 3, y + 6, 2, 3);
    box(ctx, '#2a1d33', x + 1, y + 6, 2, 3);
    ctx.fillStyle = '#33233f';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${g.zone + 1}/3 ${zone.name}`, W / 2, 10);
  },
};
