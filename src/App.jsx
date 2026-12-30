import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, MotionConfig, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import heroImage from './assets/hero-web.jpg';
import fincaImage from './assets/finca-web.jpg';
import iglesiaImage from './assets/iglesia-web.jpg';
import { RSVP_URL } from './config';
import SongSearch from './SongSearch';
import Gift from './Gift';
import Names from './Names';
import Games from './games/Games';

const WEDDING_DATE = new Date('2027-07-30T18:00:00+02:00');

const PHRASE =
  'Hay momentos en la vida que son especiales por sí solos, pero compartirlos con las personas que queremos los hace inolvidables.';

const PLACES = [
  {
    date: '30 de julio de 2027',
    big: '18:00',
    title: 'Nos casamos en la iglesia',
    name: 'Santa María Magdalena, Torrelaguna',
    image: iglesiaImage,
    ratio: 'aspect-[4/3]',
    alt: 'Acuarela de la iglesia de Santa María Magdalena',
    mapQuery: 'Iglesia+Santa+Maria+Magdalena,+Torrelaguna',
    mapUrl: 'https://maps.app.goo.gl/6NKsKq7cbnUJzbKEA',
  },
  {
    big: 'Después',
    plan: 'Habrá cóctel, luego cena sentada y, por último, fiestuki.',
    title: 'Lo celebramos por todo lo alto',
    name: 'Antigua Fábrica de las Harinas, Torrelaguna',
    image: fincaImage,
    ratio: 'aspect-[10/9]',
    alt: 'Acuarela de la Antigua Fábrica de las Harinas',
    mapQuery: 'Antigua+fabrica+de+las+harinas,+Torrelaguna',
    mapUrl: 'https://maps.app.goo.gl/7njC3sKpfPJVZ5sbA',
  },
];

/* La foto empieza en forma de arco y se abre hasta ocupar toda la pantalla. */
function Photo() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const side = useTransform(scrollYProgress, [0, 0.9], [12, 0]);
  const radius = useTransform(scrollYProgress, [0, 0.9], [50, 0]);
  const clipPath = useMotionTemplate`inset(0% ${side}% 0% ${side}% round ${radius}vw ${radius}vw 0px 0px)`;

  return (
    <div ref={ref} className="h-[85vh] sm:h-screen">
      <motion.img
        style={reduced ? undefined : { clipPath }}
        src={heroImage}
        alt="Una pareja en la playa junto a tres caballos"
        className="h-full w-full object-cover object-[30%_center] sm:object-center"
      />
    </div>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/* La frase se va "escribiendo" según se baja. */
function Phrase() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
  const words = PHRASE.split(' ');

  return (
    <p ref={ref} className="mx-auto max-w-5xl px-6 py-32 font-serif text-4xl font-light leading-tight sm:py-48 sm:text-6xl">
      {reduced
        ? PHRASE
        : words.map((word, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
              {word}
            </Word>
          ))}
    </p>
  );
}

function Place({ place }) {
  const [showMap, setShowMap] = useState(false);

  return (
    <section className="flex min-h-screen items-center px-6 py-20 lg:py-12">
      <div className="mx-auto grid w-full max-w-[1600px] items-center gap-10 lg:grid-cols-[2fr_3fr]">
        <div>
          {place.date && <p className="mb-3 font-serif text-4xl font-light tracking-tight sm:text-5xl">{place.date}</p>}
          <p className="font-serif text-[23vw] font-light leading-none tracking-tighter lg:text-[9vw] 2xl:text-[9rem]">{place.big}</p>
          <h3 className="mt-6 max-w-md font-serif text-3xl italic sm:text-4xl">{place.title}</h3>
          <p className="mt-3 text-lg">{place.name}</p>
          {place.plan && <p className="mt-2 text-lg">{place.plan}</p>}
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-semibold">
            <a href={place.mapUrl} target="_blank" rel="noreferrer" className="link">
              Cómo llegar <ArrowUpRight className="h-5 w-5" />
            </a>
            <button type="button" onClick={() => setShowMap(!showMap)} aria-pressed={showMap} className="link">
              {showMap ? 'Ver dibujo' : 'Ver mapa'}
            </button>
          </div>
        </div>
        <div className={`${place.ratio} w-full`}>
          {showMap ? (
            <iframe
              title={`Mapa: ${place.name}`}
              className="h-full w-full border-0"
              src={`https://maps.google.com/maps?q=${place.mapQuery}&z=15&output=embed`}
            />
          ) : (
            <img src={place.image} alt={place.alt} className="melt h-full w-full object-cover" />
          )}
        </div>
      </div>
    </section>
  );
}

