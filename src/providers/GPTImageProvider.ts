import { UnsupportedProvider } from './UnsupportedProvider'

export class GPTImageProvider extends UnsupportedProvider {
  readonly id = 'gpt-image'
  readonly name = 'GPT Image'
}

export default GPTImageProvider
