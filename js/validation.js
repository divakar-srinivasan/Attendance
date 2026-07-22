(function () {
    function hasCompleteAttendance(attendanceState, getSortedStudents) {
        return getSortedStudents().every((studentName) => attendanceState[studentName] === "present" || attendanceState[studentName] === "absent");
    }

    function updateSaveButtonState(attendanceState, getSortedStudents) {
        const students = getSortedStudents();
        const totalStudents = students.length;
        const markedCount = students.filter((studentName) => attendanceState[studentName]).length;
        const saveButton = document.getElementById("saveAttendanceBtn");

        saveButton.disabled = markedCount !== totalStudents;
    }

    function requireCompleteAttendance(attendanceState, getSortedStudents, setStatusMessage) {
        if (hasCompleteAttendance(attendanceState, getSortedStudents)) {
            return true;
        }

        setStatusMessage("⚠️ Attendance is incomplete. Please mark all students as Present or Absent before continuing.");
        return false;
    }

    window.AttendanceSystemValidation = {
        hasCompleteAttendance,
        updateSaveButtonState,
        requireCompleteAttendance
    };
})();
