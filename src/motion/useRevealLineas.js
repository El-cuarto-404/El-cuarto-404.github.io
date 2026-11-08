import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { ease, dur, stagger, inicio } from './tokens'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

// Momento 3: el texto de "Por qué hago esto" aparece línea por línea con máscara.
// autoSplit vuelve a dividir si cambia el ancho o terminan de cargar las fuentes.
// aria: 'none' deja el texto tal cual para lectores de pantalla (solo se envuelve en spans).
export function useRevealLineas(ref, reduce) {
  useGSAP(
    () => {
      if (reduce) return
      const bloques = ref.current.querySelectorAll('[data-lineas]')
      if (!bloques.length) return
      SplitText.create(bloques, {
        type: 'lines',
        mask: 'lines',
        tag: 'span',
        linesClass: 'linea-split',
        aria: 'none',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 105,
            duration: dur.reveal,
            ease: ease.entrada,
            stagger: stagger.lineas,
            scrollTrigger: { trigger: ref.current, start: inicio, once: true },
          }),
      })
    },
    { scope: ref, dependencies: [reduce] },
  )
}
