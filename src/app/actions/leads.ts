'use server'

import { headers } from 'next/headers'
import { createServiceClient } from '@/lib/supabase/service'
import { leadsRatelimit, withinLimit } from '@/lib/ratelimit'
import { getResend, MAIL_FROM } from '@/lib/email'
import { env } from '@/lib/env'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254
}

export type LeadResult =
  | { success: true }
  | { success: false; error: string }

export async function submitLead(formData: FormData): Promise<LeadResult> {
  const headersList = await headers()
  const ip = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anon'
  const allowed = await withinLimit(leadsRatelimit, ip)
  if (!allowed) return { success: false, error: 'Demasiados intentos. Inténtalo más tarde.' }

  // Honeypot: bots rellenan este campo oculto, humanos no
  const honeypot = (formData.get('website') as string) ?? ''
  if (honeypot.length > 0) return { success: true } // fingir éxito para no dar pistas

  const email = (formData.get('email') as string | null)?.trim().toLowerCase().slice(0, 254) ?? ''

  if (!email) return { success: false, error: 'El email es obligatorio' }
  if (!isValidEmail(email)) return { success: false, error: 'Introduce un email válido' }

  const supabase = createServiceClient()
  const { error } = await supabase.from('leads').insert({ email, source: 'inscripcion' })

  if (error) {
    if (error.code === '23505') {
      // Unique violation → ya registrado, no revelar que existe
      return { success: true }
    }
    console.error('submitLead: no se guardó el registro', error.code, error.message)
    return { success: false, error: 'Error al guardar. Inténtalo de nuevo.' }
  }

  // El registro ya está guardado: si falla el aviso interno, el alumno no debe ver un error
  const resend = getResend()
  const to = env('LEADS_EMAIL_TO') ?? env('CONTACT_EMAIL_TO')
  if (resend && to) {
    try {
      const { error: mailError } = await resend.emails.send({
        from: MAIL_FROM,
        to: [to],
        subject: 'Nuevo alumno interesado — La Trastienda',
        text: `Nuevo registro en la lista de espera:\n\nEmail: ${email}\nFecha: ${new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })}`,
      })
      if (mailError) console.error('submitLead: Resend error', mailError)
    } catch (e) {
      console.error('submitLead: Resend error', e)
    }
  }

  return { success: true }
}
