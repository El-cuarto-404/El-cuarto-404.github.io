import { useRef } from 'react'
import Icono from './Icono'
import { iconos } from '../lib/iconos'
import { useMagnetic } from '../motion/useMagnetic'
import { useReducedMotion, usePunteroFino } from '../motion/useReducedMotion'

// Las redes sin url no se muestran. Solo en desarrollo aparecen atenuadas,
// para que veas dónde van mientras llenas redes.json.
export default function RedesSociales({ redes, ...props }) {
  const visibles = redes.filter((r) => r.url || import.meta.env.DEV)
  if (!visibles.length) return null
  // Los hooks viven en ListaRedes para que solo corran cuando la lista existe.
  return <ListaRedes redes={visibles} {...props} />
}

function ListaRedes({ redes, nombre, className = '' }) {
  const scope = useRef(null)
  const reduce = useReducedMotion()
  const fino = usePunteroFino()
  useMagnetic(scope, { reduce, fino })

  return (
    <ul className={`redes ${className}`} role="list" ref={scope}>
      {redes.map((r) => (
        <li key={r.red} data-red>
          {r.url ? (
            <a
              className="red chaflan"
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${r.nombre} de ${nombre} (abre en otra pestaña)`}
              data-magnetic
            >
              <Icono icono={iconos[r.red]} />
            </a>
          ) : (
            <span className="red red--pendiente chaflan" title={`Falta la url de ${r.nombre} en redes.json`}>
              <Icono icono={iconos[r.red]} />
              <span className="sr-only">{r.nombre}: falta la url</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
