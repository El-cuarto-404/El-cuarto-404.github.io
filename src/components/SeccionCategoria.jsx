import { useRef } from 'react'
import FilaRecurso from './FilaRecurso'
import { useRevealLista } from '../motion/useRevealLista'
import { useReducedMotion } from '../motion/useReducedMotion'

export default function SeccionCategoria({ seccion }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  useRevealLista(ref, reduce)

  return (
    <section className="seccion" id={seccion.id} aria-labelledby={`${seccion.id}-titulo`} ref={ref}>
      <h2 className="seccion__titulo" id={`${seccion.id}-titulo`} tabIndex={-1}>
        {seccion.nombre}
      </h2>
      <p className="seccion__descripcion">{seccion.descripcion}</p>
      <ul className="seccion__lista" role="list">
        {seccion.recursos.map((r) => (
          <FilaRecurso key={r.id} recurso={r} />
        ))}
      </ul>
    </section>
  )
}
