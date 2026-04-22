const distractionModel = require("../models/distractionModel")

module.exports = {

    addLog: async (req, res, next) => {
        try {
            const { content } = req.body;

            if (!content || content.trim() === "") {
                res.redirect(`${res.basePath}/tasks`);
            }

            await distractionModel.createLog(
                req.session.userId,
                req.session.focusTask,
                content.trim()
            );

            res.redirect(`${res.basePath}/tasks`);
        } catch (err) {
            next(err);
        }
    }

};