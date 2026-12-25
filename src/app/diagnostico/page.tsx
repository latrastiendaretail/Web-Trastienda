import type { Metadata } from 'next'
import DiagnosticoPage from './DiagnosticoPage'

const title = 'Diagnóstico de tienda: dónde se pierde tu venta'
const description =
  '30 minutos con gente que ha gestionado tiendas para ver dónde se pierde la venta y qué cambiar primero. Consultoría de ejecución retail en tienda.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/diagnostico' },
  openGraph: { title, description, url: '/diagnostico', images: ['/images/og.png'] },
}

/** `?v=tienda` cambia la cabecera y los síntomas para dueños de una tienda. */
export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string | string[] }> }) {
  const { v } = await searchParams
  return <DiagnosticoPage variant={v === 'tienda' ? 'tienda' : 'empresa'} />
}
