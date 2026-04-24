const db = require("./db");

module.exports = {

    // Get user by username
    findByUsername: async (username) => {
        const [rows] = await db.query(
            "SELECT * FROM users where username = ?",
            [username]
        );
        return rows[0];
    },

    // Get user by id
    getUserById: async (userId) => {
        const [rows] = await db.query(
            "SELECT id, username, email FROM users WHERE id = ?",
            [userId]
        );
        return rows[0];
    },

    // Check for existing username or email during registration
    findDuplicate: async (username, email) => {
        const [rows] = await db.query(
            "SELECT * FROM users WHERE username = ? OR email = ?",
            [username, email]
        );
        return rows;
    },

    // Create a new user
    createUser: async (user) => {
        try {
            const { username, email, password_hash } = user;

            await db.query(
                `INSERT INTO users (username, email, password_hash)
                VALUES (?, ?, ?)`,
                [username, email, password_hash]
            );
        } catch (err) {
            err.message = "DB: Failed to create user due to " + err.message;
            throw err;
        }
    },

    // Updates a user's password hash
    updatePassword: async (userId, password_hash) => {
        try {
            await db.query(
                "UPDATE users SET password_hash = ? WHERE id = ?",
                [password_hash, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to create user due to " + err.message;
            throw err;
        }
    },

    updateUserProfile: async (user) => {
        try {
            const { id, username, email } = user;

            await db.query(
                "UPDATE users SET username = ?, email = ? WHERE id =?",
                [username, email, id]
            );
        } catch (err) {
            err.message = "DB: Failed to update profile due to " + err.message;
            throw err;
        }
    }
};