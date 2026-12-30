import React, { useState } from 'react';
import { qualifies } from './useRanking';
import Screen from './Screen';
import paintball from './chapters/paintball.js';
import parking from './chapters/parking.js';
import cueva from './chapters/cueva.js';
import caballo from './chapters/caballo.js';
import oso from './chapters/oso.js';

/* Los capítulos se juegan seguidos, en este orden, y los puntos se van sumando.
   Los textos de la historia se cambian aquí. */
const CHAPTERS = [
  {
    game: paintball,
    title: 'Paintball',
    subtitle: 'Donde todo empezó',
    story: 'Nos conocimos entre bolas de pintura. Berta apunta... y Pablo no se rinde.',
    how: 'Toca donde quieras disparar. Aguanta todo lo que puedas.',
    win: '¡100 aciertos! Pablo está hecho un cuadro.',
    lose: '¡Te ha alcanzado! Este chico no se rinde.',
  },
  {
    game: parking,
    title: 'El parking',
    subtitle: 'Tiempos de covid',
    story: 'Recién conocidos, con mascarilla... y sin manera de salir de aquel parking.',
    how: 'Mantén el dedo hacia donde quieras ir. Cuanto antes salgáis, más puntos.',
    win: '¡Libres! Primera aventura superada.',
    lose: 'Seguimos buscando la salida...',
  },
  {
    game: cueva,
    title: 'La cueva',
    subtitle: 'Garachico, Canarias',
    story: 'Nuestra etapa en las islas: a bucear por la cueva, entre peces y rocas.',
    how: 'Toca para subir. Suelta y te hundes.',
    win: '¡Fuera de la cueva! Qué bonito es Garachico.',
    lose: '¡Sin aire! Hay que subir a la superficie.',
  },
  {
    game: caballo,
    title: 'A caballo',
    subtitle: 'La pasión de Berta',
    story: 'Si hay un caballo cerca, Berta ya está encima.',
    how: 'Toca para saltar los obstáculos.',
    win: '¡Recorrido limpio! Berta está en su salsa.',
    lose: 'Caballo a descansar. ¡Buen paseo!',
  },
  {
    game: oso,
    title: 'El oso',
    subtitle: 'Lake Tahoe, California',
    story: 'Nuestra etapa en California. Un oso ronda el camping: ¡a por él!',
    how: 'Mantén el dedo para correr. Atrápalo en el camping, la montaña y el lago.',
    win: '¡Oso atrapado! California, conquistada.',
    lose: 'El oso se ha escapado por el bosque.',
  },
];

export default function Story({ top, save }) {
  const [run, setRun] = useState(0); // partida actual
  const [chapter, setChapter] = useState(0);
  const [phase, setPhase] = useState('intro'); // intro | play | end
  const [total, setTotal] = useState(0);
  const [result, setResult] = useState(null); // del último capítulo jugado
  const [name, setName] = useState('');
  const [saving, setSaving] = useState('idle'); // idle | sending | saved | error

  const { game, title, subtitle, story, how, win, lose } = CHAPTERS[chapter];
  const last = chapter === CHAPTERS.length - 1;
  const askName = phase === 'end' && last && saving !== 'saved' && qualifies(top, total);

  const onEnd = ({ points, over }) => {
    setResult({ points, ...over });
    setTotal((t) => t + points);
    setPhase('end');
  };

  const next = () => {
    setChapter(chapter + 1);
    setPhase('intro');
  };

  const restart = () => {
    setRun(run + 1);
    setChapter(0);
    setTotal(0);
    setSaving('idle');
    setPhase('intro');
  };

  const saveScore = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving('sending');
    setSaving((await save(name.trim(), total)) ? 'saved' : 'error');
  };

  const button = 'mt-6 rounded-md bg-sun px-4 py-3 text-ink';

  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: 'min(100%, calc(75vh * 180 / 260))' }}>
      <Screen key={`${run}-${chapter}`} game={game} playing={phase === 'play'} base={total} onEnd={onEnd} />
      {phase !== 'play' && (
        <div role="status" className="absolute inset-0 flex overflow-y-auto rounded-2xl bg-ink/85 p-4 text-center font-pixel text-[10px] leading-loose text-cream">
          <div className="m-auto w-full">
            {phase === 'intro' ? (
              <>
                <p className="text-lilac">Capítulo {chapter + 1}</p>
                <p className="mt-3 text-base text-sun">{title}</p>
                <p className="mt-2 text-lilac">{subtitle}</p>
                <p className="mt-5">{story}</p>
                <p className="mt-4 text-[8px] text-cream/80">{how}</p>
                <button type="button" onClick={() => setPhase('play')} className={button}>¡Jugar!</button>
              </>
            ) : (
              <>
                <p className="text-base text-sun">+{result.points}</p>
                <p className="mt-4">{result.won ? win : lose}</p>
                {result.detail && <p className="mt-2 text-lilac">{result.detail}</p>}
                <p className="mt-3">Total: {total} puntos</p>
                {!last && <button type="button" onClick={next} className={button}>Continuar</button>}
                {last && (
                  <>
                    <p className="mt-4 text-lilac">30 de julio de 2027: el siguiente capítulo, con vosotros.</p>
                    {askName && (
                      <form onSubmit={saveScore} className="mx-auto mt-4 max-w-[16rem]">
                        <label className="block">
                          ¡Top 3! ¿Tu nombre?
                          <input type="text" required maxLength={20} value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-md bg-cream px-3 py-2 text-center text-base text-ink" />
                        </label>
                        <button type="submit" disabled={saving === 'sending'} className="mt-3 rounded-md bg-lilac px-4 py-3 text-ink disabled:opacity-60">
                          {saving === 'sending' ? 'Guardando…' : 'Guardar'}
                        </button>
                        {saving === 'error' && <p className="mt-2">No se ha podido guardar. Inténtalo otra vez.</p>}
                      </form>
                    )}
                    {saving === 'saved' && <p className="mt-4 text-sun">¡Guardado! Cuenta tu mejor puntuación.</p>}
                    <button type="button" onClick={restart} className={button}>Jugar otra vez</button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
