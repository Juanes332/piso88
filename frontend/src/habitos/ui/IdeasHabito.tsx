import { avisar } from '@/compartido/avisos';
import { rafaga } from '@/compartido/ui/rafaga';
import { useCambiar, usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { bot } from '@/pixel/dibujos.js';
import { nuevoId } from '@/registros/dominio';
import { ideas } from '../dominio';

export function IdeasHabito() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const adoptar = ([n, c, g, u]: (typeof ideas)[number]) => {
    if (piso.hab.some((h) => h.n === n)) return avisar('Ese hábito ya tiene su bot');
    rafaga('bub');
    cambiar(
      { [nuevoId('h')]: { kind: 'hab', n, c, g, u, o: Date.now(), dy: [] } },
      `${n}: tu nuevo bot ya está encendido`,
    );
  };
  return (
    <section className="card stackg">
      <h2>Ideas para empezar</h2>
      <div className="idea" id="hid">
        {ideas.map((idea) => (
          <button key={idea[0]} type="button" onClick={() => adoptar(idea)}>
            <Arte de={bot(idea[1])} />
            {idea[0]}
          </button>
        ))}
      </div>
    </section>
  );
}
