const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const { validationResult } = require('express-validator');

// Handles authentication logic including registration, login and session management.
// Uses bcrypt for secure password hashing and express-validator for input validation

module.exports = {

    // Show register page
    showRegister: (req, res) => {
        res.render("register", { 
            errors: [],
            old: {}  
        });
    },

    // Handle registration
    registerUser: async (req, res, next) => {
        const errors = validationResult(req);

        // Return validation errors to the form
        if (!errors.isEmpty()) {
            return res.render("register", { 
                errors: errors.array(),
                old: req.body 
            });
        }

        // Extract and sanitise input
        const username = req.body.username?.trim();
        const email = req.body.email?.trim();
        const password = req.body.password;

        try {
            // Check for exisitng username or email
            const existing = await userModel.findDuplicate(username, email);
            if (existing.length > 0) {
                return res.render("register", {
                    errors: [{ msg: "Username or email already exists." }],
                    old: req.body
                });
            }

            // Hash password before saving
            const password_hash = await bcrypt.hash(password, 10);
            
            // Create new user record
            await userModel.createUser({
                username,
                email,
                password_hash
            });

            // Get the newly created user
            const user = await userModel.findByUsername(username);

            if (!user) {
                throw new Error("User creation failed");
            }

            // Auto login (set session)
            req.session.userId = user.id;
            req.session.username = user.username;

            res.redirect(`${res.basePath}/dashboard`);
            
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Registration failed. Please try again.";
            next(err);
        }
    },

    // Shows login page
    showLogin: (req, res) => {
        res.render("login", { 
            errors: [],
            old: {} 
        });
    },

    // Handle user login
    loginUser: async (req, res, next) => {

        const errors = validationResult(req);

        // Return validation errors
        if (!errors.isEmpty()) {
            return res.render("login", { 
                errors: errors.array(),
                old: req.body 
            });
        }

        const username = req.body.username?.trim();
        const password = req.body.password;

        try {  
            // Find user by username
            const user = await userModel.findByUsername(username);

            // Generic error prevents username enumeration
            if (!user) {
                return res.render("login", {
                    errors: [{ msg: "Invalid username or password" }],
                    old: { username }
                });
            }

            // Compare hashed passwords
            const match = await bcrypt.compare(password, user.password_hash);

            if (!match) {
                return res.render("login", {
                    errors: [{ msg: "Invalid username or password" }],
                    old: { username }
                });
            }

            // Save Session Info
            req.session.userId = user.id;
            req.session.username = user.username;

            // Redirect user to intended page or home
            const redirectTo = req.session.redirectTo || "/dashboard";
            delete req.session.redirectTo;

            res.redirect(`${res.basePath}${redirectTo}`);

        } catch (err) {
            err.status = 500;
            err.publicMessage = "Login failed. Please try again.";
            next(err);
        }
    },

    // Destroy session and log user out
    logout: (req, res, next) => {
        req.session.destroy((err) => {
            if (err) {
                err.status = 500;
                err.publicMessage = "Logout failed.";
                return next(err);
            }

            // Clear session cookie and redirect user
            res.clearCookie("connect.sid");
            res.redirect(`${res.basePath}/dashboard`);
        })
    }
};