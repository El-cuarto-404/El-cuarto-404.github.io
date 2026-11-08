import { episodiosOrdenados, etiquetaEpisodio, nombreEpisodio, buscarEpisodio } from '../lib/datos'

export default function FiltroEpisodios({ ep, onCambiar, total }) {
  const actual = buscarEpisodio(ep)

  return (
    <section className="filtro" aria-labelledby="filtro-titulo">
      <h2 className="filtro__titulo" id="filtro-titulo">
        ¿De qué video vienes?
      </h2>
      <div className="filtro__chips" role="group" aria-label="Filtrar enlaces por episodio">
        <button type="button" className="chip chaflan" aria-pressed={ep == null} onClick={() => onCambiar(null)}>
          Todos
        </button>
        {episodiosOrdenados.map((e) => (
          <button
            key={e.numero}
            type="button"
            className="chip chaflan"
            aria-pressed={ep === e.numero}
            title={nombreEpisodio(e)}
            onClick={() => onCambiar(e.numero)}
          >
            {etiquetaEpisodio(e)}
          </button>
        ))}
      </div>
      <p className="filtro__estado" aria-live="polite">
        {actual ? (
          <>
            <span className="filtro__episodio">{nombreEpisodio(actual)}.</span>{' '}
            {total === 1 ? '1 enlace.' : `${total} enlaces.`}
          </>
        ) : (
          `${total} enlaces de todos los videos.`
        )}
      </p>
    </section>
  )
}
