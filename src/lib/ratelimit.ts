import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { env } from '@/lib/env'
import { createMemoryLimit } from '@/lib/memory-limit'

// Redis compartido vía integración Upstash (Vercel Marketplace).
// La integración usa el prefijo KV_ (no UPSTASH_), así que Redis.fromEnv()
// no sirve aquí — hay que pasar las credenciales explícitas.
const redis = new Redis({
  url: env('KV_REST_API_URL')!,
  token: env('KV_REST_API_TOKEN')!,
  // Por defecto reintenta 5 veces (varios segundos): el visitante esperaría con el formulario enviado
  retry: { retries: 1, backoff: () => 150 },
})

// Sliding window: cuota compartida entre todas las instancias serverless,
// con un respaldo en memoria por si Redis no responde.
function createLimiter(max: number, prefix: string) {
  return {
    remote: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(max, '1 h'),
      prefix,
      analytics: true,
    }),
    local: createMemoryLimit(max, 60 * 60 * 1000),
  }
}

export const contactRatelimit = createLimiter(3, 'ratelimit:contact')
export const leadsRatelimit = createLimiter(5, 'ratelimit:leads')

/**
 * Comprueba el límite. Si Redis no responde (base borrada, red, credenciales), usa
 * el contador en memoria en vez de romper el formulario o dejarlo sin límite.
 */
export async function withinLimit(limiter: ReturnType<typeof createLimiter>, key: string): Promise<boolean> {
  try {
    const { success, reason } = await limiter.remote.limit(key)
    // Si Redis tarda demasiado, la librería aprueba sin contar
    return reason === 'timeout' ? limiter.local(key) : success
  } catch (err) {
    console.error('[ratelimit] Redis no disponible, límite en memoria', err)
    return limiter.local(key)
  }
}
