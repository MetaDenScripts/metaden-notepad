local isServer = IsDuplicityVersion()
local appId = 'notepad'

if isServer then
    CreateThread(function()
        while GetResourceState("fd_laptop") ~= "started" do
            Wait(500)
        end

        local added, errorMessage = exports.fd_laptop:addCustomApp({
            id = appId,
            name = "Notepad",
            isDefaultApp = true,
            needsUpdate = true,
            installTime = 300,
            icon = ("https://cfx-nui-%s/web/images/notepad.png"):format(GetCurrentResourceName()),
            ui = ("https://cfx-nui-%s/web/index.html"):format(GetCurrentResourceName()),
            keepAlive = false,
            ignoreInternalLoading = true,
            windowActions = {
                isResizable = true,
                isMaximizable = true,
                isClosable = true,
                isMinimizable = true,
                isDraggable = true
            },
        })

        if not added then
            print("Could not add app:", errorMessage)
        end
    end)
end

if not isServer then
    function SetNuiFocus(hasCursor, disableInput) end

    function SendNUIMessage(data)
        exports.fd_laptop:sendAppMessage(appId, data)
    end
end
