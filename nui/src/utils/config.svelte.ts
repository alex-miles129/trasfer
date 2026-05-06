/**
 * config.svelte.ts — Reactive global config store (Svelte 5 runes).
 *
 * Set in App.svelte onMount:
 *   CONFIG.set({ fallbackResourceName: 'my_resource', allowEscapeKey: true })
 */

type AppConfig = {
  /** Resource name used as fallback when running on localhost inside FiveM. */
  fallbackResourceName: string
  /** Whether pressing Escape closes the UI. */
  allowEscapeKey: boolean
}

function createConfig() {
  let config = $state<AppConfig>({
    fallbackResourceName: 'debug',
    allowEscapeKey: true
  })

  return {
    get value(): AppConfig {
      return config
    },
    set(overrides: Partial<AppConfig>): void {
      config = { ...config, ...overrides }
    }
  }
}

export const CONFIG = createConfig()
