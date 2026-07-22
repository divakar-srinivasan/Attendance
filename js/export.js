(function () {
    function exportAttendanceToCSV(attendanceState, getSortedStudentsList = window.AttendanceSystemUtils.getSortedStudents) {
        if (!window.AttendanceSystemValidation.requireCompleteAttendance(attendanceState, getSortedStudentsList, window.AttendanceSystemToast.setStatusMessage)) {
            return;
        }

        const csvRows = ["Student Name,Attendance"];
        getSortedStudentsList().forEach((studentName) => {
            const status = attendanceState[studentName] || "Unmarked";
            csvRows.push(`${studentName},${status}`);
        });

        const csvContent = csvRows.join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `attendance-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
        window.AttendanceSystemToast.setStatusMessage("Attendance exported as CSV.");
    }

    window.AttendanceSystemExport = {
        exportAttendanceToCSV
    };
})();
