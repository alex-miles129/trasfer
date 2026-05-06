/**
 * debug/receivers.ts — Simulate Lua `RegisterNUICallback` responses in the browser.
 *
 * Use `DebugEventReceive` to register a handler for each NUI callback your UI calls.
 * The handler can optionally return data (simulating the Lua `cb(data)` response).
 *
 * This file is only active when running in a browser (isEnvBrowser = true).
 *
 * Example:
 *   DebugEventReceive('getPlayerData', (_data) => {
 *     return { name: 'TestPlayer', money: 5000, job: 'police' }
 *   })
 */

import { DebugEventReceive, isEnvBrowser } from '../nui'

if (isEnvBrowser) {
  // ─── Add your debug receivers below ────────────────────────────────────────

  // Example: simulate a Lua callback that returns player data
  // DebugEventReceive('getPlayerData', (_data) => {
  //   return { name: 'TestPlayer', money: 5000, job: 'police' }
  // })

  // Silence unused-import warning during initial setup
  void DebugEventReceive
}
