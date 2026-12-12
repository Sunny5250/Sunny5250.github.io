import { GlassLayer, type GlassOptics } from '@/components/liquid-glass'

// Use the kit's optical controls for secondary actions. Email keeps the full material.
const optics: GlassOptics = {
  light: 0.46,
  rim: 0.7,
  bevel: 0.68,
  shadow: 0.46,
  shadowOffset: 0.55,
}

export function ControlGlass() {
  return <GlassLayer material="tinted" optics={optics} />
}
