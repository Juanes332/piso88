import { useState } from 'react';
import { usePuertos } from '@/puertos';

const LADO = 1400;
async function encoger(f: Blob): Promise<Blob> {
  const img = await createImageBitmap(f);
  const k = Math.min(1, LADO / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((si, no) =>
    c.toBlob((b) => (b ? si(b) : no(new Error('Sin imagen'))), 'image/jpeg', 0.85),
  );
}

/** Sube una foto y entrega su id. `onOcupado` permite bloquear el envío mientras tanto. */
export function CampoFoto({
  valor,
  onCambiar,
  onOcupado,
}: {
  valor: string;
  onCambiar: (id: string) => void;
  onOcupado: (v: boolean) => void;
}) {
  const { fotos } = usePuertos();
  const [estado, setEstado] = useState(valor ? 'Ya tiene foto' : '');
  return (
    <label>
      Foto tuya (opcional)
      <input
        type="file"
        accept="image/*"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          onOcupado(true);
          setEstado('Subiendo…');
          try {
            onCambiar(await fotos.subir(await encoger(f)));
            setEstado('Foto lista');
          } catch {
            setEstado('No se pudo subir esa foto');
          }
          onOcupado(false);
        }}
      />
      <span className="sm mut" role="status">
        {estado}
      </span>
    </label>
  );
}
/** La foto, o nada si no hay. */
export function Foto({ id, className }: { id: string; className?: string }) {
  const { fotos } = usePuertos();
  return id ? <img src={fotos.url(id)} alt="" className={className} loading="lazy" /> : null;
}
