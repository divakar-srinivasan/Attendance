(function () {
    function updateClock() {
        const now = new Date();
        const dateString = now.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
        const timeString = now.toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });

        document.getElementById("currentDate").textContent = dateString;
        document.getElementById("liveTime").textContent = timeString;
    }

    window.AttendanceSystemDateTime = {
        updateClock
    };
})();
