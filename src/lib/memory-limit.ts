/**
 * Límite en memoria por ventana deslizante. Cada instancia serverless cuenta por
 * separado, así que solo sirve de respaldo cuando la base de datos no responde.
 */
export function createMemoryLimit(max: number, windowMs: number) {
  const hits = new Map<string, number[]>()

  return (key: string, now = Date.now()): boolean => {
    // Poda para que el mapa no crezca sin fin
    if (hits.size > 1000) {
      for (const [k, times] of hits) {
        if (now - times[times.length - 1] >= windowMs) hits.delete(k)
      }
    }

    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
    const allowed = recent.length < max
    if (allowed) recent.push(now)
    hits.set(key, recent)
    return allowed
  }
}
