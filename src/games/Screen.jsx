import React, { useEffect, useRef } from 'react';
import { H, W } from './size.js';

const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '];

function paint(ctx, game, state, base) {
  game.draw(ctx, state);
  ctx.fillStyle = '#33233f';
  ctx.fillRect(0, H - 12, W, 12);
  ctx.fillStyle = '#fff4d6';
  ctx.font = '7px "Press Start 2P", monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`PUNTOS ${base + state.points}`, 4, H - 6);
  ctx.textAlign = 'right';
  ctx.fillText(state.info || '', W - 4, H - 6);
}

/* Pantalla común de los minijuegos: dibuja, mueve el reloj y recoge dedo, ratón y teclado */
export default function Screen({ game, playing, base, onEnd }) {
  const canvas = useRef(null);
  const state = useRef(null);
  const input = useRef({ down: false, x: 0, y: 0, keys: new Set() });
  if (!state.current) state.current = game.create();

  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    if (!playing) {
      paint(ctx, game, state.current, state.current.over ? base - state.current.points : base);
      return undefined;
    }

    canvas.current.focus({ preventScroll: true });
    let last = performance.now();
    let pause;
    let frame = requestAnimationFrame(function tick(now) {
      const s = state.current;
      // El primer fotograma puede traer una hora anterior a `last`: nunca ir hacia atrás
      game.update(s, Math.min(Math.max((now - last) / 1000, 0), 0.05), input.current);
      last = now;
      paint(ctx, game, s, base);
      // Una pausa al terminar para no pulsar "Continuar" sin querer
      if (s.over) pause = setTimeout(() => onEnd(s), 700);
      else frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(pause);
    };
    // base y onEnd no cambian mientras se juega
  }, [playing]);

  const point = (e) => {
    const rect = canvas.current.getBoundingClientRect();
    input.current.x = ((e.clientX - rect.left) / rect.width) * W;
    input.current.y = ((e.clientY - rect.top) / rect.height) * H;
  };

  const onPointerDown = (e) => {
    if (!playing) return;
    canvas.current.setPointerCapture?.(e.pointerId);
    point(e);
    input.current.down = true;
    game.press?.(state.current, input.current.x, input.current.y);
  };

  const release = () => (input.current.down = false);

  const onKeyDown = (e) => {
    if (!playing || !KEYS.includes(e.key)) return;
    e.preventDefault();
    input.current.keys.add(e.key);
    if (!e.repeat && (e.key === ' ' || e.key === 'ArrowUp')) game.press?.(state.current);
  };

  return (
    <canvas
      ref={canvas}
      width={W}
      height={H}
      tabIndex={0}
      aria-label={game.label}
      onPointerDown={onPointerDown}
      onPointerMove={point}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
      onKeyUp={(e) => input.current.keys.delete(e.key)}
      onContextMenu={(e) => e.preventDefault()}
      className="block w-full cursor-pointer select-none rounded-2xl outline-none"
      style={{ imageRendering: 'pixelated', touchAction: playing ? 'none' : 'auto', WebkitTouchCallout: 'none' }}
    />
  );
}
