import { usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { CO, disquete } from '@/pixel/dibujos.js';
import { experiencia, nivelDe, xpParaNivel } from '@/sistema/reglas';
import { logros } from '../logros';

export function Logros() {
  const { piso } = usePiso();
  const xp = experiencia(piso);
  const nivel = nivelDe(xp);
  return (
    <section className="card stackg">
      <div className="row sp wrap">
        <h2>Logros</h2>
        <p className="mut">
          Nivel {nivel}, {xp} puntos. Faltan {xpParaNivel(nivel + 1) - xp} para el siguiente.
        </p>
      </div>
      <div className="sh">
        {logros.map(({ nombre, cumple }, i) => {
          const conseguido = cumple(piso);
          return (
            <div key={nombre} className={conseguido ? undefined : 'no'}>
              <Arte de={disquete(CO[i % CO.length] ?? '', conseguido)} />
              {nombre}
              {!conseguido && (
                <>
                  <br />
                  Por conseguir
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
