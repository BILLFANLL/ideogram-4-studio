import type { ImageProvider } from '@/types'
import { FluxProvider } from './FluxProvider'
import { GPTImageProvider } from './GPTImageProvider'
import { IdeogramProvider } from './IdeogramProvider'
import { ImagenProvider } from './ImagenProvider'
import { SeedreamProvider } from './SeedreamProvider'

export * from './FluxProvider'
export * from './GPTImageProvider'
export * from './IdeogramProvider'
export * from './ImagenProvider'
export * from './SeedreamProvider'
export * from './UnsupportedProvider'

export type ProviderId = 'ideogram-4' | 'flux' | 'gpt-image' | 'imagen' | 'seedream'

export const imageProviders: Readonly<Record<ProviderId, ImageProvider>> = Object.freeze({
  'ideogram-4': new IdeogramProvider(),
  flux: new FluxProvider(),
  'gpt-image': new GPTImageProvider(),
  imagen: new ImagenProvider(),
  seedream: new SeedreamProvider(),
})

export function getImageProvider(id: ProviderId): ImageProvider {
  return imageProviders[id]
}
