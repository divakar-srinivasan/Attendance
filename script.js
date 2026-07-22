const STORAGE_KEY = "attendance-management-state";
const THEME_KEY = "attendance-theme";

let attendanceState = {};
let toastTimer = null;
let renderFrame = null;
let persistTimer = null;

function init() {
    bindEvents();
    loadTheme();
    restoreAttendance();
    updateClock();
    setInterval(updateClock, 1000);
    render();
}

function bindEvents() {
    document.getElementById("searchInput").addEventListener("input", handleSearchInput);
    document.getElementById("markAllPresentBtn").addEventListener("click", () => markAll("present"));
    document.getElementById("markAllAbsentBtn").addEventListener("click", () => markAll("absent"));
    document.getElementById("resetAttendanceBtn").addEventListener("click", confirmReset);
    document.getElementById("saveAttendanceBtn").addEventListener("click", saveAttendance);
    document.getElementById("exportBtn").addEventListener("click", exportAttendanceToCSV);
    document.getElementById("printBtn").addEventListener("click", printAttendanceSheet);
    document.getElementById("printAbsentBtn").addEventListener("click", printAbsentList);
    document.getElementById("themeToggle").addEventListener("click", toggleTheme);
    document.getElementById("confirmResetNo").addEventListener("click", hideResetModal);
    document.getElementById("confirmResetYes").addEventListener("click", resetAttendance);
    document.getElementById("confirmModalBackdrop").addEventListener("click", hideResetModal);

    document.getElementById("studentTableBody").addEventListener("click", (event) => {
        const button = event.target.closest("button[data-status]");
        if (!button) {
            return;
        }

        const name = button.dataset.name;
        const status = button.dataset.status;
        toggleAttendance(name, status);
    });
}

function getSortedStudents() {
    return [...students].sort((first, second) => first.localeCompare(second));
}

function createEmptyAttendanceState() {
    return getSortedStudents().reduce((state, studentName) => {
        state[studentName] = null;
        return state;
    }, {});
}

function restoreAttendance() {
    const storedValue = localStorage.getItem(STORAGE_KEY);
    const emptyState = createEmptyAttendanceState();

    if (!storedValue) {
        attendanceState = emptyState;
        return;
    }

    try {
        const parsedValue = JSON.parse(storedValue);
        const restoredState = {};

        getSortedStudents().forEach((studentName) => {
            restoredState[studentName] = parsedValue[studentName] || null;
        });

        attendanceState = restoredState;
    } catch (error) {
        attendanceState = emptyState;
        console.error("Unable to parse saved attendance", error);
    }
}

function persistAttendance() {
    if (persistTimer) {
        window.clearTimeout(persistTimer);
    }

    persistTimer = window.setTimeout(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(attendanceState));
        persistTimer = null;
    }, 0);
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

function updateClock() {
    const { dateString, timeString } = getCurrentDateTime();

    document.getElementById("currentDate").textContent = dateString;
    document.getElementById("liveTime").textContent = timeString;
}

function handleSearchInput() {
    if (renderFrame) {
        window.cancelAnimationFrame(renderFrame);
    }

    renderFrame = window.requestAnimationFrame(() => {
        render();
        renderFrame = null;
    });
}

