// notes.js - Bare-minimum Add, View, Search, and Delete for user notes

const NOTES_API_BASE = '/notes';
const noteForm = document.getElementById('note-form');
const notesListEl = document.getElementById('notes-list');
const searchInputEl = document.getElementById('note-search');
const noteMsgEl = document.getElementById('note-message');

let allUserNotes = [];

function getCurrentUser() {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        return parsed && parsed.user_id ? parsed : null;
    } catch {
        return null;
    }
}

function renderNotes(notes) {
    if (!notesListEl) return;
    notesListEl.innerHTML = '';

    if (!notes || notes.length === 0) {
        notesListEl.innerHTML = '<p class="empty-msg">No notes found.</p>';
        return;
    }

    notes.forEach((note) => {
        const noteId = note.note_id ?? note.id;
        const card = document.createElement('div');
        card.className = 'note-item';

        const textEl = document.createElement('p');
        textEl.className = 'note-item-text';
        textEl.textContent = note.note_text;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'delete-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => deleteNote(noteId));

        card.appendChild(textEl);
        card.appendChild(delBtn);
        notesListEl.appendChild(card);
    });
}

function applySearchFilter() {
    const term = (searchInputEl?.value ?? '').trim().toLowerCase();
    if (!term) {
        renderNotes(allUserNotes);
        return;
    }
    const filtered = allUserNotes.filter((n) =>
        String(n.note_text || '').toLowerCase().includes(term)
    );
    renderNotes(filtered);
}

async function loadNotes() {
    const user = getCurrentUser();
    if (!user) {
        if (notesListEl) {
            notesListEl.innerHTML = '<p class="empty-msg">Please log in to view your notes.</p>';
        }
        return;
    }

    try {
        // Expects backend route returning notes array for user_id
        const response = await fetch(`${NOTES_API_BASE}/user/${user.user_id}`);
        if (!response.ok) throw new Error('Failed to load notes');
        const data = await response.json();
        allUserNotes = Array.isArray(data) ? data : (data.notes || []);
        applySearchFilter();
    } catch (err) {
        console.error('Error loading notes:', err.message);
    }
}

async function deleteNote(noteId) {
    if (!noteId) return;
    try {
        const response = await fetch(`${NOTES_API_BASE}/delete/${noteId}`, {
            method: 'DELETE'
        });
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || 'Failed to delete note');
        }
        allUserNotes = allUserNotes.filter((n) => (n.note_id ?? n.id) !== noteId);
        applySearchFilter();
    } catch (err) {
        console.error('Error deleting note:', err.message);
    }
}

if (noteForm) {
    noteForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const noteText = document.getElementById('note-text')?.value.trim() ?? '';
        if (!noteText) return;

        const user = getCurrentUser();
        if (!user) {
            if (noteMsgEl) noteMsgEl.textContent = 'Please log in first.';
            return;
        }

        try {
            const response = await fetch(`${NOTES_API_BASE}/create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: Number(user.user_id),
                    note_text: noteText
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to create note');

            noteForm.reset();
            if (noteMsgEl) noteMsgEl.textContent = 'Note added.';
            await loadNotes();
        } catch (err) {
            if (noteMsgEl) noteMsgEl.textContent = err.message;
            console.error('Error creating note:', err.message);
        }
    });
}

if (searchInputEl) {
    searchInputEl.addEventListener('input', applySearchFilter);
}

document.addEventListener('DOMContentLoaded', loadNotes);