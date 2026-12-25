'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import Image from 'next/image'
import LttIntroOverlay from './LttIntroOverlay'
import PrivacyNote from '@/components/PrivacyNote'
import ManageCookiesButton from '@/components/ManageCookiesButton'
import { submitContact, type ContactResult } from '@/app/actions/contact'
import { getCampaign, trackLead } from '@/lib/tracking'

const work = [
  {
    problem: 'El equipo atiende, pero no vende',
    detail: 'Gente correcta y amable que despacha en lugar de acompañar la venta. Falta método comercial, no actitud.',
    service: 'Formación de equipos',
    answer: 'Formamos en la sala, con casos de tu propia tienda: acompañar al cliente, leer la intención de compra y cerrar.',
  },
  {
    problem: 'El mando intermedio no manda',
    detail: 'Encargados que apagan fuegos en vez de dirigir el rendimiento de su tienda y de su gente.',
    service: 'Mando intermedio',
    answer: 'Trabajamos con el encargado la gestión del equipo, la lectura de indicadores y el día a día, para que la tienda funcione cuando dirección no está.',
  },
  {
    problem: 'Se mide la caja, no la conversión',
    detail: 'Sin datos de qué pasa entre la puerta y el ticket, las decisiones se toman a ciegas.',
    service: 'Optimización comercial',
    answer: 'Analizamos en tienda el recorrido del cliente, la conversión, el ticket medio y las unidades por venta. Con eso rediseñamos la forma de vender.',
  },
  {
    problem: 'Cada tienda va a su aire',
    detail: 'Se vende distinto según la tienda y según quién esté ese día.',
    service: 'Onboarding',
    answer: 'Dejamos un protocolo de entrada común, para que cada persona nueva aprenda lo mismo y no empiece de cero.',
  },
]

const team = [
  {
    name: 'Javi',
    photo: '/images/PerfilJavi.jpg',
    path: 'De vendedor a director de tienda',
    brands: 'Decathlon, Fnac, Primark y Casa del Libro',
  },
  {
    name: 'Yeray',
    photo: '/images/PerfilYeray.jpg',
    path: 'De tienda a puestos de dirección',
    brands: 'MediaMarkt, Fnac y Casa del Libro',
  },
]

const steps = [
  { title: 'Nos escribes', description: 'Cuántas tiendas tienes y qué te gustaría que fuera mejor. Con dos líneas basta.' },
  { title: 'Hablamos', description: 'Una reunión sin compromiso para entender tu operación y tus indicadores.' },
  { title: 'Lo vemos en tienda', description: 'Diagnóstico sobre el terreno: recorrido del cliente, equipo, conversión y ticket.' },
]

const STORE_RANGES = ['1 tienda', '2 a 5 tiendas', '6 a 20 tiendas', 'Más de 20 tiendas']

const MESSAGE_EXAMPLES = [
  'Entra gente, pero compra poca',
  'El equipo atiende bien, pero no vende',
  'Cada tienda trabaja a su manera',
  'El encargado se pasa el día apagando fuegos',
  'Vendemos una sola cosa por cliente',
  'La gente nueva tarda mucho en arrancar',
  'No sabemos cuánta gente se va sin comprar',
]

