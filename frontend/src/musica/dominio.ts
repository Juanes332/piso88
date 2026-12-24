import { z } from 'zod';
import { numero, registro, texto } from '@/compartido/campos';

export const estadosDisco = ['Por escuchar', 'Escuchando', 'Escuchado'] as const;
export const esquemaEscucha = registro('esc', {
  d: z.string(),
  ts: numero,
  t: z.string(),
  a: texto,
  m: z.number().default(3),
});
export const esquemaDisco = registro('disco', {
  t: z.string(),
  a: texto,
  /** Canción, Álbum, Artista o Podcast. */ ty: texto,
  /** Índice de `estadosDisco`. */ st: numero,
  r: numero,
  g: texto,
  l: texto,
  nt: texto,
});
export const esquemaPlaylist = registro('plist', {
  t: z.string(),
  mo: texto,
  /** Canciones, una por línea. */ so: texto,
  l: texto,
});
export const esquemaPractica = registro('prac', { d: z.string(), ins: z.string(), min: numero, nt: texto });
export type Escucha = z.infer<typeof esquemaEscucha>;
export type Disco = z.infer<typeof esquemaDisco>;
export type Playlist = z.infer<typeof esquemaPlaylist>;
export type Practica = z.infer<typeof esquemaPractica>;
