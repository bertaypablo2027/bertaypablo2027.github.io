import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { BANK_HOLDER, BANK_IBAN } from './config';

// Número de ejemplo mientras no se rellene BANK_IBAN en config.js
const PLACEHOLDER_IBAN = 'ES0000000000000000000000';

/* Regalo: la cuenta en un recuadro, con botón para copiarla */
export default function Gift() {
  const [copied, setCopied] = useState(false);
  const iban = (BANK_IBAN || PLACEHOLDER_IBAN).replace(/\s/g, '');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(iban);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section id="regalo" className="px-6 py-28 text-center">
      <h2 className="font-serif text-5xl font-light sm:text-7xl">
        Un <span className="italic">regalito</span>
      </h2>
      <p className="mx-auto mt-8 max-w-xl text-lg">
        El mejor regalo es que vengáis. Si además queréis tener un detalle con nosotros, os dejamos nuestra cuenta.
      </p>

      <div className="mx-auto mt-10 max-w-2xl rounded-3xl bg-cream px-6 py-10">
        <p className="text-sm font-semibold">{BANK_HOLDER || 'Berta y Pablo'}</p>
        <p className="mt-3 font-serif text-2xl tabular-nums sm:text-3xl">{iban.replace(/(.{4})/g, '$1 ').trim()}</p>
        <button type="button" onClick={copy} className="btn mt-8 bg-ink text-cream">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span aria-live="polite">{copied ? '¡Copiado!' : 'Copiar número'}</span>
        </button>
      </div>

      <p className="mt-16 font-serif text-4xl font-light italic sm:text-5xl">¡Muchísimas gracias!</p>
      <p className="mx-auto mt-6 max-w-xl text-lg">
        Nos hace muchísima ilusión celebrar este día juntos. Gracias por formar parte de nuestra historia: no nos lo imaginamos sin vosotros.
      </p>
    </section>
  );
}
