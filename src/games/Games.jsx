import React, { Suspense, lazy, useState } from 'react';
import Podium from './Podium';
import { useRanking } from './useRanking';

const Story = lazy(() => import('./Story'));

/* Nuestra historia en un solo juego por capítulos. Se descarga al empezar. */
export default function Games() {
  const [open, setOpen] = useState(false);
  // 'paintball' es el nombre con el que el script de Google guarda la puntuación total
  const { top, save } = useRanking('paintball');

  return (
    <section id="juegos" className="mx-auto max-w-3xl px-6 py-28 text-center">
      <h2 className="font-serif text-5xl font-light sm:text-7xl">
        Nuestra historia, <span className="italic">en 8 bits</span>
      </h2>
      <div className="mt-10">
        {open ? (
          <Suspense fallback={<p className="font-pixel text-xs">Cargando…</p>}>
            <Story top={top} save={save} />
          </Suspense>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className="rounded-md bg-ink px-6 py-4 font-pixel text-xs text-sun">
            ▶ Empezar
          </button>
        )}
      </div>
      <Podium top={top} />
    </section>
  );
}
