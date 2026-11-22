import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useDesplazar } from '../motion/useDesplazar'
import { useReducedMotion } from '../motion/useReducedMotion'
import { dur, ease } from '../motion/tokens'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const ESCRITORIO = '(min-width: 60rem)'

// Aside sticky en escritorio, barra horizontal sticky en móvil.
// Marca la categoría activa con ScrollTrigger y desliza un indicador hasta ella.
export default function NavCategorias({ secciones, children }) {
  const [activa, setActiva] = useState(secciones[0]?.id)
  const pistaRef = useRef(null)
  const marcoRef = useRef(null)
  const indicadorRef = useRef(null)
  const primeraVez = useRef(true)
  const reduce = useReducedMotion()
  const desplazar = useDesplazar()
  const ids = secciones.map((s) => s.id).join(',')

  // Si el filtro deja fuera la categoría activa, vuelve a la primera visible.
  useEffect(() => {
    setActiva((a) => (secciones.some((s) => s.id === a) ? a : secciones[0]?.id))
  }, [ids]) // eslint-disable-line react-hooks/exhaustive-deps

  useGSAP(
    () => {
      secciones.forEach((s) => {
        ScrollTrigger.create({
          trigger: `#${s.id}`,
          start: 'top 40%',
          end: 'bottom 40%',
          onToggle: (self) => self.isActive && setActiva(s.id),
        })
      })
    },
    { dependencies: [ids], revertOnUpdate: true },
  )

  useLayoutEffect(() => {
    const mover = (animar) => {
      const marco = marcoRef.current
      const indicador = indicadorRef.current
      const enlace = marco?.querySelector(`[data-cat="${activa}"]`)
      if (!enlace) return
      const vertical = window.matchMedia(ESCRITORIO).matches
      const destino = vertical
        ? { x: 0, y: enlace.offsetTop, scaleX: 1, scaleY: enlace.offsetHeight / 100 }
        : { y: 0, x: enlace.offsetLeft, scaleY: 1, scaleX: enlace.offsetWidth / 100 }

      if (animar && !reduce) gsap.to(indicador, { ...destino, duration: dur.ui, ease: ease.suave, overwrite: true })
      else gsap.set(indicador, destino)

      if (!vertical) {
        const pista = pistaRef.current
        const izquierda = enlace.offsetLeft - (pista.clientWidth - enlace.offsetWidth) / 2
        pista.scrollTo({ left: Math.max(0, izquierda), behavior: reduce || !animar ? 'auto' : 'smooth' })
      }
    }

    mover(!primeraVez.current)
    primeraVez.current = false

    const ro = new ResizeObserver(() => mover(false))
    ro.observe(marcoRef.current)
    return () => ro.disconnect()
  }, [activa, ids, reduce])

  const ir = (e, id) => {
    e.preventDefault()
    setActiva(id)
    desplazar(`#${id}`, { enfocar: 'h2' })
    history.replaceState(null, '', `${location.search}#${id}`)
  }

  return (
    <aside className="lateral" data-barra-categorias>
      <nav className="nav" aria-label="Categorías" hidden={!secciones.length}>
        <div className="nav__pista" ref={pistaRef}>
          <div className="nav__marco" ref={marcoRef}>
            <ul className="nav__lista" role="list">
              {secciones.map((s) => (
                <li key={s.id}>
                  <a
                    className="nav__enlace chaflan"
                    href={`#${s.id}`}
                    data-cat={s.id}
                    aria-current={activa === s.id ? 'true' : undefined}
                    onClick={(e) => ir(e, s.id)}
                  >
                    {s.nombre}
                  </a>
                </li>
              ))}
            </ul>
            <span className="nav__indicador" ref={indicadorRef} aria-hidden="true" />
          </div>
        </div>
      </nav>
      {children}
    </aside>
  )
}
