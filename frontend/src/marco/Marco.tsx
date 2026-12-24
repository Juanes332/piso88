import { Link, Outlet, useLocation } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { acentos } from '@/ajustes/dominio';
import { Ajustes } from '@/ajustes/ui/Ajustes';
import { Estreno } from '@/ajustes/ui/Estreno';
import { Buscador } from '@/buscar/ui/Buscador';
import { cerrarAviso, useAviso } from '@/compartido/avisos';
import { aDia } from '@/compartido/fechas';
import { ProveerDialogos, useDialogos } from '@/compartido/ui/Dialogo';
import { Dibujo } from '@/compartido/ui/piezas';
import { rafaga } from '@/compartido/ui/rafaga';
import { useAhora } from '@/compartido/ui/useAhora';
import { VigiaDeEnfoque } from '@/enfoque/ui/VigiaDeEnfoque';
import { MiniReproductor } from '@/musica/ui/MiniReproductor';
import { pieza } from '@/pixel/dibujos.js';
import { Fondo } from '@/pixel/Escena';
import { usePiso } from '@/piso/consultas';
import { VigiaDelSistema } from '@/sistema/ui/VigiaDelSistema';
import { secciones } from './secciones';
import './estilos.css';

/** Todo lo que rodea a una sección. */
export function Marco() {
  const { piso } = usePiso();
  const dia = aDia(useAhora());
  const acento = acentos[piso.ajustes.acc];
  useEffect(() => {
    document.documentElement.style.setProperty('--acc', acento);
  }, [acento]);
  return (
    <ProveerDialogos>
      <Fondo />
      <Cabecera />
      {/* Al cambiar el día, cada sección empieza de nuevo en el día correcto. */}
      <main key={dia} onClickCapture={chispear}>
        <Outlet />
      </main>
      <MiniReproductor />
      <VigiaDeEnfoque />
      <VigiaDelSistema />
      <Tostada />
    </ProveerDialogos>
  );
}

/** Burbujas en el botón y brillo en su tarjeta. */
function chispear(e: React.MouseEvent) {
  const boton = e.target instanceof Element ? e.target.closest('button.b,.b2,.pb,#tiles a,#nav a') : null;
  if (!boton) return;
  rafaga('bub', 5);
  const tarjeta = boton.closest('.card');
  if (!tarjeta) return;
  tarjeta.classList.remove('lit');
  void tarjeta.getBoundingClientRect();
  tarjeta.classList.add('lit');
}

function Cabecera() {
  const { esEjemplo } = usePiso();
  const { abrir } = useDialogos();
  return (
    <>
      {esEjemplo && (
        <div id="demo" className="row">
          <span>Son datos de ejemplo, no se guardan.</span>
          <button type="button" onClick={() => abrir(<Estreno />)}>
            Empezar el mío
          </button>
        </div>
      )}
      <header id="top" onClickCapture={chispear}>
        <span className="brand">
          <svg
            width="34"
            height="34"
            viewBox="0 0 34 34"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: pieza('marca') }}
          />
          Piso 88
        </span>
        <Navegacion />
        <button type="button" className="ic" aria-label="Buscar" onClick={() => abrir(<Buscador />)}>
          <Dibujo de="buscar" />
        </button>
        <button type="button" className="ic" aria-label="Ajustes" onClick={() => abrir(<Ajustes />)}>
          <Dibujo de="cfg" />
        </button>
      </header>
    </>
  );
}

function Navegacion() {
  const nav = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    const n = nav.current;
    const e = n?.querySelector<HTMLElement>('[aria-current]');
    if (n && e) n.scrollLeft = e.offsetLeft - n.clientWidth / 2 + e.offsetWidth / 2;
  }, [pathname]);
  return (
    <nav id="nav" ref={nav} aria-label="Secciones">
      {secciones.map((s) => (
        <Link key={s.to} to={s.to} activeOptions={{ exact: true, includeSearch: false }}>
          <Dibujo de={s.icono} />
          {s.nombre}
        </Link>
      ))}
    </nav>
  );
}

function Tostada() {
  const aviso = useAviso();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current?.matches(':popover-open')) ref.current.hidePopover();
    ref.current?.showPopover();
  }, [aviso]);
  return (
    <div ref={ref} popover="manual" id="toast" className={aviso ? 'on' : undefined} role="status">
      <span>{aviso?.texto}</span>
      {aviso?.deshacer && (
        <button
          type="button"
          onClick={() => {
            aviso.deshacer?.();
            cerrarAviso();
          }}
        >
          Deshacer
        </button>
      )}
    </div>
  );
}
