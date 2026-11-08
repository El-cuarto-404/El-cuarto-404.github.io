import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { dur, ease } from './tokens'

// Hover magnético para los íconos de redes. Solo con puntero fino y sin movimiento reducido.
export function useMagnetic(scope, { reduce, fino, fuerza = 0.22 } = {}) {
  useGSAP(
    (_, contextSafe) => {
      if (reduce || !fino) return
      const quitar = []
      scope.current.querySelectorAll('[data-magnetic]').forEach((el) => {
        const xTo = gsap.quickTo(el, 'x', { duration: dur.hover, ease: ease.suave })
        const yTo = gsap.quickTo(el, 'y', { duration: dur.hover, ease: ease.suave })
        const mover = contextSafe((e) => {
          const r = el.getBoundingClientRect()
          xTo((e.clientX - r.left - r.width / 2) * fuerza)
          yTo((e.clientY - r.top - r.height / 2) * fuerza)
        })
        const soltar = contextSafe(() => {
          xTo(0)
          yTo(0)
        })
        el.addEventListener('pointermove', mover)
        el.addEventListener('pointerleave', soltar)
        quitar.push(() => {
          el.removeEventListener('pointermove', mover)
          el.removeEventListener('pointerleave', soltar)
        })
      })
      return () => quitar.forEach((fn) => fn())
    },
    { scope, dependencies: [reduce, fino], revertOnUpdate: true },
  )
}
