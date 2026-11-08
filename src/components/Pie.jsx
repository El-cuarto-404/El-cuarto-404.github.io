import sitio from '../data/sitio.json'
import redes from '../data/redes.json'
import RedesSociales from './RedesSociales'

export default function Pie() {
  return (
    <footer className="pie">
      <p className="pie__nombre">{sitio.nombre}</p>
      <RedesSociales redes={redes} nombre={sitio.nombre} />
      <div className="pie__datos">
        <p>© {new Date().getFullYear()} {sitio.nombre}</p>
        {sitio.repositorio && (
          <p>
            <a href={sitio.repositorio} target="_blank" rel="noopener noreferrer">
              Código de esta página<span className="sr-only"> (abre en otra pestaña)</span>
            </a>
          </p>
        )}
      </div>
    </footer>
  )
}
