import { useRef, useState } from 'react'
import sitio from '../data/sitio.json'
import redes from '../data/redes.json'
import { destacados, buscarEpisodio, temporadas } from '../lib/datos'
import { iconos } from '../lib/iconos'
import { RANURAS, IMAGEN } from '../lib/escena'
import Icono from './Icono'
import RedesSociales from './RedesSociales'
import { useHeroIntro } from '../motion/useHeroIntro'
import { useReducedMotion, usePunteroFino } from '../motion/useReducedMotion'

const BASE = import.meta.env.BASE_URL
const srcset = IMAGEN.srcset.map((w) => `${BASE}hero/cuarto-${w}.webp ${w}w`).join(', ')
const kit = destacados.slice(0, RANURAS.length)

export default function Hero({ temp, episodio, onVerEpisodio }) {
  const scope = useRef(null)
  const reduce = useReducedMotion()
  const fino = usePunteroFino()
  const [activo, setActivo] = useState(null)
  useHeroIntro(scope, { reduce, fino })

  const ep = buscarEpisodio(episodio, temp) ?? temporadas[temp].episodios.at(-1)
  const textoBoton =
    ep.numero === 0 ? 'Ver los enlaces de la presentación' : `Ver enlaces · T${temp} · Episodio ${ep.numero}`

  return (
    <header className="hero" ref={scope}>
      <div className="hero__texto">
        <h1 className="hero__titulo">
          {sitio.lineasTitulo.map((linea) => (
            <span className="linea-mascara" key={linea}>
              <span className="motion-line">{linea}</span>{' '}
            </span>
          ))}
        </h1>
        <p className="hero__frase" data-hero-copy>
          {sitio.frase}
        </p>
        <div className="hero__acciones" data-hero-copy>
          <a
            className="boton chaflan"
            href="#recursos"
            onClick={(e) => {
              e.preventDefault()
              onVerEpisodio(ep.numero)
            }}
          >
            {textoBoton}
          </a>
        </div>
        <RedesSociales redes={redes} nombre={sitio.nombre} className="hero__redes" />
      </div>

      <div className="hero__escena" data-hero-escena>
        <div className="hero__foto" data-hero-foto data-parallax-speed="0.06">
          <img
            src={`${BASE}hero/cuarto-1000.webp`}
            srcSet={srcset}
            sizes={IMAGEN.sizes}
            width={IMAGEN.ancho}
            height={IMAGEN.alto}
            alt={IMAGEN.alt}
            fetchPriority="high"
            decoding="async"
          />
        </div>

        <svg className="hero__lineas" data-hero-lineas aria-hidden="true" focusable="false">
          {kit.map((r, i) => (
            <path key={r.id} data-linea pathLength="1" className={activo === i ? 'activa' : undefined} />
          ))}
        </svg>

        <ul className="kit" role="list" aria-label="Mi kit: lo que uso en cada video">
          {kit.map((r, i) => (
            <li
              key={r.id}
              className="kit__item"
              data-kit-item
              data-parallax-speed={(0.1 + (i % 3) * 0.05).toFixed(2)}
              style={{ '--x': RANURAS[i].x, '--y': RANURAS[i].y }}
            >
              <span className="kit__ancla">
                <a
                  className="kit__chip chaflan"
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-kit-chip
                  onPointerEnter={() => setActivo(i)}
                  onPointerLeave={() => setActivo(null)}
                  onFocus={() => setActivo(i)}
                  onBlur={() => setActivo(null)}
                >
                  <Icono icono={iconos[r.icono]} />
                  <span>{r.corto ?? r.titulo}</span>
                  <span className="sr-only"> (abre en otra pestaña)</span>
                </a>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
