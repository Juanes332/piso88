/** Una canción subida por la persona. */
export interface Pista {
  readonly id: string;
  readonly nombre: string;
  readonly audio: Blob;
}
/** Dónde se guardan las canciones subidas. */
export interface Pistas {
  listar(): Promise<readonly Pista[]>;
  guardar(pista: Pista): Promise<void>;
  quitar(id: string): Promise<void>;
}
export type AbrirPistas = (persona: string) => Pistas;
