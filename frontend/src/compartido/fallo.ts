/** Un fallo que se puede mostrar tal cual. `codigo` es lo que se consulta para decidir. */
export class Fallo extends Error {
  readonly codigo: string;
  constructor(codigo: string, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}
/** Fallos pasajeros: conviene reintentar. */
export const esPasajero = (e: unknown) =>
  e instanceof Fallo && (e.codigo === 'sin_conexion' || e.codigo === 'interno');
