/**
 * debug/senders.ts — Debug menu items shown in the browser overlay.
 *
 * Define buttons, sliders, and inputs that simulate data being sent from
 * the Lua client to the UI. These are rendered in the Debug panel and
 * call `DebugEventSend` under the hood.
 *
 * Supported item types:
 *   - button:  fires the event with the provided data on click
 *   - slider:  fires the event with { value: number } on change
 *   - input:   fires the event with { value: string } on Enter/blur
 */


export const debugItems = [

]
