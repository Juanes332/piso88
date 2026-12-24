import { type CSSProperties, useState } from 'react';
import { Arte } from '@/pixel/Arte';
import { torreDeCiudad } from '@/pixel/dibujos.js';

const TORRES = 22;
const torres = Array.from(
  { length: TORRES },
  (_, i) =>
    `<g transform="translate(${i * 37 - 20} 22)"><g class="co" style="--k:${((i * 7) % TORRES) * 15}">${torreDeCiudad((i * 5) % TORRES)}</g></g>`,
).join('');
const ciudad = `<svg viewBox="0 0 800 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${torres}<path d="M0 165h800v15H0Z" fill="#14132b"/><path d="M0 165h800v5H0Z" fill="#4a4a8f"/></svg>`;

const LIBRO = 300;
/** Lo que suma en `dias` un poco cada día: 15 páginas, media hora y una línea. */
const loQueSuma = (dias: number) => {
  const paginas = dias * 15;
  return [
    paginas >= LIBRO
      ? { n: Math.floor(paginas / LIBRO), de: 'libros de 300 páginas' }
      : { n: paginas, de: 'páginas' },
    { n: Math.round(dias / 2), de: 'horas de movimiento' },
    { n: dias, de: 'líneas de diario' },
  ];
};

export function DaleUnAno() {
  const [dias, setDias] = useState(120);
  const crecidas: CSSProperties & { '--n': number } = { '--n': dias };
  return (
    <section className="card stackg" id="yr">
      <h2>Dale un año</h2>
      <p>15 páginas, media hora de movimiento y una línea de diario al día.</p>
      <label className="stackg">
        <b>{dias === 365 ? 'Un año entero' : `Día ${dias}`}</b>
        <input
          type="range"
          min={1}
          max={365}
          value={dias}
          onChange={(e) => setDias(e.target.valueAsNumber)}
        />
      </label>
      <div className="f">
        {loQueSuma(dias).map(({ n, de }) => (
          <div key={de}>
            <b className="num">{n}</b>
            <span>{de}</span>
          </div>
        ))}
      </div>
      <Arte de={ciudad} style={crecidas} />
    </section>
  );
}
