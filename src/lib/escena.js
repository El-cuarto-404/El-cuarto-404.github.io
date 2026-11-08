// Composición del hero sobre el render personaje2 (cuadrado).
// Todas las posiciones son fracciones del cuadro: 0 = izquierda/arriba, 1 = derecha/abajo.

// Punto donde convergen las líneas: el centro de la cabeza del avatar.
export const FOCO = { x: 0.515, y: 0.4 }

// Lugares libres para los chips del kit. Evitan la cara, el letrero [404] y la mascota.
// Los recursos con "destacado": true ocupan estas ranuras en el orden de recursos.json.
// Si cambias el render del hero, ajusta estas coordenadas.
export const RANURAS = [
  { x: 0.27, y: 0.11 },
  { x: 0.67, y: 0.075 },
  { x: 0.87, y: 0.27 },
  { x: 0.87, y: 0.5 },
  { x: 0.13, y: 0.47 },
  { x: 0.19, y: 0.68 },
  { x: 0.41, y: 0.79 },
  { x: 0.88, y: 0.86 },
  { x: 0.09, y: 0.87 },
]

export const IMAGEN = {
  srcset: [640, 1000, 1600],
  ancho: 1600,
  alto: 1600,
  sizes: '(min-width: 60rem) 58vw, 100vw',
  alt: 'Mi avatar low poly sonriendo en su cuarto de noche, con el letrero de neón [404], el monitor encendido y su mascota naranja en el hombro.',
}
