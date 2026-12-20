// Revisa los JSON de src/data antes del build. Si encuentra un error, termina
// con código 1 y el build se detiene, así la página publicada nunca se rompe.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { iconos } from '../src/lib/iconos.js'

const DATA = new URL('../src/data/', import.meta.url)
const MAX_DESCRIPCION = 120

export function leerJSON(nombre) {
  const ruta = fileURLToPath(new URL(nombre, DATA))
  try {
    return JSON.parse(readFileSync(ruta, 'utf8'))
  } catch (e) {
    throw new Error(`${nombre}: no es JSON válido (${e.message})`)
  }
}

const esHttps = (url) => {
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

const esFecha = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00:00Z`).getTime())

const esKebab = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)

export function validar() {
  const errores = []
  const avisos = []
  const error = (msg) => errores.push(msg)
  const aviso = (msg) => avisos.push(msg)

  let segunda, categorias, recursos, episodios, redes, sitio
  try {
    segunda = leerJSON('temporada2.json')
    categorias = leerJSON('categorias.json')
    recursos = leerJSON('recursos.json')
    episodios = leerJSON('episodios.json')
    redes = leerJSON('redes.json')
    sitio = leerJSON('sitio.json')
  } catch (e) {
    return { errores: [e.message], avisos }
  }

  // categorias.json
  const idsCategoria = new Set()
  categorias.forEach((c, i) => {
    const donde = `categorias.json[${i}]`
    if (!c.id || !esKebab(c.id)) error(`${donde}: "id" falta o no está en kebab-case`)
    else if (idsCategoria.has(c.id)) error(`${donde}: id "${c.id}" repetido`)
    else idsCategoria.add(c.id)
    if (!c.nombre) error(`${donde}: falta "nombre"`)
    if (!c.descripcion) error(`${donde}: falta "descripcion"`)
  })

  // episodios.json
  const numerosEpisodio = new Set()
  episodios.forEach((e, i) => {
    const donde = `episodios.json[${i}]`
    if (!Number.isInteger(e.numero) || e.numero < 0) error(`${donde}: "numero" debe ser un entero ≥ 0`)
    else if (numerosEpisodio.has(e.numero)) error(`${donde}: episodio ${e.numero} repetido`)
    else numerosEpisodio.add(e.numero)
    if (!e.titulo) error(`${donde}: falta "titulo"`)
  })

  // recursos.json
  const ids = new Set()
  const urls = new Map()
  const usoCategoria = new Map()
  recursos.forEach((r, i) => {
    const donde = `recursos.json[${i}]${r.id ? ` (${r.id})` : ''}`
    for (const campo of ['id', 'titulo', 'url', 'descripcion', 'categoria', 'agregado']) {
      if (typeof r[campo] !== 'string' || !r[campo].trim()) error(`${donde}: falta "${campo}"`)
    }
    if (r.id) {
      if (!esKebab(r.id)) error(`${donde}: "id" debe estar en kebab-case (ej. "blender-mcp")`)
      if (ids.has(r.id)) error(`${donde}: id "${r.id}" repetido`)
      ids.add(r.id)
    }
    if (r.url) {
      if (!esHttps(r.url)) error(`${donde}: la url debe empezar con https:// y ser válida`)
      const clave = r.url.replace(/\/+$/, '').toLowerCase()
      if (urls.has(clave)) aviso(`${donde}: misma url que "${urls.get(clave)}". ¿Querías agregar el episodio al existente?`)
      else urls.set(clave, r.id)
    }
    if (r.descripcion && r.descripcion.length > MAX_DESCRIPCION) {
      error(`${donde}: la descripción tiene ${r.descripcion.length} caracteres (máximo ${MAX_DESCRIPCION})`)
    }
    if (r.categoria) {
      if (!idsCategoria.has(r.categoria)) error(`${donde}: la categoría "${r.categoria}" no existe en categorias.json`)
      usoCategoria.set(r.categoria, (usoCategoria.get(r.categoria) ?? 0) + 1)
    }
    if (r.agregado && !esFecha(r.agregado)) error(`${donde}: "agregado" debe ser una fecha AAAA-MM-DD`)
    if (!Array.isArray(r.episodios) || r.episodios.length === 0) {
      error(`${donde}: "episodios" debe ser una lista con al menos un número, ej. [7]`)
    } else {
      r.episodios.forEach((n) => {
        if (!numerosEpisodio.has(n)) error(`${donde}: el episodio ${n} no existe en episodios.json`)
      })
    }
    if (r.comando !== undefined && (typeof r.comando !== 'string' || !r.comando.trim())) {
      error(`${donde}: "comando" debe ser texto o no estar`)
    }
    if (r.icono !== undefined && !iconos[r.icono]) {
      error(`${donde}: el ícono "${r.icono}" no está en src/lib/iconos.js`)
    }
    if (r.destacado !== undefined && typeof r.destacado !== 'boolean') {
      error(`${donde}: "destacado" debe ser true o false`)
    }
    if (r.destacado && !r.icono) aviso(`${donde}: es destacado pero no tiene "icono"; en el hero saldrá sin logo`)
  })

  categorias.forEach((c) => {
    if (!usoCategoria.get(c.id)) aviso(`La categoría "${c.id}" no tiene recursos; no se mostrará`)
  })
  episodios.forEach((e) => {
    if (!recursos.some((r) => r.episodios?.includes(e.numero))) {
      aviso(`El episodio ${e.numero} no tiene recursos; su filtro saldrá vacío`)
    }
  })
  const totalDestacados = recursos.filter((r) => r.destacado).length
  if (totalDestacados > 9) aviso(`Hay ${totalDestacados} destacados; en el hero caben bien hasta 9`)

  // Temporada 2 comparte las URL de T1 mediante referencia.
  const numerosT2 = new Set()
  const vistos = new Set()
  segunda.episodios.forEach(({ numero, titulo }, i) => {
    if (numero !== i + 1 || !titulo?.trim()) error(`T2: revisa el episodio ${i + 1}`)
    numerosT2.add(numero)
  })
  const usados = new Set()
  segunda.secciones.forEach(({ id, nombre, descripcion, recursos: filas }) => {
    if (!esKebab(id) || idsCategoria.has(id) || !nombre || !descripcion) error(`T2: sección inválida ${id}`)
    idsCategoria.add(id)
    filas.forEach((r) => {
      const url = r.url ?? recursos.find((x) => x.id === r.referencia)?.url
      if (!esHttps(url) || vistos.has(url)) error(`T2: enlace inválido o duplicado en ${r.titulo}`)
      vistos.add(url)
      if (!r.titulo?.trim() || !r.descripcion?.trim() || r.descripcion.length > MAX_DESCRIPCION) {
        error(`T2: revisa título y descripción de ${url}`)
      }
      if (!r.episodios?.length) error(`T2: falta episodio en ${url}`)
      r.episodios?.forEach((n) => {
        if (!numerosT2.has(n)) error(`T2: episodio inexistente ${n} en ${url}`)
        usados.add(n)
      })
    })
  })
  for (const n of numerosT2) if (!usados.has(n)) error(`T2: episodio ${n} sin enlaces`)

  // redes.json
  redes.forEach((red, i) => {
    const donde = `redes.json[${i}]`
    if (!iconos[red.red]) error(`${donde}: el ícono "${red.red}" no está en src/lib/iconos.js`)
    if (!red.nombre) error(`${donde}: falta "nombre"`)
    if (red.url && !esHttps(red.url)) error(`${donde}: la url debe empezar con https://`)
  })
  if (!redes.some((r) => r.url)) aviso('redes.json: ninguna red tiene url todavía; no se mostrará ningún ícono')

  // sitio.json
  if (!sitio.nombre) error('sitio.json: falta "nombre"')
  if (!Array.isArray(sitio.lineasTitulo) || !sitio.lineasTitulo.length) error('sitio.json: falta "lineasTitulo"')
  if (!sitio.frase) error('sitio.json: falta "frase"')
  if (sitio.porQue?.borrador) aviso('sitio.json: "Por qué hago esto" sigue marcado como borrador')

  return { errores, avisos, totales: { recursos: new Set([...recursos.map((r) => r.url), ...vistos]).size, categorias: idsCategoria.size, episodios: episodios.length + numerosT2.size } }
}

// Se ejecuta solo cuando se llama directamente (npm run validar), no al importarlo.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { errores, avisos, totales } = validar()
  avisos.forEach((a) => console.warn(`  aviso  ${a}`))
  if (errores.length) {
    errores.forEach((e) => console.error(`  error  ${e}`))
    console.error(`\n✗ ${errores.length} error(es). Corrige los datos antes de publicar.`)
    process.exit(1)
  }
  console.log(`✓ Datos válidos: ${totales.recursos} recursos, ${totales.categorias} categorías, ${totales.episodios} episodios.`)
}
