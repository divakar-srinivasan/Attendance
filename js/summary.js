(function () {
    function updateSummary(attendanceState, getSortedStudents) {
        const students = getSortedStudents();
        const totalStudents = students.length;
        const presentCount = students.filter((studentName) => attendanceState[studentName] === "present").length;
        const absentCount = students.filter((studentName) => attendanceState[studentName] === "absent").length;
        const remainingCount = totalStudents - presentCount - absentCount;
        const totalMarked = presentCount + absentCount;
        const presentPercent = totalStudents === 0 ? 0 : Math.round((presentCount / totalStudents) * 100);
        const absentPercent = totalStudents === 0 ? 0 : Math.round((absentCount / totalStudents) * 100);

        document.getElementById("presentCount").textContent = presentCount;
        document.getElementById("absentCount").textContent = absentCount;
        document.getElementById("totalCount").textContent = totalStudents;
        document.getElementById("remainingCount").textContent = remainingCount;
        document.getElementById("presentPercent").textContent = `${presentPercent}%`;
        document.getElementById("absentPercent").textContent = `${absentPercent}%`;
        document.getElementById("totalMarked").textContent = totalMarked;
    }

    window.AttendanceSystemSummary = {
        updateSummary
    };
})();
