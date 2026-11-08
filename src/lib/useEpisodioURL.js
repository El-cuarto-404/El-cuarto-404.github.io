import { useCallback, useEffect, useState } from 'react'
import { buscarEpisodio } from './datos'

// El episodio filtrado vive en la url (?ep=7) para que cada video pueda
// enlazar directo a sus recursos desde la descripción.
function leer() {
  const valor = new URLSearchParams(window.location.search).get('ep')
  if (valor == null) return null
  const n = Number(valor.replace(/^ep/i, ''))
  return buscarEpisodio(n) ? n : null
}

export function useEpisodioURL() {
  const [ep, setEpEstado] = useState(leer)

  const setEp = useCallback((n) => {
    setEpEstado(n)
    const url = new URL(window.location.href)
    if (n == null) url.searchParams.delete('ep')
    else url.searchParams.set('ep', String(n))
    window.history.replaceState(null, '', url)
  }, [])

  useEffect(() => {
    const alVolver = () => setEpEstado(leer())
    window.addEventListener('popstate', alVolver)
    return () => window.removeEventListener('popstate', alVolver)
  }, [])

  return [ep, setEp]
}
