/**
 * visibility.svelte.ts — Reactive UI visibility (Svelte 5 runes).
 *
 * The client controls show/hide by sending a NUI event:
 *   SendNUIEvent('setVisible', true)   → shows UI + sets NUI focus
 *   SendNUIEvent('setVisible', false)  → hides UI + releases NUI focus
 *
 * The UI can also call visibility.hide() on Escape (handled in App.svelte).
 */

import { ReceiveEvent, SendEvent, isEnvBrowser } from './nui'

function createVisibility() {
  let visible = $state<boolean>(false)

  // Listen for show/hide messages from the Lua client
  ReceiveEvent<boolean | { visible: boolean }>('setVisible', (data) => {
    visible = typeof data === 'boolean' ? data : (data?.visible ?? false)
  })

  return {
    get visible(): boolean {
      return visible
    },

    show(): void {
      visible = true
    },

    hide(): void {
      visible = false
      // Tell Lua client we closed — so it can release NUI focus
      if (!isEnvBrowser) {
        SendEvent('nuiReady', { visible: false })
      }
    },

    toggle(): void {
      visible ? this.hide() : this.show()
    }
  }
}

export const visibility = createVisibility()
