import categorias from '../data/categorias.json'
import recursos from '../data/recursos.json'
import episodios from '../data/episodios.json'

const masReciente = (r) => Math.max(...r.episodios)

// Más reciente primero: por fecha de alta y, si empatan, por el último episodio que lo menciona.
const porRecencia = (a, b) =>
  b.agregado.localeCompare(a.agregado) || masReciente(b) - masReciente(a)

export const secciones = categorias.map((cat) => ({
  ...cat,
  recursos: recursos.filter((r) => r.categoria === cat.id).sort(porRecencia),
}))

export const destacados = recursos.filter((r) => r.destacado)

export const episodiosOrdenados = [...episodios].sort((a, b) => b.numero - a.numero)
export const ultimoEpisodio = episodiosOrdenados[0]

export const buscarEpisodio = (numero) => episodios.find((e) => e.numero === numero)

export const etiquetaEpisodio = (ep) => ep.etiqueta ?? `Ep. ${ep.numero}`

export const nombreEpisodio = (ep) =>
  ep.numero === 0 ? ep.titulo : `Episodio ${ep.numero}: ${ep.titulo}`

export function filtrarSecciones(numero) {
  if (numero == null) return secciones
  return secciones
    .map((s) => ({ ...s, recursos: s.recursos.filter((r) => r.episodios.includes(numero)) }))
    .filter((s) => s.recursos.length > 0)
}

const unirConY = (partes) =>
  partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}`

// [0, 7, 9] → "Intro, ep. 7 y 9" · [1, 7] → "Ep. 1 y 7"
export function textoEpisodios(numeros) {
  const ordenados = [...numeros].sort((a, b) => a - b)
  const partes = []
  if (ordenados[0] === 0) partes.push(buscarEpisodio(0)?.etiqueta ?? 'Intro')
  const resto = ordenados.filter((n) => n !== 0)
  if (resto.length) partes.push(`${partes.length ? 'ep.' : 'Ep.'} ${unirConY(resto.map(String))}`)
  return partes.join(partes.length > 1 && resto.length > 1 ? ', ' : ' y ')
}
