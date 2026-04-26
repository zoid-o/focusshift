const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const { validationResult } = require('express-validator');

// Handles user profile management including viewing, editing, and password updates.

module.exports = {

    // GET /profile
    showProfile: async (req, res, next) => {
        try {
            const user = await userModel.getUserById(req.session.userId);
    
            res.render("profile", { user });
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to load profile.";
            next(err);
        }
    },

    // GET /profile/edit
    showEditProfile: async (req, res, next) => {
        try {
            const user = await userModel.getUserById(req.session.userId);

            res.render("edit-profile", { 
                user, 
                errors: [],
                old: {} 
            });

        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to load profile edit page."
            next(err);
        }
    },

    // POST /profile/edit
    updateProfile: async (req, res, next) => {
        const errors = validationResult(req);

        // Return validation errors
        if (!errors.isEmpty()) {
            const user = await userModel.getUserById(req.session.userId);

            return res.render("edit-profile", { 
                user, 
                errors: errors.array(),
                old: req.body 
            });
        }

        try {
            await userModel.updateUserProfile({
                id: req.session.userId,
                username: req.body.username?.trim(),
                email: req.body.email?.trim()
            });
        
            req.session.successMessage = "Profile updated successfully.";
            res.redirect(`${res.basePath}/profile`);
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to update profile."
            next(err);
        } 
    },

    // GET /profile/password
    showChangePassword: (req, res) => {
        res.render("change-password", { errors: [] });
    },

    // POST /profile/password
    changePassword: async (req, res, next) => {
        const errors = validationResult(req);

        // Handle validation errors
        if (!errors.isEmpty()) {
            return res.render("change-password", { errors: errors.array() });
        }

        try {   
            // Retrieve user securely using Session ID
            const user = await userModel.findByUsername(req.session.username);
            
            if (!user) {
                throw new Error("User not found");
            }

            // Verify current password before allowing change
            const match = await bcrypt.compare(
                req.body.current_password,
                user.password_hash
            );

            if (!match) {
                return res.render("change-password", {
                    errors: [{ msg: "Current password is incorrect" }]
                });
            }

            // Hash new password before storing
            const hashed = await bcrypt.hash(req.body.new_password, 10);

            await userModel.updatePassword(req.session.userId, hashed);

            req.session.successMessage = "Password updated.";
            res.redirect(`${res.basePath}/profile`);
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to update password."
            next(err);
        }
    }
};