/**
 * listeners.ts — Persistent NUI event listeners.
 *
 * Add `ReceiveEvent` calls here for events that should always be active,
 * regardless of which component is mounted.
 *
 * This file is imported once in App.svelte and runs for the lifetime of the UI.
 *
 * Example:
 *   ReceiveEvent<{ money: number }>('updateHud', (data) => {
 *     hudStore.money = data.money
 *   })
 */

import { ReceiveEvent } from './nui'

// ─── Add your persistent listeners below ─────────────────────────────────────

// Example (remove when not needed):
// ReceiveEvent<{ message: string }>('showNotification', (data) => {
//   console.log('Notification from client:', data.message)
// })

// Silence unused-import warning during initial setup
void ReceiveEvent
