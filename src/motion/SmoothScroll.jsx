import { useEffect } from 'react'
import { ReactLenis, useLenis } from 'lenis/react'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

// ReactLenis crea la instancia dentro de un efecto y la guarda en estado, así que
// no existe todavía cuando corre el primer efecto del padre. useLenis() sí se
// actualiza cuando aparece, por eso el ticker de GSAP se conecta desde aquí.
function SincronizarConGSAP() {
  const lenis = useLenis()

  useEffect(() => {
    if (!lenis) return
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    ScrollTrigger.refresh()

    return () => {
      lenis.off('scroll', ScrollTrigger.update)
      gsap.ticker.remove(tick)
    }
  }, [lenis])

  return null
}

export default function SmoothScroll({ children }) {
  const reduce = useReducedMotion()

  // Con movimiento reducido no se monta Lenis: scroll nativo.
  if (reduce) return children

  return (
    <ReactLenis root options={{ autoRaf: false, lerp: 0.08, wheelMultiplier: 0.9 }}>
      <SincronizarConGSAP />
      {children}
    </ReactLenis>
  )
}
