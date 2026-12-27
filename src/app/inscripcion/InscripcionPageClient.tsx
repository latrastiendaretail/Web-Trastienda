import Image from 'next/image'
import Link from 'next/link'
import WaitlistForm from '@/components/WaitlistForm'
import ManageCookiesButton from '@/components/ManageCookiesButton'

const KPIS = ['Ventas', 'Presupuesto', 'N-1', 'Tráfico', 'Conversión', 'Cesta media', 'UPT']

const INCLUYE = [
  { title: 'Un vídeo por indicador', desc: 'Qué mide, cuándo usarlo y contra qué compararlo.' },
  { title: 'Un manual en PDF por capítulo', desc: 'Para leerlo en pantalla o imprimirlo y tenerlo en tienda.' },
  { title: 'Una ficha de diagnóstico', desc: 'La rellenas con los datos de tu tienda y te la descargas.' },
]

const MANUALES = [
  { src: '/images/campus/manual-kpi-05.webp', className: 'rotate-[5deg] translate-x-[46%]' },
  { src: '/images/campus/manual-kpi-04.webp', className: 'rotate-[1deg] translate-x-[23%]' },
  { src: '/images/campus/manual-kpi-01.webp', className: '-rotate-[3deg]' },
]

export default function InscripcionPageClient() {
  return (
    <div className="min-h-screen flex flex-col bg-papel">
      <header className="border-b border-lino">
        <div className="max-w-6xl mx-auto px-6 md:px-12 h-[72px] flex items-center justify-between">
          <Link href="/" aria-label="La Trastienda, inicio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/Logos/imagotipov2.svg" alt="La Trastienda" width={89} height={32} className="h-8 w-auto" />
          </Link>
          <Link href="/campus/cursos" className="font-sans text-[15px] text-tinta/75 hover:text-tinta py-3">
            Ver los cursos
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-6 md:px-12 py-10 md:py-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-20 items-center">
          <div>
            <h1 className="font-display font-medium text-tinta text-[2.5rem] md:text-[3.5rem] leading-[1.05] tracking-[-0.025em] mb-5 max-w-[16ch]">
              Aprende a leer los números de tu tienda
            </h1>
            <p className="font-sans text-lg text-tinta/75 leading-relaxed mb-8 max-w-[48ch]">
              El curso de KPIs para managers y store managers de retail abre próximamente.
              Déjanos tu email y te avisamos el primer día.
            </p>

            <WaitlistForm />
          </div>

          <div aria-hidden="true" className="relative w-[58%] max-w-[300px] aspect-[210/297] mb-6 lg:mb-0">
            {MANUALES.map((m) => (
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
        </div>

        <section className="bg-tinta text-papel">
          <div className="max-w-6xl mx-auto px-6 md:px-12 py-14 md:py-20 grid lg:grid-cols-2 gap-12 lg:gap-20">
            <div>
              <h2 className="font-display font-medium text-3xl tracking-[-0.02em] mb-6">Siete indicadores, uno por capítulo</h2>
              <ol className="border-t border-papel/15">
                {KPIS.map((k, i) => (
                  <li key={k} className="flex gap-5 border-b border-papel/15 py-3 font-sans text-[17px]">
                    <span className="w-6 text-acento-soft tabular-nums">{i + 1}</span>
                    {k}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="font-display font-medium text-3xl tracking-[-0.02em] mb-6">Qué incluye cada capítulo</h2>
              <ul className="space-y-6">
                {INCLUYE.map((x) => (
                  <li key={x.title}>
                    <p className="font-sans text-[17px] font-medium">{x.title}</p>
                    <p className="font-sans text-base text-papel/75 leading-relaxed">{x.desc}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-tinta border-t border-papel/15">
        <div className="max-w-6xl mx-auto px-6 md:px-12 py-6 flex flex-wrap gap-x-6 gap-y-2 font-sans text-[14px] text-papel/75">
          <Link href="/aviso-legal" className="hover:text-papel">Aviso legal</Link>
          <Link href="/privacidad" className="hover:text-papel">Privacidad</Link>
          <Link href="/cookies" className="hover:text-papel">Cookies</Link>
          <ManageCookiesButton className="hover:text-papel" />
        </div>
      </footer>
    </div>
  )
}
