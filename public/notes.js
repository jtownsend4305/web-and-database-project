// notes.js - Handles Note creation form submission for a logged-in user

const NOTES_API_BASE = '/notes';
const noteForm = document.getElementById('note-form');

function getLoggedInUser() {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
        return null;
    }

    try {
        const parsed = JSON.parse(rawUser);
        if (parsed && parsed.user_id) {
            return parsed;
        }
    } catch {
        return null;
    }

    return null;
}

if (noteForm) {
    noteForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const noteTextEl = document.getElementById('note-text');
        const noteText = noteTextEl ? noteTextEl.value.trim() : '';

        if (!noteText) {
            console.warn('Note text cannot be empty.');
            return;
        }

        const loggedInUser = getLoggedInUser();
        if (!loggedInUser || !loggedInUser.user_id) {
            console.error('No logged-in user found. Please log in first.');
            return;
        }

        try {
            const response = await fetch(`${NOTES_API_BASE}/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: Number(loggedInUser.user_id),
                    note_text: noteText
                })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to create note');
            }

            console.log('Note Created:', data);
            noteForm.reset();
        } catch (err) {
            console.error('Error creating note:', err.message);
        }
    });
}