/** Lo que se ve de Música, tal como aparece en la URL. */
export const partesMusica = ['registro', 'sonando', 'coleccion', 'practicar'] as const;
export type ParteMusica = (typeof partesMusica)[number];
/** En el mismo orden que `estadosDisco`. */
export const filtrosDisco = ['por-escuchar', 'escuchando', 'escuchado'] as const;
export type FiltroDisco = (typeof filtrosDisco)[number];
