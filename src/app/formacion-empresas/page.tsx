import type { Metadata } from 'next'
import FormacionPage from './FormacionPage'

const title = 'Formación para encargados de tienda: workshops in company'
const description =
  'Workshops de medio día para encargados y equipos de tienda: rutinas, liderazgo y lectura de KPI. Plan de acción por tienda y seguimiento a 4 semanas.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/formacion-empresas' },
  openGraph: { title, description, url: '/formacion-empresas', images: ['/images/og.png'] },
}

export default function Page() {
  return <FormacionPage />
}
