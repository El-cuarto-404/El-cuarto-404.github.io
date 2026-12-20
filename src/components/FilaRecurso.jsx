import { IconoExterno } from './Icono'
import CopiarComando from './CopiarComando'
import { textoEpisodios } from '../lib/datos'

export default function FilaRecurso({ recurso }) {
  return (
    <li className="fila" data-fila={recurso.lectura ? undefined : true}>
      <a className="fila__enlace" href={recurso.url} target="_blank" rel="noopener noreferrer">
        <span>{recurso.titulo}</span>
        <IconoExterno className="fila__externo" />
        <span className="sr-only"> (abre en otra pestaña)</span>
      </a>
      <p className="fila__descripcion">{recurso.descripcion}</p>
      <p className="fila__episodios">{textoEpisodios(recurso.episodios)}</p>
      {recurso.comando && <CopiarComando comando={recurso.comando} />}
    </li>
  )
}
