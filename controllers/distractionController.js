const distractionModel = require("../models/distractionModel")
const { validationResult } = require("express-validator");

// Handles distraction logging during an active focus session.
// Stores short notes when a user gets distracted, tied to a task.

module.exports = {

    addLog: async (req, res, next) => {
        const errors = validationResult(req);

        // Handles validation errors
        if (!errors.isEmpty()) {
            req.session.errorMessage = errors.array()[0]?.msg || "Invalid input.";
            return res.redirect(`${res.basePath}/tasks`);
        }

        // Ensure user is logged in and has active focus session
        if (!req.session.userId || !req.session.focusTask) {
            req.session.errorMessage = "No active focus session.";
            return res.redirect(`${res.basePath}/tasks`);
        }
        
        try {
            const content = req.body.content?.trim();

            // Prevent empty or whitespace-only logs
            if (!content) {
                req.session.errorMessage = "Distraction cannot be empty.";
                return res.redirect(`${res.basePath}/tasks`);
            }

            // Save distraction log linked to current user and task
            await distractionModel.createLog(
                req.session.userId,
                req.session.focusTask,
                content
            );

            req.session.successMessage = "Distraction logged."

            res.redirect(`${res.basePath}/tasks`);
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to save distraction log.";
            next(err);
        }
    }
};