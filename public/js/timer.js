let timerInterval;

function startTimer(startTime, durationMinutes, totalPausedTime = 0, isPaused = false, pauseStart = null) {
    
    if (timerInterval) {
        clearInterval(timerInterval);
    }

    let ended = false;
    
    function updateTimer() {
        
        const timerEl = document.getElementById("timer");
        if (!timerEl) return;

        let now = Date.now();
        
        if (isPaused && pauseStart) {
            now = pauseStart;
        } 

        let diff;

        if (durationMinutes !== null && durationMinutes !== undefined) {
            const elapsed = now - startTime - totalPausedTime
            diff = (durationMinutes * 60000) - elapsed;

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
            diff = now - startTime - totalPausedTime;
        }    
        
        if (diff < 0) diff = 0;

        const totalSeconds = Math.floor(diff / 1000);

        const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const seconds = String(totalSeconds % 60).padStart(2, '0');

        document.getElementById("timer").textContent = 
            `${hours}:${minutes}:${seconds}`;
    }

    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
}