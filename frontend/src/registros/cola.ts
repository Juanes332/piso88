import { esPasajero, Fallo } from '@/compartido/fallo';
import type { Cambios } from './dominio';
import type { Almacen, Memoria } from './puertos';

/** Lleva los cambios al servidor en el orden en que se hicieron. Sobrevive a cortes y recargas. */
export interface Cola {
  /** Empieza a trabajar para esta persona, con lo que le quedara pendiente. */
  abrir(persona: string): void;
  meter(cambios: Cambios): void;
  pendientes(): readonly Cambios[];
}
interface Opciones {
  almacen: Almacen;
  memoria: Memoria;
  /** Todo llegó al servidor. */
  alVaciar(): void;
  /** El servidor rechazó un cambio. Se descarta, salvo que solo falte volver a entrar. */
  alFallar(e: unknown): void;
  /** Hay un corte. Se seguirá intentando. */
  alCortarse(): void;
  esperar?(ms: number): Promise<void>;
}
const pausa = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function crearCola({
  almacen,
  memoria,
  alVaciar,
  alFallar,
  alCortarse,
  esperar = pausa,
}: Opciones): Cola {
  let turno = { persona: '', lotes: [] as readonly Cambios[], trabajando: false };

  async function vaciar() {
    const mio = turno;
    if (mio.trabajando || !mio.lotes.length) return;
    mio.trabajando = true;
    const quitar = (n: number) => {
      mio.lotes = mio.lotes.slice(n);
      memoria.recordar(mio.persona, mio.lotes);
    };
    let intentos = 0;
    /** Cuántos lotes faltan por enviar de uno en uno, para aislar al rechazado. */
    let sueltos = 0;
    // Si entra otra persona, lo de esta espera en memoria: no debe acabar en la cuenta ajena.
    while (mio === turno && mio.lotes.length) {
      const n = sueltos ? 1 : mio.lotes.length;
      try {
        await almacen.aplicar(mio.lotes.slice(0, n));
        quitar(n);
        intentos = 0;
        sueltos = Math.max(0, sueltos - 1);
      } catch (e) {
        if (esPasajero(e)) {
          if (intentos === 1) alCortarse();
          await esperar(Math.min(1000 * 2 ** intentos++, 15_000));
        } else if (e instanceof Fallo && e.codigo === 'sin_sesion') {
          mio.trabajando = false;
          return alFallar(e);
        } else if (n > 1) sueltos = n;
        else {
          quitar(1);
          sueltos = Math.max(0, sueltos - 1);
          alFallar(e);
        }
      }
    }
    mio.trabajando = false;
    if (mio === turno) alVaciar();
  }
  return {
    abrir(persona) {
      if (persona !== turno.persona) {
        const lotes = memoria.recoger(persona);
        turno = { persona, lotes, trabajando: false };
        memoria.recordar(persona, lotes);
      }
      void vaciar();
    },
    meter(cambios) {
      turno.lotes = [...turno.lotes, cambios];
      memoria.recordar(turno.persona, turno.lotes);
      void vaciar();
    },
    pendientes: () => turno.lotes,
  };
}
