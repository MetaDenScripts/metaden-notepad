-------------------------------------------------------------
-------------------------  EVENTS  --------------------------
-------------------------------------------------------------

RegisterNetEvent('notepad:server:SaveNote', function(data)
    local src = source
    if not data then return end
    if not data.fileName or not data.content then return end

    -- Start by getting the laptop id:
    local slotData = exports.ox_inventory:GetSlotWithItem(src, 'laptop')
    if not slotData then return end
    local laptopId = slotData.metadata.id
    if not laptopId then return end

    -- Now if we are here we can get the citizenid from src
    local Player = exports.qbx_core:GetPlayer(src)
    local citizenid = Player.PlayerData.citizenid

    -- Finally add everything to the db
    MySQL.rawExecute.await([[
        INSERT INTO `laptop_files` (laptop_id, file_name, contents, citizenid, file_type)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        contents = VALUES(contents),
        citizenid = VALUES(citizenid),
        updated_at = CURRENT_TIMESTAMP
    ]], { laptopId, data.fileName, json.encode(data.content), citizenid, 'txt' })
end)


RegisterNetEvent('notepad:server:DeleteNote', function(fileName)
    local src = source
    if not fileName then return end

    -- Get the laptop id
    local slotData = exports.ox_inventory:GetSlotWithItem(src, 'laptop')
    if not slotData then return end
    local laptopId = slotData.metadata.id

    -- Now delete the note
    MySQL.rawExecute.await('DELETE FROM `laptop_files` WHERE `laptop_id` = ? AND `file_name` = ? AND `file_type` = ?',
        { laptopId, fileName, 'txt' })
end)


-------------------------------------------------------------
-----------------------  CALLBACK  --------------------------
-------------------------------------------------------------

lib.callback.register('notepad:server:GetNotes', function()
    local src = source

    -- Get the laptop id
    local slotData = exports.ox_inventory:GetSlotWithItem(src, 'laptop')
    if not slotData then return {} end
    local laptopId = slotData.metadata.id

    -- Now query the db and get all the notes for this laptop
    local notes = MySQL.query.await([[
        SELECT `file_name`
        FROM `laptop_files`
        WHERE `laptop_id` = ? AND `file_type` = ?
        ORDER BY `updated_at` DESC
    ]], { laptopId, 'txt' })

    return notes
end)


lib.callback.register('notepad:server:GetNoteByName', function(source, fileName)
    local src = source
    -- Get the laptop id
    local slotData = exports.ox_inventory:GetSlotWithItem(src, 'laptop')
    if not slotData then return {} end
    local laptopId = slotData.metadata.id

    -- Now query the db and get the note
    local note = MySQL.single.await('SELECT `contents` FROM `laptop_files` WHERE `laptop_id` = ? AND `file_name` = ?',
        { laptopId, fileName })

    return note
end)
