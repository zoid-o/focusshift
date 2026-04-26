let timerInterval;

/**
 * Stars and updates the focus session timer
 * 
 * @param {number} startTime - Timestamp when sesssion started
 * @param {number|null} durationMinutes - Pomodoro duration (null = free mode)
 * @param {number} totalPausedTime - Total paused time in ms
 * @param {boolean} isPaused - Wether session is currently paused
 * @param {number|null} pauseStart - Timestamp when pause started
 */

function startTimer(startTime, durationMinutes, totalPausedTime = 0, isPaused = false, pauseStart = null) {
    
    // Prevent multiple intervals running at once
    if (timerInterval) {
        clearInterval(timerInterval);
    }

    let ended = false;
    
    function updateTimer() {
        
        const timerEl = document.getElementById("timer");
        if (!timerEl) return;

        let now = Date.now();
        
        // If paused, freeze time at pause start
        if (isPaused && pauseStart) {
            now = pauseStart;
        } 

        let diff;

        // Pomodoro mode (countdown)
        if (durationMinutes !== null && durationMinutes !== undefined) {
            const elapsed = now - startTime - totalPausedTime
            diff = (durationMinutes * 60000) - elapsed;

            // Auto-end session when timer hits zero
            if (diff <= 0 && !ended) {
                ended = true;

                timerEl.textContent = "00:00:00"

                const endForm = document.querySelector(`form[action$="/focus/end"]`);
                if (endForm) {
                    endForm.submit();
                }

                return;
            }

        } else {
            // Free mode (count up)
            diff = now - startTime - totalPausedTime;
        }    
        
        if (diff < 0) diff = 0;

        const totalSeconds = Math.floor(diff / 1000);

        const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const seconds = String(totalSeconds % 60).padStart(2, '0');

        timerEl.textContent = `${hours}:${minutes}:${seconds}`;
    }

    updateTimer();

    // Store interval globally so it can be cleared on restart
    timerInterval = setInterval(updateTimer, 1000);
}