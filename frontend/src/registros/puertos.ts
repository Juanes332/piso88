import type { Cambios, Crudos } from './dominio';

/** Dónde viven los registros de quien entró. */
export interface Almacen {
  listar(señal?: AbortSignal): Promise<Crudos>;
  /** Aplica los lotes en orden, todos o ninguno. Repetirlo no cambia el resultado. */
  aplicar(lotes: readonly Cambios[]): Promise<void>;
}
export interface Fotos {
  subir(foto: Blob): Promise<string>;
  url(id: string): string;
}
/** Recuerda en este dispositivo lo que aún no llegó al servidor. */
export interface Memoria {
  /** Recoge lo que alguien dejó pendiente y lo olvida. */
  recoger(persona: string): readonly Cambios[];
  recordar(persona: string, lotes: readonly Cambios[]): void;
}
