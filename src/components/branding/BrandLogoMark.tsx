import { useHarchiq } from '../../data/harchiqStore'
import Ofc360Logo from '../Ofc360Logo'

interface BrandLogoMarkProps {
  size?: number
  className?: string
}

export default function BrandLogoMark({ size = 28, className = '' }: BrandLogoMarkProps) {
  const { brandConfig } = useHarchiq()

  if (brandConfig.logoDataUrl) {
    return (
      <img
        src={brandConfig.logoDataUrl}
        alt={brandConfig.brandName}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-lg object-contain ${className}`}
      />
    )
  }

  if (brandConfig.presetId === 'ofc360') {
    return <Ofc360Logo size={size} className={className} />
  }

  return (
    <span
      style={{
        width: size,
        height: size,
        backgroundColor: brandConfig.primaryColor,
        color: '#FFFFFF',
      }}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg text-[11px] font-bold tracking-tight ${className}`}
      aria-label={brandConfig.brandName}
    >
      {brandConfig.monogram || brandConfig.brandName.slice(0, 2).toUpperCase()}
    </span>
  )
}