const STOPS = ['Plaza de Castilla', 'Moncloa'];

/* Cómo llegar: en coche por la A-1 o en autobús */
function Travel() {
  return (
    <section id="como-llegar" className="mx-auto max-w-6xl px-6 py-28">
      <h2 className="font-serif text-6xl font-light sm:text-8xl">
        Cómo <span className="italic">llegar</span>
      </h2>

      <div className="mt-16 grid gap-16 md:grid-cols-2">
        <div>
          <h3 className="font-serif text-3xl italic sm:text-4xl">En coche, por la A-1</h3>
          <ol className="mt-8 space-y-6 text-lg">
            {[
              'Desde Madrid, toma la A-1 en dirección Burgos.',
              'Coge la salida 50, hacia Torrelaguna.',
              'Sigue la N-320 en dirección Torrelaguna hasta llegar al pueblo.',
            ].map((step, i) => (
              <li key={step} className="flex items-baseline gap-5 border-t border-ink/30 pt-5">
                <span className="font-serif text-4xl font-light">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="font-serif text-3xl italic sm:text-4xl">En autobús</h3>
          <p className="mt-8 border-t border-ink/30 pt-5 text-lg">Habrá autobuses de ida desde:</p>
          <p className="mt-3 font-serif text-4xl font-light leading-tight sm:text-5xl">
            Plaza de Castilla
            <br />y Moncloa
          </p>
          <p className="mt-8 border-t border-ink/30 pt-5 text-lg">
            La vuelta será a Moncloa o a Plaza de Castilla: lo decidiremos según vuestras respuestas. Os avisaremos de los horarios.
          </p>
          <a href="#confirmar" className="link mt-8 font-semibold">Reservar plaza</a>
        </div>
      </div>
    </section>
  );
}

/* Playlist colaborativa en Spotify */
function Playlist() {
  const [version, setVersion] = useState(0); // recarga el reproductor al añadir una canción

  return (
    <section id="playlist" className="px-6 py-28 text-center">
      <h2 className="mx-auto max-w-4xl font-serif text-5xl font-light leading-tight sm:text-7xl">
        ¿Qué canción <span className="italic">no puede faltar</span>?
      </h2>
      <p className="mx-auto mt-8 max-w-xl text-lg">
        Buscad los temazos con los que queréis bailar y añadidlos a nuestra lista. No hace falta tener Spotify.
      </p>
      {RSVP_URL ? (
        <SongSearch onAdded={() => setVersion((v) => v + 1)} />
      ) : (
        <p className="mt-10 font-serif text-2xl italic">El buscador estará disponible muy pronto.</p>
      )}
      <iframe
        key={version}
        title="Playlist de la boda en Spotify"
        src="https://open.spotify.com/embed/playlist/2orBLF5btjrnqXPqYKwiOd?utm_source=generator&theme=0&si=87e643ed1869458d"
        className="mx-auto mt-10 block w-full max-w-3xl rounded-xl border-0"
        height="352"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </section>
  );
}

const getTimeLeft = () => {
  const total = Math.max(0, Math.floor((WEDDING_DATE - Date.now()) / 1000));
  return {
    days: Math.floor(total / 86400),
    clock: [
      ['horas', Math.floor(total / 3600) % 24],
      ['minutos', Math.floor(total / 60) % 60],
      ['segundos', total % 60],
    ],
  };
};

/* Los días en grande y, debajo, horas, minutos y segundos hasta las 18:00 */
function Countdown() {
  const [{ days, clock }, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="px-6 py-24 text-center">
      <p className="font-serif text-2xl italic sm:text-3xl">Quedan</p>
      <p className="font-serif text-[42vw] font-light leading-[0.9] tracking-tighter sm:text-[30vw]">{days}</p>
      <p className="font-serif text-2xl italic sm:text-3xl">días</p>
      <div className="mt-8 flex items-start justify-center gap-2 sm:gap-3">
        {clock.map(([label, value], i) => (
          <React.Fragment key={label}>
            {i > 0 && <span aria-hidden="true" className="font-serif text-[2.4rem] font-light sm:text-[3.6rem]">:</span>}
            <div>
              <p className="font-serif text-[2.4rem] font-light tabular-nums sm:text-[3.6rem]">{String(value).padStart(2, '0')}</p>
              <p className="text-xs sm:text-sm">{label}</p>
            </div>
          </React.Fragment>
        ))}
      </div>
      <p className="mt-8 font-serif text-2xl italic sm:text-3xl">para bailar juntos</p>
    </section>
  );
}

/* Opciones en forma de píldora dentro de la frase */
function Choice({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="inline">
      <legend className="sr-only">{legend}</legend>
      {options.map(([option, text]) => (
        <label key={option} className="mr-3 inline-block cursor-pointer">
          <input type="radio" name={name} value={option} required className="peer sr-only" checked={value === option} onChange={onChange} />
          <span className="rounded-full border-2 border-ink px-5 py-1 italic transition-colors peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:ring-4 peer-focus-visible:ring-cream">
            {text}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

const EMPTY_FORM = { name: '', attendance: 'yes', plusOne: '', companion: '', allergies: '', comments: '', bus: '', busFrom: '', busReturn: '', seats: '1' };

/* Confirmación escrita como una frase que se completa. */
function Rsvp() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const update = (field) => (e) => {
    const { value } = e.target;
    const next = { ...formData, [field]: value };
    // Con acompañante se reservan 2 plazas y sin él 1 (se puede cambiar después)
    if (field === 'plusOne') next.seats = value === 'yes' ? '2' : '1';
    setFormData(next);
    if (status === 'incomplete') setStatus('idle');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity() || !formData.name.trim()) {
      setStatus('incomplete');
      (form.querySelector(':invalid:not(fieldset)') || form.querySelector('input')).focus();
      return;
    }
    setStatus('sending');
    try {
      if (!RSVP_URL) throw new Error('Falta RSVP_URL en src/config.js');
      const res = await fetch(RSVP_URL, { method: 'POST', body: new URLSearchParams(formData) });
      const data = await res.json();
      if (!data.ok) throw new Error('Respuesta rechazada');
      setStatus('sent');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const reset = () => {
    setFormData(EMPTY_FORM);
    setStatus('idle');
  };

  return (
    <section id="confirmar" className="flex min-h-screen items-center px-6 py-24">
      <div className="mx-auto w-full max-w-5xl">
        {status === 'sent' ? (
          <div role="status">
            <p className="font-serif text-5xl font-light sm:text-7xl">¡Gracias, {formData.name}!</p>
            <p className="mt-6 text-xl">Hemos recibido tu respuesta.</p>
            <button type="button" onClick={reset} className="link mt-10 font-semibold">Responder por otra persona</button>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="font-serif text-3xl font-light leading-[2.2] sm:text-5xl sm:leading-[2]">
            <h2 className="mb-6 font-sans text-base font-semibold">Confirma tu asistencia</h2>

            <label>
              Hola, soy{' '}
              <input type="text" required maxLength={300} className="blank w-full sm:w-[12em]" placeholder="nombre y apellidos" value={formData.name} onChange={update('name')} />
            </label>{' '}
            <span>y </span>
            <Choice legend="¿Nos acompañarás?" name="attendance" value={formData.attendance} onChange={update('attendance')} options={[['yes', 'allí estaré'], ['no', 'no podré ir']]} />

            {formData.attendance === 'yes' && (
              <div>
                <span>Iré </span>
                <Choice legend="¿Irás con acompañante?" name="plusOne" value={formData.plusOne} onChange={update('plusOne')} options={[['yes', 'con acompañante'], ['no', 'sin acompañante']]} />
                {formData.plusOne === 'yes' && (
                  <label className="block">
                    Me acompaña{' '}
                    <input type="text" required maxLength={300} className="blank w-full sm:w-[12em]" placeholder="nombre y apellidos" value={formData.companion} onChange={update('companion')} />
                  </label>
                )}
              </div>
            )}

            {formData.attendance === 'yes' && (
              <label className="block">
                Ojo con mis alergias:{' '}
                <input type="text" maxLength={300} className="blank w-full sm:w-[10em]" placeholder="ninguna" value={formData.allergies} onChange={update('allergies')} />
              </label>
            )}

            {formData.attendance === 'yes' && (
              <div>
                <span>En el autobús </span>
                <Choice legend="¿Haréis uso de los autobuses?" name="bus" value={formData.bus} onChange={update('bus')} options={[['yes', 'contad con nosotros'], ['no', 'no iremos']]} />

                {formData.bus === 'yes' && (
                  <>
                    <div>
                      <span>Salimos desde </span>
                      <Choice legend="Salida del autobús" name="busFrom" value={formData.busFrom} onChange={update('busFrom')} options={STOPS.map((stop) => [stop, stop])} />
                    </div>
                    <div>
                      <span>Preferimos volver a </span>
                      <Choice legend="Preferencia de vuelta" name="busReturn" value={formData.busReturn} onChange={update('busReturn')} options={STOPS.map((stop) => [stop, stop])} />
                    </div>
                    <label className="block">
                      Reservad{' '}
                      <input type="number" inputMode="numeric" required min={1} max={20} className="blank w-[3em] text-center" placeholder="0" value={formData.seats} onChange={update('seats')} />{' '}
                      plazas para mi familia.
                    </label>
                  </>
                )}
              </div>
            )}

            <label className="mt-8 block">
              Y además os quiero decir…
              <textarea rows={2} maxLength={1000} className="blank block w-full resize-y" placeholder="un comentario (opcional)" value={formData.comments} onChange={update('comments')} />
            </label>

            <div className="mt-12 font-sans text-base leading-normal">
              {status === 'incomplete' && (
                <p role="alert" className="mb-5 rounded-2xl bg-cream p-4 font-semibold">Rellena todo el formulario antes de enviarlo, porfa.</p>
              )}
              {status === 'error' && (
                <p role="alert" className="mb-5 font-semibold">No hemos podido guardar tu respuesta. Inténtalo de nuevo en un momento.</p>
              )}
              <button type="submit" disabled={status === 'sending'} className="group flex items-center gap-5 font-serif text-4xl italic disabled:opacity-60 sm:text-6xl">
                {status === 'sending' ? 'Enviando…' : 'Enviar'}
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink text-cream transition-transform group-hover:translate-x-3 sm:h-20 sm:w-20">
                  <ArrowRight className="h-8 w-8" />
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-cream font-sans text-ink selection:bg-lilac">
        <header className="absolute inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-5 sm:px-6">
          <span className="font-serif text-2xl">
            B<span className="italic text-tangerine">&</span>P
          </span>
          <nav className="flex gap-3 whitespace-nowrap text-[13px] font-semibold sm:gap-6 sm:text-sm">
            <a href="#como-llegar" className="link">Cómo llegar</a>
            <a href="#juegos" className="link">Nuestra historia</a>
            <a href="#confirmar" className="link">Confirmar</a>
          </nav>
        </header>

        <main>
          <section className="flex min-h-[78vh] flex-col justify-center px-[4vw] pb-12 pt-24">
            <Names />
            <p className="mt-8 text-lg sm:text-2xl">30 de julio de 2027, Torrelaguna</p>
          </section>

          <Photo />
          <Phrase />

          {/* Un único fondo para que los colores se fundan sin cortes */}
          <div className="autumn">
            <h2 className="sr-only">Dónde y cuándo</h2>
            {PLACES.map((place) => (
              <Place key={place.big} place={place} />
            ))}
            <Travel />
            <Countdown />
            <Playlist />
            <Games />
            <Gift />
            <Rsvp />
          </div>
        </main>

        <footer className="px-6 py-16 text-center">
          <p className="font-serif text-6xl font-light italic sm:text-8xl">Nos vemos pronto</p>
          <p className="mt-6">Berta & Pablo · 30 · 07 · 2027</p>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default App;
