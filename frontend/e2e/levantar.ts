import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { GenericContainer, Network, Wait } from 'testcontainers';

/** Levanta la imagen de producción con un Postgres vacío, o usa lo que haya en BASE_URL. */
export default async function levantar() {
  if (process.env.BASE_URL) return;
  const red = await new Network().start();
  const db = await new PostgreSqlContainer('postgres:18-alpine')
    .withNetwork(red)
    .withNetworkAliases('db')
    .start();
  const app = await new GenericContainer(process.env.IMAGEN ?? 'piso88:latest')
    .withNetwork(red)
    .withEnvironment({
      DATABASE_URL: `postgres://${db.getUsername()}:${db.getPassword()}@db:5432/${db.getDatabase()}`,
      // Todas las pruebas abren cuentas desde la misma dirección.
      INTENTOS_POR_MINUTO: '1000',
    })
    .withExposedPorts(8080)
    .withWaitStrategy(Wait.forHttp('/api/salud', 8080))
    .start();
  process.env.BASE_URL = `http://${app.getHost()}:${app.getMappedPort(8080)}`;
  return async () => {
    await app.stop();
    await db.stop();
    await red.stop();
  };
}
