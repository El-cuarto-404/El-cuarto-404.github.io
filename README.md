# El cuarto 404

Hub de enlaces del canal: las herramientas, repositorios y software libre que aparecen en cada video, por tema y por episodio. React + Vite, animado con GSAP + Lenis. Sin base de datos: todo el contenido vive en `src/data/`.

## Correrlo en local

```bash
npm install
npm run dev              # http://localhost:5173
npm run dev -- --host    # para abrirlo desde el celular en la misma red wifi
npm run build            # valida los datos y compila en dist/
npm run preview          # sirve dist/ para revisar la versión final
```

## Agregar un enlace (lo que harás con cada video)

```bash
npm run agregar
```

El asistente pregunta la url, el episodio, el nombre, una descripción corta y la categoría. Luego:

- Si la url **ya existe**, solo le suma el episodio (por ejemplo, Blender aparece en varios videos).
- Si el episodio **no existe**, pide su título y lo crea.
- Al terminar valida todo y te da el link directo del episodio: `?ep=10`.

### Link directo por episodio

`https://tu-pagina/?ep=7` abre la página con el filtro del episodio 7 puesto y el botón del hero apuntando a sus enlaces. Ponlo en la descripción de cada video.

### Editar a mano

También puedes editar `src/data/recursos.json` directo (incluso desde la web de GitHub):

| Campo | Obligatorio | Notas |
|---|---|---|
| `id` | Sí | Único, en kebab-case. |
| `titulo` | Sí | Nombre visible. |
| `url` | Sí | Debe empezar con `https://`. |
| `descripcion` | Sí | Qué hace, en una línea. Máximo 120 caracteres. |
| `categoria` | Sí | Un `id` de `categorias.json`. |
| `episodios` | Sí | Lista de números, ej. `[1, 7]`. El `0` es la presentación del canal. |
| `agregado` | Sí | Fecha `AAAA-MM-DD`. Ordena la lista (lo más nuevo arriba). |
| `comando` | No | Muestra el bloque "Copiar comando". |
| `destacado` | No | `true` lo pone a flotar en el hero (el kit). Caben hasta 9. |
| `icono` | No | Slug de simple-icons para el chip del hero. Tiene que estar en `src/lib/iconos.js`. |
| `corto` | No | Nombre corto para el chip del hero (ej. "DaVinci"). |

Después corre `npm run validar` para revisar que no haya errores.

## Otros archivos de datos

- `src/data/episodios.json`: número, título y una `etiqueta` opcional para el chip (el 0 dice "Intro").
- `src/data/categorias.json`: el orden del archivo es el orden en la página. Una categoría sin recursos no aparece.
- `src/data/redes.json`: llena las `url`. Las que estén vacías no se muestran (en `npm run dev` salen atenuadas para que veas dónde van).
- `src/data/sitio.json`: nombre, frase del hero y el texto de "Por qué hago esto".

## Hero

- Imagen: `public/hero/cuarto-{640,1000,1600}.webp`, generadas desde `imagenes/personaje2.jpg`.
- Las posiciones de los chips del kit y el punto donde convergen las líneas están en `src/lib/escena.js`. Si cambias el render, ajusta esas coordenadas (son fracciones del cuadro, 0 a 1).

Para regenerar las imágenes desde otro render:

```bash
for w in 640 1000 1600; do
  magick ../imagenes/personaje2.jpg -resize ${w}x${w} -quality 80 public/hero/cuarto-$w.webp
done
```

## Movimiento

Tres momentos, como pide la arquitectura: entrada del hero, parallax de salida y el texto de "Por qué hago esto". Las filas aparecen una vez al entrar cada categoría. Con `prefers-reduced-motion` no se monta Lenis y todo aparece en su estado final.

## Publicación

La página vive en **https://el-cuarto-404.github.io/** y el código en
`github.com/El-cuarto-404/El-cuarto-404.github.io`.

Cada push a `main` corre `.github/workflows/deploy.yml`: valida los datos, compila y publica en uno o dos minutos. Si la validación falla, no se publica nada y la página anterior sigue en línea.

Flujo para cada video nuevo:

```bash
npm run agregar
git add -A
git commit -m "Enlaces del episodio 10"
git push
```

Para ver si la publicación terminó: `gh run list --limit 1` o la pestaña **Actions** del repositorio.

Si algún día cambias a un dominio propio, actualiza `og:url` y `og:image` en `index.html`.

## Temporadas

La portada muestra T2. Los enlaces con solo `?ep=7` siguen abriendo T1. Para compartir un video nuevo usa `?temp=2&ep=7`. Para toda la primera temporada usa `?temp=1`.

El asistente `npm run agregar` edita T1. Para T2 edita `src/data/temporada2.json` y ejecuta `npm run validar`. Los episodios van en orden ascendente. Cada recurso puede tener varios números en `episodios`. Usa `lectura: true` para las fuentes desplegables y `referencia` con el id de un recurso de T1 en lugar de repetir su URL.
