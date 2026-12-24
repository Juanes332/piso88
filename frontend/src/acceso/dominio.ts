export interface Persona {
  readonly id: string;
  readonly email: string;
}
export interface Credenciales {
  readonly email: string;
  readonly clave: string;
}
export const MIN_CLAVE = 10;
/** Destino tras entrar: solo rutas propias. */
export const destinoSeguro = (ruta: string | undefined) => (ruta && /^\/(?![/\\])/.test(ruta) ? ruta : '/');
