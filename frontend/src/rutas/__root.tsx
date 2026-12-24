import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router';
import type { Puertos } from '@/puertos';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient; puertos: Puertos }>()({
  component: Outlet,
  notFoundComponent: () => (
    <main className="page stackg">
      <h1>Este piso no existe</h1>
      <Link to="/">Volver a casa</Link>
    </main>
  ),
  errorComponent: ({ error, reset }: { error: unknown; reset: () => void }) => (
    <main className="page stackg">
      <h1>Se fue la luz</h1>
      <p>{error instanceof Error ? error.message : 'Algo falló'}</p>
      <button className="b" onClick={reset}>
        Reintentar
      </button>
    </main>
  ),
});
