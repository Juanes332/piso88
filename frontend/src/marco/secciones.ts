import type { LinkProps } from '@tanstack/react-router';
import type { Icono } from '@/pixel/dibujos.js';

export const secciones = [
  { to: '/', nombre: 'Hoy', icono: 'hoy' },
  { to: '/sistema', nombre: 'Sistema', icono: 'sistema' },
  { to: '/habitos', nombre: 'Hábitos', icono: 'habitos' },
  { to: '/tareas', nombre: 'Tareas', icono: 'tareas' },
  { to: '/biblioteca', nombre: 'Biblioteca', icono: 'libros' },
  { to: '/musica', nombre: 'Música', icono: 'musica' },
  { to: '/gastos', nombre: 'Gastos', icono: 'dinero' },
  { to: '/semana', nombre: 'Semana', icono: 'semana' },
  { to: '/diario', nombre: 'Diario', icono: 'diario' },
  { to: '/metas', nombre: 'Metas', icono: 'metas' },
  { to: '/enfoque', nombre: 'Enfoque', icono: 'enfoque' },
  { to: '/comidas', nombre: 'Comidas', icono: 'comidas' },
  { to: '/listas', nombre: 'Listas', icono: 'listas' },
  { to: '/resumen', nombre: 'Resumen', icono: 'resumen' },
  { to: '/fechas', nombre: 'Fechas', icono: 'mas' },
] as const satisfies readonly { to: LinkProps['to']; nombre: string; icono: Icono }[];
