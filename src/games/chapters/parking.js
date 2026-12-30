import { H, W, box, clamp } from '../size.js';

// # coche aparcado, S salida de los dos, E salida del parking
export const MAZE = [
  '###########',
  '#S..#.....#',
  '###.#.###.#',
  '#...#...#.#',
  '#.#####.#.#',
  '#.....#.#.#',
  '#.###.#...#',
  '#.#...###.#',
  '#.#.#.....#',
  '#...#.###.#',
  '###.#.#...#',
  '#...#.#.###',
  '#.###.#...#',
  '#.....#.#E#',
  '###########',
];
const CELL = 16;
const LEFT = 2;
const TOP = 4;
const SPEED = 5; // casillas por segundo
export const LIMIT = 90;
const CARS = ['#c8503c', '#4f78b8', '#e8b23a', '#7a8c5a', '#8d6aa8'];

const free = (x, y) => MAZE[y]?.[x] !== undefined && MAZE[y][x] !== '#';
const find = (c) => {
  const y = MAZE.findIndex((row) => row.includes(c));
  return { x: MAZE[y].indexOf(c), y };
};
const EXIT = find('E');

// Direcciones que pide el jugador, la preferida primero
function wanted(g, input) {
  const keys = [['ArrowLeft', -1, 0], ['ArrowRight', 1, 0], ['ArrowUp', 0, -1], ['ArrowDown', 0, 1]];
  const pressed = keys.filter(([k]) => input.keys.has(k)).map(([, x, y]) => [x, y]);
  if (pressed.length) return pressed;
  if (!input.down) return [];
  const dx = input.x - (LEFT + (g.x + 0.5) * CELL);
  const dy = input.y - (TOP + (g.y + 0.5) * CELL);
  if (Math.hypot(dx, dy) < 5) return [];
  const h = Math.abs(dx) > 3 ? [[Math.sign(dx), 0]] : [];
  const v = Math.abs(dy) > 3 ? [[0, Math.sign(dy)]] : [];
  return Math.abs(dx) > Math.abs(dy) ? [...h, ...v] : [...v, ...h];
}

export default {
  label: 'Laberinto del parking',
  create() {
    const start = find('S');
    return { ...start, to: { ...start }, time: 0, points: 0, info: '0.0s', over: null };
  },
  update(g, dt, input) {
    g.time += dt;
    let step = SPEED * dt;
    while (step > 1e-6) {
      if (g.x === g.to.x && g.y === g.to.y) {
        const dir = wanted(g, input).find(([x, y]) => free(g.x + x, g.y + y));
        if (!dir) break;
        g.to = { x: g.x + dir[0], y: g.y + dir[1] };
      }
      const left = Math.abs(g.to.x - g.x) + Math.abs(g.to.y - g.y);
      const move = Math.min(step, left);
      g.x = move === left ? g.to.x : g.x + Math.sign(g.to.x - g.x) * move;
      g.y = move === left ? g.to.y : g.y + Math.sign(g.to.y - g.y) * move;
      step -= move;
    }
    g.info = `${g.time.toFixed(1)}s`;
    const out = g.x === EXIT.x && g.y === EXIT.y;
    if (out) {
      // Cuanto menos tiempo, más puntos
      g.points = clamp(Math.round(1000 - (g.time - 6) * 20), 100, 1000);
      g.over = { won: true, detail: `Tiempo: ${g.time.toFixed(1)} s` };
    } else if (g.time >= LIMIT) g.over = { won: false };
  },
  draw(ctx, g) {
    box(ctx, '#5d5a66', 0, 0, W, H);
    MAZE.forEach((row, j) => {
      [...row].forEach((c, i) => {
        const x = LEFT + i * CELL;
        const y = TOP + j * CELL;
        if (c === '#') {
          box(ctx, CARS[(i * 3 + j * 5) % CARS.length], x + 2, y + 1, 12, 14);
          box(ctx, '#cfe4f2', x + 4, y + 4, 8, 3);
          box(ctx, '#cfe4f2', x + 4, y + 10, 8, 2);
        } else if (c === 'E') {
          box(ctx, '#4ea866', x, y, CELL, CELL);
          box(ctx, '#fff4d6', x + 6, y + 3, 4, 10);
          box(ctx, '#fff4d6', x + 3, y + 9, 10, 2);
        } else box(ctx, '#77737f', x + 7, y + 7, 1, 1);
      });
    });
    // Los dos juntos, con mascarilla
    const x = LEFT + g.x * CELL;
    const y = TOP + g.y * CELL;
    [[2, '#4a2c1d', '#7fa88a'], [9, '#2a1d33', '#d0663f']].forEach(([dx, hair, shirt]) => {
      box(ctx, hair, x + dx, y + 2, 5, 3);
      box(ctx, '#f2c09a', x + dx, y + 4, 5, 3);
      box(ctx, '#bfe0f5', x + dx, y + 6, 5, 2);
      box(ctx, shirt, x + dx, y + 8, 5, 6);
    });
  },
};
