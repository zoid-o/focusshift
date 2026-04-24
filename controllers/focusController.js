const focusModel = require("../models/focusModel");
const taskModel = require("../models/taskModel");

module.exports = {
    
    // POST /focus/start
    startFocus: async (req, res, next) => {
        try {

            if (!req.session.userId) {
                req.session.errorMessage = "You must be logged in.";
                return res.redirect(`${res.basePath}/login`);
            }

            if (req.session.focusStart) {
                req.session.errorMessage = "A focus session is already running.";
                return res.redirect(`${res.basePath}/tasks`);
            }

            const { task_id, mode } = req.body;

            if (!["focus", "pomodoro", "quick"].includes(mode)) {
                req.session.errorMessage = "Invalid focus mode.";
                return res.redirect(`${res.basePath}/tasks`);
            }

            if (!task_id && mode !== "quick") {
                req.session.errorMessage = "No task selected.";
                return res.redirect(`${res.basePath}/tasks`);
            }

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
            req.session.focusPaused = false;
            req.session.pauseStart = null;
            req.session.totalPausedTime = 0;

            if (mode === "pomodoro") {
                req.session.focusDuration = 25;
                req.session.focusMode = "pomodoro"
            } else {
                req.session.focusDuration = null;
                req.session.focusMode = "free";
            }

            req.session.successMessage = "Focus session started.";

            res.redirect(`${res.basePath}/tasks`);
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to start focus session.";
            next(err);
        }
    },

    // POST /focus/pause
    pauseFocus: (req, res) => {
        if (!req.session.focusStart || req.session.focusPaused) {
            req.session.errorMessage = "No active focus session to pause.";
            return res.redirect(`${res.basePath}/tasks`);
        }

        req.session.focusPaused = true;
        req.session.pauseStart = Date.now();

        req.session.successMessage = "Focus pasued.";

        res.redirect(`${res.basePath}/tasks`)
    },

    resumeFocus: (req, res) => {
        if (!req.session.focusPaused) {
            req.session.errorMessage = "No paused session to resume.";
            return res.redirect(`${res.basePath}/tasks`);
        }

        const pauseDuration = Date.now() - req.session.pauseStart;

        req.session.totalPausedTime += pauseDuration;
        req.session.focusPaused = false;
        req.session.pauseStart = null;

        req.session.successMessage = "Focus resumed.";

        res.redirect(`${res.basePath}/tasks`)
    },

    // POST /focus/end
    endFocus: async (req, res, next) => {
        try {
            const start = req.session.focusStart;

            if (!start) {
                req.session.errorMessage = "No focus session running.";
                return res.send("No focus session started");
            }
               
            const end = Date.now();

            const paused = req.session.totalPausedTime || 0;
            const durationMs = end - start - paused;
            const durationMinutes = Math.round(durationMs / 60000);

            await focusModel.createSession(
                req.session.userId,
                req.session.focusTask,
                durationMinutes
            );

            delete req.session.focusStart;
            delete req.session.focusTask;
            delete req.session.focusPaused;
            delete req.session.pauseStart;
            delete req.session.totalPausedTime;
            delete req.session.focusDuration;
            delete req.session.focusMode;

            req.session.successMessage = "Focus session completed.";

            res.redirect(`${res.basePath}/tasks`);

        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to save focus session.";
            next(err);
        }

    }

};