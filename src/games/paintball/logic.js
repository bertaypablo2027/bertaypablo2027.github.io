// Reglas del paintball, sin dibujo. Todas las medidas son píxeles del juego.
export const W = 180;
export const H = 260;
export const POINTS = 10; // puntos por impacto
export const BERTA_Y = 232;
const PABLO_START = 34;
const BALL_SPEED = 230;
const COOLDOWN = 0.3; // segundos entre disparos

export const newGame = () => ({
  status: 'playing', // playing | over
  hits: 0,
  time: 0,
  cooldown: 0,
  bertaX: W / 2,
  pablo: { x: W / 2, y: PABLO_START, dir: 1, turnIn: 1.5, flash: 0, splats: [] },
  balls: [],
  marks: [], // manchas de los disparos fallados
});

export function shoot(game, tx, ty) {
  if (game.status !== 'playing' || game.cooldown > 0) return;
  const x = game.bertaX;
  const y = BERTA_Y - 14;
  // Siempre hacia arriba, aunque se toque por debajo de Berta
  const dx = tx - x;
  const dy = Math.min(ty - y, -20);
  const len = Math.hypot(dx, dy);
  game.balls.push({ x, y, vx: (dx / len) * BALL_SPEED, vy: (dy / len) * BALL_SPEED, color: game.balls.length + game.hits });
  game.cooldown = COOLDOWN;
}

export function update(game, dt, random = Math.random) {
  if (game.status !== 'playing') return;
  const p = game.pablo;
  game.time += dt;
  game.cooldown = Math.max(0, game.cooldown - dt);
  p.flash = Math.max(0, p.flash - dt);

  // Pablo zigzaguea y se acerca despacio; cada acierto le anima un poco más
  p.turnIn -= dt;
  if (p.turnIn <= 0) {
    p.dir = -p.dir;
    p.turnIn = 0.7 + random() * 1.6;
  }
  p.x += p.dir * Math.min(26 + game.hits * 2.5, 90) * dt;
  if (p.x < 14 || p.x > W - 14) {
    p.x = Math.min(Math.max(p.x, 14), W - 14);
    p.dir = -p.dir;
  }
  p.y += (9 + game.hits * 0.8) * dt;

  game.balls = game.balls.filter((ball) => {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (Math.abs(ball.x - p.x) < 10 && Math.abs(ball.y - p.y) < 14) {
      game.hits += 1;
      p.flash = 0.25;
      p.splats.push({ dx: ball.x - p.x, dy: ball.y - p.y, color: ball.color });
      if (p.splats.length > 14) p.splats.shift();
      p.y = Math.max(PABLO_START, p.y - 11); // el impacto le echa atrás
      return false;
    }
    if (ball.y < 6 || ball.x < 2 || ball.x > W - 2) {
      game.marks.push({ x: ball.x, y: Math.max(ball.y, 6), color: ball.color });
      if (game.marks.length > 40) game.marks.shift();
      return false;
    }
    return true;
  });

  // La partida acaba cuando Pablo llega hasta Berta
  if (p.y >= BERTA_Y - 20) game.status = 'over';
}
