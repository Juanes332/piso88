import { getRouteApi } from '@tanstack/react-router';
import type { ComponentType } from 'react';
import { Chips, Titulo } from '@/compartido/ui/piezas';
import type { ParteMusica } from '../partes';
import { Coleccion } from './Coleccion';
import { Practicar } from './Practicar';
import { Registro } from './Registro';
import { Sonando } from './Sonando';
import './estilos.css';

const ruta = getRouteApi('/_piso/musica');
const nombres = [
  ['registro', 'Registro'],
  ['sonando', 'Sonando'],
  ['coleccion', 'Colección'],
  ['practicar', 'Practicar'],
] as const;
const vistas: Record<ParteMusica, ComponentType> = {
  registro: Registro,
  sonando: Sonando,
  coleccion: Coleccion,
  practicar: Practicar,
};

export function PaginaMusica() {
  const { parte = 'registro' } = ruta.useSearch();
  const navegar = ruta.useNavigate();
  const Vista = vistas[parte];
  return (
    <div className="page stackg">
      <div className="row sp wrap">
        <Titulo objeto="musica">Música</Titulo>
        <Chips
          etiqueta="Sección de música"
          valor={parte}
          opciones={nombres}
          onElegir={(p) => void navegar({ search: (s) => ({ ...s, parte: p }), resetScroll: false })}
        />
      </div>
      <div className="stackg">
        <Vista />
      </div>
    </div>
  );
}
