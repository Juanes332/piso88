import type { Dia } from '@/compartido/fechas';
import { Caras } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { useAnotarDia } from './useAnotarDia';

/** El ánimo de un día. Elegir el mismo lo quita. */
export function Animo({ dia }: { dia: Dia }) {
  const animo = usePiso().piso.jornada(dia).mood;
  const anotar = useAnotarDia();
  return <Caras valor={animo} onElegir={(i) => anotar(dia, { mood: animo === i ? null : i })} />;
}