function render(updatedStudentName = null) {
    const searchText = document.getElementById("searchInput").value.trim().toLowerCase();
    const visibleStudents = getSortedStudents().filter((studentName) =>
        studentName.toLowerCase().includes(searchText)
    );

    renderTable(visibleStudents, updatedStudentName);
    updateSummary();
    updateSaveButtonState();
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
              <button class="toggle-btn present ${status === "present" ? "active present" : ""}" data-name="${studentName}" data-status="present" type="button">
                Present
              </button>
              <button class="toggle-btn absent ${status === "absent" ? "active absent" : ""}" data-name="${studentName}" data-status="absent" type="button">
                Absent
              </button>
            </div>
          </td>
        </tr>
      `;
        })
        .join("");
}

function updateAttendanceRow(row, studentName) {
    if (!row) {
        return;
    }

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

function updateSummary() {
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

function toggleAttendance(studentName, status) {
    const currentStatus = attendanceState[studentName];

    if (currentStatus === status) {
        return;
    }

    attendanceState[studentName] = status;
    persistAttendance();
    render(studentName);
}

function markAll(status) {
    getSortedStudents().forEach((studentName) => {
        attendanceState[studentName] = status;
    });
    persistAttendance();
    render();
}

function confirmReset() {
    document.getElementById("confirmModalBackdrop").classList.remove("hidden");
}

function hideResetModal(event) {
    if (event && event.target.id !== "confirmModalBackdrop" && event.target.id !== "confirmResetNo") {
        return;
    }

    document.getElementById("confirmModalBackdrop").classList.add("hidden");
}

function resetAttendance() {
    hideResetModal();
    attendanceState = createEmptyAttendanceState();
    persistAttendance();
    render();
    setStatusMessage("Attendance reset successfully.");
}

function updateSaveButtonState() {
    const students = getSortedStudents();
    const totalStudents = students.length;
    const markedCount = students.filter((studentName) => attendanceState[studentName]).length;
    const saveButton = document.getElementById("saveAttendanceBtn");

    saveButton.disabled = markedCount !== totalStudents;
}

function hasCompleteAttendance() {
    return getSortedStudents().every((studentName) => attendanceState[studentName] === "present" || attendanceState[studentName] === "absent");
}

function requireCompleteAttendance() {
    if (hasCompleteAttendance()) {
        return true;
    }

    setStatusMessage("⚠️ Attendance is incomplete. Please mark all students as Present or Absent before continuing.");
    return false;
}

function saveAttendance() {
    if (!requireCompleteAttendance()) {
        return;
    }

    const saveButton = document.getElementById("saveAttendanceBtn");
    if (saveButton.disabled) {
        return;
    }

    const today = new Date();
    const dateString = `${today.getDate().toString().padStart(2, "0")}-${(today.getMonth() + 1)
        .toString()
        .padStart(2, "0")}-${today.getFullYear()}`;

    const attendanceObject = {
        date: dateString,
        present: getSortedStudents().filter((studentName) => attendanceState[studentName] === "present"),
        absent: getSortedStudents().filter((studentName) => attendanceState[studentName] === "absent")
    };

    console.log("Attendance Saved:", JSON.stringify(attendanceObject, null, 2));
    persistAttendance();
    setStatusMessage("Attendance Saved Successfully");
}

function setStatusMessage(message) {
    document.getElementById("statusMessage").textContent = message;
    showToast(message);
}

function showToast(message) {
    const toastContainer = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    if (toastTimer) {
        window.clearTimeout(toastTimer);
    }

    toastContainer.appendChild(toast);
    window.requestAnimationFrame(() => toast.classList.add("show"));

    toastTimer = window.setTimeout(() => {
        toast.classList.remove("show");
        window.setTimeout(() => toast.remove(), 220);
    }, 2600);
}

function exportAttendanceToCSV() {
    if (!requireCompleteAttendance()) {
        return;
    }

    const csvRows = ["Student Name,Attendance"];
    getSortedStudents().forEach((studentName) => {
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
    setStatusMessage("Attendance exported as CSV.");
}

function printAttendanceSheet() {
    if (!requireCompleteAttendance()) {
        return;
    }

    const printWindow = window.open("", "", "width=900,height=700");
    const rows = getSortedStudents()
        .map((studentName) => {
            const status = attendanceState[studentName] || "Unmarked";
            return `<tr><td>${studentName}</td><td>${status}</td></tr>`;
        })
        .join("");

    printWindow.document.write(`
    <html>
      <head>
        <title>Attendance Sheet</title>
        <style>
          @page { size: A4; margin: 12mm; }
          body { font-family: Arial, sans-serif; padding: 0; color: #000; background: #fff; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th, td { border: 1px solid #000; padding: 10px; text-align: left; }
          h1 { margin-bottom: 12px; }
        </style>
      </head>
      <body>
        <h1>Attendance Sheet</h1>
        <p>Date: ${document.getElementById("currentDate").textContent}</p>
        <table>
          <thead><tr><th>Student Name</th><th>Attendance</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
    </html>
  `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
}

function printAbsentList() {
    if (!requireCompleteAttendance()) {
        return;
    }

    const absentStudents = getSortedStudents().filter((studentName) => attendanceState[studentName] === "absent");
    const totalStudents = getSortedStudents().length;
    const presentCount = getSortedStudents().filter((studentName) => attendanceState[studentName] === "present").length;
    const absentCount = absentStudents.length;
    const { dateString, timeString } = getCurrentDateTime();
    const printWindow = window.open("", "", "width=900,height=800");

    if (!printWindow) {
        setStatusMessage("Please allow popups to print the absent list.");
        return;
    }

    const listItems = absentStudents.length > 0
        ? absentStudents.map((studentName, index) => `<li>${index + 1}. ${studentName}</li>`).join("")
        : "<p>No absent students to print.</p>";

    printWindow.document.write(`
<html>
<head>
    <title>Absent Students Report</title>

    <style>
        @page{
            size:A4;
            margin:15mm;
        }

        *{
            margin:0;
            padding:0;
            box-sizing:border-box;
        }

        body{
            font-family: "Segoe UI", Arial, sans-serif;
            background:#fff;
            color:#222;
            font-size:15px;
            line-height:1.6;
        }

        .container{
            width:100%;
        }

        /* Header */

        .header{
            text-align:center;
            margin-bottom:20px;
        }

        .header h1{
            font-size:30px;
            letter-spacing:1px;
            color:#111;
        }

        .header h2{
            font-size:20px;
            font-weight:500;
            color:#555;
            margin-top:6px;
        }

        .header p{
            margin-top:10px;
            color:#666;
            font-size:14px;
        }

        .line{
            border-top:2px solid #222;
            margin:18px 0;
        }

        /* Summary */

        .summary{
            width:100%;
            border-collapse:collapse;
            margin-bottom:25px;
        }

        .summary td{
            border:1px solid #d9d9d9;
            padding:10px 14px;
        }

        .summary td:first-child{
            font-weight:600;
            width:40%;
            background:#f5f5f5;
        }

        /* Section */

        .section-title{
            font-size:20px;
            font-weight:600;
            margin-bottom:12px;
        }

        /* Table */

        table{
            width:100%;
            border-collapse:collapse;
        }

        thead{
            background:#222;
            color:white;
        }

        th{
            padding:12px;
            border:1px solid #444;
            font-size:15px;
        }

        td{
            padding:11px;
            border:1px solid #ddd;
        }

        tbody tr:nth-child(even){
            background:#f8f8f8;
        }

        tbody tr:hover{
            background:#efefef;
        }

        .center{
            text-align:center;
        }

        /* Footer */

        .footer{
            margin-top:35px;
            border-top:1px solid #999;
            padding-top:12px;
            text-align:center;
            font-size:13px;
            color:#666;
        }

        .footer strong{
            color:#222;
        }

    </style>

</head>

<body>

<div class="container">

    <div class="header">

        <h1>📚 Ready2Learn</h1>

        <h2>Attendance Report - Absent Students</h2>

        <p>Generated on ${dateString} | ${timeString}</p>

    </div>

    <div class="line"></div>

    <table class="summary">

        <tr>
            <td>Date</td>
            <td>${dateString}</td>
        </tr>

        <tr>
            <td>Time</td>
            <td>${timeString}</td>
        </tr>

        <tr>
            <td>Total Students</td>
            <td>${totalStudents}</td>
        </tr>

        <tr>
            <td>Present</td>
            <td>${presentCount}</td>
        </tr>

        <tr>
            <td>Absent</td>
            <td>${absentCount}</td>
        </tr>

    </table>

    <div class="section-title">
        Absent Students
    </div>

    ${
        absentStudents.length>0
        ?
        `
        <table>

            <thead>

                <tr>
                    <th width="12%">S.No</th>
                    <th>Student Name</th>
                </tr>

            </thead>

            <tbody>

                ${
                    absentStudents
                    .map((student,index)=>`
                        <tr>
                            <td class="center">${index+1}</td>
                            <td>${student}</td>
                        </tr>
                    `)
                    .join("")
                }

            </tbody>

        </table>
        `
        :
        `
            <p style="margin-top:20px;font-size:16px;">
                🎉 No absent students today.
            </p>
        `
    }

    <div class="footer">

        <strong>Ready2Learn</strong><br>

        Monitored by <strong>👨‍🏫 Divakar S</strong><br>

        This report is system generated.

    </div>

</div>

</body>
</html>
  `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    setStatusMessage("Absent student list prepared for printing.");
}

function toggleTheme() {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    document.getElementById("themeToggle").textContent = isDark ? "☀️" : "🌙";
}

function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = savedTheme ? savedTheme === "dark" : prefersDark;

    document.body.classList.toggle("dark", isDark);
    document.getElementById("themeToggle").textContent = isDark ? "☀️" : "🌙";
}

document.addEventListener("DOMContentLoaded", init);
