'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import PrivacyNote from '@/components/PrivacyNote'
import ManageCookiesButton from '@/components/ManageCookiesButton'
import { submitContact } from '@/app/actions/contact'
import { getCampaign, trackLead } from '@/lib/tracking'
import s from './diagnostico.module.css'

type Variant = 'empresa' | 'tienda'

const hero = {
  empresa: {
    title: 'Las estrategias no venden. Las tiendas sí.',
    text: 'Tu central decide bien. El problema es que en cada tienda se ejecuta distinto. Trabajamos dentro de la tienda, con tus encargados, hasta que las rutinas se mantienen solas.',
    cta: 'Pedir diagnóstico',
    signs: [
      'Dos tiendas de la misma cadena venden muy distinto con el mismo producto',
      'El tráfico sube y la venta no',
      'Cada vez que cambia el encargado, la tienda cambia',
      'Has hecho formaciones que nadie aplicó al día siguiente',
    ],
  },
  tienda: {
    title: 'Vende más con el equipo que ya tienes',
    text: 'Si entra gente pero no compra, el problema está dentro de la tienda. En 30 minutos vemos dónde se pierde la venta y qué cambiar primero.',
    cta: 'Hablemos de tu tienda',
    signs: [
      'Entra gente, pero compra poca',
      'El equipo atiende bien, pero no vende',
      'Cada vez que cambia el encargado, la tienda cambia',
      'Has hecho formaciones que nadie aplicó al día siguiente',
    ],
  },
}

const steps = [
  { title: 'Observamos', text: 'La tienda en las franjas que importan: cómo se recibe, se atiende y se cierra.' },
  { title: 'Identificamos', text: 'Los comportamientos que explican tus números.' },
  { title: 'Implantamos rutinas', text: 'Con los encargados: briefings, acompañamiento en sala y seguimiento.' },
  { title: 'Hacemos seguimiento', text: 'Hasta que la rutina se sostiene sin nosotros.' },
  { title: 'Medimos', text: 'El resultado en tus KPI y en la capacidad de ejecución del equipo.' },
]

const team = [
  { name: 'Javi', photo: '/images/PerfilJavi.jpg', text: 'De vendedor a director de tienda en Decathlon, Fnac, Primark y Casa del Libro.' },
  { name: 'Yeray', photo: '/images/PerfilYeray.jpg', text: 'De tienda a puestos de dirección en MediaMarkt, Fnac y Casa del Libro.' },
]

const faqs = [
  { q: '¿El diagnóstico tiene coste?', a: 'No. Son 30 minutos por videollamada, sin compromiso.' },
  { q: '¿Trabajáis fuera de Barcelona?', a: 'Sí, en toda España. La parte en tienda se organiza por visitas.' },
  { q: '¿Con qué tipo de tiendas trabajáis?', a: 'Comercio especializado, moda, alimentación, tecnología, óptica… Lo que cambia es el producto; la ejecución en tienda funciona igual.' },
  { q: '¿Cuánto dura un proyecto?', a: 'Depende del número de tiendas y de lo que haya que implantar. Lo vemos en el diagnóstico.' },
  { q: 'Tengo una sola tienda, ¿me sirve?', a: 'Sí. Para una tienda solemos recomendar algo más corto que un proyecto de consultoría, y en la llamada te decimos qué encaja.' },
]

const ONE_STORE = '1 tienda'
const STORE_RANGES = [ONE_STORE, '2 a 3 tiendas', '4 a 9 tiendas', '10 a 50 tiendas', 'Más de 50 tiendas']
const MANAGER = 'Encargado/a'
const ROLES = ['Dueño/a', 'Dirección', 'RRHH o formación', MANAGER, 'Otro']

