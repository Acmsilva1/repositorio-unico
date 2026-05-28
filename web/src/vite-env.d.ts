/// <reference types="vite/client" />

declare module '*.mjs' {
  export function mountDaxApp(
    container: HTMLElement,
    options?: { apiUrl?: string; onBack?: () => void }
  ): () => void;
}
