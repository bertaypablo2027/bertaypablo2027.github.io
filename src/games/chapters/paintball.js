import { BERTA_Y, POINTS, newGame, shoot, update } from '../paintball/logic.js';
import { BERTA, PABLO, drawSprite } from '../paintball/sprites.js';
import { H, W, box, clamp } from '../size.js';

const PAINT = ['#f26b1f', '#bfa2ee', '#ffc53d', '#e2557b'];

function splat(ctx, x, y, color) {
  const c = PAINT[color % PAINT.length];
  box(ctx, c, x - 2, y - 1, 5, 3);
  box(ctx, c, x - 1, y - 2, 3, 5);
  box(ctx, c, x + 3, y + 2, 1, 1);
  box(ctx, c, x - 4, y - 3, 1, 1);
}

export default {
  label: 'Juego de paintball',
  create: () => ({ ...newGame(), points: 0, over: null }),
  update(g, dt, input) {
    const side = (input.keys.has('ArrowRight') ? 1 : 0) - (input.keys.has('ArrowLeft') ? 1 : 0);
    g.bertaX = clamp(g.bertaX + side * 110 * dt, 14, W - 14);
    update(g, dt);
    g.points = Math.min(g.hits * POINTS, 1000);
    if (g.status === 'over' || g.points === 1000) g.over = { won: g.points === 1000 };
  },
  // Tocar o hacer clic dispara hacia ese punto; con el teclado, recto
  press: (g, x, y) => shoot(g, x ?? g.bertaX, y ?? 0),
  draw(ctx, g) {
    box(ctx, '#cfdc9a', 0, 0, W, H);
    for (let i = 0; i < 90; i++) box(ctx, '#b9c97f', (i * 47) % W, (i * 83) % H, 2, 1);
    [[18, 92], [132, 140], [30, 176]].forEach(([x, y]) => box(ctx, '#a9713f', x, y, 26, 7));
    g.marks.forEach((m) => splat(ctx, m.x, m.y, m.color));
    const p = g.pablo;
    if (!(p.flash > 0 && Math.floor(p.flash * 20) % 2)) {
      drawSprite(ctx, PABLO, p.x, p.y);
      p.splats.forEach((s) => splat(ctx, p.x + s.dx, p.y + s.dy, s.color));
    }
    drawSprite(ctx, BERTA, g.bertaX, BERTA_Y);
    g.balls.forEach((b) => box(ctx, PAINT[b.color % PAINT.length], b.x - 2, b.y - 2, 4, 4));
  },
};
