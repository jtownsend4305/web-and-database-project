const { query } = require('./db_connect');

// CREATE: Insert a new note for an existing user
async function createNote(note) {
    const userId = note.user_id ?? note.userId;
    const noteText = (note.note_text ?? note.noteText ?? '').trim();

    if (!userId || !noteText) {
        throw new Error('user_id and note_text are required!');
    }

    const sql = `
        INSERT INTO notes (user_id, note_text)
        VALUES (?, ?)
    `;
    const result = await query(sql, [userId, noteText]);
    return await getNoteById(result.insertId);
}

// READ: Fetch a single note by note_id
async function getNoteById(noteId) {
    const sql = `
        SELECT note_id, user_id, note_text, created_at
        FROM notes
        WHERE note_id = ?
    `;
    const rows = await query(sql, [noteId]);
    if (!rows[0]) {
        throw new Error('Note not found!');
    }
    return rows[0];
}

// UPDATE: Update a note's text by note_id
async function updateNote(noteId, updates) {
    const noteText = (
        typeof updates === 'string'
            ? updates
            : (updates?.note_text ?? updates?.noteText ?? '')
    ).trim();

    if (!noteText) {
        throw new Error('note_text is required!');
    }

    const sql = `
        UPDATE notes
        SET note_text = ?
        WHERE note_id = ?
    `;
    const result = await query(sql, [noteText, noteId]);
    if (result.affectedRows === 0) {
        throw new Error('Note not found!');
    }

    return await getNoteById(noteId);
}

// DELETE: Delete a note by note_id
async function deleteNote(noteId) {
    const sql = `
        DELETE FROM notes
        WHERE note_id = ?
    `;
    const result = await query(sql, [noteId]);
    if (result.affectedRows === 0) {
        throw new Error('Note not found!');
    }

    return { message: 'Note deleted successfully', note_id: Number(noteId) };
}

module.exports = {
    createNote,
    getNoteById,
    updateNote,
    deleteNote
};