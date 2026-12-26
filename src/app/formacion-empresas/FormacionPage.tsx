'use client'

import { useState } from 'react'
import LandingForm from '@/components/ltt-landing/LandingForm'
import LandingShell, { Faqs, Steps, Team } from '@/components/ltt-landing/LandingShell'
import s from '@/components/ltt-landing/landing.module.css'

const CTA = 'Pedir programa y precio'
const UNSURE = 'No lo sé'

const workshops = [
  {
    name: 'Las 8 rutinas que cambian una tienda',
    audience: 'Encargados y responsables de sección',
    outcome: 'Las rutinas diarias (briefing, apertura, cierre y seguimiento) y cómo implantarlas.',
  },
  {
    name: 'Las 7 acciones del manager que cambian una tienda',
    audience: 'Encargados y store managers',
    outcome: 'Qué hace un manager en sala que cambia el resultado: acompañar, dar feedback y revisar oportunidades perdidas.',
  },
  {
    name: 'Las 6 palancas que hacen vender más una tienda',
    audience: 'Equipos de venta y encargados',
    outcome: 'Dónde se pierde la venta y qué se puede mover desde la tienda.',
  },
]

const steps = [
  { title: 'Hablamos 30 minutos', text: 'Para entender tus tiendas y elegir el workshop.' },
  { title: 'Hacemos la sesión', text: 'De 3 a 4 horas, presencial o en remoto, con casos de tu sector.' },
  { title: 'Cada encargado sale con un plan', text: 'Un plan de acción para su tienda.' },
  { title: 'Volvemos a las cuatro semanas', text: 'Vemos qué se ha aplicado y qué ha cambiado en los números.' },
]

const faqs = [
  { q: '¿Cuánto cuesta?', a: 'Es un precio cerrado por sesión. Te lo damos con el programa, cuando sepamos cuántas personas y qué tiendas participan.' },
  { q: '¿Trabajáis fuera de Barcelona?', a: 'Sí, en toda España. Si lo prefieres, la sesión también se puede hacer en remoto.' },
  { q: 'No sé qué workshop elegir', a: 'No hace falta que lo sepas. Lo decidimos juntos en la llamada, según lo que pase en tus tiendas.' },
]

export default function FormacionPage() {
  // Lo elegido en la hoja y el desplegable del formulario son el mismo dato
  const [workshop, setWorkshop] = useState('')

  return (
    <LandingShell cta={CTA}>
      <section className={`${s.wrap} ${s.hero}`}>
        <div>
          <h1>Formación que se nota en tienda la semana siguiente</h1>
          <p className={s.lede}>Workshops de medio día para encargados y equipos. Salen con un plan de acción por tienda y volvemos a las cuatro semanas para ver qué ha cambiado.</p>
          <a href="#formulario" className={s.button}>{CTA}</a>
        </div>
        <fieldset className={s.sheet}>
          <legend>Elige un workshop</legend>
          {workshops.map((w) => (
            <label key={w.name} className={s.sign}>
              <input type="radio" name="hoja-workshop" checked={workshop === w.name} onChange={() => setWorkshop(w.name)} />
              <span>{w.name}<small>{w.audience}</small></span>
            </label>
          ))}
          <p>Tu elección pasa al formulario. Si dudas, lo vemos en la llamada.</p>
        </fieldset>
      </section>

      <section className={s.band}>
        <div className={`${s.wrap} ${s.section} ${s.split}`}>
          <h2>Qué se lleva tu equipo de cada uno</h2>
          <dl className={s.faqs}>
            {workshops.map((w) => (
              <div key={w.name}><dt>{w.name}</dt><dd>{w.outcome}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <Steps title="Cómo funciona" steps={steps} />

      <section className={s.band} id="formulario">
        <div className={`${s.wrap} ${s.request}`}>
          <div>
            <h2>Pide el programa y el precio</h2>
            <p className={s.lede}>Cuéntanos cuántas tiendas tienes y quién vendría. Te respondemos para fijar una llamada de 30 minutos y preparar la sesión con tu caso.</p>
          </div>
          <LandingForm
            lead="formacion"
            source="formacion empresas"
            submit={CTA}
            commentLabel="¿Quién vendría y qué te gustaría que cambiara? (opcional)"
            privacyPurpose="para responderte y preparar la propuesta de formación"
            details={[`Workshop: ${workshop}`]}
            thanks={() => 'Te escribiremos o te llamaremos en menos de 24 h laborables para concretar el programa y el precio.'}
          >
            <div className={s.field}>
              <label htmlFor="d-workshop">¿Qué workshop te interesa?</label>
              <select id="d-workshop" required value={workshop} onChange={(e) => setWorkshop(e.target.value)}>
                <option value="" disabled>Elige</option>
                {workshops.map((w) => <option key={w.name}>{w.name}</option>)}
                <option>{UNSURE}</option>
              </select>
            </div>
          </LandingForm>
        </div>
      </section>

      <Faqs faqs={faqs} cta={CTA} />
      <Team />
    </LandingShell>
  )
}
