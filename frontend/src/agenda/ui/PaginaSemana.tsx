import { getRouteApi } from '@tanstack/react-router';
import { lunesDe, mesDe } from '@/compartido/fechas';
import type { Opcion } from '@/compartido/ui/campos';
import { Chips } from '@/compartido/ui/piezas';
import { useHoy } from '@/compartido/ui/useAhora';
import { VistaMes } from './VistaMes';
import { VistaSemana } from './VistaSemana';
import './estilos.css';

const ruta = getRouteApi('/_piso/semana');
const vistas: readonly Opcion<'semana' | 'mes'>[] = [
  ['semana', 'Semana'],
  ['mes', 'Mes'],
];

export function PaginaSemana() {
  const { vista = 'semana', semana, mes } = ruta.useSearch();
  const navegar = ruta.useNavigate();
  const hoy = useHoy();
  // Lo que coincide con hoy se queda fuera de la dirección, para que un marcador no envejezca.
  const irASemana = (lunes: string) =>
    void navegar({
      search: (s) => ({ ...s, vista: undefined, semana: lunes === lunesDe(hoy) ? undefined : lunes }),
      resetScroll: false,
    });
  return (
    <div className="page stackg">
      <Chips
        etiqueta="Vista"
        opciones={vistas}
        valor={vista}
        onElegir={(v) =>
          void navegar({
            search: (s) => ({ ...s, vista: v === 'mes' ? v : undefined }),
            resetScroll: false,
          })
        }
      />
      {vista === 'mes' ? (
        <VistaMes
          mes={mes ?? mesDe(hoy)}
          hoy={hoy}
          onMes={(m) =>
            void navegar({
              search: (s) => ({ ...s, mes: m === mesDe(hoy) ? undefined : m }),
              resetScroll: false,
            })
          }
          onDia={(d) => irASemana(lunesDe(d))}
        />
      ) : (
        <VistaSemana lunes={semana ?? lunesDe(hoy)} hoy={hoy} onSemana={irASemana} />
      )}
    </div>
  );
}
