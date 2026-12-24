import { createContext, type ReactNode, use } from 'react';
import type { Porteria } from '@/acceso/puertos';
import type { AbrirPistas } from '@/musica/puertos';
import type { Cola } from '@/registros/cola';
import type { Almacen, Fotos } from '@/registros/puertos';

export interface Puertos {
  readonly almacen: Almacen;
  readonly cola: Cola;
  readonly fotos: Fotos;
  readonly pistas: AbrirPistas;
  readonly porteria: Porteria;
}
const Contexto = createContext<Puertos | null>(null);

export const ProveerPuertos = ({ puertos, children }: { puertos: Puertos; children: ReactNode }) => (
  <Contexto value={puertos}>{children}</Contexto>
);
export function usePuertos(): Puertos {
  const p = use(Contexto);
  if (!p) throw new Error('Falta ProveerPuertos');
  return p;
}
