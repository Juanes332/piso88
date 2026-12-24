import { z } from 'zod';
import { Fallo } from '../fallo';

const cuerpoDeFallo = z.object({ codigo: z.string(), mensaje: z.string() });

export async function pedir(ruta: string, opciones: RequestInit = {}): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(ruta, opciones);
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new Fallo('sin_conexion', 'Sin conexión con tu piso');
  }
  if (r.status === 204) return undefined;
  const cuerpo: unknown = await r.json().catch(() => undefined);
  if (r.ok) return cuerpo;
  const f = cuerpoDeFallo.safeParse(cuerpo);
  // Sin cuerpo propio responde un intermediario: el servidor no está.
  if (!f.success) throw new Fallo('sin_conexion', 'Tu piso no responde');
  throw new Fallo(f.data.codigo, f.data.mensaje);
}

export const conJson = (method: string, cuerpo: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(cuerpo),
});
