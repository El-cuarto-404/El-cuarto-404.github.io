import { useEffect, useRef, useState } from 'react'

async function copiarTexto(texto) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(texto)
    return
  }
  // Respaldo para http sin https (por ejemplo, al probar desde el celular en la red local).
  const area = document.createElement('textarea')
  area.value = texto
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  if (!ok) throw new Error('No se pudo copiar')
}

export default function CopiarComando({ comando }) {
  const [estado, setEstado] = useState('listo')
  const temporizador = useRef(null)

  useEffect(() => () => clearTimeout(temporizador.current), [])

  const copiar = async () => {
    clearTimeout(temporizador.current)
    try {
      await copiarTexto(comando)
      setEstado('copiado')
    } catch {
      setEstado('error')
    }
    temporizador.current = setTimeout(() => setEstado('listo'), 2000)
  }

  const textos = { listo: 'Copiar comando', copiado: 'Copiado', error: 'Selecciónalo y cópialo' }

  return (
    <div className="comando chaflan">
      <code className="comando__texto">{comando}</code>
      <button type="button" className="comando__boton chaflan" data-estado={estado} onClick={copiar}>
        {textos[estado]}
      </button>
      <span className="sr-only" role="status">
        {estado === 'copiado' ? 'Comando copiado' : ''}
      </span>
    </div>
  )
}
