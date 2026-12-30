// Tamaño de todos los minijuegos, en píxeles del juego. Los 12 de abajo son el marcador.
export const W = 180;
export const H = 260;

export const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

export function box(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

// Dibujo por filas: cada letra es un píxel del color indicado
export function pixels(ctx, rows, colors, x, y, scale = 1) {
  rows.forEach((row, j) => {
    [...row].forEach((c, i) => {
      if (c !== '.') box(ctx, colors[c], x + i * scale, y + j * scale, scale, scale);
    });
  });
}
