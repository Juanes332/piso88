import type { CSSProperties } from 'react';
import { usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { bot } from '@/pixel/dibujos.js';
import { colorBot, type Habito, versionDe, versiones } from '../dominio';
import { totalCumplido } from '../reglas';
import './estilos.css';

/** El bot de un hábito, con el tamaño y los adornos de su versión. */
export function Mascota({ habito, dormido }: { habito: Habito; dormido?: boolean }) {
  const { piso } = usePiso();
  const version = versionDe(totalCumplido(piso, habito));
  return (
    <Arte
      de={bot(habito.c, {
        dormido,
        escala: versiones[version]?.escala,
        corona: version > 2,
        chispa: version > 3,
      })}
    />
  );
}

type Variables = CSSProperties & Record<`--${string}`, string>;
/** Variables CSS para `style`, que React no tipa. */
export const variables = (v: Variables): CSSProperties => v;
export const conColor = (h: Habito) => variables({ '--hc': colorBot[h.c] });
