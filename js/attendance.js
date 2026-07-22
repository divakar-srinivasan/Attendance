(function () {
    let attendanceState = {};
    const utils = window.AttendanceSystemUtils;
    const storage = window.AttendanceSystemStorage;
    const toast = window.AttendanceSystemToast;
    const summary = window.AttendanceSystemSummary;
    const validation = window.AttendanceSystemValidation;

    function createAttendanceState() {
        return utils.getSortedStudents().reduce((state, studentName) => {
            state[studentName] = null;
            return state;
        }, {});
    }

    function getAttendanceState() {
        return attendanceState;
    }

    function setAttendanceState(nextState) {
        attendanceState = nextState;
    }

    function renderAttendance(updatedStudentName = null) {
        const searchText = document.getElementById("searchInput").value.trim().toLowerCase();
        const visibleStudents = utils.getSortedStudents().filter((studentName) =>
            studentName.toLowerCase().includes(searchText)
        );

        renderTable(visibleStudents, updatedStudentName);
        summary.updateSummary(attendanceState, utils.getSortedStudents);
        validation.updateSaveButtonState(attendanceState, utils.getSortedStudents);
    }

    function renderTable(visibleStudents, updatedStudentName = null) {
        const tableBody = document.getElementById("studentTableBody");

        if (updatedStudentName) {
            const row = tableBody.querySelector(`tr[data-student-name="${updatedStudentName}"]`);
            if (row) {
                updateAttendanceRow(row, updatedStudentName);
            }
            return;
        }

        if (visibleStudents.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="3" class="empty-state">No students match your search.</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = visibleStudents
            .map((studentName, index) => {
                const status = attendanceState[studentName];
                return `
                    <tr data-student-name="${studentName}">
                        <td>${index + 1}</td>
                        <td class="student-name">${studentName}</td>
                        <td>
                            <div class="button-group">
                                <button class="toggle-btn present ${status === "present" ? "active present" : ""}" data-name="${studentName}" data-status="present" type="button">Present</button>
                                <button class="toggle-btn absent ${status === "absent" ? "active absent" : ""}" data-name="${studentName}" data-status="absent" type="button">Absent</button>
                            </div>
                        </td>
                    </tr>
                `;
            })
            .join("");
    }

    function updateAttendanceRow(row, studentName) {
        const status = attendanceState[studentName];
        const presentButton = row.querySelector('.toggle-btn.present');
        const absentButton = row.querySelector('.toggle-btn.absent');

        if (presentButton) {
            presentButton.classList.toggle("active", status === "present");
        }

        if (absentButton) {
            absentButton.classList.toggle("active", status === "absent");
        }
    }

    function toggleAttendance(studentName, status) {
        const currentStatus = attendanceState[studentName];

        if (currentStatus === status) {
            return;
        }

        attendanceState[studentName] = status;
        storage.saveAttendanceState(attendanceState);
        renderAttendance(studentName);
    }

    function markAll(status) {
        utils.getSortedStudents().forEach((studentName) => {
            attendanceState[studentName] = status;
        });
        storage.saveAttendanceState(attendanceState);
        renderAttendance();
    }

    function resetAttendance() {
        attendanceState = createAttendanceState();
        storage.saveAttendanceState(attendanceState);
        renderAttendance();
        toast.setStatusMessage("Attendance reset successfully.");
    }

    function initializeAttendanceState(restoredState) {
        attendanceState = restoredState;
        renderAttendance();
    }

    window.AttendanceSystemAttendance = {
        createAttendanceState,
        getAttendanceState,
        setAttendanceState,
        toggleAttendance,
        markAll,
        resetAttendance,
        initializeAttendanceState,
        renderAttendance
    };
})();
