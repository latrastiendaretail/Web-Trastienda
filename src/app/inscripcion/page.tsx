import type { Metadata } from 'next'
import InscripcionPageClient from './InscripcionPageClient'

export const metadata: Metadata = {
  title: 'Curso de KPIs para retail: lista de espera',
  description:
    'Curso online de KPIs para managers y store managers de retail: ventas, tráfico, conversión, cesta media y UPT. Apúntate y te avisamos cuando abra.',
  alternates: { canonical: '/inscripcion' },
}

export default function Page() {
  return <InscripcionPageClient />
}
