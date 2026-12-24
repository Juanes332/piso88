import { type ComponentProps, type ReactNode, useId } from 'react';

type Base = { etiqueta: ReactNode; valor: string; onCambiar: (v: string) => void };

export function Campo({
  etiqueta,
  valor,
  onCambiar,
  ...resto
}: Base & Omit<ComponentProps<'input'>, 'value' | 'onChange'>) {
  return (
    <label>
      {etiqueta}
      <input {...resto} value={valor} onChange={(e) => onCambiar(e.target.value)} />
    </label>
  );
}
export function Area({
  etiqueta,
  valor,
  onCambiar,
  ...resto
}: Base & Omit<ComponentProps<'textarea'>, 'value' | 'onChange'>) {
  return (
    <label>
      {etiqueta}
      <textarea rows={3} {...resto} value={valor} onChange={(e) => onCambiar(e.target.value)} />
    </label>
  );
}
export type Opcion<T extends string> = readonly [valor: T, texto: ReactNode];
/** Lista desplegable. */
export function Selector<T extends string>({
  etiqueta,
  valor,
  opciones,
  onCambiar,
}: {
  etiqueta: ReactNode;
  valor: T;
  opciones: readonly Opcion<T>[];
  onCambiar: (v: T) => void;
}) {
  return (
    <label>
      {etiqueta}
      <select
        value={valor}
        onChange={(e) => {
          const o = opciones.find(([v]) => v === e.target.value);
          if (o) onCambiar(o[0]);
        }}
      >
        {opciones.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
/** Opciones con dibujo, a la vista. */
export function Eleccion<T extends string>({
  etiqueta,
  valor,
  opciones,
  onCambiar,
}: {
  etiqueta: string;
  valor: T;
  opciones: readonly Opcion<T>[];
  onCambiar: (v: T) => void;
}) {
  const nombre = useId();
  return (
    <fieldset className="limpio">
      <legend>{etiqueta}</legend>
      <div className="pick">
        {opciones.map(([v, t]) => (
          <label key={v}>
            <input type="radio" name={nombre} checked={v === valor} onChange={() => onCambiar(v)} />
            {t}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
