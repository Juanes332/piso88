import { hoy, lunesDe, sumar } from '@/compartido/fechas';
import { monedaLocal } from '@/finanzas/dominio';
import type { Bot } from '@/habitos/dominio';
import type { Crudo, Crudos } from '@/registros/dominio';
import { guardianDe } from '@/sistema/reglas';

/** Cuánto vale aproximadamente un dólar, para que los montos resulten creíbles. */
const cambio: Record<string, number> = { COP: 4000, MXN: 18, USD: 1, EUR: 1, ARS: 1400, CLP: 900, PEN: 4 };

/** Un piso con semanas de vida, para ver la plataforma en marcha antes de estrenar el propio. */
export function pisoDeEjemplo(): Crudos {
  const t = hoy();
  const lunes = lunesDe(t);
  const moneda = monedaLocal();
  const r = cambio[moneda] ?? 1;
  const todo: Record<string, Crudo> = {};
  const poner = (id: string, campos: object) => {
    todo[id] = { ...todo[id], ...campos, id };
  };
  const serie = <T>(prefijo: string, filas: readonly T[], f: (fila: T, i: number) => object) =>
    filas.forEach((fila, i) => poner(prefijo + i, f(fila, i)));
  const enDia = (atras: number, campos: object) => {
    const d = sumar(t, -atras);
    poner(`d${d}`, { kind: 'dia', d, ...campos });
  };

  poner('cfg', {
    kind: 'cfg',
    cur: moneda,
    budget: 900 * r,
    amb: 'auto',
    acc: 'Coral',
    bg: 12,
    inv: ['rug'],
    pt: { fu: 4, in: 5, vi: 3 },
  });
  const habitos: [string, Bot, number, string][] = [
    ['Moverme', 'ballena', 30, 'min'],
    ['Leer', 'pulpo', 15, 'pág.'],
    ['Meditar', 'medusa', 1, ''],
    ['Sin pantallas de noche', 'tortuga', 1, ''],
    ['Cocinar en casa', 'cangrejo', 1, ''],
    ['Ordenar 10 min', 'pez', 1, ''],
  ];
  serie('h', habitos, ([n, c, g, u], o) => ({ kind: 'hab', n, c, g, u, o }));

  // Jornadas
  for (let i = 0; i < 40; i++) {
    if (i === 17) continue; // Un día en blanco, para que se vea un día libre.
    const hechos = habitos.flatMap(([, , g], h) =>
      (i ? (i * 7 + h * 5) % 11 > 2 : [0, 2, 5].includes(h)) ? [[`h_h${h}`, g] as const] : [],
    );
    enDia(i, {
      water: i ? 4 + ((i * 3) % 5) : 5,
      sleep: 6.5 + ((i * 3) % 5) / 2,
      ...(i ? { mood: [3, 4, 2, 3, 4, 1, 3][i % 7] } : { h_h1: 5 }),
      ...Object.fromEntries(hechos),
    });
  }
  enDia(1, { note: 'Caminé hasta el parque y no miré el teléfono. Quiero más tardes así.' });
  enDia(3, { note: 'Día largo, pero cerré lo pendiente.' });
  [12, 20, 0, 15, 31, 8, 18].forEach((pg, i) => enDia(i, { pg }));
  (
    [
      [0, 50],
      [1, 75],
      [2, 25],
      [3, 100],
      [5, 50],
      [6, 25],
    ] as const
  ).forEach(([a, foc]) => enDia(a, { foc }));
  [1, 2, 4, 5, 6].forEach((a) => enDia(a, { mz: true }));
  const canciones = [
    ['Azotea', 'Clara Voltio'],
    ['Corriente alterna', 'Los Fusibles'],
    ['Luz de pasillo', 'Duna 9'],
    ['Bolero del ascensor', 'Trío Relé'],
    ['Noches de cobre', 'Clara Voltio'],
  ] as const;
  canciones.forEach(([titulo, a], i) => enDia(i + 1, { so: { t: titulo, a } }));

  // Agenda
  const evento = (dia: number, h: string, min: number, texto: string, mio = false) => ({
    kind: 'item',
    type: 'evento',
    d: sumar(lunes, dia),
    h,
    min,
    t: texto,
    mio,
  });
  const hoyEn = Math.round((Date.parse(t) - Date.parse(lunes)) / 864e5);
  serie(
    'ev',
    [
      evento(0, '09:00', 60, 'Reunión de equipo'),
      evento(1, '18:00', 90, 'Clase de cerámica', true),
      evento(3, '15:00', 60, 'Dentista'),
      evento(4, '19:30', 120, 'Cena con Laura', true),
      evento(6, '10:00', 120, 'Paseo largo', true),
      evento(hoyEn, '17:30', 45, 'Llamar a mamá', true),
    ],
    (e) => e,
  );
  poner('cu', { kind: 'item', type: 'evento', t: 'Cumpleaños de Ana', d: sumar(t, -347), rep: 'ano' });
  poner('co0', {
    kind: 'item',
    type: 'evento',
    mu: true,
    mio: true,
    t: 'Concierto: Los Fusibles',
    nt: 'Teatro Central',
    d: sumar(t, 24),
    h: '20:00',
    min: 180,
  });
  const tarea = (t: string, campos: object = {}) => ({ kind: 'item', type: 'tarea', t, ...campos });
  serie(
    't',
    [
      tarea('Preparar la presentación', {
        d: t,
        pr: 3,
        li: 'Trabajo',
        tags: ['clientes'],
        st: 'curso',
        fm: 50,
        sub: [
          { t: 'Guion', ok: true },
          { t: 'Diapositivas', ok: false },
          { t: 'Ensayo', ok: false },
        ],
      }),
      tarea('Renovar el pasaporte', { d: sumar(t, 1), pr: 3, li: 'Personal' }),
      tarea('Lavar las sábanas', { d: sumar(t, 2), pr: 1, li: 'Casa', rep: 'sem' }),
      tarea('Buscar curso de fotografía', { pr: 2, li: 'Personal', tags: ['ideas'] }),
      tarea('Responder correos atrasados', { d: sumar(t, -1), pr: 1, li: 'Trabajo', st: 'curso' }),
      tarea('Organizar las fotos del viaje', { li: 'Personal' }),
      tarea('Enviar el informe', { d: t }),
      tarea('Comprar plantas', { d: sumar(lunes, 5) }),
    ],
    (e) => e,
  );
  serie(
    'td',
    [
      ['Pedir cita médica', 0],
      ['Archivar facturas', 1],
      ['Comprar bombillos', 1],
      ['Revisar el contrato', 2],
      ['Llamar al banco', 3],
      ['Limpiar la nevera', 3],
      ['Enviar regalos', 5],
    ] as const,
    ([texto, a], i) =>
      tarea(texto, {
        d: sumar(t, -a),
        od: sumar(t, -a),
        ok: true,
        li: ['Personal', 'Casa', 'Trabajo'][i % 3],
      }),
  );

  // Finanzas
  serie(
    'g',
    [
      [0, 'Comida', 9, 'Almuerzo'],
      [0, 'Transporte', 3, 'Taxi'],
      [1, 'Comida', 42, 'Mercado'],
      [2, 'Ocio', 14, 'Cine'],
      [4, 'Casa', 60, 'Internet y luz'],
      [6, 'Salud', 22, 'Farmacia'],
      [8, 'Comida', 38, 'Mercado'],
      [11, 'Ocio', 25, 'Concierto'],
      [13, 'Casa', 210, 'Arreglo de la cocina'],
    ] as const,
    ([a, c, n, s]) => ({
      kind: 'gasto',
      d: sumar(t, -a).slice(0, 7) === t.slice(0, 7) ? sumar(t, -a) : t,
      c,
      n: n * r,
      s,
    }),
  );
  poner('fi0', { kind: 'fijo', t: 'Arriendo', n: 300 * r, day: 5 });
  poner('fi1', { kind: 'fijo', t: 'Música en streaming', n: 5 * r, day: 12 });
  poner('ah0', { kind: 'ahorro', t: 'Viaje en tren', n: 600 * r, k: 210 * r });

  // Biblioteca
  const libro = (titulo: string, p: number, leidas: number, campos: object) => ({
    kind: 'libro',
    t: titulo,
    p,
    r: leidas,
    ...campos,
  });
  serie(
    'b',
    [
      libro('La ventana encendida', 312, 187, {
        a: 'Autora de ejemplo',
        c: 1,
        st: 'leyendo',
        u: 2,
        ci: 'La ciudad también aprende a dormir.',
      }),
      libro('Cocina de medianoche', 220, 64, { a: 'Otra autora de ejemplo', c: 2, st: 'leyendo', u: 1 }),
      libro('Breve historia del neón', 260, 0, { c: 5, st: 'quiero' }),
      libro('Aprender a parar', 198, 0, { c: 0, st: 'quiero' }),
      ...(
        [
          ['Cartas de invierno', 240, 5],
          ['El oficio de mirar', 410, 4],
          ['Jardín pequeño', 180, 3],
          ['Mapa de azoteas', 356, 5],
          ['Lo que dura', 290, 4],
        ] as const
      ).map(([titulo, p, ra], i) =>
        libro(titulo, p, p, { c: (i * 2 + 2) % 6, st: 'fin', ra, end: sumar(t, -i * 30 - 5) }),
      ),
    ],
    (l) => l,
  );

  // Metas, notas, comidas y listas
  serie(
    'm',
    [
      ['Una semana en la playa', 'Mirar fechas en marzo', 'playa'],
      ['Subir mi primera cumbre', 'Caminar 8 km el sábado', 'montaña'],
      ['Terminar el curso de ilustración', 'Entregar la lección 6', 'estudio'],
    ] as const,
    ([titulo, x, e]) => ({ kind: 'meta', t: titulo, x, e }),
  );
  serie(
    'n',
    [
      'Regalo para Laura: el libro de recetas que vio en la feria.',
      'Idea: domingos sin planes hasta el mediodía.',
    ],
    (texto) => ({ kind: 'nota', t: texto }),
  );
  (
    [
      ['Avena con fruta', 'Lentejas', 'Sopa de tomate'],
      ['Huevos', 'Arroz con pollo', 'Ensalada'],
      ['Yogur', 'Pasta al pesto', 'Tortilla'],
      ['Avena', 'Sobras de pasta', 'Tacos'],
      ['Tostadas', 'Pescado al horno', 'Pizza en casa'],
    ] as const
  ).forEach(([des, alm, cen], i) =>
    poner(`me${sumar(lunes, i)}`, { kind: 'comida', d: sumar(lunes, i), des, alm, cen }),
  );
  const lista = (titulo: string, ...its: (readonly [string, boolean])[]) => ({
    kind: 'chk',
    t: titulo,
    its: its.map(([texto, ok]) => ({ t: texto, ok })),
  });
  serie(
    'ch',
    [
      lista(
        'Compra',
        ['Tomates', true],
        ['Pasta', false],
        ['Pollo', false],
        ['Avena', true],
        ['Limones', false],
      ),
      lista('Para ver', ['El documental de trenes', true], ['La serie que recomendó Laura', false]),
      lista('Maleta de playa', ['Bloqueador', false], ['Libro', false], ['Audífonos', false]),
    ],
    (l) => l,
  );

  // Música
  serie(
    'di',
    [
      ['Noches de cobre', 'Clara Voltio', 'Álbum', 1, 0, 'Indie'],
      ['Corriente alterna', 'Los Fusibles', 'Canción', 2, 5, 'Rock'],
      ['Luz de pasillo', 'Duna 9', 'Álbum', 2, 4, 'Electrónica'],
      ['Bolero del ascensor', 'Trío Relé', 'Canción', 2, 4, 'Bolero'],
      ['Lluvia en do menor', 'Elena Prisma', 'Álbum', 0, 0, 'Clásica'],
      ['Azotea', 'Clara Voltio', 'Canción', 0, 0, 'Indie'],
    ] as const,
    ([titulo, a, ty, st, nota, g]) => ({ kind: 'disco', t: titulo, a, ty, st, r: nota, g }),
  );
  serie(
    'pl',
    [
      ['Mañanas sin prisa', 'Despertar', 'Azotea\nLuz de pasillo\nCorriente alterna'],
      ['Cabeza en silencio', 'Enfocarme', 'Lluvia en do menor\nNoches de cobre'],
      ['Correr hasta el puente', 'Moverme', 'Corriente alterna\nAzotea'],
    ] as const,
    ([titulo, mo, so]) => ({ kind: 'plist', t: titulo, mo, so }),
  );
  serie(
    'pr',
    [
      [0, 25],
      [1, 40],
      [2, 20],
      [4, 45],
      [5, 30],
      [7, 35],
    ] as const,
    ([a, min], i) => ({
      kind: 'prac',
      d: sumar(t, -a),
      ins: 'Guitarra',
      min,
      nt: ['Cambios de acordes', 'Bolero del ascensor', 'Escalas'][i % 3],
    }),
  );
  serie('es', [0, 0, 1, 1, 1, 2, 3, 4, 4, 6], (a, i) => {
    const [titulo = '', artista = ''] = canciones[i % canciones.length] ?? [];
    return {
      kind: 'esc',
      d: sumar(t, -a),
      ts: Date.now() - a * 864e5 - i * 1e5,
      t: titulo,
      a: artista,
      m: [4, 3, 2, 3, 4, 1][i % 6],
    };
  });
  [1, 2].forEach((a) => {
    const d = sumar(lunes, -7 * a);
    poner(`br${d}`, { kind: 'brecha', d, b: guardianDe(d) });
  });
  return todo;
}
