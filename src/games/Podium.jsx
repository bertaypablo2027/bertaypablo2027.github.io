import React from 'react';

// En el orden en que se ven: segundo, primero y tercero
const STEPS = [
  { place: 2, height: 'h-20', color: 'bg-lilac' },
  { place: 1, height: 'h-28', color: 'bg-sun' },
  { place: 3, height: 'h-14', color: 'bg-tangerine' },
];

/* Podio con las tres mejores puntuaciones; los huecos libres salen con rayas */
export default function Podium({ top }) {
  return (
    <div className="mx-auto mt-10 max-w-sm rounded-2xl bg-ink px-3 pt-6 font-pixel text-cream">
      <h3 className="text-sm text-sun">Ranking</h3>
      <ol className="mt-6 grid grid-cols-3 items-end gap-2">
        {STEPS.map(({ place, height, color }) => {
          const entry = top?.[place - 1];
          return (
            <li key={place} value={place} className="min-w-0 list-none">
              <p className="break-words text-[8px] leading-relaxed">{entry?.name ?? '---'}</p>
              <p className="mt-2 text-[10px] text-sun">{entry?.score ?? 0}</p>
              <div className={`mt-2 flex items-start justify-center pt-3 text-xl text-ink ${height} ${color}`}>{place}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
