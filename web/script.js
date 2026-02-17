document.addEventListener("DOMContentLoaded", () => {
    const quill = new Quill('#editor', { theme: 'snow' });
    const existingFileNames = new Set();
    let activeNoteName = "";
    let pendingDeleteNote = "";

    const saveModal = document.getElementById("saveModal");
    const newModal = document.getElementById("NewModal");
    const fileSelectModal = document.getElementById("fileSelectModal");
    const deleteNoteModal = document.getElementById("DeleteNoteModal");
    const noteNameInput = document.getElementById("noteName");
    const errorElement = document.getElementById("error");
    const fileList = document.getElementById("fileList");
    const saveButton = document.getElementById("saveNote");

    const getErrorMessage = (error) => error instanceof Error ? error.message : "Unexpected error";

    const sanitizeFileName = (fileName) => {
        const cleaned = fileName.trim().replace(/[\\/:*?"<>|]/g, "");
        return cleaned.slice(0, 64);
    };

    const showError = (message) => {
        errorElement.innerText = message || "";
    };

    const setModalDisplay = (element, visible) => {
        element.style.display = visible ? "flex" : "none";
    };

    const postJson = async (route, payload = {}) => {
        const response = await fetch(`https://notepad/${route}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        try {
            return await response.json();
        } catch (_) {
            return null;
        }
    };

    const getJson = async (route) => {
        const response = await fetch(`https://notepad/${route}`);
        return response.json();
    };

    document.getElementById("newNote").addEventListener("click", () => {
        setModalDisplay(newModal, true);
    });

    document.getElementById("saveNoteButton").addEventListener("click", () => {
        noteNameInput.value = activeNoteName;
        showError("");
        setModalDisplay(saveModal, true);
        noteNameInput.focus();
    });

    document.getElementById("makeNewNote").addEventListener("click", newNote);
    document.getElementById("closeModal").addEventListener("click", closeModal);
    document.getElementById("openNotes").addEventListener("click", loadFileList);
    document.getElementById("saveNote").addEventListener("click", saveNote);
    document.getElementById("closeFileModal").addEventListener("click", closeModal);
    document.getElementById("closeNewModal").addEventListener("click", closeModal);
    document.getElementById("closeDeleteNoteModal").addEventListener("click", closeModal);
    document.getElementById("deleteNote").addEventListener("click", confirmDeleteNote);
    noteNameInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            saveNote();
        }
    });

    function closeModal() {
        setModalDisplay(saveModal, false);
        setModalDisplay(newModal, false);
        setModalDisplay(fileSelectModal, false);
        setModalDisplay(deleteNoteModal, false);
        showError("");
    }

    function newNote() {
        quill.setText("");
        activeNoteName = "";
        noteNameInput.value = "";
        setModalDisplay(newModal, false);
    }

    function ensureContentSize(content) {
        const jsonString = JSON.stringify(content);
        const sizeInBytes = new TextEncoder().encode(jsonString).length;

        if (sizeInBytes > 10000) {
            return false;
        }
        return true;
    }

    async function saveNote() {
        const content = quill.getContents();
        if (!ensureContentSize(content)) {
            showError("Note is too large, please reduce the size before saving again.");
            return;
        }

        const fileName = sanitizeFileName(noteNameInput.value);
        if (!fileName) {
            showError("Please enter a valid file name.");
            return;
        }

        saveButton.disabled = true;

        try {
            await postJson("SaveNote", { fileName, content });
            activeNoteName = fileName;
            noteNameInput.value = fileName;
            closeModal();
            await fetchAllNotesNames();
        } catch (error) {
            showError(`Failed to save note: ${getErrorMessage(error)}`);
        } finally {
            saveButton.disabled = false;
        }
    }

    async function fetchAllNotesNames() {
        const notes = await getJson("GetNotes");
        existingFileNames.clear();

        notes.forEach((note) => {
            existingFileNames.add(note.file_name);
        });

        return notes;
    }

    async function loadFileList() {
        setModalDisplay(fileSelectModal, true);

        try {
            const notes = await fetchAllNotesNames();
            fileList.innerHTML = "";

            if (!notes.length) {
                const emptyState = document.createElement("div");
                emptyState.classList.add("empty-state");
                emptyState.innerText = "No notes found.";
                fileList.appendChild(emptyState);
                return;
            }

            notes.forEach((note) => {
                const noteName = note.file_name;

                const row = document.createElement("div");
                row.classList.add("file-item");
                row.addEventListener("click", () => {
                    loadNoteContent(noteName);
                });

                const noteText = document.createElement("span");
                noteText.textContent = noteName;
                noteText.classList.add("note-text");

                const deleteButton = document.createElement("button");
                deleteButton.innerHTML = "✖";
                deleteButton.classList.add("delete-button");
                deleteButton.addEventListener("click", (event) => {
                    event.stopPropagation();
                    deleteNote(noteName);
                });

                row.appendChild(noteText);
                row.appendChild(deleteButton);
                fileList.appendChild(row);
            });
        } catch (error) {
            fileList.innerHTML = `<div class="empty-state">Could not load notes: ${getErrorMessage(error)}</div>`;
        }
    }

    function deleteNote(fileName) {
        pendingDeleteNote = fileName;
        closeModal();
        setModalDisplay(deleteNoteModal, true);
    }

    async function confirmDeleteNote() {
        if (!pendingDeleteNote) return;

        const fileName = pendingDeleteNote;

        try {
            await postJson("DeleteNote", { fileName });

            if (activeNoteName === fileName) {
                activeNoteName = "";
                noteNameInput.value = "";
                quill.setText("");
            }

            pendingDeleteNote = "";
            setModalDisplay(deleteNoteModal, false);
            await loadFileList();
        } catch (error) {
            pendingDeleteNote = "";
            setModalDisplay(deleteNoteModal, false);
            console.error("Failed to delete note", error);
        }
    }

    function loadNoteContent(fileName) {
        postJson("GetNoteByName", { fileName })
            .then(data => {
                quill.setContents(data.content);
                activeNoteName = fileName;
                noteNameInput.value = fileName;
                closeModal();
            });
    }



    window.addEventListener("message", (event) => {
        const data = event.data;
        if (data === "parentReady") {
            document.getElementById("notepad").style.display = "block";
            fetchAllNotesNames();
        } else if (data.action === "CloseNUI") {
            document.getElementById("notepad").style.display = "none";
        }
    });

});