import { z } from 'zod';
import { Fallo } from '@/compartido/fallo';
import { conJson, pedir } from '@/compartido/infra/http';
import type { Porteria } from '../puertos';

const persona = z.object({ id: z.string(), email: z.string() });

export const porteriaHttp: Porteria = {
  async quien() {
    try {
      return persona.parse(await pedir('/api/yo'));
    } catch (e) {
      if (e instanceof Fallo && e.codigo === 'sin_sesion') return null;
      throw e;
    }
  },
  entrar: async (c) => persona.parse(await pedir('/api/sesion', conJson('POST', c))),
  registrar: async (c) => persona.parse(await pedir('/api/registro', conJson('POST', c))),
  cambiarClave: async (actual, nueva) => void (await pedir('/api/clave', conJson('PUT', { actual, nueva }))),
  salir: async () => void (await pedir('/api/sesion', { method: 'DELETE' })),
};
