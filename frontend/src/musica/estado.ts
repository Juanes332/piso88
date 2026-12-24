import { useSyncExternalStore } from 'react';

/** Un valor que vive fuera de React y avisa cuando cambia. */
export interface Estado<T> {
  leer(): T;
  poner(valor: T): void;
  suscribir(oyente: () => void): () => void;
}
export function crearEstado<T>(inicial: T): Estado<T> {
  let actual = inicial;
  const oyentes = new Set<() => void>();
  return {
    leer: () => actual,
    poner: (valor) => {
      actual = valor;
      oyentes.forEach((f) => f());
    },
    suscribir: (f) => {
      oyentes.add(f);
      return () => void oyentes.delete(f);
    },
  };
}
/** `elegir` debe devolver algo que ya está en el estado, no un objeto nuevo. */
export const useEstado = <T, R>(estado: Estado<T>, elegir: (valor: T) => R): R =>
  useSyncExternalStore(estado.suscribir, () => elegir(estado.leer()));
