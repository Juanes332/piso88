/** Colores de lomo. `Libro.c` es su índice. */
export const lomos = ['#ff9d7e', '#4fc4c0', '#ffc27a', '#e79ac4', '#b7a6f5', '#8ec3ee'] as const;
export const lomoDe = (c: number) => lomos[c] ?? lomos[0];
