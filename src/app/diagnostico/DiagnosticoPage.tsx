'use client'

import { useState } from 'react'
import LandingForm from '@/components/ltt-landing/LandingForm'
import LandingShell, { Faqs, Steps, Team } from '@/components/ltt-landing/LandingShell'
import s from '@/components/ltt-landing/landing.module.css'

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

const faqs = [
  { q: '¿El diagnóstico tiene coste?', a: 'No. Son 30 minutos por videollamada, sin compromiso.' },
  { q: '¿Trabajáis fuera de Barcelona?', a: 'Sí, en toda España. La parte en tienda se organiza por visitas.' },
  { q: '¿Con qué tipo de tiendas trabajáis?', a: 'Comercio especializado, moda, alimentación, tecnología, óptica… Lo que cambia es el producto; la ejecución en tienda funciona igual.' },
  { q: '¿Cuánto dura un proyecto?', a: 'Depende del número de tiendas y de lo que haya que implantar. Lo vemos en el diagnóstico.' },
  { q: 'Tengo una sola tienda, ¿me sirve?', a: 'Sí. Para una tienda solemos recomendar algo más corto que un proyecto de consultoría, y en la llamada te decimos qué encaja.' },
]

export default function DiagnosticoPage({ variant }: { variant: Variant }) {
  const content = hero[variant]
  const [marked, setMarked] = useState<string[]>([])

  const signs = content.signs.filter((x) => marked.includes(x))

  function toggle(sign: string) {
    setMarked((m) => (m.includes(sign) ? m.filter((x) => x !== sign) : [...m, sign]))
  }

  return (
    <LandingShell cta="Pedir diagnóstico">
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
          <LandingForm
            lead="diagnostico"
            source={`diagnostico ${variant}`}
            submit="Pedir diagnóstico"
            commentLabel="¿Qué quieres mejorar? (opcional)"
            privacyPurpose="para responderte y preparar el diagnóstico"
            details={signs.length > 0 ? [`Le suena:\n${signs.map((t) => `- ${t}`).join('\n')}`] : []}
            notice={signs.length === 0 ? '' : signs.length === 1
              ? 'Enviaremos también la frase que has marcado.'
              : `Enviaremos también las ${signs.length} frases que has marcado.`}
            thanks={(small) => small
              ? 'Te escribiremos en menos de 24 h laborables con lo que mejor encaja para tu tienda.'
              : 'Te escribiremos o te llamaremos en menos de 24 h laborables para fijar los 30 minutos.'}
          />
        </div>
      </section>

      <Steps title="Cómo trabajamos" steps={steps} />
      <Team />
      <Faqs faqs={faqs} cta={content.cta} />
    </LandingShell>
  )
}
