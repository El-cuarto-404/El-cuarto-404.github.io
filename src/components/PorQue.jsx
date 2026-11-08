import { useRef } from 'react'
import sitio from '../data/sitio.json'
import { useRevealLineas } from '../motion/useRevealLineas'
import { useReducedMotion } from '../motion/useReducedMotion'

// Malla low poly: tres filas de vértices irregulares unidas en triángulos.
// Es el único bloque cálido de la página, en el rojo de las franjas de la silla.
const T = [[0, 0], [22, 0], [48, 0], [71, 0], [100, 0]]
const M = [[0, 26], [18, 31], [41, 24], [63, 33], [84, 22], [100, 30]]
const B = [[0, 60], [27, 60], [52, 60], [78, 60], [100, 60]]
const TRIANGULOS = [
  [T[0], M[0], M[1]], [T[0], M[1], T[1]], [T[1], M[1], M[2]], [T[1], M[2], T[2]], [T[2], M[2], M[3]],
  [T[2], M[3], T[3]], [T[3], M[3], M[4]], [T[3], M[4], T[4]], [T[4], M[4], M[5]],
  [M[0], M[1], B[0]], [M[1], B[0], B[1]], [M[1], M[2], B[1]], [M[2], B[1], B[2]], [M[2], M[3], B[2]],
  [M[3], B[2], B[3]], [M[3], M[4], B[3]], [M[4], B[3], B[4]], [M[4], M[5], B[4]],
]
const TONOS = ['var(--silla)', 'var(--silla-oscura)', 'var(--silla-honda)', 'var(--silla-clara)']
const PATRON = [0, 2, 1, 0, 3, 2, 0, 1, 2, 1, 0, 2, 3, 0, 1, 2, 0, 1]

export default function PorQue() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  useRevealLineas(ref, reduce)
  const { titulo, parrafos } = sitio.porQue

  return (
    <section className="porque" aria-labelledby="porque-titulo" ref={ref}>
      <svg className="porque__facetas" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        {TRIANGULOS.map((tri, i) => (
          <polygon
            key={i}
            points={tri.map((p) => p.join(',')).join(' ')}
            fill={TONOS[PATRON[i]]}
            stroke={TONOS[PATRON[i]]}
            strokeWidth="0.15"
          />
        ))}
      </svg>
      <div className="porque__contenido">
        <h2 className="porque__titulo" id="porque-titulo">
          {titulo}
        </h2>
        {parrafos.map((p) => (
          <p key={p} className="porque__parrafo" data-lineas>
            {p}
          </p>
        ))}
      </div>
    </section>
  )
}
