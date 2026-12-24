import { useEffect, useState } from 'react';
import { Dialogo } from '@/compartido/ui/Dialogo';
import { Arte } from '@/pixel/Arte';
import { bot } from '@/pixel/dibujos.js';

const VUELTA = 14;
const DURA = 70;
const guia = (s: number) => {
  if (s > DURA) return 'Listo. Sigue con tu día.';
  const paso = s % VUELTA;
  return paso < 4 ? 'Inhala' : paso < 8 ? 'Sostén' : 'Exhala';
};

export function Respirar() {
  const [dice, setDice] = useState(guia(0));
  useEffect(() => {
    const inicio = Date.now();
    const reloj = setInterval(() => setDice(guia((Date.now() - inicio) / 1000)), 200);
    return () => clearInterval(reloj);
  }, []);
  return (
    <Dialogo titulo="Un minuto de calma">
      <Arte id="bj" de={bot('medusa')} />
      <p className="num ritmo" aria-live="polite">
        {dice}
      </p>
      <p className="mut ritmo">4 segundos dentro, 4 de pausa, 6 fuera.</p>
    </Dialogo>
  );
}
