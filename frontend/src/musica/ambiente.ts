import { avisar } from '@/compartido/avisos';
import { type IdAmbiente, idsAmbiente } from './catalogo';
import { crearEstado, useEstado } from './estado';
import { sonarAmbiente } from './sonido/ambientes';

export const SIN_SONIDO = 'Este navegador no permite sonido aquí';

const mezcla = crearEstado<Readonly<Record<IdAmbiente, number>>>({
  olas: 0,
  lluvia: 0,
  viento: 0,
  fuego: 0,
  grillos: 0,
});
/** Volumen de 0 a 100. */
export const useAmbiente = (id: IdAmbiente) => useEstado(mezcla, (m) => m[id]);
export function ponerAmbiente(id: IdAmbiente, volumen: number) {
  if (sonarAmbiente(id, volumen)) mezcla.poner({ ...mezcla.leer(), [id]: volumen });
  else avisar(SIN_SONIDO);
}
export const silenciarAmbientes = () => idsAmbiente.forEach((id) => ponerAmbiente(id, 0));
