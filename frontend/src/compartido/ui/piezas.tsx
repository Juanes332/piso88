import type { ReactNode } from 'react';
import { type Dia, formatoDia, ultimos } from '@/compartido/fechas';
import { animos } from '@/diario/dominio';
import { Arte } from '@/pixel/Arte';
import { cara, icono, type Icono, type Objeto, objeto } from '@/pixel/dibujos.js';
import type { Opcion } from './campos';

export const Dibujo = ({ de }: { de: Icono }) => <Arte de={icono(de)} />;

/** Título de sección con su objeto animado. */
export const Titulo = ({ objeto: o, children }: { objeto: Objeto; children: ReactNode }) => (
  <div className="obw">
    <Arte de={objeto(o)} />
    <h1>{children}</h1>
  </div>
);
/** Barra de progreso, con `de` entre 0 y 1. */
export const Barra = ({ de, color, alto }: { de: number; color: string; alto?: number }) => (
  <div className="bar" style={{ height: alto }}>
    <i style={{ width: `${Math.max(0, Math.min(1, de || 0)) * 100}%`, background: color }} />
  </div>
);
export function Chips<T extends string>({
  etiqueta,
  valor,
  opciones,
  onElegir,
}: {
  etiqueta: string;
  valor: T;
  opciones: readonly Opcion<T>[];
  onElegir: (v: T) => void;
}) {
  return (
    <div className="chips" role="group" aria-label={etiqueta}>
      {opciones.map(([v, t]) => (
        <button key={v} type="button" aria-pressed={v === valor} onClick={() => onElegir(v)}>
          {t}
        </button>
      ))}
    </div>
  );
}
/** Siete columnas, una por cada uno de los últimos siete días. */
export function SieteDias({ valor, color }: { valor: (d: Dia) => number; color?: string }) {
  const dias = ultimos(7).map((d) => [d, valor(d)] as const);
  const max = Math.max(1, ...dias.map(([, n]) => n));
  return (
    <div className="vb">
      {dias.map(([d, n]) => (
        <div key={d}>
          <span>{n || ''}</span>
          <i style={{ height: (n / max) * 96, background: color }} />
          {formatoDia(d, { weekday: 'short' }).slice(0, 2)}
        </div>
      ))}
    </div>
  );
}
/** Suma de los últimos siete días, para el título que acompaña a <SieteDias>. */
export const totalSieteDias = (valor: (d: Dia) => number) => ultimos(7).reduce((n, d) => n + valor(d), 0);

export const Caras = ({
  valor,
  onElegir,
}: {
  valor: number | undefined;
  onElegir: (animo: number) => void;
}) => (
  <div className="faces">
    {animos.map((a, i) => (
      <button key={a.nombre} type="button" aria-pressed={valor === i} onClick={() => onElegir(i)}>
        <Arte de={cara(i)} />
        {a.nombre}
      </button>
    ))}
  </div>
);
/** Flechas para moverse por semanas o meses. */
export const Pasos = ({
  de,
  onMover,
  onHoy,
}: {
  de: 'Semana' | 'Mes';
  onMover: (n: 1 | -1) => void;
  onHoy?: () => void;
}) => (
  <div className="row">
    <button type="button" className="b2" aria-label={`${de} anterior`} onClick={() => onMover(-1)}>
      ‹
    </button>
    {onHoy && (
      <button type="button" className="b2" onClick={onHoy}>
        Hoy
      </button>
    )}
    <button type="button" className="b2" aria-label={`${de} siguiente`} onClick={() => onMover(1)}>
      ›
    </button>
  </div>
);
export const Vacio = ({ children }: { children: ReactNode }) => <p className="mut">{children}</p>;
