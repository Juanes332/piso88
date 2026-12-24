import { useEffect, useRef } from 'react';
import { flotar, rafaga } from '@/compartido/ui/rafaga';
import { celebrar, golpear } from '@/pixel/escenas.js';
import { usePiso } from '@/piso/consultas';
import { anunciar, descartar, useAnuncio } from '../anuncios';
import { novedades, type Progreso, progresoDe } from '../progreso';

/** Un salto mayor no viene de un toque, sino de recuperar una copia o de otro dispositivo. */
const SALTO = 400;

/** Mira cómo cambia el piso y celebra lo que se gana. */
export function VigiaDelSistema() {
  const { piso, esEjemplo } = usePiso();
  const antes = useRef<{ esEjemplo: boolean; progreso: Progreso } | null>(null);
  useEffect(() => {
    const progreso = progresoDe(piso);
    const previo = antes.current;
    antes.current = { esEjemplo, progreso };
    if (!previo || previo.esEjemplo !== esEjemplo) return;
    const n = novedades(previo.progreso, progreso);
    if (n.xp >= SALTO) return;
    if (n.xp) flotar(`+${n.xp} XP`);
    if (n.golpe) golpear(n.golpe);
    if (n.subeNivel) {
      celebrar();
      rafaga('star', 46);
    }
    n.anuncios.forEach(([titulo, texto]) => anunciar(titulo, texto));
  }, [piso, esEjemplo]);
  return <Anuncio />;
}

function Anuncio() {
  const { anuncio, visible } = useAnuncio();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Reabrirlo lo pone por encima de un diálogo abierto después.
    ref.current?.hidePopover();
    ref.current?.showPopover();
  }, [visible]);
  return (
    <div
      ref={ref}
      popover="manual"
      id="sysp"
      className={visible ? 'sysw on' : 'sysw'}
      role="status"
      onClick={descartar}
    >
      <p className="sm mut">Aviso del Sistema</p>
      <h2>{anuncio?.titulo}</h2>
      <p>{anuncio?.texto}</p>
    </div>
  );
}
