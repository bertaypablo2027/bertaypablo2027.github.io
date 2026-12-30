import { useEffect, useState } from 'react';
import { RSVP_URL } from '../config';

// Cada nombre una sola vez: la lista llega ordenada, así que vale la primera (la mejor)
const key = (name) => String(name).trim().replace(/\s+/g, ' ').toLowerCase();
export const unique = (top) => top.filter((e, i) => top.findIndex((o) => key(o.name) === key(e.name)) === i);

// Habla con el script de Google. Devuelve null si el ranking no está disponible.
async function call(params) {
  const res = await fetch(RSVP_URL, { method: 'POST', body: new URLSearchParams(params) });
  const data = await res.json();
  return data.ok && Array.isArray(data.top) ? unique(data.top) : null;
}

export const qualifies = (top, score) => Boolean(top) && score > 0 && (top.length < 3 || score > top[2].score);

export function useRanking(game) {
  const [top, setTop] = useState(null);

  useEffect(() => {
    call({ action: 'ranking', game }).then(setTop).catch(console.error);
  }, [game]);

  const save = async (name, score) => {
    try {
      const next = await call({ action: 'score', game, name, score });
      if (next) setTop(next);
      return Boolean(next);
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return { top, save };
}
