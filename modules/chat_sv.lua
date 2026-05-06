if not lib then
  error('ox_lib is required')
end

local oocEnabled = true

local function sendMessage(target, prefix, message)
  TriggerClientEvent('chat:addMessage', target, {
    args = { prefix, message }
  })
end

local function getPlayersInRange(source, range)
  local players = GetPlayers()
  local srcPed = GetPlayerPed(source)
  local srcCoords = GetEntityCoords(srcPed)

  local nearby = {}

  for i = 1, #players do
    local target = tonumber(players[i])
    if target then
      local ped = GetPlayerPed(target)
      local coords = GetEntityCoords(ped)

      if #(srcCoords - coords) <= range then
        nearby[#nearby + 1] = target
      end
    end
  end

  return nearby
end

-- OOC (toggleable)
lib.addCommand('ooc', {
  help = 'Out of character chat',
  params = {
    { name = 'message', type = 'string', help = 'Message' }
  }
}, function(source, args)
  if not oocEnabled then
    sendMessage(source, '^1SYSTEM', 'OOC chat is currently disabled.')
    return
  end

  local msg = args.message
  if not msg or msg == '' then return end

  local name = GetPlayerName(source) or ('ID %s'):format(source)

  sendMessage(-1, ('^5OOC | %s'):format(name), msg)
end)

-- ME (always enabled, proximity)
lib.addCommand('me', {
  help = 'Action message',
  params = {
    { name = 'message', type = 'string', help = 'Action' }
  }
}, function(source, args)
  local msg = args.message
  if not msg or msg == '' then return end

  local name = GetPlayerName(source) or ('ID %s'):format(source)
  local formatted = ('^6ME | %s'):format(name)

  local targets = getPlayersInRange(source, 20.0)

  for i = 1, #targets do
    sendMessage(targets[i], formatted, msg)
  end
end)

-- Toggle OOC
lib.addCommand('toggleooc', {
  help = 'Enable or disable OOC chat',
  restricted = 'group.admin'
}, function()
  oocEnabled = not oocEnabled

  local state = oocEnabled and 'enabled' or 'disabled'

  sendMessage(-1, '^3SYSTEM', ('OOC chat has been %s.'):format(state))
  TriggerClientEvent('chat:oocState', -1, oocEnabled)
end)

AddEventHandler('playerJoining', function()
  TriggerClientEvent('chat:oocState', source, oocEnabled)
end)

RegisterNetEvent('chat:requestOocState', function()
  TriggerClientEvent('chat:oocState', source, oocEnabled)
end)
