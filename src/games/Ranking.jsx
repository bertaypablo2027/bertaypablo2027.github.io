import React from 'react';

/* Las tres mejores puntuaciones de un juego */
export default function Ranking({ top }) {
  if (!top) return null;

  return (
    <div className="mx-auto mt-8 max-w-sm">
      <h3 className="font-serif text-2xl italic">Top 3</h3>
      {top.length === 0 ? (
        <p className="mt-3">Todavía no hay puntuaciones. ¡Estrénalo!</p>
      ) : (
        <ol className="mt-3 text-left">
          {top.map((entry, i) => (
            <li key={i} className="flex items-baseline gap-4 border-b border-ink/25 py-2">
              <span className="font-serif text-2xl">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-semibold">{entry.name}</span>
              <span className="tabular-nums">{entry.score}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
