// Ícono de simple-icons (viewBox 24×24). Decorativo: el nombre siempre va en texto o aria-label.
export default function Icono({ icono, className }) {
  if (!icono) return null
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={icono.path} />
    </svg>
  )
}

export function IconoExterno({ className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M5.5 3.5h7v7M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
