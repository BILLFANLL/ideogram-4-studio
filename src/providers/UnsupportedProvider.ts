import type { ComfyImageRef, ImageProvider, StructuredPrompt } from '@/types'

export type ProviderOperation = 'buildPrompt' | 'buildWorkflow' | 'generate' | 'poll'

export class UnsupportedProviderError extends Error {
  readonly providerId: string
  readonly operation: ProviderOperation

  constructor(providerId: string, providerName: string, operation: ProviderOperation) {
    super(`${providerName} is not configured in this release (${operation} is unavailable).`)
    this.name = 'UnsupportedProviderError'
    this.providerId = providerId
    this.operation = operation
  }
}

/** Explicit placeholder contract for future providers; it never falls back to Ideogram silently. */
export abstract class UnsupportedProvider implements ImageProvider {
  abstract readonly id: string
  abstract readonly name: string
  readonly isSupported = false

  private unavailable(operation: ProviderOperation): never {
    throw new UnsupportedProviderError(this.id, this.name, operation)
  }

  buildPrompt(): StructuredPrompt {
    return this.unavailable('buildPrompt')
  }

  buildWorkflow(): Record<string, unknown> {
    return this.unavailable('buildWorkflow')
  }

  generate(): Promise<string> {
    return Promise.reject(new UnsupportedProviderError(this.id, this.name, 'generate'))
  }

  poll(): Promise<ComfyImageRef[]> {
    return Promise.reject(new UnsupportedProviderError(this.id, this.name, 'poll'))
  }
}
