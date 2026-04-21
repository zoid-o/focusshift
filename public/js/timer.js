function startTimer(startTime, durationMinutes, totalPausedTime = 0, isPaused = false, pauseStart = null) {
    function updateTimer() {
        
        let now = Date.now();
        
        if (isPaused && pauseStart) {
            now = pauseStart;
        } 

        let diff;

        if (durationMinutes) {
            const endTime = startTime + durationMinutes * 60000;
            diff = endTime - now + totalPausedTime;

            if (diff <= 0) {
                document.getElementById("timer").textContent = "00:00:00";

                document.querySelector(`form[action="/focus/end"]`).submit();
                return;
            }

        } else {
            diff = now - startTime - totalPausedTime;
        }    
        
        const totalSeconds = Math.floor(diff / 1000);

        const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const seconds = String(totalSeconds % 60).padStart(2, '0');

        document.getElementById("timer").textContent = 
            `${hours}:${minutes}:${seconds}`;
    }

    updateTimer();
    setInterval(updateTimer, 1000);
}