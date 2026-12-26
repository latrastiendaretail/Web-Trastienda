import Image from 'next/image'
import ManageCookiesButton from '@/components/ManageCookiesButton'
import s from './landing.module.css'

/** Marco de las landings de LTT Consulting: sin menú, solo logo, botón y pie legal. */
export default function LandingShell({ cta, children }: { cta: string; children: React.ReactNode }) {
  return (
    <div className={s.page}>
      <header className={`${s.wrap} ${s.header}`}>
        <a href="/ltt-consulting" className={s.brand} aria-label="LTT Consulting, la consultoría de La Trastienda">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/Logos/imagotipov2.svg" alt="" className={s.logo} />
          <span className={s.lockup}><b>LTT</b><i /><span>Consulting</span></span>
        </a>
        <a href="#formulario" className={s.headerCta}>{cta}</a>
      </header>

      <main>{children}</main>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <p>LTT es la consultoría retail de La Trastienda. © 2026</p>
          <nav aria-label="Legal">
            <a href="/privacidad">Privacidad</a>
            <a href="/cookies">Cookies</a>
            <a href="/aviso-legal">Aviso legal</a>
            <ManageCookiesButton />
          </nav>
        </div>
      </footer>
    </div>
  )
}

export function Steps({ title, steps }: { title: string; steps: { title: string; text: string }[] }) {
  return (
    <section className={`${s.wrap} ${s.section} ${s.split}`}>
      <h2>{title}</h2>
      <ol className={s.steps}>
        {steps.map((step, i) => (
          <li key={step.title}>
            <span aria-hidden="true">{i + 1}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

const team = [
  { name: 'Javi', photo: '/images/PerfilJavi.jpg', text: 'De vendedor a director de tienda en Decathlon, Fnac, Primark y Casa del Libro.' },
  { name: 'Yeray', photo: '/images/PerfilYeray.jpg', text: 'De tienda a puestos de dirección en MediaMarkt, Fnac y Casa del Libro.' },
]

export function Team() {
  return (
    <section className={s.band}>
      <div className={`${s.wrap} ${s.section} ${s.split}`}>
        <div>
          <h2>Venimos de gestionar tiendas</h2>
          <p className={s.lede}>Aperturas, briefings, cierres, campañas, implantaciones y coaching comercial. No hacemos informes para guardar en un cajón.</p>
        </div>
        <div className={s.team}>
          {team.map((p) => (
            <figure key={p.name}>
              <Image src={p.photo} alt={`Retrato de ${p.name}`} width={800} height={1000} sizes="(max-width: 900px) 45vw, 300px" />
              <figcaption><h3>{p.name}</h3><p>{p.text}</p></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Faqs({ faqs, cta }: { faqs: { q: string; a: string }[]; cta: string }) {
  return (
    <section className={`${s.wrap} ${s.section} ${s.split}`}>
      <h2>Antes de pedirlo</h2>
      <div>
        <dl className={s.faqs}>
          {faqs.map((f) => (
            <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>
          ))}
        </dl>
        <a href="#formulario" className={s.button}>{cta}</a>
      </div>
    </section>
  )
}
