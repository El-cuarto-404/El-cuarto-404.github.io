import { useEffect, useState } from 'react'

const consulta = '(prefers-reduced-motion: reduce)'

export const prefiereMenosMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia(consulta).matches

export function useReducedMotion() {
  const [reduce, setReduce] = useState(prefiereMenosMovimiento)

  useEffect(() => {
    const mq = window.matchMedia(consulta)
    const alCambiar = () => setReduce(mq.matches)
    mq.addEventListener('change', alCambiar)
    return () => mq.removeEventListener('change', alCambiar)
  }, [])

  return reduce
}

export function usePunteroFino() {
  const [fino, setFino] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    const alCambiar = () => setFino(mq.matches)
    mq.addEventListener('change', alCambiar)
    return () => mq.removeEventListener('change', alCambiar)
  }, [])
  return fino
}
