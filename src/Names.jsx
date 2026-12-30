import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

// Fotos opcionales: basta con guardar berta.jpg, pablo.jpg y juntos.jpg en src/assets
const files = import.meta.glob('./assets/{berta,pablo,juntos}.{jpg,jpeg,png}', { eager: true, import: 'default' });
const photoOf = (name) => Object.entries(files).find(([path]) => path.includes(`/${name}.`))?.[1];

const PEOPLE = {
  berta: { label: 'Berta', photo: photoOf('berta'), color: 'bg-lilac' },
  pablo: { label: 'Pablo', photo: photoOf('pablo'), color: 'bg-sun' },
  juntos: { label: 'los dos', photo: photoOf('juntos'), color: 'bg-tangerine' },
};

/* Los nombres de la portada: al pasar el ratón (o tocar, en móvil) aparece una foto */
export default function Names() {
  const [active, setActive] = useState(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 250, damping: 28 });
  const smoothY = useSpring(y, { stiffness: 250, damping: 28 });

  const [touched, setTouched] = useState(false);

  // En móvil la burbuja se va sola a los dos segundos o al hacer scroll
  useEffect(() => {
    if (!touched || !active) return undefined;
    const hide = () => setActive(null);
    const timer = setTimeout(hide, 2000);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', hide);
    };
  }, [touched, active]);

  const hover = (who) => ({
    onPointerLeave: (e) => {
      // Al levantar el dedo también se dispara; ahí no hay que ocultarla
      if (e.pointerType === 'mouse') setActive(null);
    },
    onPointerUp: (e) => {
      if (e.pointerType === 'mouse') return;
      // Encima del dedo y sin salirse de la pantalla
      const px = Math.min(Math.max(e.clientX, 56), window.innerWidth - 56);
      const py = Math.max(e.clientY - 70, 56);
      x.set(px);
      y.set(py);
      smoothX.jump(px);
      smoothY.jump(py);
      setTouched(true);
      setActive(who);
    },
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse') return;
      setTouched(false);
      x.set(e.clientX);
      y.set(e.clientY);
      if (!active) {
        // La primera vez aparece junto al ratón, sin venir desde la esquina
        smoothX.jump(e.clientX);
        smoothY.jump(e.clientY);
      }
      setActive(who);
    },
  });

  const person = active && PEOPLE[active];

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="font-serif text-[29vw] font-light leading-[0.85] tracking-tighter sm:text-[22vw]"
      >
        <span className="block">
          <span className="cursor-none select-none" {...hover('berta')}>Berta</span>
        </span>
        <span className="block text-right">
          <span className="cursor-none select-none italic text-tangerine" {...hover('juntos')}>&</span>
          <span className="cursor-none select-none" {...hover('pablo')}>Pablo</span>
        </span>
      </motion.h1>

      <motion.div aria-hidden="true" style={{ x: smoothX, y: smoothY }} className="pointer-events-none fixed left-0 top-0 z-40">
        <AnimatePresence>
          {person && (
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: active === 'berta' ? -3 : 3 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.25 }}
              className={`${person.color} absolute -left-12 -top-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full text-center`}
            >
              {person.photo ? (
                <img src={person.photo} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="font-serif text-lg italic leading-tight">Foto de {person.label}</span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
