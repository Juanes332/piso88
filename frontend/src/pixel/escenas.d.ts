import type { Ambiente } from '@/ajustes/dominio';

export type TipoEscena = 'room' | 'roof' | 'vault' | 'drive' | 'glass' | 'gate';
export interface Escena {
  readonly cv: HTMLCanvasElement;
  readonly k: TipoEscena;
}
/** Lo que las escenas muestran del piso. Son proporciones de 0 a 1 salvo que se diga otra cosa. */
export interface Mundo {
  ambiente: Exclude<Ambiente, 'auto'>;
  /** Hábitos cumplidos hoy. */ luces: number;
  /** Presupuesto que queda. */ boveda: number;
  /** Avance del enfoque. */ ruta: number;
  enRuta: boolean;
  /** Número de vasos. */ vasos: number;
  suena: boolean;
  inventario: readonly string[];
  /** Índice de rango. */ rango: number;
  /** Índice del guardián. */ guardian: number;
  /** Energía que le queda al guardián. */ energia: number;
  /** Índices de guardianes vencidos. */ ecos: readonly number[];
}
export function ajustar(cambios: Partial<Mundo>): void;
export function servirAgua(): void;
export function golpear(daño: number): void;
export function celebrar(): void;
export function crearEscena(cv: HTMLCanvasElement, k: TipoEscena): Escena;
export function pintar(e: Escena, quieta: boolean): void;
/** Reacciona a un toque en el apartamento, en píxeles de pantalla. */
export function tocar(e: Escena, x: number, y: number): 'tocadiscos' | null;
export function pintarFondo(cv: HTMLCanvasElement): void;
