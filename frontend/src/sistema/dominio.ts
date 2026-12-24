import { z } from 'zod';
import { registro } from '@/compartido/campos';

/** Brecha semanal cerrada: `d` es el lunes y `b` el guardián vencido. */
export const esquemaBrecha = registro('brecha', { d: z.string(), b: z.number() });
export type Brecha = z.infer<typeof esquemaBrecha>;

export const rangos = [
  { letra: 'E', desde: 1, color: '#8f8dad' },
  { letra: 'D', desde: 4, color: '#7fd6a0' },
  { letra: 'C', desde: 8, color: '#6aa9f0' },
  { letra: 'B', desde: 12, color: '#a98cf0' },
  { letra: 'A', desde: 17, color: '#ffc27a' },
  { letra: 'S', desde: 23, color: '#ff8fb0' },
] as const;
export const atributos = [
  { id: 'fu', nombre: 'Fuerza', de: 'hábitos cumplidos', color: '#ff9d84', titulo: 'Constancia de acero' },
  { id: 'ag', nombre: 'Agilidad', de: 'tareas cerradas', color: '#e6d06a', titulo: 'Mano rápida' },
  { id: 'vi', nombre: 'Vitalidad', de: 'agua y sueño', color: '#7fd6a0', titulo: 'Batería llena' },
  { id: 'in', nombre: 'Inteligencia', de: 'lectura y enfoque', color: '#6aa9f0', titulo: 'Mente nocturna' },
  { id: 'pe', nombre: 'Percepción', de: 'música y diario', color: '#ee86b7', titulo: 'Oído fino' },
] as const;
export const guardianes = [
  { nombre: 'El Luego', hace: 'siempre quiere empezar mañana' },
  { nombre: 'Insomnio', hace: 'apaga tu energía de noche' },
  { nombre: 'Scroll Infinito', hace: 'se come tus horas' },
  { nombre: 'Caos', hace: 'esconde lo que buscas' },
  { nombre: 'La Excusa', hace: 'cambia de cara cada día' },
  { nombre: 'Ruido', hace: 'no te deja pensar' },
] as const;
export const articulos = [
  { id: 'rug', nombre: 'Alfombra holográfica', precio: 60 },
  { id: 'pet', nombre: 'Pétalos de neón', precio: 80 },
  { id: 'dro', nombre: 'Dron de reparto', precio: 120 },
  { id: 'let', nombre: 'Letrero de rango', precio: 150 },
  { id: 'arc', nombre: 'Máquina arcade', precio: 200 },
  { id: 'aur', nombre: 'Aura del despertar', precio: 250 },
] as const;
