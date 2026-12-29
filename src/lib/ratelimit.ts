import { createHmac } from 'node:crypto'
import { env } from '@/lib/env'
import { createMemoryLimit } from '@/lib/memory-limit'
import { createServiceClient } from '@/lib/supabase/service'

const WINDOW_SECONDS = 60 * 60

// Cuota compartida entre todas las instancias (función check_rate_limit, migración 022),
// con un respaldo en memoria por si la base de datos no responde.
function createLimiter(max: number, prefix: string) {
  return { max, prefix, local: createMemoryLimit(max, WINDOW_SECONDS * 1000) }
}

export const contactRatelimit = createLimiter(3, 'contact')
export const leadsRatelimit = createLimiter(5, 'leads')

// La IP es un dato personal: se guarda solo su HMAC
function hashKey(key: string): string {
  return createHmac('sha256', env('SUPABASE_SERVICE_ROLE_KEY')!).update(key).digest('hex')
}

/**
 * Comprueba el límite y cuenta el envío. Si la base de datos falla o tarda, usa el
 * contador en memoria en vez de romper el formulario o dejarlo sin límite.
 */
export async function withinLimit(limiter: ReturnType<typeof createLimiter>, key: string): Promise<boolean> {
  try {
    const { data, error } = await createServiceClient()
      .rpc('check_rate_limit', {
        p_key: `${limiter.prefix}:${hashKey(key)}`,
        p_max: limiter.max,
        p_window_seconds: WINDOW_SECONDS,
      })
      .abortSignal(AbortSignal.timeout(2000))
    if (error) throw new Error(error.message)
    return data
  } catch (err) {
    console.error('[ratelimit] Supabase no disponible, límite en memoria', err)
    return limiter.local(key)
  }
}
