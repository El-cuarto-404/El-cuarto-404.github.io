import { useEffect, useMemo } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SmoothScroll from './motion/SmoothScroll'
import { useDesplazar } from './motion/useDesplazar'
import Hero from './components/Hero'
import FiltroEpisodios from './components/FiltroEpisodios'
import NavCategorias from './components/NavCategorias'
import SeccionCategoria from './components/SeccionCategoria'
import RedesSociales from './components/RedesSociales'
import PorQue from './components/PorQue'
import Pie from './components/Pie'
import sitio from './data/sitio.json'
import redes from './data/redes.json'
import { filtrarSecciones } from './lib/datos'
import { useEpisodioURL } from './lib/useEpisodioURL'

function Pagina() {
  const [{ ep, temp }, setEp] = useEpisodioURL()
  const visibles = useMemo(() => filtrarSecciones(ep, temp), [ep, temp])
  const total = visibles.reduce((n, s) => n + s.recursos.length, 0)
  const lecturas = visibles.reduce((n, s) => n + s.recursos.filter((r) => r.lectura).length, 0)
  const desplazar = useDesplazar()

  // El filtro cambia la altura de la página: recalcula los disparadores.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [ep, temp])

  // Las fuentes y las imágenes cambian medidas al cargar.
  useEffect(() => {
    const refrescar = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refrescar)
    window.addEventListener('load', refrescar)
    return () => window.removeEventListener('load', refrescar)
  }, [])

  const verEpisodio = (n) => {
    setEp(n)
    requestAnimationFrame(() => desplazar('#recursos'))
  }

  return (
    <>
      <a className="saltar chaflan" href="#recursos">
        Saltar a los recursos
      </a>
      <Hero temp={temp} episodio={ep} onVerEpisodio={verEpisodio} />
      <main>
        <div className="recursos" id="recursos" tabIndex={-1}>
          <FiltroEpisodios temp={temp} ep={ep} onCambiar={setEp} total={total} lecturas={lecturas} />
          <NavCategorias secciones={visibles}>
            <RedesSociales redes={redes} nombre={sitio.nombre} className="lateral__redes" />
          </NavCategorias>
          <div className="listas">
            {visibles.length ? (
              visibles.map((s) => <SeccionCategoria key={`${temp}-${s.id}-${ep ?? 'todos'}`} seccion={s} />)
            ) : (
              <p className="listas__vacio">Este episodio todavía no tiene enlaces.</p>
            )}
          </div>
        </div>
        <PorQue />
      </main>
      <Pie />
    </>
  )
}

export default function App() {
  return (
    <SmoothScroll>
      <Pagina />
    </SmoothScroll>
  )
}