function DiagnosisForm({ variant, signs }: { variant: Variant; signs: string[] }) {
  const [done, setDone] = useState<'single' | 'multiple' | null>(null)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (isPending) return
    const fd = new FormData(e.currentTarget)
    const role = String(fd.get('role'))
    const comment = String(fd.get('message')).trim()
    // El papel y lo marcado viajan en el mensaje: así llegan al correo y a la copia guardada
    fd.set('message', [
      `Papel: ${role}`,
      signs.length > 0 && `Le suena:\n${signs.map((t) => `- ${t}`).join('\n')}`,
      comment && `Quiere mejorar: ${comment}`,
    ].filter(Boolean).join('\n\n'))
    fd.set('audience', 'empresa')
    fd.set('campaign', [`diagnostico ${variant}`, getCampaign()].filter(Boolean).join(' / '))

    startTransition(async () => {
      setError('')
      try {
        const result = await submitContact(fd)
        if (!result.success) {
          setError(result.error)
          return
        }
        trackLead('diagnostico')
        setDone(fd.get('stores') === ONE_STORE || role === MANAGER ? 'single' : 'multiple')
      } catch {
        setError('No se pudo enviar. Revisa tu conexión y vuelve a intentarlo.')
      }
    })
  }

  if (done) {
    return (
      <div className={s.done} role="status">
        <p className={s.doneTitle}>Recibido</p>
        <p>
          {done === 'single'
            ? 'Te escribiremos en menos de 24 h laborables con lo que mejor encaja para tu tienda.'
            : 'Te escribiremos o te llamaremos en menos de 24 h laborables para fijar los 30 minutos.'}
        </p>
      </div>
    )
  }

  return (
    <form className={s.form} onSubmit={handleSubmit}>
      <input type="text" name="website" className={s.hp} tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className={s.field}>
        <label htmlFor="d-name">Nombre</label>
        <input id="d-name" name="name" type="text" required maxLength={100} autoComplete="name" />
      </div>
      <div className={s.field}>
        <label htmlFor="d-email">Email</label>
        <input id="d-email" name="email" type="email" required maxLength={254} autoComplete="email" />
      </div>
      <div className={s.field}>
        <label htmlFor="d-phone">Teléfono (opcional)</label>
        <input id="d-phone" name="phone" type="tel" maxLength={30} autoComplete="tel" />
      </div>
      <div className={s.pair}>
        <div className={s.field}>
          <label htmlFor="d-stores">Número de tiendas</label>
          <select id="d-stores" name="stores" required defaultValue="">
            <option value="" disabled>Elige</option>
            {STORE_RANGES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div className={s.field}>
          <label htmlFor="d-role">Tu papel</label>
          <select id="d-role" name="role" required defaultValue="">
            <option value="" disabled>Elige</option>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
      </div>
      <div className={s.field}>
        <label htmlFor="d-message">¿Qué quieres mejorar? (opcional)</label>
        <textarea id="d-message" name="message" rows={3} maxLength={4000} />
      </div>
      {signs.length > 0 && (
        <p className={s.attached}>
          {signs.length === 1 ? 'Enviaremos también la frase que has marcado.' : `Enviaremos también las ${signs.length} frases que has marcado.`}
        </p>
      )}
      {error && <p role="alert" className={s.error}>{error}</p>}
      <button type="submit" className={s.button} disabled={isPending}>
        {isPending ? 'Enviando...' : 'Pedir diagnóstico'}
      </button>
      <p className={s.reply}>Te respondemos en menos de 24 h laborables.</p>
      <PrivacyNote purpose="para responderte y preparar el diagnóstico" className={s.privacy} />
    </form>
  )
}

export default function DiagnosticoPage({ variant }: { variant: Variant }) {
  const content = hero[variant]
  const [marked, setMarked] = useState<string[]>([])

  function toggle(sign: string) {
    setMarked((m) => (m.includes(sign) ? m.filter((x) => x !== sign) : [...m, sign]))
  }

  return (
    <div className={s.page}>
      <header className={`${s.wrap} ${s.header}`}>
        <a href="/ltt-consulting" className={s.brand} aria-label="LTT Consulting, la consultoría de La Trastienda">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/Logos/imagotipov2.svg" alt="" className={s.logo} />
          <span className={s.lockup}><b>LTT</b><i /><span>Consulting</span></span>
        </a>
        <a href="#formulario" className={s.headerCta}>Pedir diagnóstico</a>
      </header>

      <main>
        <section className={`${s.wrap} ${s.hero}`}>
          <div>
            <h1>{content.title}</h1>
            <p className={s.lede}>{content.text}</p>
            <a href="#formulario" className={s.button}>{content.cta}</a>
          </div>
          <fieldset className={s.sheet}>
            <legend>Te suena si…</legend>
            {content.signs.map((sign) => (
              <label key={sign} className={s.sign}>
                <input type="checkbox" checked={marked.includes(sign)} onChange={() => toggle(sign)} />
                <span>{sign}</span>
              </label>
            ))}
            <p>Marca lo que te suene. Nos llegará con tu solicitud y empezaremos por ahí.</p>
          </fieldset>
        </section>

        <section className={s.band} id="formulario">
          <div className={`${s.wrap} ${s.request}`}>
            <div>
              <h2>30 minutos para saber dónde mirar primero</h2>
              <p className={s.lede}>Es una videollamada. Nos cuentas qué número te preocupa y te decimos dónde miraríamos primero.</p>
              <p className={s.lede}>Si tiene sentido seguir, te enviamos una propuesta escrita en cinco días laborables. Si no, te lo decimos.</p>
            </div>
            <DiagnosisForm variant={variant} signs={content.signs.filter((x) => marked.includes(x))} />
          </div>
        </section>

        <section className={`${s.wrap} ${s.section} ${s.split}`}>
          <h2>Cómo trabajamos</h2>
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

        <section className={`${s.wrap} ${s.section} ${s.split}`}>
          <h2>Antes de pedirlo</h2>
          <div>
            <dl className={s.faqs}>
              {faqs.map((f) => (
                <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>
              ))}
            </dl>
            <a href="#formulario" className={s.button}>{content.cta}</a>
          </div>
        </section>
      </main>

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
