(function () {
    function getSortedStudents() {
        return [...window.students].sort((first, second) => first.localeCompare(second));
    }

    function createEmptyAttendanceState() {
        return getSortedStudents().reduce((state, studentName) => {
            state[studentName] = null;
            return state;
        }, {});
    }

    function getCurrentDateTime() {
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

        return { dateString, timeString };
    }

    function debounce(callback, delay = 120) {
        let timeoutId = null;

        return function debounced(...args) {
            if (timeoutId) {
                clearTimeout(timeoutId);
            }

            timeoutId = setTimeout(() => {
                callback(...args);
                timeoutId = null;
            }, delay);
        };
    }

    window.AttendanceSystemUtils = {
        getSortedStudents,
        createEmptyAttendanceState,
        getCurrentDateTime,
        debounce
    };
})();
