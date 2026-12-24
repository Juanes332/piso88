import { avisar } from '@/compartido/avisos';
import { prioridades, repeticiones } from '@/agenda/dominio';
import { leyendoAhora } from '@/biblioteca/reglas';
import { useLeer } from '@/biblioteca/ui/useLeer';
import { formatoDia, hoy, mayuscula } from '@/compartido/fechas';
import { rafaga } from '@/compartido/ui/rafaga';
import { dinero } from '@/finanzas/dominio';
import { escuchar } from '@/musica/reglas';
import { useCambiar, usePiso } from '@/piso/consultas';
import type { Piso } from '@/piso/dominio';
import { nuevoId } from '@/registros/dominio';
import { type Captura, entender } from '../dominio';

export function describir(c: Captura, piso: Piso): string {
  switch (c.tipo) {
    case 'nota':
      return 'Nota en el diario';
    case 'lectura':
      return `${c.paginas} páginas en ${leyendoAhora(piso)[0]?.t ?? 'tu próximo libro'}`;
    case 'gasto':
      return `Gasto de ${dinero(c.monto, piso.ajustes.cur)} en ${c.categoria}`;
    case 'cancion':
      return `${c.titulo}${c.artista ? ` de ${c.artista}` : ''}, en tu registro de música`;
    case 'practica':
      return `${c.minutos} min de práctica: ${c.instrumento}`;
    case 'evento':
    case 'tarea':
      return [
        `${mayuscula(c.tipo)}: ${c.texto}`,
        formatoDia(c.dia, { weekday: 'long', day: 'numeric', month: 'short' }).toLowerCase() +
          (c.hora && ` a las ${c.hora}`),
        ...(c.prioridad ? [`prioridad ${prioridades[c.prioridad]?.toLowerCase()}`] : []),
        ...(c.repite ? [repeticiones[c.repite].toLowerCase()] : []),
      ].join(', ');
  }
}

/** Entiende una frase y la guarda donde toca. Devuelve false si no pudo guardarla. */
export function useCapturar() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const leer = useLeer();
  return (frase: string): boolean => {
    const c = entender(frase);
    if (!c) return false;
    const guardar = (campos: Record<string, unknown>) =>
      cambiar({ [nuevoId()]: campos }, `Guardado: ${describir(c, piso)}`);
    switch (c.tipo) {
      case 'nota':
        guardar({ kind: 'nota', t: c.texto });
        break;
      case 'lectura': {
        const libro = leyendoAhora(piso)[0];
        if (!libro) {
          avisar('Añade primero un libro en Biblioteca');
          return false;
        }
        leer(libro, c.paginas);
        break;
      }
      case 'gasto':
        guardar({ kind: 'gasto', d: hoy(), c: c.categoria, n: c.monto, s: c.concepto });
        break;
      case 'cancion':
        cambiar(escuchar(piso, c.titulo, c.artista), 'Registrada');
        rafaga('note', 20);
        break;
      case 'practica':
        guardar({ kind: 'prac', d: hoy(), ins: c.instrumento, min: c.minutos });
        break;
      case 'evento':
      case 'tarea':
        guardar({
          kind: 'item',
          type: c.tipo,
          t: c.texto,
          d: c.dia,
          h: c.hora,
          pr: c.prioridad,
          tags: c.etiquetas,
          rep: c.repite,
          min: 60,
        });
    }
    return true;
  };
}
