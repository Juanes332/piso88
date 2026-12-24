// La regla de dependencias: ui e infra conocen al dominio, nunca al revés.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'dominio-puro',
      comment: 'El dominio no conoce React, la red ni la interfaz.',
      severity: 'error',
      from: { path: '/(dominio|puertos|reglas)[^/]*\\.ts$', pathNot: '\\.test\\.ts$' },
      to: { path: '(node_modules/.*(react|@tanstack)|/(ui|infra)/|\\.tsx$)' },
    },
    {
      name: 'infra-solo-en-la-raiz',
      comment: 'Solo principal.tsx elige los adaptadores. El resto usa los puertos.',
      severity: 'error',
      from: { pathNot: '(^src/principal\\.tsx$|/infra/|\\.test\\.tsx?$)' },
      to: { path: '/infra/' },
    },
    { name: 'sin-ciclos', severity: 'error', from: { pathNot: 'rutas' }, to: { circular: true, pathNot: 'rutas' } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: { extensions: ['.ts', '.tsx', '.js'] },
  },
};
