/** El enlace si es https, o vacío. Uno guardado puede venir de otra parte, así que se comprueba al pintarlo. */
export const enlaceSeguro = (enlace: string) => {
  const limpio = enlace.trim();
  return /^https:\/\//i.test(limpio) && URL.canParse(limpio) ? limpio : '';
};
const sitios = [
  ['spotify', 'Spotify'],
  ['youtu', 'YouTube'],
  ['apple', 'Apple Music'],
  ['deezer', 'Deezer'],
  ['soundcloud', 'SoundCloud'],
  ['tidal', 'Tidal'],
] as const;
export function nombreDelSitio(enlace: string) {
  const { hostname } = new URL(enlace);
  return sitios.find(([parte]) => hostname.includes(parte))?.[1] ?? hostname.replace('www.', '');
}
