import { Campo } from '@/compartido/ui/campos';

/** Impide enviar solo espacios, que el servidor rechaza. */
export const ALGO_ESCRITO = '.*\\S.*';

export const CampoEnlace = ({
  etiqueta,
  valor,
  onCambiar,
}: {
  etiqueta: string;
  valor: string;
  onCambiar: (v: string) => void;
}) => (
  <Campo
    etiqueta={etiqueta}
    type="url"
    placeholder="https://"
    pattern="https://.+"
    title="Un enlace que empiece por https://"
    maxLength={2000}
    valor={valor}
    onCambiar={onCambiar}
  />
);
