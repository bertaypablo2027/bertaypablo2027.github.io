import React, { useEffect, useState } from 'react';
import { RSVP_URL } from './config';

/* Buscador de canciones con el diseño de la web. Habla con el script de Google. */
export default function SongSearch({ onAdded }) {
  const [text, setText] = useState('');
  const [tracks, setTracks] = useState([]);
  const [message, setMessage] = useState('');
  const [added, setAdded] = useState({}); // uri -> 'sending' | 'done'

  useEffect(() => {
    setTracks([]);
    setMessage('');
    const q = text.trim();
    if (q.length < 2) return undefined;

    const controller = new AbortController();
    // Espera a que se deje de escribir antes de buscar
    const timer = setTimeout(async () => {
      setMessage('Buscando…');
      try {
        const res = await fetch(`${RSVP_URL}?${new URLSearchParams({ q })}`, { signal: controller.signal });
        const data = await res.json();
        if (!data.ok) throw new Error('Búsqueda rechazada');
        setTracks(data.tracks);
        setMessage(data.tracks.length ? '' : 'No hemos encontrado nada con ese nombre.');
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.error(err);
        setMessage('El buscador no responde. Inténtalo de nuevo en un momento.');
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  const add = async ({ uri, name, artist }) => {
    setAdded((prev) => ({ ...prev, [uri]: 'sending' }));
    try {
      const res = await fetch(RSVP_URL, { method: 'POST', body: new URLSearchParams({ action: 'song', uri, name, artist }) });
      const data = await res.json();
      if (!data.ok) throw new Error('Canción rechazada');
      setAdded((prev) => ({ ...prev, [uri]: 'done' }));
      setMessage(data.repeated ? 'Esa ya estaba en la lista. ¡Buen gusto!' : '¡Añadida a la lista!');
      onAdded();
    } catch (err) {
      console.error(err);
      setAdded((prev) => ({ ...prev, [uri]: undefined }));
      setMessage('No hemos podido añadirla. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="mx-auto mt-12 max-w-3xl text-left">
      <label>
        <span className="sr-only">Buscar una canción</span>
        <input type="search" className="blank w-full font-serif text-3xl sm:text-4xl" placeholder="Busca una canción o artista" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <p role="status" className="mt-4 min-h-[1.5rem] font-semibold">{message}</p>
      <ul>
        {tracks.map((track) => (
          <li key={track.uri} className="flex items-center gap-4 border-b border-ink/25 py-3">
            {track.image && <img src={track.image} alt="" className="h-12 w-12" />}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{track.name}</span>
              <span className="block truncate text-sm">{track.artist}</span>
            </span>
            <button type="button" className="link font-semibold disabled:no-underline" disabled={Boolean(added[track.uri])} onClick={() => add(track)}>
              {added[track.uri] === 'done' ? 'Añadida' : added[track.uri] === 'sending' ? 'Añadiendo…' : 'Añadir'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
