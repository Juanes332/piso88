import type { Credenciales, Persona } from './dominio';

export interface Porteria {
  /** null si no hay sesión abierta. */
  quien(): Promise<Persona | null>;
  entrar(c: Credenciales): Promise<Persona>;
  registrar(c: Credenciales): Promise<Persona>;
  cambiarClave(actual: string, nueva: string): Promise<void>;
  salir(): Promise<void>;
}
