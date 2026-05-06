local RESOURCE_NAME = GetCurrentResourceName()
local DEBUG_ENABLED = GetConvarInt(('%s-debugMode'):format(RESOURCE_NAME), 0) == 1
local MSG_TEMPLATE  = '^3[%s]^0 %s'

---@param action string
---@param data   any
function SendUIMessage(action, data)
  assert(type(action) == 'string',
    ('SendReactMessage: action must be string, got %s'):format(type(action)))

  SendNUIMessage({ action = action, data = data })
end

---@param ... any
function DebugPrint(...)
  if not DEBUG_ENABLED then return end

  local args     = { ... }
  local parts    = {}
  local partSize = 0

  for i = 1, #args do
    partSize        += 1
    parts[partSize] = tostring(args[i])
  end

  print(MSG_TEMPLATE:format(RESOURCE_NAME, table.concat(parts, ' ')))
end

exports('inMenu', function()
  return false
end)
