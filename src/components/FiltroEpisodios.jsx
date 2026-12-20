import { temporadas, etiquetaEpisodio, nombreEpisodio, buscarEpisodio } from '../lib/datos'

export default function FiltroEpisodios({ temp, ep, onCambiar, total, lecturas }) {
  const actual = buscarEpisodio(ep, temp)
  const episodiosOrdenados = [...temporadas[temp].episodios].reverse()

  return (
    <section className="filtro" aria-labelledby="filtro-titulo">
      <h2 className="filtro__titulo" id="filtro-titulo">
        ¿De qué video vienes?
      </h2>
      <div className="temporadas" role="group" aria-label="Temporada">
        {Object.keys(temporadas).map(Number).map((n) => (
          <button type="button" key={n} aria-pressed={temp === n}
            onClick={() => n !== temp && onCambiar(null, n)}>
            Temporada {n}
          </button>
        ))}
      </div>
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
        {actual && <span className="filtro__episodio">{nombreEpisodio(actual)}. </span>}
        {lecturas
          ? `${total - lecturas} recursos y ${lecturas} lecturas.`
          : total === 1 ? '1 enlace.' : `${total} enlaces.`}
      </p>
      {actual?.guia && <p className="filtro__guia">{actual.guia}</p>}
    </section>
  )
}
