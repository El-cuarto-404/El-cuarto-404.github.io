// Asistente para agregar un enlace nuevo sin editar el JSON a mano.
//   npm run agregar
// Si la url ya existe, solo le suma el episodio. Si el episodio no existe, lo crea.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'
import { stdin, stdout } from 'node:process'
import { leerJSON, validar } from './validar-datos.mjs'

const DATA = new URL('../src/data/', import.meta.url)
const rl = createInterface({ input: stdin, output: stdout, terminal: stdin.isTTY })

// Cola de líneas: funciona igual escribiendo a mano o pasando respuestas por tubería.
const cola = []
const esperando = []
let cerrado = false
rl.on('line', (linea) => {
  const resolver = esperando.shift()
  if (resolver) resolver(linea)
  else cola.push(linea)
})
rl.on('close', () => {
  cerrado = true
  esperando.splice(0).forEach((resolver) => resolver(null))
})
const leerLinea = () =>
  cola.length
    ? Promise.resolve(cola.shift())
    : cerrado
      ? Promise.resolve(null)
      : new Promise((resolver) => esperando.push(resolver))

const preguntar = async (texto, porDefecto = '') => {
  const sufijo = porDefecto ? ` [${porDefecto}]` : ''
  stdout.write(`${texto}${sufijo}: `)
  const linea = await leerLinea()
  if (linea === null) throw Object.assign(new Error('Entrada cerrada'), { code: 'ABORT_ERR' })
  if (!stdin.isTTY) stdout.write('\n')
  return linea.trim() || porDefecto
}

const kebab = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const hoy = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// Mantiene el formato de los archivos: listas cortas en una línea, episodios uno por línea.
const formatoRecursos = (arr) =>
  `${JSON.stringify(arr, null, 2).replace(/\[\s+([^[\]{}]*?)\s+\]/g, (_, dentro) => `[${dentro.split(/,\s+/).join(', ')}]`)}\n`
const formatoEnLinea = (arr) =>
  `[\n${arr
    .map((o) => `  { ${Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')} }`)
    .join(',\n')}\n]\n`

const guardar = (nombre, contenido) => writeFileSync(fileURLToPath(new URL(nombre, DATA)), contenido)

function tituloDesdeUrl(url) {
  try {
    const u = new URL(url)
    if (u.hostname === 'github.com') return u.pathname.split('/').filter(Boolean)[1] ?? ''
    return u.hostname.replace(/^www\./, '').split('.')[0]
  } catch {
    return ''
  }
}

async function main() {
  const recursos = leerJSON('recursos.json')
  const categorias = leerJSON('categorias.json')
  const episodios = leerJSON('episodios.json')
  const ultimo = Math.max(...episodios.map((e) => e.numero))

  console.log('\nAgregar un enlace a El cuarto 404 (Ctrl+C para cancelar)\n')

  let url = ''
  while (true) {
    url = await preguntar('URL (https://…)')
    try {
      if (new URL(url).protocol === 'https:') break
    } catch {}
    console.log('  Tiene que empezar con https://')
  }

  let numero
  while (true) {
    numero = Number(await preguntar('¿En qué episodio lo mencionas?', String(ultimo)))
    if (Number.isInteger(numero) && numero >= 0) break
    console.log('  Escribe un número de episodio, ej. 10')
  }
  if (!episodios.some((e) => e.numero === numero)) {
    const titulo = await preguntar(`El episodio ${numero} es nuevo. Título del episodio`)
    episodios.push({ numero, titulo: titulo || `Episodio ${numero}` })
    episodios.sort((a, b) => a.numero - b.numero)
  }

  const clave = url.replace(/\/+$/, '').toLowerCase()
  const existente = recursos.find((r) => r.url.replace(/\/+$/, '').toLowerCase() === clave)

  if (existente) {
    if (existente.episodios.includes(numero)) {
      console.log(`\n"${existente.titulo}" ya está marcado en el episodio ${numero}. No hay nada que cambiar.`)
      rl.close()
      return
    }
    existente.episodios = [...existente.episodios, numero].sort((a, b) => a - b)
    console.log(`\n"${existente.titulo}" ya existía. Le agrego el episodio ${numero}.`)
  } else {
    const titulo = await preguntar('Nombre visible', tituloDesdeUrl(url))

    let descripcion = ''
    while (true) {
      descripcion = await preguntar('Qué hace, en una línea (máx. 120 caracteres)')
      if (descripcion && descripcion.length <= 120) break
      console.log(`  Tiene ${descripcion.length} caracteres. Que sea una línea corta.`)
    }

    console.log('\nCategorías:')
    categorias.forEach((c, i) => console.log(`  ${i + 1}. ${c.nombre}`))
    console.log('  n. Crear una categoría nueva')
    let categoria
    while (!categoria) {
      const r = await preguntar('Elige una')
      if (r.toLowerCase() === 'n') {
        const nombre = await preguntar('Nombre de la categoría')
        const desc = await preguntar('Descripción de la categoría, en una línea')
        if (!nombre || !desc) continue
        categoria = kebab(nombre)
        if (!categorias.some((c) => c.id === categoria)) {
          categorias.push({ id: categoria, nombre, descripcion: desc })
        }
      } else {
        categoria = categorias[Number(r) - 1]?.id
      }
    }

    const comando = await preguntar('Comando de instalación (Enter para omitir)')

    let id = kebab(titulo) || kebab(tituloDesdeUrl(url)) || 'recurso'
    for (let n = 2; recursos.some((r) => r.id === id); n++) id = `${kebab(titulo)}-${n}`

    const nuevo = {
      id,
      titulo,
      url,
      descripcion,
      categoria,
      episodios: [numero],
      ...(comando ? { comando } : {}),
      agregado: hoy(),
    }
    recursos.push(nuevo)
    console.log(`\nAgregado "${titulo}" en ${categorias.find((c) => c.id === categoria).nombre}.`)
  }

  guardar('recursos.json', formatoRecursos(recursos))
  guardar('episodios.json', formatoEnLinea(episodios))
  guardar('categorias.json', `${JSON.stringify(categorias, null, 2)}\n`)
  rl.close()

  const { errores, avisos } = validar()
  avisos.forEach((a) => console.warn(`  aviso  ${a}`))
  if (errores.length) {
    errores.forEach((e) => console.error(`  error  ${e}`))
    console.error('\nSe guardó, pero hay errores en los datos. Revísalos antes de publicar.')
    process.exit(1)
  }
  console.log(`✓ Datos válidos. Link directo a este episodio: ?ep=${numero}\n`)
}

main().catch((e) => {
  rl.close()
  if (e.code === 'ABORT_ERR') return
  console.error(e)
  process.exit(1)
})
