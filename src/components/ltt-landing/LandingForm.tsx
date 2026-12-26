'use client'

import { useState, useTransition } from 'react'
import PrivacyNote from '@/components/PrivacyNote'
import { submitContact } from '@/app/actions/contact'
import { addAdSource, trackLead, type LeadForm } from '@/lib/tracking'
import s from './landing.module.css'

const ONE_STORE = '1 tienda'
const STORE_RANGES = [ONE_STORE, '2 a 3 tiendas', '4 a 9 tiendas', '10 a 50 tiendas', 'Más de 50 tiendas']
const MANAGER = 'Encargado/a'
const ROLES = ['Dueño/a', 'Dirección', 'RRHH o formación', MANAGER, 'Otro']

type Props = {
  /** Nombre con el que se mide el envío. */
  lead: LeadForm
  /** Landing de origen: encabeza la campaña guardada con el contacto. */
  source: string
  submit: string
  commentLabel: string
  privacyPurpose: string
  /** Datos propios de la landing que viajan en el mensaje, uno por bloque. */
  details: string[]
  /** `small`: una sola tienda, o quien escribe es encargado. */
  thanks: (small: boolean) => string
  /** Campos propios de la landing, antes del comentario. */
  children?: React.ReactNode
  /** Aviso justo encima del botón. */
  notice?: string
}

export default function LandingForm(props: Props) {
  const [thanks, setThanks] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (isPending) return
    const fd = new FormData(e.currentTarget)
    const role = String(fd.get('role'))
    const comment = String(fd.get('message')).trim()
    // El papel y los datos de la landing viajan en el mensaje: así llegan al correo y a la copia guardada
    fd.set('message', [
      `Papel: ${role}`,
      ...props.details,
      comment && `Comentario: ${comment}`,
    ].filter(Boolean).join('\n\n'))
    fd.set('audience', 'empresa')
    addAdSource(fd, props.source)

    startTransition(async () => {
      setError('')
      try {
        const result = await submitContact(fd)
        if (!result.success) {
          setError(result.error)
          return
        }
        trackLead(props.lead)
        setThanks(props.thanks(fd.get('stores') === ONE_STORE || role === MANAGER))
      } catch {
        setError('No se pudo enviar. Revisa tu conexión y vuelve a intentarlo.')
      }
    })
  }

  if (thanks) {
    return (
      <div className={s.done} role="status">
        <p className={s.doneTitle}>Recibido</p>
        <p>{thanks}</p>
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
      {props.children}
      <div className={s.field}>
        <label htmlFor="d-message">{props.commentLabel}</label>
        <textarea id="d-message" name="message" rows={3} maxLength={4000} />
      </div>
      {props.notice && <p className={s.attached}>{props.notice}</p>}
      {error && <p role="alert" className={s.error}>{error}</p>}
      <button type="submit" className={s.button} disabled={isPending}>
        {isPending ? 'Enviando...' : props.submit}
      </button>
      <p className={s.reply}>Te respondemos en menos de 24 h laborables.</p>
      <PrivacyNote purpose={props.privacyPurpose} className={s.privacy} />
    </form>
  )
}
