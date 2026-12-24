import { z } from 'zod';
import { conJson, pedir } from '@/compartido/infra/http';
import type { Almacen, Fotos } from '../puertos';

const MAX_POR_LOTE = 500;
const lista = z.object({ registros: z.array(z.looseObject({ id: z.string() })) });

export const almacenHttp: Almacen = {
  async listar(signal) {
    const { registros } = lista.parse(await pedir('/api/registros', { signal }));
    return Object.fromEntries(registros.map((r) => [r.id, r]));
  },
  async aplicar(lotes) {
    const todos = lotes.flatMap((l) => Object.entries(l)).map(([id, parche]) => ({ id, parche }));
    // Solo una copia importada, o mucho tiempo sin conexión, pasa del máximo.
    for (let i = 0; i < todos.length; i += MAX_POR_LOTE)
      await pedir('/api/cambios', conJson('POST', { cambios: todos.slice(i, i + MAX_POR_LOTE) }));
  },
};

export const fotosHttp: Fotos = {
  async subir(foto) {
    const r = await pedir('/api/fotos', {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg' },
      body: foto,
    });
    return z.object({ id: z.string() }).parse(r).id;
  },
  url: (id) => `/api/fotos/${encodeURIComponent(id)}`,
};
