import { useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import FilaRecurso from './FilaRecurso'
import { useRevealLista } from '../motion/useRevealLista'
import { useReducedMotion } from '../motion/useReducedMotion'

export default function SeccionCategoria({ seccion }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  useRevealLista(ref, reduce)

  const principales = seccion.recursos.filter((r) => !r.lectura)
  const lecturas = seccion.recursos.filter((r) => r.lectura)
  const lista = (items) => (
    <ul className="seccion__lista" role="list">
      {items.map((r) => <FilaRecurso key={r.url} recurso={r} />)}
    </ul>
  )

  return (
    <section className="seccion" id={seccion.id} aria-labelledby={`${seccion.id}-titulo`} ref={ref}>
      <h2 className="seccion__titulo" id={`${seccion.id}-titulo`} tabIndex={-1}>
        {seccion.nombre}
      </h2>
      <p className="seccion__descripcion">{seccion.descripcion}</p>
      {principales.length > 0 && lista(principales)}
      {lecturas.length > 0 && (
        <details className="lecturas" onToggle={() => ScrollTrigger.refresh()}>
          <summary>Fuentes y lecturas ({lecturas.length})</summary>
          {lista(lecturas)}
        </details>
      )}
    </section>
  )
}
