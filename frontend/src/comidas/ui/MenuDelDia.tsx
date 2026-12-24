import { useState } from 'react';
import { type Dia, formatoDia } from '@/compartido/fechas';
import { useCambiar, usePiso } from '@/piso/consultas';
import { comidas, idMenu } from '../dominio';

export function MenuDelDia({ dia, esHoy }: { dia: Dia; esHoy: boolean }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const menu = piso.buscar('comida', idMenu(dia));
  return (
    <div className={esHoy ? 'ml now' : 'ml'}>
      <h3>{formatoDia(dia, { weekday: 'long', day: 'numeric' })}</h3>
      {comidas.map(([comida, nombre]) => (
        <CampoComida
          key={comida}
          nombre={nombre}
          valor={menu?.[comida] ?? ''}
          onGuardar={(texto) => cambiar({ [idMenu(dia)]: { kind: 'comida', d: dia, [comida]: texto } })}
        />
      ))}
    </div>
  );
}

/** Se guarda al salir del campo o con Intro. */
function CampoComida({
  nombre,
  valor,
  onGuardar,
}: {
  nombre: string;
  valor: string;
  onGuardar: (texto: string) => void;
}) {
  // Solo mientras se escribe: así lo que llega de otro dispositivo se ve, pero no pisa lo tecleado.
  const [borrador, setBorrador] = useState<string | null>(null);
  const guardar = () => {
    const texto = borrador?.trim();
    setBorrador(null);
    if (texto !== undefined && texto !== valor) onGuardar(texto);
  };
  return (
    <label>
      {nombre}
      <input
        maxLength={500}
        value={borrador ?? valor}
        onChange={(e) => setBorrador(e.target.value)}
        onBlur={guardar}
        onKeyDown={(e) => {
          if (e.key === 'Enter') guardar();
        }}
      />
    </label>
  );
}
