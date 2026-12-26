'use server'

import { headers } from 'next/headers'
import { contactRatelimit, withinLimit } from '@/lib/ratelimit'
import { getResend, MAIL_FROM } from '@/lib/email'
import { env } from '@/lib/env'
import { createServiceClient } from '@/lib/supabase/service'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254
}

export type ContactResult =
  | { success: true }
  | { success: false; error: string }

export async function submitContact(formData: FormData): Promise<ContactResult> {
  const headersList = await headers()
  const ip = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anon'
  const allowed = await withinLimit(contactRatelimit, ip)
  if (!allowed) return { success: false, error: 'Demasiados intentos. Inténtalo más tarde.' }

  const honeypot = (formData.get('website') as string) ?? ''
  if (honeypot.length > 0) return { success: true }

  // Quita saltos de línea para que no acaben en la cabecera Subject
  const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').trim()

  const name    = oneLine((formData.get('name') as string | null) ?? '').slice(0, 100)
  const email   = ((formData.get('email') as string | null)?.trim().toLowerCase() ?? '').slice(0, 254)
  const message = ((formData.get('message') as string | null)?.trim() ?? '').slice(0, 5000)
  const phone    = oneLine((formData.get('phone') as string | null) ?? '').slice(0, 30)
  const stores   = oneLine((formData.get('stores') as string | null) ?? '').slice(0, 30)
  const campaign = oneLine((formData.get('campaign') as string | null) ?? '').slice(0, 200)
  const clickType = (formData.get('ad_click_type') as string | null) ?? ''
  const clickId   = (formData.get('ad_click_id') as string | null) ?? ''
  const hasClick  = ['gclid', 'gbraid', 'wbraid'].includes(clickType) && /^[\w.-]{1,200}$/.test(clickId)
  const audienceRaw = oneLine((formData.get('audience') as string | null) ?? '')

  const ALLOWED_AUDIENCES = [
    'particular', 'empresa', 'institucion', 'no especificado',
  ]
  const audience = ALLOWED_AUDIENCES.includes(audienceRaw.toLowerCase())
    ? audienceRaw.toLowerCase()
    : 'no especificado'

  if (!name)                  return { success: false, error: 'El nombre es obligatorio' }
  if (!email)                 return { success: false, error: 'El email es obligatorio' }
  if (!isValidEmail(email))   return { success: false, error: 'Introduce un email válido' }
  if (!message)               return { success: false, error: 'El mensaje es obligatorio' }
  if (message.length < 5)     return { success: false, error: 'El mensaje es demasiado corto' }

  const data = { name, email, phone, stores, audience, message, campaign, adClick: hasClick ? { type: clickType, id: clickId } : null }
  // Dos vías independientes: basta con que una funcione para no perder el contacto
  const [saved, sent] = await Promise.all([saveMessage(data), sendNotice(data)])

  if (!saved && !sent) {
    return { success: false, error: 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbenos a latrastienda.retail@gmail.com' }
  }

  return { success: true }
}

type ContactData = {
  name: string
  email: string
  phone: string
  stores: string
  audience: string
  message: string
  campaign: string
  adClick: { type: string; id: string } | null
}

async function saveMessage({ adClick, ...d }: ContactData): Promise<boolean> {
  try {
    const { error } = await createServiceClient().from('contact_messages').insert({
      ...d,
      phone: d.phone || null,
      stores: d.stores || null,
      campaign: d.campaign || null,
      ...(adClick && { ad_click_type: adClick.type, ad_click_id: adClick.id }),
    })
    if (error) console.error('submitContact: no se guardó el mensaje', error.code, error.message)
    return !error
  } catch (e) {
    console.error('submitContact: no se guardó el mensaje', e)
    return false
  }
}

async function sendNotice(d: ContactData): Promise<boolean> {
  const resend = getResend()
  const to = env('CONTACT_EMAIL_TO')
  if (!resend || !to) {
    console.error('submitContact: falta RESEND_API_KEY o CONTACT_EMAIL_TO en las variables de entorno')
    return false
  }

  try {
    const { error } = await resend.emails.send({
      from: MAIL_FROM,
      to: [to],
      replyTo: d.email,
      subject: `Contacto web — ${d.name} (${d.audience})`,
      text: [
        'Nuevo mensaje desde el formulario de contacto de latrastiendaretail.es',
        '',
        `Nombre:   ${d.name}`,
        `Email:    ${d.email}`,
        ...(d.phone ? [`Teléfono: ${d.phone}`] : []),
        `Perfil:   ${d.audience}`,
        ...(d.stores ? [`Tiendas:  ${d.stores}`] : []),
        ...(d.campaign ? [`Campaña:  ${d.campaign}`] : []),
        ...(d.adClick ? ['Origen:   anuncio de Google'] : []),
        '',
        'Mensaje:',
        d.message,
        '',
        `Fecha: ${new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })}`,
      ].join('\n'),
    })
    if (error) console.error('submitContact: Resend error', error)
    return !error
  } catch (e) {
    console.error('submitContact: Resend error', e)
    return false
  }
}
