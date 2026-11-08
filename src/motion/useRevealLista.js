import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ease, stagger, inicio } from './tokens'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Las filas aparecen una vez, con desplazamiento corto y sin blur. Es apoyo, no espectáculo.
// Se usa opacity (no visibility) para que los enlaces sigan siendo alcanzables con Tab,
// y si el foco entra antes de que se revelen, la animación se completa al instante.
export function useRevealLista(ref, reduce) {
  useGSAP(
    () => {
      if (reduce) return
      const seccion = ref.current
      const filas = gsap.utils.toArray('[data-fila]', seccion)
      if (!filas.length) return
      const anim = gsap.fromTo(
        filas,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: ease.entrada,
          stagger: stagger.filas,
          clearProps: 'transform',
          scrollTrigger: { trigger: seccion, start: inicio, once: true },
        },
      )
      const completar = () => anim.progress(1)
      seccion.addEventListener('focusin', completar)
      return () => seccion.removeEventListener('focusin', completar)
    },
    { scope: ref, dependencies: [reduce] },
  )
}
