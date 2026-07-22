(function () {
    const attendance = window.AttendanceSystemAttendance;
    const search = window.AttendanceSystemSearch;
    const datetime = window.AttendanceSystemDateTime;
    const theme = window.AttendanceSystemTheme;
    const exportModule = window.AttendanceSystemExport;
    const printModule = window.AttendanceSystemPrint;
    const toast = window.AttendanceSystemToast;
    const storage = window.AttendanceSystemStorage;

    function bindEvents() {
        document.getElementById("markAllPresentBtn").addEventListener("click", () => attendance.markAll("present"));
        document.getElementById("markAllAbsentBtn").addEventListener("click", () => attendance.markAll("absent"));
        document.getElementById("resetAttendanceBtn").addEventListener("click", () => {
            document.getElementById("confirmModalBackdrop").classList.remove("hidden");
        });
        document.getElementById("saveAttendanceBtn").addEventListener("click", () => {
            const state = attendance.getAttendanceState();
            if (document.getElementById("saveAttendanceBtn").disabled) {
                return;
            }

            const today = new Date();
            const dateString = `${today.getDate().toString().padStart(2, "0")}-${(today.getMonth() + 1).toString().padStart(2, "0")}-${today.getFullYear()}`;
            const attendanceObject = {
                date: dateString,
                present: window.AttendanceSystemUtils.getSortedStudents().filter((studentName) => state[studentName] === "present"),
                absent: window.AttendanceSystemUtils.getSortedStudents().filter((studentName) => state[studentName] === "absent")
            };

            console.log("Attendance Saved:", JSON.stringify(attendanceObject, null, 2));
            storage.saveAttendanceState(state);
            toast.setStatusMessage("Attendance Saved Successfully");
        });
        document.getElementById("exportBtn").addEventListener("click", () => exportModule.exportAttendanceToCSV(attendance.getAttendanceState()));
        document.getElementById("printBtn").addEventListener("click", () => printModule.printAttendanceSheet(attendance.getAttendanceState()));
        document.getElementById("printAbsentBtn").addEventListener("click", () => printModule.printAbsentList(attendance.getAttendanceState()));
        document.getElementById("themeToggle").addEventListener("click", theme.toggleTheme);
        document.getElementById("confirmResetNo").addEventListener("click", hideResetModal);
        document.getElementById("confirmResetYes").addEventListener("click", () => {
            attendance.resetAttendance();
            hideResetModal();
        });
        document.getElementById("confirmModalBackdrop").addEventListener("click", hideResetModal);

        document.getElementById("studentTableBody").addEventListener("click", (event) => {
            const button = event.target.closest("button[data-status]");
            if (!button) {
                return;
            }

            const name = button.dataset.name;
            const status = button.dataset.status;
            attendance.toggleAttendance(name, status);
        });
    }

    function hideResetModal(event) {
        if (event && event.target.id !== "confirmModalBackdrop" && event.target.id !== "confirmResetNo") {
            return;
        }

        document.getElementById("confirmModalBackdrop").classList.add("hidden");
    }

    function init() {
        bindEvents();
        search.bindSearch(() => {
            const state = attendance.getAttendanceState();
            if (state && Object.keys(state).length) {
                attendance.initializeAttendanceState(state);
            }
        });
        theme.applyTheme();
        const restoredState = storage.loadAttendanceState(attendance.createAttendanceState);
        attendance.setAttendanceState(restoredState);
        attendance.initializeAttendanceState(restoredState);
        datetime.updateClock();
        setInterval(datetime.updateClock, 1000);
    }

    window.AttendanceSystemApp = {
        init
    };

    document.addEventListener("DOMContentLoaded", init);
})();
