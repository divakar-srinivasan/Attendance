(function () {
    const STORAGE_KEY = "attendance-management-state";
    const THEME_KEY = "attendance-theme";

    function saveAttendanceState(attendanceState) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(attendanceState));
    }

    function loadAttendanceState(createEmptyState) {
        const storedValue = localStorage.getItem(STORAGE_KEY);

        if (!storedValue) {
            return createEmptyState();
        }

        try {
            const parsedValue = JSON.parse(storedValue);
            const restoredState = {};

            Object.keys(createEmptyState()).forEach((studentName) => {
                restoredState[studentName] = parsedValue[studentName] || null;
            });

            return restoredState;
        } catch (error) {
            console.error("Unable to parse saved attendance", error);
            return createEmptyState();
        }
    }

    function clearAttendanceState() {
        localStorage.removeItem(STORAGE_KEY);
    }

    function saveTheme(isDark) {
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    }

    function loadTheme() {
        const savedTheme = localStorage.getItem(THEME_KEY);
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        return savedTheme ? savedTheme === "dark" : prefersDark;
    }

    window.AttendanceSystemStorage = {
        saveAttendanceState,
        loadAttendanceState,
        clearAttendanceState,
        saveTheme,
        loadTheme
    };
})();
