'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getConsent, setConsent, ACCEPT_ALL, REJECT_ALL, type Consent } from '@/lib/consent'

const CATEGORIES: { key: keyof Consent; title: string; desc: string }[] = [
  { key: 'analytics', title: 'Análisis', desc: 'Qué páginas se visitan, para mejorar la web.' },
  { key: 'ads', title: 'Publicidad', desc: 'Medir nuestros anuncios en Google y LinkedIn y mostrártelos en otras webs.' },
  { key: 'video', title: 'Vídeos', desc: 'Reproducir los vídeos de YouTube del campus.' },
]

// Aceptar y rechazar comparten estilo: la AEPD pide que tengan la misma presencia.
const choiceBtn =
  'flex-1 font-sans text-[14px] font-medium text-tinta bg-papel hover:bg-blanco transition-colors duration-200 px-4 min-h-[44px] cursor-pointer'

export default function CookieConsent() {
  const [open, setOpen] = useState(false)
  const [configuring, setConfiguring] = useState(false)
  const [choice, setChoice] = useState<Consent>(REJECT_ALL)
  const pathname = usePathname()

  useEffect(() => {
    if (!getConsent()) setOpen(true)
  }, [])

  function save(consent: Consent) {
    setConsent(consent)
    setOpen(false)
  }

  if (!open) return null

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="fixed z-[199] bottom-0 inset-x-0 sm:bottom-5 sm:left-5 sm:right-auto sm:w-[400px] max-h-[85vh] overflow-y-auto bg-tinta border-t sm:border border-papel/15 p-5 sm:p-6"
    >
      <p className="font-sans text-[14px] text-papel/80 leading-relaxed mb-4">
        Usamos cookies propias y de terceros para medir las visitas y nuestros anuncios.
        Tú decides cuáles.{' '}
        {pathname !== '/cookies' && (
          <Link href="/cookies" className="text-papel underline underline-offset-2 hover:text-acento-soft">
            Política de cookies
          </Link>
        )}
      </p>

      {configuring && (
        <fieldset className="mb-5 border-t border-papel/15">
          <legend className="sr-only">Elige qué cookies aceptas</legend>
          {CATEGORIES.map(({ key, title, desc }) => (
            <label key={key} className="flex items-start gap-3 py-3 border-b border-papel/15 cursor-pointer">
              <input
                type="checkbox"
                checked={choice[key]}
                onChange={(e) => setChoice({ ...choice, [key]: e.target.checked })}
                className="mt-0.5 w-5 h-5 shrink-0 accent-acento cursor-pointer"
              />
              <span className="font-sans text-[14px] leading-snug">
                <span className="block font-medium text-papel">{title}</span>
                <span className="text-papel/70">{desc}</span>
              </span>
            </label>
          ))}
        </fieldset>
      )}

      <div className="flex gap-2">
        <button type="button" onClick={() => save(REJECT_ALL)} className={choiceBtn}>
          Rechazar
        </button>
        <button type="button" onClick={() => save(ACCEPT_ALL)} className={choiceBtn}>
          Aceptar
        </button>
      </div>
      <button
        type="button"
        onClick={() => (configuring ? save(choice) : setConfiguring(true))}
        className="mt-1 -mb-2 w-full font-sans text-[14px] text-papel/80 hover:text-papel underline underline-offset-2 min-h-[44px] cursor-pointer"
      >
        {configuring ? 'Guardar mi selección' : 'Elegir una a una'}
      </button>
    </div>
  )
}
