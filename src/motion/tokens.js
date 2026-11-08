// Valores dentro de los rangos de la skill cinematic-gsap-lenis-motion-system.
// Sin bounce, sin elastic, sin saltos de escala grandes.
export const ease = {
  entrada: 'power4.out', // reveals
  suave: 'power3.out', // hover, UI
  scrub: 'none', // escenas ligadas al scroll
}

export const dur = {
  reveal: 0.95, // 0.75–1.1 s
  hover: 0.45, // 0.35–0.6 s
  ui: 0.35,
}

export const stagger = {
  lineas: 0.11, // 0.08–0.14 s
  palabras: 0.05, // 0.035–0.07 s
  filas: 0.06, // 0.06–0.1 s
}

export const scrub = 1.2 // 0.8–1.4
export const inicio = 'top 82%'
