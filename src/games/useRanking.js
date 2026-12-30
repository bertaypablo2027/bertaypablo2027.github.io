import { useEffect, useState } from 'react';
import { RSVP_URL } from '../config';

// Habla con el script de Google. Devuelve null si el ranking no está disponible.
async function call(params) {
  const res = await fetch(RSVP_URL, { method: 'POST', body: new URLSearchParams(params) });
  const data = await res.json();
  return data.ok && Array.isArray(data.top) ? data.top : null;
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
