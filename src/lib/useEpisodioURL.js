import { useCallback, useEffect, useState } from 'react'
import { buscarEpisodio } from './datos'

// El episodio filtrado vive en la url (?ep=7) para que cada video pueda
// enlazar directo a sus recursos desde la descripción.
function leer() {
  const params = new URLSearchParams(window.location.search)
  const valor = params.get('ep')
  // Las descripciones antiguas solo incluyen ?ep=N.
  const temp = params.get('temp') === '1' || (!params.has('temp') && valor != null) ? 1 : 2
  const n = /^([Ee][Pp])?\d+$/.test(valor) ? Number(valor.replace(/^ep/i, '')) : null
  return { temp, ep: buscarEpisodio(n, temp) ? n : null }
}

export function useEpisodioURL() {
  const [filtro, setEpEstado] = useState(leer)

  const setEp = useCallback((n, temp = filtro.temp) => {
    setEpEstado({ temp, ep: n })
    const url = new URL(window.location.href)
    url.searchParams.set('temp', String(temp))
    if (n == null) url.searchParams.delete('ep')
    else url.searchParams.set('ep', String(n))
    if (url.href !== window.location.href) window.history.pushState(null, '', url)
  }, [filtro.temp])

  useEffect(() => {
    const alVolver = () => setEpEstado(leer())
    window.addEventListener('popstate', alVolver)
    return () => window.removeEventListener('popstate', alVolver)
  }, [])

  return [filtro, setEp]
}
