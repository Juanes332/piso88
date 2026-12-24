/** Estaciones que se componen solas. Cómo suena cada una está en `sonido/partituras.ts`. */
export const estaciones = {
  neon: { nombre: 'Neón bajo la lluvia', detalle: 'Sintetizadores lentos para la noche' },
  lenta: { nombre: 'Ascensor lento', detalle: 'Acordes largos para bajar el ritmo' },
  coral: { nombre: 'Jardín hidropónico', detalle: 'Campanas suaves y espaciadas' },
  faro: { nombre: 'Turno de noche', detalle: 'Ritmo tranquilo para concentrarte' },
  sol: { nombre: 'Sol en la azotea', detalle: 'Punteo alegre para arrancar' },
} as const;
export type IdEstacion = keyof typeof estaciones;
export const idsEstacion = ['neon', 'lenta', 'coral', 'faro', 'sol'] as const satisfies readonly IdEstacion[];

/** Sonidos de fondo que se mezclan entre sí. */
export const ambientes = {
  olas: 'Autopista lejana',
  lluvia: 'Lluvia',
  viento: 'Viento',
  fuego: 'Estufa',
  grillos: 'Grillos',
} as const;
export type IdAmbiente = keyof typeof ambientes;
export const idsAmbiente = [
  'olas',
  'lluvia',
  'viento',
  'fuego',
  'grillos',
] as const satisfies readonly IdAmbiente[];
