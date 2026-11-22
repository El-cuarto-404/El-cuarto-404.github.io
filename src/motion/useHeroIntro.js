import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ease, dur, stagger, scrub } from './tokens'
import { FOCO } from '../lib/escena'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const CURVA = 0.16

// Dibuja cada línea desde el centro de su chip hasta la cabeza del avatar.
// Lee posiciones reales, así sigue a los chips aunque el parallax o el puntero los muevan.
function trazarLineas({ escena, foto, chips, lineas, svg }) {
  const base = escena.getBoundingClientRect()
  if (!base.width) return
  const f = foto.getBoundingClientRect()
  const fx = f.left - base.left + f.width * FOCO.x
  const fy = f.top - base.top + f.height * FOCO.y
  svg.setAttribute('viewBox', `0 0 ${base.width.toFixed(1)} ${base.height.toFixed(1)}`)
  chips.forEach((chip, i) => {
    const r = chip.getBoundingClientRect()
    const cx = r.left - base.left + r.width / 2
    const cy = r.top - base.top + r.height / 2
    const dx = fx - cx
    const dy = fy - cy
    const qx = (cx + fx) / 2 - dy * CURVA
    const qy = (cy + fy) / 2 + dx * CURVA
    lineas[i]?.setAttribute(
      'd',
      `M${cx.toFixed(1)} ${cy.toFixed(1)}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`,
    )
  })
}

// Momento 1 (entrada) y momento 2 (salida con parallax) del hero.
export function useHeroIntro(scope, { reduce, fino }) {
  useGSAP(
    (_, contextSafe) => {
      const root = scope.current
      const el = {
        escena: root.querySelector('[data-hero-escena]'),
        foto: root.querySelector('[data-hero-foto]'),
        svg: root.querySelector('[data-hero-lineas]'),
        chips: gsap.utils.toArray('[data-kit-chip]', root),
        lineas: gsap.utils.toArray('[data-linea]', root),
      }
      const img = el.foto.querySelector('img')
      const items = gsap.utils.toArray('[data-kit-item]', root)
      const limpiar = []

      const trazar = () => trazarLineas(el)
      trazar()
      const ro = new ResizeObserver(trazar)
      ro.observe(el.escena)
      limpiar.push(() => ro.disconnect())

      if (reduce) return () => limpiar.forEach((fn) => fn())

      // 1. Entrada: el cuarto se abre, el nombre sube con máscara, luego frase, kit y redes.
      const tl = gsap.timeline({ paused: true, defaults: { ease: ease.entrada } })
      tl.fromTo(
        el.foto,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, clearProps: 'clipPath' },
      )
        .fromTo(img, { scale: 1.06 }, { scale: 1, duration: 1.4 }, 0)
        .from('.motion-line', { yPercent: 105, duration: dur.reveal, stagger: stagger.lineas }, 0.45)
        .from('[data-hero-copy]', { y: 20, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.6')

      const redes = gsap.utils.toArray('[data-red]', root)
      if (redes.length) tl.from(redes, { y: 12, opacity: 0, duration: 0.6, stagger: 0.07 }, '-=0.5')
      if (el.chips.length) {
        tl.from(el.chips, { opacity: 0, scale: 0.94, duration: 0.7, stagger: 0.06, ease: ease.suave }, 0.75)
        tl.fromTo(
          el.lineas,
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.2, stagger: 0.06, ease: 'power2.inOut' },
          0.85,
        )
      }

      // Arranca cuando la imagen está decodificada, para no revelar un cuadro vacío.
      let vivo = true
      let arrancado = false
      const arrancar = () => {
        if (!vivo || arrancado) return
        arrancado = true
        tl.play()
      }
      img.decode().then(arrancar, arrancar)
      gsap.delayedCall(1.5, arrancar)

      // 2. Salida: las capas se mueven a velocidades distintas. El texto queda estable.
      ;[el.foto, ...items].forEach((capa) => {
        const vel = Number(capa.dataset.parallaxSpeed || 0.12)
        gsap.to(capa, {
          y: () => window.innerHeight * vel * -1,
          ease: ease.scrub,
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub, invalidateOnRefresh: true },
        })
      })

      // Las líneas se redibujan cada cuadro solo mientras el hero está en pantalla.
      let enTicker = false
      const encender = (activo) => {
        if (activo === enTicker) return
        enTicker = activo
        if (activo) gsap.ticker.add(trazar)
        else gsap.ticker.remove(trazar)
      }
      const visible = ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => encender(self.isActive),
      })
      encender(visible.isActive || window.scrollY < root.offsetHeight)
      limpiar.push(() => gsap.ticker.remove(trazar))

      // Profundidad leve con el puntero, solo en puntero fino.
      if (fino && el.chips.length) {
        const capas = el.chips.map((chip, i) => ({
          ancla: chip.parentElement,
          prof: 0.022 + (i % 3) * 0.012,
          x: gsap.quickTo(chip, 'x', { duration: 0.9, ease: ease.suave }),
          y: gsap.quickTo(chip, 'y', { duration: 0.9, ease: ease.suave }),
        }))
        const mover = contextSafe((e) => {
          const r = root.getBoundingClientRect()
          const dx = e.clientX - r.left - r.width / 2
          const dy = e.clientY - r.top - r.height / 2
          const ancho = document.documentElement.clientWidth
          capas.forEach((c) => {
            // El ancla no se mueve con el puntero: marca cuánto puede correrse el chip sin cortarse.
            const a = c.ancla.getBoundingClientRect()
            c.x(gsap.utils.clamp(Math.min(0, 2 - a.left), Math.max(0, ancho - 2 - a.right), dx * c.prof))
            c.y(dy * c.prof)
          })
        })
        const soltar = contextSafe(() => capas.forEach((c) => (c.x(0), c.y(0))))
        root.addEventListener('pointermove', mover)
        root.addEventListener('pointerleave', soltar)
        limpiar.push(() => {
          root.removeEventListener('pointermove', mover)
          root.removeEventListener('pointerleave', soltar)
        })
      }

      return () => {
        vivo = false
        limpiar.forEach((fn) => fn())
      }
    },
    { scope, dependencies: [reduce, fino], revertOnUpdate: true },
  )
}
