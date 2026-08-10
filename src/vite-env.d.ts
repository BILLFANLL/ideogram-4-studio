/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_COMFY_SERVER_URL?: string
  readonly VITE_COMFY_PROXY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
