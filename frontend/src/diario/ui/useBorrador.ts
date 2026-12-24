import { useEffect, useRef, useState } from 'react';

const ESPERA = 700;
/** Texto que se guarda solo al dejar de escribir, al salir del campo y al irse de la página. */
export function useBorrador(guardado: string, guardar: (texto: string) => void) {
  const [borrador, setBorrador] = useState<string | null>(null);
  const pendiente = useRef<{ texto: string; reloj: ReturnType<typeof setTimeout> } | null>(null);
  const alGuardar = useRef(guardar);
  useEffect(() => {
    alGuardar.current = guardar;
  });
  const [soltar] = useState(() => () => {
    const p = pendiente.current;
    pendiente.current = null;
    if (p) {
      clearTimeout(p.reloj);
      alGuardar.current(p.texto);
    }
    setBorrador(null);
  });
  useEffect(() => {
    const alOcultar = () => {
      if (document.hidden) soltar();
    };
    document.addEventListener('visibilitychange', alOcultar);
    return () => {
      document.removeEventListener('visibilitychange', alOcultar);
      soltar();
    };
  }, [soltar]);
  return {
    texto: borrador ?? guardado,
    pendiente: borrador !== null && borrador !== guardado,
    soltar,
    escribir(texto: string) {
      setBorrador(texto);
      if (pendiente.current) clearTimeout(pendiente.current.reloj);
      pendiente.current = {
        texto,
        reloj: setTimeout(() => {
          pendiente.current = null;
          alGuardar.current(texto);
        }, ESPERA),
      };
    },
  };
}
