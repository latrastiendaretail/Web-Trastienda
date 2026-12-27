'use client'

import { useActionState } from 'react'
import { submitLead } from '@/app/actions/leads'
import PrivacyNote from '@/components/PrivacyNote'
import { trackLead } from '@/lib/tracking'

type Result = Awaited<ReturnType<typeof submitLead>> | undefined

/** Lista de espera del curso de KPIs. */
export default function WaitlistForm() {
  const [result, action, isPending] = useActionState(
    async (_prev: Result, formData: FormData): Promise<Result> => {
      const res = await submitLead(formData)
      if (res.success) trackLead('lista_espera')
      return res
    },
    undefined,
  )

  if (result?.success) {
    return (
      <div role="status" className="border border-lino bg-blanco p-6 max-w-[480px]">
        <p className="font-display text-2xl text-tinta mb-1">Estás en la lista</p>
        <p className="font-sans text-base text-tinta/75">Te escribiremos en cuanto abra la inscripción.</p>
      </div>
    )
  }

  return (
    <form action={action} className="max-w-[480px]">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label htmlFor="email" className="block font-sans text-[15px] font-medium text-tinta mb-2">
        Tu email
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={254}
          placeholder="tu@email.com"
          className="flex-1 min-w-0 border border-cuero/60 bg-blanco px-4 min-h-[50px] font-sans text-base text-tinta placeholder:text-cuero focus:border-tinta focus:outline-none focus:ring-1 focus:ring-tinta"
        />
        <button
          type="submit"
          disabled={isPending}
          className="btn font-sans text-[15px] font-medium text-papel bg-tinta hover:bg-acento hover:text-tinta px-6 min-h-[50px] cursor-pointer disabled:opacity-50"
        >
          {isPending ? 'Enviando…' : 'Avísame'}
        </button>
      </div>
      {result && !result.success && (
        <p role="alert" className="mt-3 font-sans text-[15px] text-red-700">{result.error}</p>
      )}
      <PrivacyNote purpose="solo para avisarte de la apertura del curso" className="mt-4 text-tinta/70" />
    </form>
  )
}
