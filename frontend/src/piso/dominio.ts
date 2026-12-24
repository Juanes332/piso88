import { z } from 'zod';
import { esquemaCierre, esquemaEntrada } from '@/agenda/dominio';
import { type Ajustes, esquemaAjustes } from '@/ajustes/dominio';
import { esquemaLibro } from '@/biblioteca/dominio';
import { esquemaMenu } from '@/comidas/dominio';
import type { Dia } from '@/compartido/fechas';
import { esquemaJornada, esquemaNota, idJornada, type Jornada, jornadaVacia } from '@/diario/dominio';
import { esquemaAhorro, esquemaFijo, esquemaMovimiento } from '@/finanzas/dominio';
import { esquemaHabito } from '@/habitos/dominio';
import { esquemaLista } from '@/listas/dominio';
import { esquemaMeta } from '@/metas/dominio';
import { esquemaDisco, esquemaEscucha, esquemaPlaylist, esquemaPractica } from '@/musica/dominio';
import type { Crudos } from '@/registros/dominio';
import { esquemaBrecha } from '@/sistema/dominio';

const esquemas = {
  cfg: esquemaAjustes,
  hab: esquemaHabito,
  dia: esquemaJornada,
  item: esquemaEntrada,
  cierre: esquemaCierre,
  gasto: esquemaMovimiento,
  fijo: esquemaFijo,
  ahorro: esquemaAhorro,
  libro: esquemaLibro,
  meta: esquemaMeta,
  nota: esquemaNota,
  esc: esquemaEscucha,
  disco: esquemaDisco,
  plist: esquemaPlaylist,
  prac: esquemaPractica,
  brecha: esquemaBrecha,
  comida: esquemaMenu,
  chk: esquemaLista,
};
type Esquemas = typeof esquemas;
export type Tipo = keyof Esquemas;
export type Registro<K extends Tipo = Tipo> = { [T in K]: z.infer<Esquemas[T]> }[K];
type Cajones = { readonly [K in Tipo]: readonly Registro<K>[] };

/** Todo lo que hay en el piso en un instante. Las funciones de dominio lo reciben y no lo modifican. */
export interface Piso extends Cajones {
  readonly ajustes: Ajustes;
  /** Nunca falta: un día sin datos es una jornada vacía. */
  jornada(d: Dia): Jornada;
  buscar<K extends Tipo>(tipo: K, id: string): Registro<K> | undefined;
}

export const ID_AJUSTES = 'cfg';
/** Hasta que la persona empieza el suyo, el piso muestra datos de ejemplo. */
export const estaEstrenado = (crudos: Crudos) => ID_AJUSTES in crudos;

export function abrirPiso(crudos: Crudos): Piso {
  const cajones = Object.fromEntries(Object.keys(esquemas).map((k) => [k, [] as unknown[]])) as Record<
    Tipo,
    unknown[]
  >;
  const porId = new Map<string, unknown>();
  for (const crudo of Object.values(crudos)) {
    const tipo = crudo.kind;
    if (typeof tipo !== 'string' || !Object.hasOwn(esquemas, tipo)) continue;
    const r = esquemas[tipo as Tipo].safeParse(crudo);
    // Un registro ilegible no debe impedir ver los demás.
    if (!r.success) {
      console.warn('Registro ilegible', crudo.id, r.error.issues);
      continue;
    }
    cajones[tipo as Tipo].push(r.data);
    porId.set(`${tipo}:${crudo.id}`, r.data);
  }
  // Cada cajón solo recibió registros validados por el esquema de su tipo.
  const buscar = <K extends Tipo>(tipo: K, id: string) =>
    porId.get(`${tipo}:${id}`) as Registro<K> | undefined;
  const vacias = new Map<Dia, Jornada>();
  return {
    ...(cajones as unknown as Cajones),
    ajustes: buscar('cfg', ID_AJUSTES) ?? esquemaAjustes.parse({ id: ID_AJUSTES, kind: 'cfg' }),
    jornada: (d) => {
      const j = buscar('dia', idJornada(d)) ?? vacias.get(d) ?? jornadaVacia(d);
      vacias.set(d, j);
      return j;
    },
    buscar,
  };
}
