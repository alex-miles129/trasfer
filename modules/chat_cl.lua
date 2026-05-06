RegisterNetEvent("chat:addMessage")

local oocEnabled = false
local chatEnabled = false
local isControlsDisabled = false

local function disableControls()
  isControlsDisabled = true

  CreateThread(function()
    while isControlsDisabled do
      Wait(4)
      DisablePlayerFiring(PlayerId(), true)
      DisableControlAction(0, 0, true)
      DisableControlAction(0, 1, true)
      DisableControlAction(0, 2, true)
      DisableControlAction(0, 3, true)
      DisableControlAction(0, 4, true)
      DisableControlAction(0, 45, true)
      DisableControlAction(0, 199, true)
      DisableControlAction(0, 200, true)
    end
  end)
end

local function addMessage(data)
  if type(data) == "string" then
    data = { args = { data } }
  end

  SendNUIMessage({
    type = "ON_MESSAGE",
    message = data
  })
end

AddEventHandler("chat:addMessage", addMessage)

RegisterNetEvent('chat:oocState', function(state)
  oocEnabled = state
end)

RegisterNUICallback("chatResult", function(data, cb)
  isControlsDisabled = false
  chatEnabled = false
  SetNuiFocus(false, false)

  local message = data.message or ""

  if not oocEnabled and message:sub(1, 4) == "/ooc" then
    addMessage({ args = { '^1SYSTEM', 'OOC is disabled.' } })
    cb("ok")
    return
  end

  if message:sub(1, 1) == "/" then
    ExecuteCommand(message:sub(2))
  else
    ExecuteCommand(message)
  end

  cb("ok")
end)

RegisterNUICallback("closeChat", function(_, cb)
  isControlsDisabled = false
  chatEnabled = false
  SetNuiFocus(false, false)
  cb("ok")
end)

CreateThread(function()
  SetTextChatEnabled(false)

  TriggerServerEvent('chat:requestOocState')

  RegisterKeyMapping("+openchat", "Toggle Chat", "KEYBOARD", "T")

  RegisterCommand("+openchat", function()
    -- Toggle chat ON/OFF
    chatEnabled = not chatEnabled

    if not chatEnabled then
      isControlsDisabled = false
      SetNuiFocus(false, false)
      SendNUIMessage({ type = "ON_CLOSE" })
      return
    end

    if IsNuiFocused() then return end

    disableControls()
    SetNuiFocus(true, true)

    SendNUIMessage({ type = "ON_OPEN" })
  end, false)
end)
