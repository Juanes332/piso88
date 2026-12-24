/** Campos crudos de un registro, tal como viajan. */
export type Crudo = Readonly<Record<string, unknown>> & { readonly id: string };
export type Crudos = Readonly<Record<string, Crudo>>;
/** Parche campo a campo por id. En un campo, null lo borra. En lugar del parche, null borra el registro. */
export type Cambios = Readonly<Record<string, Readonly<Record<string, unknown>> | null>>;

/** Aplica los cambios igual que el servidor. */
export function fundir(actuales: Crudos, cambios: Cambios): Crudos {
  const final: Record<string, Crudo> = { ...actuales };
  for (const [id, parche] of Object.entries(cambios)) {
    if (!parche) {
      delete final[id];
      continue;
    }
    const campos = Object.entries({ ...final[id], ...parche, id }).filter(
      ([, v]) => v !== null && v !== undefined,
    );
    final[id] = { ...Object.fromEntries(campos), id };
  }
  return final;
}

/** Los cambios que devuelven todo a como estaba. */
export function inverso(actuales: Crudos, cambios: Cambios): Cambios {
  return Object.fromEntries(
    Object.entries(cambios).map(([id, parche]) => {
      const antes = actuales[id];
      if (!antes) return [id, null];
      if (!parche) return [id, antes];
      return [id, Object.fromEntries(Object.keys(parche).map((k) => [k, antes[k] ?? null]))];
    }),
  );
}

export const nuevoId = (prefijo = 'x') =>
  prefijo + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
