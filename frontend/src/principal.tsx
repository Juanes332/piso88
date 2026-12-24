import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { consultaPersona } from '@/acceso/consultas';
import { porteriaHttp } from '@/acceso/infra/http';
import { avisar } from '@/compartido/avisos';
import { esPasajero, Fallo } from '@/compartido/fallo';
import { PROPIO } from '@/piso/consultas';
import { ProveerPuertos, type Puertos } from '@/puertos';
import { pistasIndexedDB } from '@/musica/infra/indexeddb';
import { crearCola } from '@/registros/cola';
import { almacenHttp, fotosHttp } from '@/registros/infra/http';
import { memoriaLocal } from '@/registros/infra/memoria';
import { routeTree } from './rutas.gen';
import './estilos/fuentes.css';
import './estilos/estilos.css';

// Única raíz de composición: aquí, y solo aquí, se eligen los adaptadores.
const cola = crearCola({
  almacen: almacenHttp,
  memoria: memoriaLocal,
  alVaciar: () => void queryClient.invalidateQueries({ queryKey: PROPIO }),
  alCortarse: () => avisar('Sin conexión todavía. Tus cambios se guardarán al volver.'),
  alFallar: (e) => {
    avisar(e instanceof Fallo ? e.message : 'No se pudo guardar');
    siCaducoLaSesion(e);
  },
});
const puertos: Puertos = {
  almacen: almacenHttp,
  cola,
  fotos: fotosHttp,
  pistas: pistasIndexedDB,
  porteria: porteriaHttp,
};

const siCaducoLaSesion = (e: unknown) => {
  if (!(e instanceof Fallo) || e.codigo !== 'sin_sesion') return;
  queryClient.setQueryData(consultaPersona(puertos.porteria).queryKey, null);
  void router.invalidate();
};
const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: siCaducoLaSesion }),
  mutationCache: new MutationCache({ onError: siCaducoLaSesion }),
  defaultOptions: { queries: { retry: (n, e) => esPasajero(e) && n < 3 } },
});
const router = createRouter({
  routeTree,
  context: { queryClient, puertos },
  scrollRestoration: true,
  defaultPreload: 'intent',
});
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Falta #raiz');
createRoot(raiz).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ProveerPuertos puertos={puertos}>
        <RouterProvider router={router} />
      </ProveerPuertos>
    </QueryClientProvider>
  </StrictMode>,
);
