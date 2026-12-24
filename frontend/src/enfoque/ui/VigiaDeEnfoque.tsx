import { useEffect } from 'react';
import { avisar } from '@/compartido/avisos';
import { aDia } from '@/compartido/fechas';
import { campanilla } from '@/musica/sonido/mesa';
import { useCambiar, usePiso } from '@/piso/consultas';
import { ajustar } from '@/pixel/escenas.js';
import { anotarMinutos } from '../reglas';
import { comprobarFin, leerAvance } from '../temporizador';

/** Anota los minutos cuando termina el enfoque, esté abierta la sección que esté. Se monta una vez en el marco. */
export function VigiaDeEnfoque() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  useEffect(() => {
    const vigilar = () => {
      comprobarFin(({ dur, descanso, fin, tarea }) => {
        campanilla();
        if (descanso) return avisar('Descanso terminado');
        cambiar(
          anotarMinutos(piso, dur, aDia(new Date(fin)), tarea),
          `${dur} minutos de enfoque. Descansa cinco.`,
        );
      });
      ajustar(leerAvance());
    };
    vigilar();
    const reloj = setInterval(vigilar, 500);
    return () => clearInterval(reloj);
  }, [piso, cambiar]);
  return null;
}
