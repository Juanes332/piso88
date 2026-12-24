import type { Bot } from '@/habitos/dominio';
import type { Paisaje } from '@/metas/dominio';

export type Icono =
  | 'hoy'
  | 'sistema'
  | 'habitos'
  | 'tareas'
  | 'libros'
  | 'musica'
  | 'dinero'
  | 'semana'
  | 'diario'
  | 'metas'
  | 'enfoque'
  | 'comidas'
  | 'listas'
  | 'resumen'
  | 'mas'
  | 'buscar'
  | 'cfg'
  | 'play'
  | 'pausa'
  | 'sig'
  | 'ant'
  | 'azar'
  | 'Casa'
  | 'Transporte'
  | 'Salud'
  | 'Ocio'
  | 'Otros'
  | 'Ingreso'
  | 'Comida';
export type Objeto = Exclude<
  Icono,
  | 'hoy'
  | 'buscar'
  | 'cfg'
  | 'play'
  | 'pausa'
  | 'sig'
  | 'ant'
  | 'azar'
  | 'Casa'
  | 'Transporte'
  | 'Salud'
  | 'Ocio'
  | 'Otros'
  | 'Ingreso'
  | 'Comida'
  | 'libros'
>;
export type Particula = 'star' | 'coin' | 'note' | 'page' | 'bub';
export type Pieza = 'marca' | 'libro' | 'hoja' | 'metro' | 'pend' | 'base' | 'brazo';
export type Articulo = 'rug' | 'pet' | 'dro' | 'let' | 'arc' | 'aur';

// Todas devuelven marcado SVG propio, sin texto de la persona. Se pintan con <Arte>.
export function bot(
  k: Bot,
  o?: { dormido?: boolean; escala?: number; corona?: boolean; chispa?: boolean },
): string;
export const nombresBot: Record<Bot, string>;
export function cara(animo: number): string;
export function icono(k: Icono): string;
export function particula(k: Particula): string;
/** Contenido para un <svg> ya abierto. */
export function pieza(k: Pieza): string;
/** Contenido para un <svg> ya abierto. */
export function torreDeCiudad(i: number): string;
export function paisaje(k: Paisaje): string;
export function portada(texto: string): string;
export function disco(texto: string): string;
export function vinilo(texto: string): string;
export function disquete(color: string, conseguido: boolean): string;
export function objeto(k: Objeto): string;
export function camaDurmiendo(): string;
export function insignia(rango: number): string;
export function guardian(i: number): string;
export function articulo(id: Articulo): string;
export function semilla(texto: string): number;
/** Paleta de celebraciones y logros. */
export const CO: readonly string[];
