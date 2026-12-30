import React, { Suspense, lazy, useState } from 'react';

// Para añadir un juego nuevo, crear su carpeta y sumarlo a esta lista
const GAMES = [{ id: 'paintball', title: 'Paintball', year: 'Cómo nos conocimos', Game: lazy(() => import('./paintball/Paintball')) }];

/* Nuestra historia en minijuegos. Cada juego se descarga solo al abrirlo. */
export default function Games() {
  const [open, setOpen] = useState(null);

  return (
    <section id="juegos" className="mx-auto max-w-3xl px-6 py-28 text-center">
      <h2 className="font-serif text-5xl font-light sm:text-7xl">
        Nuestra historia, <span className="italic">en 8 bits</span>
      </h2>
      <ol className="mt-12">
        {GAMES.map(({ id, title, year, Game }, i) => (
          <li key={id} className="border-t border-ink/30 py-6">
            <button type="button" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)} className="flex w-full items-center gap-5 text-left">
              <span className="font-serif text-4xl font-light">{i + 1}</span>
              <span className="flex-1">
                <span className="block font-serif text-3xl italic">{title}</span>
                <span className="text-sm">{year}</span>
              </span>
              <span className="link font-semibold">{open === id ? 'Cerrar' : 'Jugar'}</span>
            </button>
            {open === id && (
              <div className="mt-8">
                <Suspense fallback={<p>Cargando…</p>}>
                  <Game />
                </Suspense>
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
