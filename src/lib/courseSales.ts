import { env } from '@/lib/env'

/** Cursos con página de venta propia. */
export const COURSE_LANDINGS: Record<string, string> = { 'curso-de-kpis': '/curso-kpi' }

/**
 * ¿Se puede comprar? Un curso publicado, sí. Uno en "próximamente" con página de venta, solo
 * en local, con COURSE_SALES_PREVIEW=1 y la clave de prueba de Stripe: en la web pública una
 * tarjeta de prueba daría acceso gratis a cualquiera.
 */
export function isCourseOnSale(course: { slug: string; status: string }): boolean {
  if (course.status === 'published') return true
  return (
    process.env.NODE_ENV !== 'production' &&
    env('COURSE_SALES_PREVIEW') === '1' &&
    !!env('STRIPE_SECRET_KEY')?.startsWith('sk_test_') &&
    course.status === 'coming_soon' &&
    course.slug in COURSE_LANDINGS
  )
}

export function formatPrice(cents: number): string {
  return (cents / 100).toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: cents % 100 ? 2 : 0,
  })
}
