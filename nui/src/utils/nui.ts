/**
 * nui.ts — Core NUI bridge between Svelte UI and FiveM Lua client.
 *
 * Usage from UI:
 *   SendEvent('myCallback', { key: 'value' })  → triggers RegisterNUICallback in client
 *   ReceiveEvent('myEvent', handler)            → receives SendNUIEvent / SendNUIMessage from client
 *   TempReceiveEvent('myEvent', handler)        → same but auto-disposes after first call (or manual)
 *
 * Usage from client (Lua):
 *   SendNUIEvent('myEvent', { key = 'value' })  → triggers ReceiveEvent handlers in UI
 *   -- SendNUIEvent is a helper that wraps SendNUIMessage({ event = 'myEvent', data = { ... } })
 */

// ─── Environment ────────────────────────────────────────────────────────────

/** True when running in a normal browser (not inside FiveM's CEF). */
export const isEnvBrowser: boolean = !(window as Window & { invokeNative?: unknown }).invokeNative

/** Returns the FiveM resource name. Falls back to the configured debug name. */
export function getResourceName(): string {
  return (window as Window & { GetParentResourceName?: () => string }).GetParentResourceName?.() ?? 'debug'
}

// ─── Sending to Client ───────────────────────────────────────────────────────

/**
 * Send an event + data to the Lua client via a NUI callback fetch.
 * Maps to `RegisterNUICallback(event, ...)` on the Lua side.
 */
export async function SendEvent<TResponse = unknown>(
  event: string,
  data: unknown = {}
): Promise<TResponse> {
  if (isEnvBrowser) {
    // In-browser: hand off to the debug receiver system
    return debugDispatch<TResponse>(event, data)
  }

  const res = await fetch(`https://${getResourceName()}/${event}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })

  return res.json() as Promise<TResponse>
}

// ─── Receiving from Client ───────────────────────────────────────────────────

type EventCallback<T = unknown> = (data: T) => void

/** Internal map of event name → set of active callbacks. */
const eventListeners = new Map<string, Set<EventCallback>>()

/**
 * Register a persistent listener for NUI events sent from the client.
 * Returns a dispose function — call it to remove the listener.
 */
export function ReceiveEvent<T = unknown>(
  event: string,
  callback: EventCallback<T>
): () => void {
  if (!eventListeners.has(event)) eventListeners.set(event, new Set())
  eventListeners.get(event)!.add(callback as EventCallback)

  return () => {
    eventListeners.get(event)?.delete(callback as EventCallback)
  }
}

/**
 * Register a disposable listener for a single NUI event.
 * YOU MUST CALL THE RETURNED DISPOSE FUNCTION when done — otherwise it leaks.
 *
 * @example
 *   const dispose = TempReceiveEvent('openMenu', (data) => { ... dispose() })
 */
export function TempReceiveEvent<T = unknown>(
  event: string,
  callback: EventCallback<T>
): () => void {
  const dispose = ReceiveEvent<T>(event, callback)
  return dispose
}

// ─── Window message dispatcher ───────────────────────────────────────────────

/**
 * All `window.postMessage` / `SendNUIMessage` events flow through here.
 * Expected shape: { event: string, data: unknown }
 */
window.addEventListener('message', (e: MessageEvent<{ event?: string; data?: unknown }>) => {
  const { event, data } = e.data ?? {}
  if (!event) return
  eventListeners.get(event)?.forEach(cb => cb(data))
})

// ─── Debug dispatcher (browser only) ─────────────────────────────────────────

/**
 * Internal map of debug receivers registered via `DebugEventReceive`.
 * Used to simulate RegisterNUICallback responses in the browser.
 */
const debugReceivers = new Map<string, (data: unknown) => unknown>()

/** Register a debug receiver that simulates a Lua NUI callback (browser only). */
export function DebugEventReceive(
  event: string,
  handler: (data: unknown) => unknown
): void {
  debugReceivers.set(event, handler)
}

/** Simulate sending an event from the client to the UI (browser only). */
export function DebugEventSend(event: string, data: unknown = {}): void {
  eventListeners.get(event)?.forEach(cb => cb(data))
}

/** Dispatches a SendEvent call to the registered debug receiver (browser only). */
async function debugDispatch<T>(event: string, data: unknown): Promise<T> {
  const handler = debugReceivers.get(event)
  if (handler) return handler(data) as T
  console.warn(`[NUI Debug] No debug receiver registered for event: "${event}"`)
  return {} as T
}
