const bcrypt = require('bcryptjs');
const { query } = require('./db_connect');

async function userExists({ userName, email }) {
    const sql = `
        SELECT user_id, userName, first_name, last_name, email, password_hash, created_at
        FROM users
        WHERE userName = ? OR email = ?
        LIMIT 1
    `;
    const rows = await query(sql, [userName || null, email || null]);
    return rows[0];
}

// CREATE: Register a new user
async function register(user) {
    const userName = (user.userName ?? user.username ?? '').trim();
    const firstName = (user.firstName ?? user.first_name ?? '').trim();
    const lastName = (user.lastName ?? user.last_name ?? '').trim();
    const email = (user.email ?? '').trim();
    const password = user.password ?? '';

    if (!userName || !firstName || !lastName || !email || !password) {
        throw new Error('userName, firstName, lastName, email, and password are required!');
    }

    const existing = await userExists({ userName, email });
    if (existing) {
        throw new Error('Username or email already in use!');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const sql = `
        INSERT INTO users (userName, first_name, last_name, email, password_hash)
        VALUES (?, ?, ?, ?, ?)
    `;
    const result = await query(sql, [userName, firstName, lastName, email, passwordHash]);

    const rows = await query(
        `SELECT user_id, userName, first_name, last_name, email, password_hash, created_at FROM users WHERE user_id = ?`,
        [result.insertId]
    );
    return rows[0];
}

// READ: Authenticate user on login
async function login(credentials) {
    const identifier = (credentials.userName ?? credentials.username ?? credentials.email ?? '').trim();
    const password = credentials.password ?? '';

    if (!identifier || !password) {
        throw new Error('Username/email and password are required!');
    }

    const sql = `
        SELECT user_id, userName, first_name, last_name, email, password_hash, created_at
        FROM users
        WHERE userName = ? OR email = ?
        LIMIT 1
    `;
    const rows = await query(sql, [identifier, identifier]);
    const foundUser = rows[0];

    if (!foundUser) {
        throw new Error('User does not exist!');
    }

    const isMatch = await bcrypt.compare(password, foundUser.password_hash);
    if (!isMatch) {
        throw new Error('Password incorrect!');
    }

    return foundUser;
}

// READ (helper): Retrieve all users without password hashes
async function getAllUsers() {
    const sql = `
        SELECT user_id, userName, first_name, last_name, email, created_at
        FROM users
    `;
    return await query(sql);
}

// UPDATE: Update an existing user's profile or password by user_id
async function updateUser(userId, updates) {
    const existingRows = await query(
        `SELECT user_id, userName, first_name, last_name, email, password_hash, created_at FROM users WHERE user_id = ?`,
        [userId]
    );
    const currentUser = existingRows[0];
    if (!currentUser) {
        throw new Error('User not found!');
    }

    const nextUserName = (updates.userName ?? updates.username ?? currentUser.userName).trim();
    const nextFirstName = (updates.firstName ?? updates.first_name ?? currentUser.first_name).trim();
    const nextLastName = (updates.lastName ?? updates.last_name ?? currentUser.last_name).trim();
    const nextEmail = (updates.email ?? currentUser.email).trim();

    if (!nextUserName || !nextFirstName || !nextLastName || !nextEmail) {
        throw new Error('userName, firstName, lastName, and email cannot be empty!');
    }

    const conflictRows = await query(
        `SELECT user_id FROM users WHERE (userName = ? OR email = ?) AND user_id != ? LIMIT 1`,
        [nextUserName, nextEmail, userId]
    );
    if (conflictRows[0]) {
        throw new Error('Username or email already in use by another account!');
    }

    const nextPasswordHash = updates.password
        ? await bcrypt.hash(updates.password, 10)
        : currentUser.password_hash;

    const sql = `
        UPDATE users
        SET userName = ?, first_name = ?, last_name = ?, email = ?, password_hash = ?
        WHERE user_id = ?
    `;
    await query(sql, [nextUserName, nextFirstName, nextLastName, nextEmail, nextPasswordHash, userId]);

    const updatedRows = await query(
        `SELECT user_id, userName, first_name, last_name, email, password_hash, created_at FROM users WHERE user_id = ?`,
        [userId]
    );
    return updatedRows[0];
}

// DELETE: Remove a user by user_id
async function deleteUser(userId) {
    const sql = `DELETE FROM users WHERE user_id = ?`;
    const result = await query(sql, [userId]);
    if (result.affectedRows === 0) {
        throw new Error('User not found!');
    }
    return { message: 'User deleted successfully', user_id: Number(userId) };
}

module.exports = {
    userExists,
    register,
    login,
    getAllUsers,
    updateUser,
    deleteUser
};