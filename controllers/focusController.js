const focusModel = require("../models/focusModel");
const taskModel = require("../models/taskModel");

// Handles focus session lifecycle: start, pause, resume and end.
// Uses session storage to track timing state between requests.

module.exports = {
    
    // POST /focus/start
    startFocus: async (req, res, next) => {
        try {

            // Ensure user is logged in
            if (!req.session.userId) {
                req.session.errorMessage = "You must be logged in.";
                return res.redirect(`${res.basePath}/login`);
            }

            // Prevent multiple active sessions
            if (req.session.focusStart) {
                req.session.errorMessage = "A focus session is already running.";
                return res.redirect(`${res.basePath}/tasks`);
            }

            const task_id = req.body.task_id || null;
            const mode = req.body.mode;

            // Validate focus mode
            if (!["focus", "pomodoro", "quick"].includes(mode)) {
                req.session.errorMessage = "Invalid focus mode.";
                return res.redirect(`${res.basePath}/tasks`);
            }

            // Require task unless quick mode
            if (!task_id && mode !== "quick") {
                req.session.errorMessage = "No task selected.";
                return res.redirect(`${res.basePath}/tasks`);
            }

            // Mark task as in progress if applicable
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

            // Configure mode-specific settings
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

        // Ensure session exists or is not already paused
        if (!req.session.focusStart || req.session.focusPaused) {
            req.session.errorMessage = "No active focus session to pause.";
            return res.redirect(`${res.basePath}/tasks`);
        }

        req.session.focusPaused = true;
        req.session.pauseStart = Date.now();

        req.session.successMessage = "Focus paused.";

        res.redirect(`${res.basePath}/tasks`)
    },

    resumeFocus: (req, res) => {

        // Ensure there is a paused session
        if (!req.session.focusPaused) {
            req.session.errorMessage = "No paused session to resume.";
            return res.redirect(`${res.basePath}/tasks`);
        }

        // Check for pause state
        if (!req.session.pauseStart) {
            req.session.errorMessage = "Invalid pause state.";
            return res.redirect(`${res.basePath}/tasks`);
        }

        // Calculate paused duration and add to total paused time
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

            // Ensure session exits
            if (!start) {
                req.session.errorMessage = "No focus session running.";
                return res.redirect(`${res.basePath}/tasks`);
            }
               
            const end = Date.now();
            const paused = req.session.totalPausedTime || 0;

            // Prevent negative duration edge cases
            const durationMs = Math.max(0, end - start - paused);
            const durationMinutes = Math.round(durationMs / 60000);

            // Save completed session to database
            await focusModel.createSession(
                req.session.userId,
                req.session.focusTask,
                durationMinutes
            );

            // Clear session state after completion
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