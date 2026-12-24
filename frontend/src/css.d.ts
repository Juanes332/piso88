import 'react';

declare module 'react' {
  interface CSSProperties {
    /** Variables que leen los estilos. */
    [v: `--${string}`]: string | number | undefined;
  }
}
