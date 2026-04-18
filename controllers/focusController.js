const focusModel = require("../models/focusModel");
const taskModel = require("../models/taskModel");

module.exports = {
    
    // POST /focus/start
    startFocus: async (req, res, next) => {
        try {
            if (req.session.focusStart) {
                return res.send("Focus session already running");
            }

            const { task_id, mode } = req.body;

            if (task_id) {
                await taskModel.updateTaskStatus(
                    task_id,
                    req.session.userId,
                    "in_progress"
                );
            }

            // Save start time in session
            req.session.focusStart = Date.now();
            req.session.focusTask = task_id || null;

            if (mode === "pomodoro") {
                req.session.focusDuration = 25;
                req.session.focusMode = "pomodoro"
            } else {
                req.session.focusDuration = null;
                req.session.focusMode = "free";
            }

            res.redirect("/tasks");
        } catch (err) {
            next(err);
        }
    },

    // POST /focus/end
    endFocus: async (req, res, next) => {
        try {
            const start = req.session.focusStart;

            if (!start) {
                return res.send("No focus session started");
            }
               
            const end = Date.now();

            const durationMs = end - start;
            const durationMinutes = Math.round(durationMs / 60000);

            await focusModel.createSession(
                req.session.userId,
                req.session.focusTask,
                durationMinutes
            );

            delete req.session.focusStart;
            delete req.session.focusTask;

            res.redirect("/tasks");

        } catch (err) {
            next(err);
        }

    }

};