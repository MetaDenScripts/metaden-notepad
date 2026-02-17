--------------------------------------------------------------------
------------------------ NUI CALLBACKS -----------------------------
--------------------------------------------------------------------
RegisterNUICallback("SaveNote", function(data, cb)
    TriggerServerEvent('notepad:server:SaveNote', data)

    cb("ok")
end)


RegisterNUICallback("GetNotes", function(data, cb)
    local notes = lib.callback.await('notepad:server:GetNotes')
    cb(notes)
end)


RegisterNUICallback("GetNoteByName", function(data, cb)
    local note = lib.callback.await('notepad:server:GetNoteByName', nil, data.fileName)
    cb({ content = json.decode(note.contents) })
end)

RegisterNUICallback("DeleteNote", function(data, cb)
    TriggerServerEvent('notepad:server:DeleteNote', data.fileName)
    cb("ok")
end)
