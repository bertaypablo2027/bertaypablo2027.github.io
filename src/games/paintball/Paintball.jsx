import React, { useEffect, useRef, useState } from 'react';
import { BERTA_Y, GOAL, H, W, newGame, shoot, update } from './logic';
import { BERTA, PABLO, drawSprite } from './sprites';

const PAINT = ['#f26b1f', '#bfa2ee', '#ffc53d', '#e2557b'];
const paint = (i) => PAINT[i % PAINT.length];

function splat(ctx, x, y, color) {
  ctx.fillStyle = paint(color);
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.fillRect(px - 2, py - 1, 5, 3);
  ctx.fillRect(px - 1, py - 2, 3, 5);
  ctx.fillRect(px + 3, py + 2, 1, 1);
  ctx.fillRect(px - 4, py - 3, 1, 1);
}

function draw(ctx, game) {
  // Campo de paintball en otoño
  ctx.fillStyle = '#cfdc9a';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#b9c97f';
  for (let i = 0; i < 90; i++) ctx.fillRect((i * 47) % W, (i * 83) % H, 2, 1);
  ctx.fillStyle = '#a9713f';
  [[18, 92], [132, 140], [30, 176]].forEach(([x, y]) => ctx.fillRect(x, y, 26, 7));

  game.marks.forEach((m) => splat(ctx, m.x, m.y, m.color));

  const p = game.pablo;
  if (!(p.flash > 0 && Math.floor(p.flash * 20) % 2)) {
    drawSprite(ctx, PABLO, p.x, p.y);
    p.splats.forEach((s) => splat(ctx, p.x + s.dx, p.y + s.dy, s.color));
  }
  drawSprite(ctx, BERTA, game.bertaX, BERTA_Y);
  game.balls.forEach((b) => {
    ctx.fillStyle = paint(b.color);
    ctx.fillRect(Math.round(b.x) - 2, Math.round(b.y) - 2, 4, 4);
  });

  // Marcador
  ctx.fillStyle = '#33233f';
  ctx.fillRect(0, H - 12, W, 12);
  for (let i = 0; i < GOAL; i++) {
    ctx.fillStyle = i < game.hits ? paint(i) : '#6b5a78';
    ctx.fillRect(6 + i * 14, H - 9, 10, 6);
  }
}

export default function Paintball() {
  const canvas = useRef(null);
  const game = useRef(newGame());
  const [screen, setScreen] = useState('start'); // start | playing | won | lost

  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    draw(ctx, game.current);
    if (screen !== 'playing') return undefined;

    canvas.current.focus({ preventScroll: true });
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      update(game.current, Math.min((now - last) / 1000, 0.05));
      last = now;
      draw(ctx, game.current);
      if (game.current.status === 'playing') frame = requestAnimationFrame(tick);
      else setScreen(game.current.status);
    });
    return () => cancelAnimationFrame(frame);
  }, [screen]);

  const start = () => {
    game.current = newGame();
    setScreen('playing');
  };

  // Tocar o hacer clic: dispara hacia ese punto
  const onPointerDown = (e) => {
    const rect = canvas.current.getBoundingClientRect();
    shoot(game.current, ((e.clientX - rect.left) / rect.width) * W, ((e.clientY - rect.top) / rect.height) * H);
  };

  // Teclado: flechas para moverse y espacio para disparar recto
  const onKeyDown = (e) => {
    const g = game.current;
    if (screen !== 'playing' || !['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) return;
    e.preventDefault();
    if (e.key === ' ') shoot(g, g.bertaX, 0);
    else g.bertaX = Math.min(Math.max(g.bertaX + (e.key === 'ArrowLeft' ? -8 : 8), 14), W - 14);
  };

  const message = {
    start: ['Paintball', 'Así nos conocimos. Toca donde quieras disparar y dale 12 veces a Pablo antes de que te alcance.', 'Jugar'],
    won: ['¡Le has dado!', 'Pablo acabó lleno de pintura… y enamorado.', 'Jugar otra vez'],
    lost: ['¡Te ha alcanzado!', 'Este chico no se rinde.', 'Revancha'],
  }[screen];

  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: `min(100%, calc(75vh * ${W} / ${H}))` }}>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        tabIndex={0}
        aria-label="Juego de paintball"
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        className="block w-full cursor-crosshair select-none rounded-2xl outline-none"
        style={{ imageRendering: 'pixelated', touchAction: screen === 'playing' ? 'none' : 'auto' }}
      />
      {message && (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-ink/80 px-6 text-center text-cream">
          <p className="font-serif text-4xl italic">{message[0]}</p>
          <p className="mt-4">{message[1]}</p>
          <button type="button" onClick={start} className="btn mt-8 bg-sun text-ink">{message[2]}</button>
        </div>
      )}
    </div>
  );
}
