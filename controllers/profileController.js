const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const { validationResult } = require('express-validator');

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
            res.render("edit-profile", { user, errors: [] });
        } catch (err) {
            next(err);
        }
    },

    // POST /profile/edit
    updateProfile: async (req, res, next) => {
       const errors = validationResult(req);

        if (!errors.isEmpty()) {
            const user = await userModel.getUserById(req.session.userId);
            return res.render("edit-profile", { user, errors: errors.array() });
        }

        try {
            await userModel.updateUserProfile({
                id: req.session.userId,
                username: req.body.username,
                email: req.body.email
            });
        
            req.session.successMessage = "Profile updated successfully.";
            res.redirect(`${res.basePath}/profile`);
        } catch (err) {
            next(err);
        } 
    },

    showChangePassword: (req, res) => {
        res.render("change-password", { errors: [] });
    },

    changePassword: async (req, res, next) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.render("change-password", { errors: errors.array() });
        }

        try {
            const user = await userModel.findByUsername(req.session.username);

            const match = await bcrypt.compare(
                req.body.current_password,
                user.password_hash
            );

            if (!match) {
                return res.render("change-password", {
                    errors: [{ msg: "Current password is incorrect" }]
                });
            }

            const hashed = await bcrypt.hash(req.body.new_password, 10);

            await userModel.updatePassword(req.session.userId, hashed);

            req.session.successMessage = "Password updated.";
            res.redirect(`${res.basePath}/profile`);
        } catch (err) {
            next(err);
        }
    }
}