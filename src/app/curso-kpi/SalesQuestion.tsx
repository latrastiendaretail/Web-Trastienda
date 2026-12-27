'use client'

import { useState } from 'react'

const CAUSES = [
  { cause: 'Han entrado menos clientes', kpi: 'Tráfico', chapter: 4, answer: 'Primero comprueba que el conteo es fiable y qué ha cambiado fuera. Después, ajusta la planificación a las horas en las que sí entra gente.' },
  { cause: 'Han entrado, pero se han ido sin comprar', kpi: 'Conversión', chapter: 5, answer: 'Busca en qué franja se escapan y qué está haciendo el equipo en ese momento. Lo que se corrige es ese comportamiento, no el porcentaje.' },
  { cause: 'Han comprado, pero menos', kpi: 'Cesta media y UPT', chapter: 6, answer: 'Mira de qué está hecha la cesta: cuántas unidades, a qué precio y con qué margen. Vender más unidades baratas no siempre arregla la venta.' },
]

/** La misma caída de venta pide algo distinto según su causa. */
export default function SalesQuestion() {
  const [selected, setSelected] = useState(0)
  const current = CAUSES[selected]

  return (
    <fieldset>
      <legend className="font-sans text-[17px] font-medium mb-3">¿Qué ha pasado en tu tienda?</legend>
      <div className="border-t border-tinta/15">
        {CAUSES.map((c, i) => (
          <label key={c.cause} className="flex items-center gap-3 min-h-[52px] py-2 border-b border-tinta/15 font-sans text-[17px] cursor-pointer">
            <input
              type="radio"
              name="causa"
              checked={selected === i}
              onChange={() => setSelected(i)}
              className="h-5 w-5 shrink-0 accent-tinta cursor-pointer"
            />
            {c.cause}
          </label>
        ))}
      </div>
      <div aria-live="polite" className="mt-6 min-h-[9.5rem] sm:min-h-[7.5rem]">
        <p className="font-display text-2xl mb-2">{current.kpi}</p>
        <p className="font-sans text-[17px] text-tinta/75 leading-relaxed">
          {current.answer} Lo ves en el capítulo {current.chapter}{current.chapter === 6 ? ' y el 7' : ''}.
        </p>
      </div>
    </fieldset>
  )
}
