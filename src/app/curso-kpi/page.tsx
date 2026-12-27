import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import ManageCookiesButton from '@/components/ManageCookiesButton'
import WaitlistForm from '@/components/WaitlistForm'
import { formatPrice, isCourseOnSale } from '@/lib/courseSales'
import { createServiceClient } from '@/lib/supabase/service'
import SalesQuestion from './SalesQuestion'

const COURSE_SLUG = 'curso-de-kpis'
const title = 'Curso KPI para tiendas: aprende a leer tus números'
const description =
  'Curso online para encargados y store managers: venta, presupuesto, N-1, tráfico, conversión, cesta media y UPT. Con fichas para usar en tu tienda.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/curso-kpi' },
  openGraph: { title, description, url: '/curso-kpi', images: ['/images/og.png'] },
}

const HERO = {
  encargado: {
    title: 'Aprende a leer los KPI de tu tienda',
    text: 'La venta dice qué ha pasado. Los KPI que la construyen te dicen por qué. Un curso online para encargados que tienen que explicar sus números y decidir qué cambiar.',
    problemTitle: '«Estamos al \u20117\u00a0%. Hay que vender más.»',
    problem: 'Eso no es una acción, es describir el problema. Antes de pedirle nada al equipo hay que saber qué ha pasado de verdad.',
  },
  salto: {
    title: 'El salto a encargado se gana con los números',
    text: 'Vender bien te hace buen vendedor. Entender por qué sube o baja la venta te hace encargado. Aprende a leer los KPI de una tienda antes de que te los pidan.',
    problemTitle: '¿Por qué la tienda está al \u20115\u00a0%?',
    problem: 'Te lo van a preguntar en la primera reunión con tu area manager, y «ha entrado menos gente» no basta. Aquí aprendes a explicarlo y a proponer qué cambiar.',
  },
}

const KPIS = [
  { name: 'Ventas', idea: 'La venta es el detector, no el diagnóstico.' },
  { name: 'Presupuesto', idea: 'Dice si has llegado; no dice por qué.' },
  { name: 'N-1', idea: 'No compares porcentajes, compara situaciones.' },
  { name: 'Tráfico', idea: 'El tráfico es oportunidad, no venta.' },
  { name: 'Conversión', idea: 'No corrijas el KPI, corrige el comportamiento.' },
  { name: 'Cesta media', idea: 'No persigas una cesta alta, persigue una cesta de calidad.' },
  { name: 'UPT', idea: 'No bajes el valor de lo que vendes para subir unidades.' },
]

const INCLUDES = [
  'Un vídeo por KPI, más la introducción',
  'Siete manuales en PDF, para leer o imprimir',
  'Siete fichas para rellenar con los datos de tu tienda',
  'Certificado con tu nombre al terminar',
  'Online y a tu ritmo, también desde el móvil',
]

const AUDIENCE = [
  'Encargados, store managers y responsables de sección que reciben números cada día y tienen que explicarlos.',
  'Vendedores que quieren dar el salto a encargado.',
  'Dueños de tienda que quieren entender dónde se les escapa la venta.',
]

const TEAM = [
  { name: 'Javi', photo: '/images/PerfilJavi.jpg' },
  { name: 'Yeray', photo: '/images/PerfilYeray.jpg' },
  { name: 'David', photo: '/images/PerfilDavid.jpg' },
]

const FAQS = [
  { q: '¿Necesito saber de Excel o de estadística?', a: 'No. Si sabes leer el ticket de cierre de tu tienda, puedes hacer el curso.' },
  { q: '¿Sirve para cualquier tipo de tienda?', a: 'Sí. Moda, librería, tecnología, alimentación, óptica… Los KPI son los mismos.' },
  { q: '¿Hay certificado?', a: 'Sí. Al completar el curso recibes un certificado con tu nombre. Puedes descargarlo en PDF para tu CV o añadirlo a tu perfil de LinkedIn.' },
  { q: '¿Cuánto tiempo tengo para hacerlo?', a: 'El que necesites. El acceso no caduca.' },
]

const MANUALS = [
  { src: '/images/campus/manual-kpi-05.webp', className: 'rotate-[5deg] translate-x-[46%]' },
  { src: '/images/campus/manual-kpi-04.webp', className: 'rotate-[1deg] translate-x-[23%]' },
  { src: '/images/campus/manual-kpi-01.webp', className: '-rotate-[3deg]' },
]

