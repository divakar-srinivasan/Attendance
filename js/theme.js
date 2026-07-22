(function () {
    function applyTheme() {
        const isDark = window.AttendanceSystemStorage.loadTheme();
        document.body.classList.toggle("dark", isDark);
        document.getElementById("themeToggle").textContent = isDark ? "☀️" : "🌙";
    }

    function toggleTheme() {
        const isDark = document.body.classList.toggle("dark");
        window.AttendanceSystemStorage.saveTheme(isDark);
        document.getElementById("themeToggle").textContent = isDark ? "☀️" : "🌙";
    }

    window.AttendanceSystemTheme = {
        applyTheme,
        toggleTheme
    };
})();
