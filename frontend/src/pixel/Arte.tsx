import type { ComponentProps } from 'react';

/** Pinta marcado generado por dibujos.js, que nunca incluye texto de la persona. */
export const Arte = ({ de, ...resto }: { de: string } & Omit<ComponentProps<'span'>, 'children'>) => (
  <span {...resto} style={{ display: 'block', ...resto.style }} dangerouslySetInnerHTML={{ __html: de }} />
);