const wrap = 'max-w-6xl mx-auto px-6 md:px-12'
const h2 = 'font-display font-medium text-[1.9rem] md:text-[2.4rem] leading-[1.12] tracking-[-0.02em]'
const cta =
  'btn inline-flex items-center justify-center font-sans text-[16px] font-medium text-papel bg-tinta hover:bg-acento hover:text-tinta px-7 min-h-[52px]'

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string | string[] }> }) {
  const { v } = await searchParams
  const hero = v === 'salto' ? HERO.salto : HERO.encargado

  const { data: course } = await createServiceClient()
    .from('courses')
    .select('slug, status, price_cents, stripe_price_id')
    .eq('slug', COURSE_SLUG)
    .maybeSingle()
  const price = course?.price_cents ? formatPrice(course.price_cents) : null
  const onSale = !!course && !!price && !!course.stripe_price_id && isCourseOnSale(course)

  // La ficha del campus resuelve el resto: inicio de sesión, pago o acceso si ya lo tiene
  const buy = (
    <a href={`/campus/cursos/${COURSE_SLUG}`} className={cta}>
      Empezar el curso, {price}
    </a>
  )

  return (
    <div className="min-h-screen flex flex-col bg-papel text-tinta">
      <header className="border-b border-lino">
        <div className={`${wrap} h-[72px] flex items-center justify-between`}>
          <Link href="/" aria-label="La Trastienda, inicio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/Logos/imagotipov2.svg" alt="La Trastienda" width={89} height={32} className="h-8 w-auto" />
          </Link>
          <a href="#precio" className="font-sans text-[15px] underline underline-offset-4 decoration-acento py-3">
            {onSale ? 'Ver el precio' : 'Avísame'}
          </a>
        </div>
      </header>

      <main className="flex-1">
        <section className={`${wrap} py-10 md:py-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-20 items-center`}>
          <div>
            <h1 className="font-display font-medium text-[2.5rem] md:text-[3.75rem] leading-[1.04] tracking-[-0.025em] mb-5 max-w-[15ch]">
              {hero.title}
            </h1>
            <p className="font-sans text-lg text-tinta/75 leading-relaxed mb-8 max-w-[48ch]">{hero.text}</p>
            {onSale ? buy : <a href="#precio" className={cta}>Avísame cuando abra</a>}
            <p className="font-sans text-[15px] text-tinta/70 mt-4">
              {onSale ? 'Pago único, IVA incluido.' : price ? `Abre próximamente, por ${price}.` : 'Abre próximamente.'}
            </p>
          </div>
          <div aria-hidden="true" className="relative w-[58%] max-w-[300px] aspect-[210/297] mb-6 lg:mb-0">
            {MANUALS.map((m) => (
              <Image
                key={m.src}
                src={m.src}
                alt=""
                fill
                sizes="(max-width: 1023px) 58vw, 300px"
                priority
                className={`object-cover object-top border border-tinta/10 shadow-[0_10px_30px_-14px_rgba(26,23,20,0.45)] ${m.className}`}
              />
            ))}
          </div>
        </section>

        <section className="bg-blanco border-y border-lino">
          <div className={`${wrap} py-14 md:py-20 grid lg:grid-cols-2 gap-10 lg:gap-20`}>
            <div>
              <h2 className={`${h2} mb-5`}>{hero.problemTitle}</h2>
              <p className="font-sans text-lg text-tinta/75 leading-relaxed max-w-[46ch]">{hero.problem}</p>
            </div>
            <SalesQuestion />
          </div>
        </section>

        <section className={`${wrap} py-14 md:py-20 grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-20`}>
          <h2 className={h2}>Siete KPI, siete ideas que te llevas</h2>
          <ol className="border-t border-tinta/15">
            {KPIS.map((k, i) => (
              <li key={k.name} className="grid grid-cols-[2rem_1fr] sm:grid-cols-[2.5rem_9rem_1fr] gap-x-3 py-4 border-b border-tinta/15 font-sans text-[17px]">
                <span className="text-acento-deep tabular-nums">{i + 1}</span>
                <span className="font-medium">{k.name}</span>
                <span className="col-start-2 sm:col-start-3 text-tinta/75">{k.idea}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="precio" className="bg-tinta text-papel scroll-mt-4">
          <div className={`${wrap} py-14 md:py-20 grid lg:grid-cols-2 gap-10 lg:gap-20`}>
            <div>
              <h2 className={`${h2} mb-6`}>Qué incluye</h2>
              <ul className="border-t border-papel/15">
                {INCLUDES.map((x) => (
                  <li key={x} className="py-3 border-b border-papel/15 font-sans text-[17px]">{x}</li>
                ))}
              </ul>
            </div>
            <div className="bg-papel text-tinta p-7 md:p-10 self-start">
              {price && <p className="font-display font-medium text-[3.5rem] leading-none tracking-[-0.03em] mb-3">{price}</p>}
              {onSale ? (
                <>
                  <p className="font-sans text-[17px] text-tinta/75 mb-7">Pago único, IVA incluido. El acceso no caduca.</p>
                  {buy}
                  <p className="font-sans text-[15px] text-tinta/70 mt-4">El pago se hace con Stripe y entras al momento.</p>
                </>
              ) : (
                <>
                  <p className="font-sans text-[17px] text-tinta/75 mb-7">
                    El curso abre próximamente. Déjanos tu email y te avisamos el primer día.
                  </p>
                  <WaitlistForm />
                </>
              )}
            </div>
          </div>
        </section>

        <section className={`${wrap} py-14 md:py-20 grid lg:grid-cols-2 gap-12 lg:gap-20`}>
          <div>
            <h2 className={`${h2} mb-6`}>Para quién es</h2>
            <ul className="space-y-4 font-sans text-[17px] text-tinta/80 leading-relaxed">
              {AUDIENCE.map((x) => <li key={x} className="border-l-2 border-acento pl-4">{x}</li>)}
            </ul>
            <p className="font-sans text-[17px] text-tinta/80 leading-relaxed mt-6">
              <strong className="font-medium text-tinta">No es para ti</strong> si buscas un título oficial o un máster: esto es formación práctica para aplicar en tienda.
            </p>
          </div>
          <div>
            <h2 className={`${h2} mb-6`}>Quién lo enseña</h2>
            <div className="grid grid-cols-3 gap-3 mb-5">
              {TEAM.map((p) => (
                <figure key={p.name}>
                  <div className="relative aspect-[4/5]">
                    <Image src={p.photo} alt={`Retrato de ${p.name}`} fill sizes="(max-width: 1023px) 30vw, 170px" className="object-cover" />
                  </div>
                  <figcaption className="font-sans text-[15px] font-medium mt-2">{p.name}</figcaption>
                </figure>
              ))}
            </div>
            <p className="font-sans text-[17px] text-tinta/80 leading-relaxed">
              Venimos de gestionar tiendas: aperturas, briefings, cierres, campañas y coaching comercial. El curso está escrito como hablamos con un encargado el lunes por la mañana.
            </p>
          </div>
        </section>

        <section className="border-t border-lino">
          <div className={`${wrap} py-14 md:py-20 grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-20`}>
            <h2 className={h2}>Antes de empezar</h2>
            <div>
              <dl className="space-y-6 mb-9">
                {FAQS.map((f) => (
                  <div key={f.q}>
                    <dt className="font-sans text-[17px] font-medium">{f.q}</dt>
                    <dd className="font-sans text-[17px] text-tinta/75 leading-relaxed mt-1">{f.a}</dd>
                  </div>
                ))}
              </dl>
              {onSale ? buy : <a href="#precio" className={cta}>Avísame cuando abra</a>}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-tinta">
        <div className={`${wrap} py-6 flex flex-wrap gap-x-6 gap-y-2 font-sans text-[14px] text-papel/75`}>
          <Link href="/terminos" className="hover:text-papel">Términos</Link>
          <Link href="/aviso-legal" className="hover:text-papel">Aviso legal</Link>
          <Link href="/privacidad" className="hover:text-papel">Privacidad</Link>
          <Link href="/cookies" className="hover:text-papel">Cookies</Link>
          <ManageCookiesButton className="hover:text-papel" />
        </div>
      </footer>
    </div>
  )
}
