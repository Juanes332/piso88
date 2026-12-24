import { describe, expect, test } from 'vitest';
import { entender } from './dominio';

const MIERCOLES = '2026-01-07';
const agenda = { dia: MIERCOLES, conFecha: false, hora: '', prioridad: 0, etiquetas: [], repite: '' };

describe('entender', () => {
  test.each([
    [
      'Dentista el martes a las 3',
      { ...agenda, tipo: 'evento', texto: 'Dentista', dia: '2026-01-13', conFecha: true, hora: '15:00' },
    ],
    [
      'Pagar la luz el viernes !alta #casa',
      {
        ...agenda,
        tipo: 'tarea',
        texto: 'Pagar la luz',
        dia: '2026-01-09',
        conFecha: true,
        prioridad: 3,
        etiquetas: ['casa'],
      },
    ],
    [
      'regar plantas cada lunes',
      { ...agenda, tipo: 'tarea', texto: 'Regar plantas', dia: '2026-01-12', conFecha: true, repite: 'sem' },
    ],
    [
      'vuelo 3 de enero 8:30',
      { ...agenda, tipo: 'evento', texto: 'Vuelo', dia: '2027-01-03', conFecha: true, hora: '08:30' },
    ],
    [
      'cumpleaños de Ana 5/2',
      {
        ...agenda,
        tipo: 'evento',
        texto: 'Cumpleaños de Ana',
        dia: '2026-02-05',
        conFecha: true,
        repite: 'ano',
      },
    ],
    ['comprar pan', { ...agenda, tipo: 'tarea', texto: 'Comprar pan' }],
    ['gasté 20 mil en almuerzo', { tipo: 'gasto', monto: 20000, concepto: 'Almuerzo', categoria: 'Comida' }],
    ['$12,50 cine', { tipo: 'gasto', monto: 12.5, concepto: 'Cine', categoria: 'Ocio' }],
    ['leí 12 páginas', { tipo: 'lectura', paginas: 12 }],
    ['escuché Luz de pasillo de Duna 9', { tipo: 'cancion', titulo: 'Luz de pasillo', artista: 'Duna 9' }],
    ['practiqué 30 min de guitarra', { tipo: 'practica', minutos: 30, instrumento: 'Guitarra' }],
    ['nota: domingos sin planes', { tipo: 'nota', texto: 'Domingos sin planes' }],
    ['   ', null],
  ])('%s', (frase, esperado) => {
    expect(entender(frase, MIERCOLES)).toEqual(esperado);
  });
});