/** Ejemplo al azar que cambia cada pocos segundos; se queda quieto mientras se escribe. */
function MessageField({ id }: { id: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [example, setExample] = useState(0)

  useEffect(() => {
    // Siempre uno distinto del actual. Se elige aquí para que servidor y navegador pinten lo mismo al cargar.
    const next = () => setExample((i) => (i + 1 + Math.floor(Math.random() * (MESSAGE_EXAMPLES.length - 1))) % MESSAGE_EXAMPLES.length)
    setExample(Math.floor(Math.random() * MESSAGE_EXAMPLES.length))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      if (document.activeElement !== ref.current) next()
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  return <textarea ref={ref} id={id} name="message" rows={2} required placeholder={MESSAGE_EXAMPLES[example]} />
}

/** `idPrefix`: el formulario sale dos veces (cabecera y final) y los id no pueden repetirse. */
function LttContactForm({ idPrefix }: { idPrefix: string }) {
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (isPending) return
    const fd = new FormData(e.currentTarget)
    fd.set('audience', 'empresa')
    fd.set('campaign', getCampaign())
    startTransition(async () => {
      const result: ContactResult = await submitContact(fd)
      if (result.success) {
        trackLead('consultoria')
        setStatus('success')
        formRef.current?.reset()
      } else {
        setStatus('error')
        setErrorMsg(result.error)
      }
    })
  }

  if (status === 'success') {
    return (
      <div className="contact-done">
        <p className="contact-done-title">Solicitud enviada</p>
        <p className="contact-done-sub">Te contactaremos para agendar el diagnóstico.</p>
        <button type="button" className="btn-ghost" onClick={() => setStatus('idle')}>
          Enviar otra solicitud
        </button>
      </div>
    )
  }

  return (
    <form ref={formRef} className="contact-form" onSubmit={handleSubmit}>
      <input type="text" name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="field">
        <label htmlFor={`${idPrefix}-name`}>Nombre</label>
        <input id={`${idPrefix}-name`} name="name" type="text" required autoComplete="name" placeholder="Tu nombre" />
      </div>
      <div className="field">
        <label htmlFor={`${idPrefix}-email`}>Email</label>
        <input id={`${idPrefix}-email`} name="email" type="email" required autoComplete="email" placeholder="tu@empresa.com" />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor={`${idPrefix}-phone`}>Teléfono (opcional)</label>
          <input id={`${idPrefix}-phone`} name="phone" type="tel" maxLength={30} autoComplete="tel" placeholder="600 000 000" />
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-stores`}>Tiendas</label>
          <select id={`${idPrefix}-stores`} name="stores" required defaultValue="">
            <option value="" disabled>Elige</option>
            {STORE_RANGES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${idPrefix}-message`}>¿Qué te gustaría mejorar?</label>
        <MessageField id={`${idPrefix}-message`} />
      </div>
      {status === 'error' && <p role="alert" className="contact-error">{errorMsg}</p>}
      <button type="submit" className="btn-primary contact-submit" disabled={isPending}>
        {isPending ? 'Enviando...' : 'Solicitar diagnóstico gratuito'}
      </button>
      <PrivacyNote purpose="para responderte y preparar el diagnóstico" className="contact-privacy" />
    </form>
  )
}

const EXAMPLE = { visitors: '1000', buyers: '200', ticket: '25' }
const EXTRA_POINTS = 2

/** Miles con punto y coma decimal, igual en servidor y navegador. */
function formatNumber(n: number, decimals = 0) {
  const [int, dec] = n.toFixed(decimals).split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return dec && Number(dec) > 0 ? `${grouped},${dec.replace(/0+$/, '')}` : grouped
}

/** Hoja de diagnóstico: lo que vale subir la conversión, con las cifras del visitante. */
function DiagnosisSheet() {
  const [values, setValues] = useState(EXAMPLE)
  const visitors = Number(values.visitors)
  const buyers = Number(values.buyers)
  const ticket = Number(values.ticket.replace(',', '.'))
  const isExample = values.visitors === EXAMPLE.visitors && values.buyers === EXAMPLE.buyers && values.ticket === EXAMPLE.ticket

  let problem = ''
  if (!visitors || !buyers || !ticket) problem = 'Rellena las tres cifras para ver la cuenta.'
  else if (buyers > visitors) problem = 'No pueden comprar más personas de las que entran. Revisa las dos primeras cifras.'

  const conversion = (buyers / visitors) * 100
  const extra = Math.min(EXTRA_POINTS, 100 - conversion)
  const sales = buyers * ticket
  const gain = visitors * (extra / 100) * ticket
  const shownPoints = formatNumber(problem ? EXTRA_POINTS : extra, 1)
  const points = `${shownPoints} ${shownPoints === '1' ? 'punto' : 'puntos'}`
  const show = (text: string) => (problem ? '–' : text)

  function update(key: keyof typeof EXAMPLE, raw: string) {
    const clean = key === 'ticket'
      ? raw.replace('.', ',').replace(/[^\d,]/g, '').replace(/(,\d{0,2}).*$/, '$1')
      : raw.replace(/\D/g, '')
    setValues((v) => ({ ...v, [key]: clean }))
  }

  const fields = [
    { key: 'visitors' as const, label: 'Personas que entran', max: 6 },
    { key: 'buyers' as const, label: 'Personas que compran', max: 6 },
    { key: 'ticket' as const, label: 'Ticket medio, en euros', max: 7 },
  ]

  return (
    <div className="sheet">
      <div className="sheet-head">
        <h3>Una semana en tienda</h3>
        <span>{isExample ? 'Ejemplo' : 'Tus cifras'}</span>
      </div>
      {fields.map((f) => (
        <div className="sheet-row" key={f.key}>
          <label htmlFor={`hoja-${f.key}`}>{f.label}</label>
          <input
            id={`hoja-${f.key}`}
            type="text"
            inputMode={f.key === 'ticket' ? 'decimal' : 'numeric'}
            autoComplete="off"
            maxLength={f.max}
            value={values[f.key]}
            onChange={(e) => update(f.key, e.target.value)}
          />
        </div>
      ))}
      <div aria-live="polite">
        <dl className="sheet-now">
          <div><dt>Conversión</dt><dd>{show(`${formatNumber(conversion, 1)} %`)}</dd></div>
          <div><dt>Ventas</dt><dd>{show(`${formatNumber(sales)} €`)}</dd></div>
        </dl>
        <div className="sheet-gain">
          <p>Con {points} más de conversión y la misma gente en la puerta</p>
          <strong>{show(`+${formatNumber(gain)} €`)}</strong>
        </div>
        <p className="sheet-note">{problem || 'Es una cuenta, no una promesa. El margen real de tu tienda lo vemos en el diagnóstico.'}</p>
      </div>
    </div>
  )
}

const navItems = [
  { href: '#cuenta', label: 'Haz la cuenta' },
  { href: '#servicios', label: 'Qué hacemos' },
  { href: '#porque', label: 'Quiénes somos' },
]

export default function LttConsultingPage() {
  const [introDone, setIntroDone] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      {!introDone && <LttIntroOverlay onComplete={() => setIntroDone(true)} />}
      <div className="ltt">
        <style>{`
          .ltt {
            --tinta:    #1A1A1A;
            --tinta-2:  #222120;
            --papel:    #F5F0E6;
            --papel-60: rgba(245,240,230,0.74);
            --papel-42: rgba(245,240,230,0.60);
            --papel-22: rgba(245,240,230,0.26);
            --papel-12: rgba(245,240,230,0.14);
            --trigo:    #C9A227;
            --serif: var(--font-newsreader), Georgia, serif;
            --sans:  var(--font-space-grotesk), system-ui, sans-serif;
            --mono:  var(--font-mono), ui-monospace, monospace;
            --ease: cubic-bezier(0.22, 1, 0.36, 1);
            --maxw: 1240px;
            --gutter: clamp(22px, 5vw, 80px);

            background: var(--tinta);
            color: var(--papel);
            font-family: var(--sans);
            font-weight: 400;
            line-height: 1.6;
            overflow-x: hidden;
          }
          .ltt ::selection { background: var(--trigo); color: var(--tinta); }
          .ltt a { color: inherit; text-decoration: none; }
          .ltt a:focus-visible, .ltt button:focus-visible { outline: 2px solid var(--trigo); outline-offset: 3px; }
          .ltt .wrap { width: 100%; max-width: var(--maxw); margin: 0 auto; padding-inline: var(--gutter); }
          .ltt section { position: relative; scroll-margin-top: 60px; }
          .ltt .sec-pad { padding-block: clamp(64px, 11vh, 124px); }
          .ltt h2 { font-weight: 500; font-size: clamp(29px, 3.5vw, 46px); line-height: 1.1; letter-spacing: -0.03em; text-wrap: balance; }
          .ltt .lede { font-size: 18px; color: var(--papel-60); max-width: 48ch; margin-top: 20px; }

          .ltt header.site { position: fixed; top: 0; left: 0; right: 0; z-index: 50; border-bottom: 1px solid transparent; transition: background 0.25s, border-color 0.25s; }
          .ltt header.site.scrolled { background: var(--tinta); border-color: var(--papel-12); }
          .ltt .nav { display: flex; align-items: center; justify-content: space-between; height: 76px; }
          .ltt .lockup { display: flex; align-items: center; gap: calc(var(--s) * 0.42); }
          .ltt .lockup .mark { font-weight: 600; letter-spacing: -0.025em; line-height: 1; font-size: var(--s); }
          .ltt .lockup .bar { width: calc(var(--s) * 0.05); height: calc(var(--s) * 0.72); background: var(--trigo); flex-shrink: 0; }
          .ltt .lockup .sub { font-weight: 500; font-size: calc(var(--s) * 0.56); letter-spacing: -0.01em; color: var(--papel-60); line-height: 1; white-space: nowrap; }
          .ltt .brand-link { --s: 26px; display: flex; align-items: center; }
          .ltt .brand-group { display: flex; align-items: center; gap: 18px; }
          .ltt .mother-logo { height: 22px; width: auto; filter: brightness(0) invert(1); }
          .ltt .brand-sep { width: 1px; height: 22px; background: var(--papel-22); }
          .ltt .nav-links { display: flex; align-items: center; gap: 32px; }
          .ltt .nav-links a { font-size: 15px; white-space: nowrap; color: var(--papel-60); transition: color 0.2s; }
          .ltt .nav-links a:hover { color: var(--papel); }
          .ltt .nav-links a.nav-cta { font-weight: 600; color: var(--tinta); background: var(--trigo); padding: 9px 18px; transition: background 0.2s; }
          .ltt .nav-links a.nav-cta:hover { color: var(--tinta); background: var(--papel); }

          .ltt .btn-primary { display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 16px; color: var(--tinta); background: var(--trigo); padding: 15px 26px; transition: background 0.2s; }
          .ltt .btn-primary:hover { background: var(--papel); }
          .ltt .btn-ghost { font-size: 16px; color: var(--papel); text-decoration: underline; text-decoration-color: var(--papel-22); text-underline-offset: 6px; padding-block: 10px; cursor: pointer; transition: text-decoration-color 0.2s; }
          .ltt .btn-ghost:hover { text-decoration-color: var(--trigo); }

          .ltt .hero { padding-top: clamp(116px, 16vh, 176px); padding-bottom: clamp(64px, 11vh, 124px); }
          .ltt .hero-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 420px); gap: clamp(40px, 7vw, 112px); align-items: start; }
          .ltt .hero h1 { font-weight: 500; font-size: clamp(44px, 6.3vw, 88px); line-height: 0.98; letter-spacing: -0.045em; max-width: 10ch; }
          .ltt .hero-sub { font-size: clamp(17px, 1.5vw, 20px); color: var(--papel-60); max-width: 46ch; margin-top: 32px; }
          .ltt .hero-sub strong { font-weight: 500; color: var(--papel); }
          .ltt .hero-cta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 28px; margin-top: 32px; }
          .ltt .hero-form-title { font-weight: 500; font-size: 22px; line-height: 1.2; letter-spacing: -0.02em; margin-bottom: 22px; }
          @media (min-width: 1001px) { .ltt .hero-cta-row .hero-cta { display: none; } }
          @media (max-width: 1000px) { .ltt .hero-cols { grid-template-columns: minmax(0, 1fr); } .ltt .hero-form { display: none; } }

          .ltt .cuenta { background: var(--tinta-2); }
          .ltt .cuenta-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 540px); gap: clamp(44px, 7vw, 112px); align-items: center; }
          .ltt .sheet { position: relative; background: #FBF8F1; color: #1A1714; padding: clamp(24px, 3vw, 40px); }
          .ltt .sheet::before { content: ""; position: absolute; inset: 0; background: #DDD4C3; transform: rotate(1.6deg); transform-origin: 0 100%; z-index: -1; }
          .ltt .cuenta .wrap { position: relative; z-index: 0; }
          .ltt .sheet-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 16px; border-bottom: 2px solid #1A1714; }
          .ltt .sheet-head h3 { font-family: var(--serif); font-weight: 500; font-size: clamp(25px, 2.4vw, 32px); line-height: 1.1; letter-spacing: -0.015em; }
          .ltt .sheet-head span { font-size: 14px; color: #6F6558; white-space: nowrap; }
          .ltt .sheet-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-block: 10px; border-bottom: 1px solid #DDD4C3; }
          .ltt .sheet-row label { font-size: 16px; }
          .ltt .sheet-row input { width: 116px; font-family: var(--mono); font-size: 18px; text-align: right; color: #1A1714; background: #fff; border: 1px solid #8B7F70; border-radius: 0; padding: 8px 10px; }
          .ltt .sheet-row input:focus { outline: 2px solid #1A1714; outline-offset: 0; }
          .ltt .sheet-now { padding-block: 14px; }
          .ltt .sheet-now div { display: flex; justify-content: space-between; gap: 16px; padding-block: 5px; font-size: 16px; }
          .ltt .sheet-now dd { font-family: var(--mono); font-size: 18px; padding-right: 11px; }
          .ltt .sheet-gain { display: flex; align-items: center; justify-content: space-between; gap: 24px; border-top: 2px solid #1A1714; padding-block: 20px; }
          .ltt .sheet-gain p { font-size: 16px; line-height: 1.4; max-width: 27ch; }
          .ltt .sheet-gain strong { font-family: var(--serif); font-weight: 500; font-size: clamp(34px, 4vw, 50px); line-height: 1; letter-spacing: -0.02em; white-space: nowrap; }
          .ltt .sheet-note { font-size: 14px; line-height: 1.5; color: #5E554A; min-height: 3em; }

          .ltt .work { list-style: none; margin-top: clamp(36px, 6vh, 64px); border-bottom: 1px solid var(--papel-22); }
          .ltt .work li { display: grid; grid-template-columns: 1fr 1fr; gap: 12px clamp(40px, 7vw, 112px); padding-block: clamp(28px, 4vh, 40px); border-top: 1px solid var(--papel-22); }
          .ltt .work h3 { font-weight: 500; font-size: clamp(21px, 2vw, 27px); line-height: 1.2; letter-spacing: -0.02em; margin-bottom: 10px; }
          .ltt .work p { font-size: 16px; color: var(--papel-60); max-width: 50ch; }
          .ltt .work .service { font-size: 18px; font-weight: 600; color: var(--papel); line-height: 1.8; margin-bottom: 4px; }

          .ltt .equipo { background: var(--tinta-2); }
          .ltt .equipo-grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(40px, 6vw, 96px); align-items: end; }
          .ltt .team { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(14px, 2vw, 28px); }
          .ltt .team img { width: 100%; height: auto; aspect-ratio: 4 / 5; object-fit: cover; }
          .ltt .team h3 { font-weight: 500; font-size: 22px; letter-spacing: -0.02em; margin-top: 16px; }
          .ltt .team p { font-size: 16px; line-height: 1.45; }
          .ltt .team .team-brands { color: var(--papel-60); margin-top: 6px; }

          .ltt .contacto-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 480px); gap: clamp(44px, 7vw, 112px); align-items: start; }
          .ltt .steps { list-style: none; margin-top: 36px; }
          .ltt .steps li { display: grid; grid-template-columns: 28px 1fr; gap: 14px; padding-block: 18px; border-top: 1px solid var(--papel-12); }
          .ltt .step-n { font-size: 17px; color: var(--papel-42); }
          .ltt .steps h3 { font-weight: 600; font-size: 17px; }
          .ltt .steps p { font-size: 16px; color: var(--papel-60); max-width: 44ch; }

          .ltt .contact-form { display: grid; gap: 18px; }
          .ltt .contact-form .hp { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
          .ltt .contact-form .field { display: grid; gap: 7px; align-content: start; }
          .ltt .contact-form label { font-size: 15px; color: var(--papel); }
          .ltt .contact-form .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
          .ltt .contact-form input, .ltt .contact-form textarea, .ltt .contact-form select { width: 100%; background: rgba(245,240,230,0.05); border: 1px solid rgba(245,240,230,0.42); color: var(--papel); font-family: var(--sans); font-size: 16px; line-height: 1.5; padding: 11px 13px; border-radius: 0; resize: none; transition: border-color 0.2s; }
          .ltt .contact-form select { height: 48px; }
          .ltt .contact-form select option { background: var(--tinta-2); color: var(--papel); }
          .ltt .contact-form input::placeholder, .ltt .contact-form textarea::placeholder { color: var(--papel-42); }
          .ltt .contact-form input:focus, .ltt .contact-form textarea:focus, .ltt .contact-form select:focus { outline: 1px solid var(--trigo); border-color: var(--trigo); }
          .ltt .contact-privacy { color: var(--papel-60); }
          .ltt .contact-error { font-size: 15px; color: #F0967F; }
          .ltt .contact-submit { width: 100%; border: none; cursor: pointer; }
          .ltt .contact-submit:disabled { opacity: 0.6; cursor: not-allowed; }
          .ltt .contact-done { display: grid; gap: 12px; justify-items: start; border-top: 2px solid var(--trigo); padding-top: 24px; }
          .ltt .contact-done-title { font-weight: 500; font-size: 26px; letter-spacing: -0.02em; }
          .ltt .contact-done-sub { font-size: 16px; color: var(--papel-60); }

          .ltt footer.site { border-top: 1px solid var(--papel-12); padding-block: clamp(40px, 6vh, 64px); font-size: 15px; color: var(--papel-60); }
          .ltt .foot { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 32px 64px; }
          .ltt .foot .lockup { color: var(--papel); margin-bottom: 14px; }
          .ltt .foot-links { display: flex; flex-wrap: wrap; gap: 4px 26px; }
          .ltt .foot a, .ltt .foot-btn { color: var(--papel-60); font-size: 15px; line-height: 2; transition: color 0.2s; }
          .ltt .foot p a { text-decoration: underline; text-underline-offset: 4px; }
          .ltt .foot a:hover, .ltt .foot-btn:hover { color: var(--papel); }

          .ltt .burger { display: none; width: 44px; height: 44px; flex-direction: column; align-items: center; justify-content: center; gap: 5px; cursor: pointer; }
          .ltt .burger span { display: block; width: 22px; height: 1px; background: var(--papel); transition: transform 0.25s var(--ease), opacity 0.25s var(--ease), width 0.25s var(--ease); }
          .ltt .burger.open span:nth-child(1) { transform: translateY(6px) rotate(45deg); }
          .ltt .burger.open span:nth-child(2) { opacity: 0; width: 0; }
          .ltt .burger.open span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }
          .ltt .mobile-menu { position: fixed; inset: 0; z-index: 60; background: var(--tinta-2); display: flex; flex-direction: column; opacity: 0; visibility: hidden; transition: opacity 0.25s, visibility 0.25s; }
          .ltt .mobile-menu.open { opacity: 1; visibility: visible; }
          .ltt .mobile-menu-head { display: flex; align-items: center; justify-content: space-between; height: 76px; padding-inline: var(--gutter); border-bottom: 1px solid var(--papel-12); }
          .ltt .mobile-menu-close { font-size: 16px; color: var(--papel); min-height: 44px; cursor: pointer; }
          .ltt .mobile-menu nav { flex: 1; display: flex; flex-direction: column; justify-content: center; padding-inline: var(--gutter); }
          .ltt .mobile-menu nav a { font-size: clamp(28px, 8vw, 40px); font-weight: 500; letter-spacing: -0.03em; padding-block: 16px; border-bottom: 1px solid var(--papel-12); }
          .ltt .mobile-menu-cta { padding: 24px var(--gutter) clamp(32px, 6vh, 56px); }

          @media (max-width: 960px) {
            .ltt .nav-links { display: none; }
            .ltt .burger { display: flex; }
            .ltt .cuenta-grid, .ltt .equipo-grid, .ltt .contacto-grid { grid-template-columns: minmax(0, 1fr); }
          }
          @media (max-width: 720px) {
            .ltt .work li { grid-template-columns: minmax(0, 1fr); gap: 18px; }
          }
          @media (max-width: 640px) {
            .ltt .hero { padding-top: 112px; }
            .ltt .sheet::before { transform: rotate(1deg); }
          }
          @media (prefers-reduced-motion: reduce) { .ltt * { transition: none !important; } }
        `}</style>

        {/* ============================== HEADER ============================== */}
        <header className={`site${scrolled ? ' scrolled' : ''}`}>
          <div className="wrap nav">
            <div className="brand-group">
              <a href="/" aria-label="La Trastienda — volver a la web principal" className="mother-link">
                <img src="/images/Logos/imagotipov2.svg" alt="La Trastienda" className="mother-logo" />
              </a>
              <span className="brand-sep" />
              <a className="brand-link" href="#top" aria-label="LTT Consulting — inicio">
                <span className="lockup">
                  <span className="mark">LTT</span>
                  <span className="bar" />
                  <span className="sub">Consulting</span>
                </span>
              </a>
            </div>
            <nav className="nav-links">
              {navItems.map((item) => (
                <a key={item.href} href={item.href}>{item.label}</a>
              ))}
              <a className="nav-cta" href="#contacto">
                Solicitar diagnóstico
              </a>
            </nav>
            <button
              type="button"
              className={`burger${menuOpen ? ' open' : ''}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuOpen}
            >
              <span /><span /><span />
            </button>
          </div>
        </header>

        {/* ============================== MENÚ MÓVIL ============================== */}
        <div className={`mobile-menu${menuOpen ? ' open' : ''}`} aria-hidden={!menuOpen}>
          <div className="mobile-menu-head">
            <span className="lockup" style={{ ['--s' as string]: '24px' }}>
              <span className="mark">LTT</span>
              <span className="bar" />
              <span className="sub">Consulting</span>
            </span>
            <button type="button" className="mobile-menu-close" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú">
              Cerrar
            </button>
          </div>
          <nav>
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>
            ))}
          </nav>
          <div className="mobile-menu-cta">
            <a className="btn-primary" href="#contacto" onClick={() => setMenuOpen(false)} style={{ width: '100%', justifyContent: 'center' }}>
              Solicitar diagnóstico
            </a>
          </div>
        </div>

        {/* ============================== HERO ============================== */}
        <span id="top" />
        <section className="hero">
          <div className="wrap hero-cols">
            <div>
              <h1>Hacemos que tus tiendas vendan más</h1>
              <p className="hero-sub">LTT es la consultoría retail de La Trastienda. Trabajamos dentro de tiendas donde entra gente, pero se vende menos de lo que se podría. <strong>Llevamos 30 años dirigiendo tiendas.</strong></p>
              <div className="hero-cta-row">
                <a className="btn-primary hero-cta" href="#contacto">Solicitar diagnóstico</a>
                <a className="btn-ghost" href="#servicios">Ver qué hacemos</a>
              </div>
            </div>
            <div className="hero-form">
              <p className="hero-form-title">Pide tu diagnóstico gratuito</p>
              <LttContactForm idPrefix="hero" />
            </div>
          </div>
        </section>

        {/* ============================== HOJA DE DIAGNÓSTICO ============================== */}
        <section className="cuenta sec-pad" id="cuenta">
          <div className="wrap cuenta-grid">
            <div>
              <h2>¿Cuánto vale la gente que se va sin comprar?</h2>
              <p className="lede">Antes de pensar en atraer más clientes, miramos qué pasa con los que ya entran. Cambia las cifras por las de tu tienda y haz la cuenta.</p>
            </div>
            <DiagnosisSheet />
          </div>
        </section>

        {/* ============================== PROBLEMAS Y SERVICIOS ============================== */}
        <section className="sec-pad" id="servicios">
          <div className="wrap">
            <h2>Cuatro problemas de tienda y cómo los trabajamos</h2>
            <ul className="work">
              {work.map((w) => (
                <li key={w.service}>
                  <div>
                    <h3>{w.problem}</h3>
                    <p>{w.detail}</p>
                  </div>
                  <div>
                    <p className="service">{w.service}</p>
                    <p>{w.answer}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ============================== EQUIPO ============================== */}
        <section className="equipo sec-pad" id="porque">
          <div className="wrap equipo-grid">
            <div>
              <h2>Javi y Yeray han dirigido tiendas como la tuya</h2>
              <p className="lede">Son quienes van a tu tienda y trabajan con tu equipo. Se quedan hasta que el cambio funciona sin ellos.</p>
            </div>
            <div className="team">
              {team.map((p) => (
                <figure key={p.name}>
                  <Image src={p.photo} alt={`Retrato de ${p.name}`} width={800} height={1000} sizes="(max-width: 960px) 45vw, 330px" />
                  <figcaption>
                    <h3>{p.name}</h3>
                    <p>{p.path}</p>
                    <p className="team-brands">{p.brands}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ============================== CONTACTO ============================== */}
        <section className="sec-pad" id="contacto">
          <div className="wrap contacto-grid">
            <div>
              <h2>Pide tu diagnóstico gratuito</h2>
              <ol className="steps">
                {steps.map((s, i) => (
                  <li key={s.title}>
                    <span className="step-n">{i + 1}</span>
                    <div>
                      <h3>{s.title}</h3>
                      <p>{s.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <LttContactForm idPrefix="contacto" />
          </div>
        </section>

        {/* ============================== FOOTER ============================== */}
        <footer className="site">
          <div className="wrap foot">
            <div>
              <span className="lockup" style={{ ['--s' as string]: '26px' }}>
                <span className="mark">LTT</span>
                <span className="bar" />
                <span className="sub">Consulting</span>
              </span>
              <p>La consultoría retail de <a href="/">La Trastienda</a>. © 2026</p>
            </div>
            <div className="foot-links">
              <a href="/privacidad">Privacidad</a>
              <a href="/cookies">Cookies</a>
              <a href="/aviso-legal">Aviso legal</a>
              <ManageCookiesButton className="foot-btn" />
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}
