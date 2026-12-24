import type { Piso } from '@/piso/dominio';
import { rangos } from './dominio';
import { brechaDe, experiencia, misionDe, nivelDe, rangoDe } from './reglas';

export interface Progreso {
  readonly xp: number;
  readonly mision: boolean;
  readonly cobrada: boolean;
  readonly daño: number;
  readonly debilitado: boolean;
  readonly cerrada: boolean;
}
export function progresoDe(piso: Piso): Progreso {
  const m = misionDe(piso);
  const b = brechaDe(piso);
  return {
    xp: experiencia(piso),
    mision: m.completa,
    cobrada: m.cobrada,
    daño: b.daño,
    debilitado: b.debilitado,
    cerrada: b.cerrada,
  };
}

export interface Novedades {
  readonly xp: number;
  readonly golpe: number;
  readonly subeNivel: boolean;
  readonly anuncios: readonly (readonly [titulo: string, texto: string])[];
}
/** Lo que merece celebrarse entre dos momentos del mismo piso. */
export function novedades(antes: Progreso, ahora: Progreso): Novedades {
  const nivel = nivelDe(ahora.xp);
  const subeNivel = antes.xp > 0 && nivel > nivelDe(antes.xp);
  const rango = rangoDe(nivel);
  const anuncios: [string, string][] = [];
  if (subeNivel)
    anuncios.push(
      rango > rangoDe(nivelDe(antes.xp))
        ? [`Ascenso a rango ${rangos[rango]?.letra}`, `Nivel ${nivel}. La ciudad ya sabe quién eres.`]
        : [`Nivel ${nivel}`, '+3 puntos de atributo y +40 créditos.'],
    );
  if (ahora.mision && !antes.mision && !ahora.cobrada)
    anuncios.push(['Misión diaria lista', 'Tu recompensa te espera en Sistema.']);
  if (ahora.debilitado && !antes.debilitado && !ahora.cerrada)
    anuncios.push(['El guardián cayó', 'Ve a Sistema y cierra la brecha.']);
  return {
    xp: Math.max(0, ahora.xp - antes.xp),
    golpe: Math.max(0, ahora.daño - antes.daño),
    subeNivel,
    anuncios,
  };
}
