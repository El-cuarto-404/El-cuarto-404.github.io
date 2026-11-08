import { useCallback } from 'react'
import { useLenis } from 'lenis/react'
import { prefiereMenosMovimiento } from './useReducedMotion'

const ESCRITORIO = '(min-width: 60rem)'

// Altura de la barra de categorías sticky en móvil, para que el título no quede debajo.
function compensacion() {
  if (window.matchMedia(ESCRITORIO).matches) return 24
  const barra = document.querySelector('[data-barra-categorias]')
  return (barra?.offsetHeight ?? 0) + 12
}

// Desplaza hasta un elemento con Lenis si está activo, o con scroll nativo si no.
// Después mueve el foco ahí sin provocar otro salto, para quien navega con teclado.
export function useDesplazar() {
  const lenis = useLenis()

  return useCallback(
    (destino, { enfocar } = {}) => {
      const el = typeof destino === 'string' ? document.querySelector(destino) : destino
      if (!el) return
      const offset = -compensacion()
      if (lenis) {
        lenis.scrollTo(el, { offset, duration: 1.1 })
      } else {
        const y = el.getBoundingClientRect().top + window.scrollY + offset
        window.scrollTo({ top: y, behavior: prefiereMenosMovimiento() ? 'auto' : 'smooth' })
      }
      const foco = enfocar ? el.querySelector(enfocar) ?? el : el
      foco.focus({ preventScroll: true })
    },
    [lenis],
  )
}
