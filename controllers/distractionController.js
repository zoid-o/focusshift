const distractionModel = require("../models/distractionModel")
const { validationResult } = require("express-validator");

module.exports = {

    addLog: async (req, res, next) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            req.session.errorMessage = errors.array()[0].msg;
            return res.redirect(`${res.basePath}/tasks`);
        }

        if (!req.session.userId || !req.session.focusTask) {
            req.session.errorMessage = "No active focus session.";
            return res.redirect(`${res.basePath}/tasks`);
        }
        
        try {
            const { content } = req.body;

            if (!content || content.trim() === "") {
                req.session.errorMessage = "Distraction cannot be empty.";
                return res.redirect(`${res.basePath}/tasks`);
            }

            const cleanContent = content.trim();

            await distractionModel.createLog(
                req.session.userId,
                req.session.focusTask,
                cleanContent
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