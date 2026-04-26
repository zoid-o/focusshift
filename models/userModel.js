const db = require("./db");

// Handles all database operations related to users and authenticaton
module.exports = {

    // Get user by username
    findByUsername: async (username) => {
        try {
            const [rows] = await db.query(
                `SELECT id, username, email, password_hash
                FROM users
                WHERE username = ?`,
                [username]
            );
            return rows[0];
        } catch (err) {
            err.message = "DB: Failed to fetch user by username due to " + err.message;
            throw err;
        }
    },

    // Get user by id
    getUserById: async (userId) => {
        try {
            const [rows] = await db.query(
                `SELECT id, username, email 
                FROM users 
                WHERE id = ?`,
                [userId]
            );
            return rows[0];
        } catch (err) {
            err.message = "DB: Failed to fetch user by ID due to " + err.message;
            throw err;
        }
    },

    // Check for existing username or email during registration
    findDuplicate: async (username, email) => {
        try {
            const [rows] = await db.query(
                `SELECT id 
                FROM users 
                WHERE username = ? OR email = ?`,
                [username, email]
            );
            return rows;
        } catch (err) {
            err.message = "DB: Failed to check duplicate user due to " + err.message;
            throw err;
        }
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
                `UPDATE users 
                SET password_hash = ? 
                WHERE id = ?`,
                [password_hash, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to update password due to " + err.message;
            throw err;
        }
    },

    // Update username and email
    updateUserProfile: async (user) => {
        try {
            const { id, username, email } = user;

            await db.query(
                `UPDATE users 
                SET username = ?, email = ? 
                WHERE id =?`,
                [username, email, id]
            );
        } catch (err) {
            err.message = "DB: Failed to update profile due to " + err.message;
            throw err;
        }
    }
};