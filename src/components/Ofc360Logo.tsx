interface Ofc360LogoProps {
  size?: number
  className?: string
}

/**
 * Renders the exact Ofc360 swirling iris logo from /ofc360-logo.jpg.
 * mix-blend-multiply cleanly removes the white background on #FFFFFF and #F9F9F8 surfaces.
 */
export default function Ofc360Logo({ size = 28, className = '' }: Ofc360LogoProps) {
  return (
    <img
      src="/ofc360-logo.jpg"
      alt="Ofc360"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`shrink-0 scale-125 object-contain mix-blend-multiply ${className}`}
      draggable={false}
    />
  )
}
