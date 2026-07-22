(function () {
    function printAttendanceSheet(attendanceState) {
        if (!window.AttendanceSystemValidation.requireCompleteAttendance(attendanceState, window.AttendanceSystemUtils.getSortedStudents, window.AttendanceSystemToast.setStatusMessage)) {
            return;
        }

        const printWindow = window.open("", "", "width=900,height=700");
        const rows = window.AttendanceSystemUtils.getSortedStudents()
            .map((studentName) => {
                const status = attendanceState[studentName] || "Unmarked";
                return `<tr><td>${studentName}</td><td>${status}</td></tr>`;
            })
            .join("");

        printWindow.document.write(`
<html>
<head>
    <title>Attendance Report</title>

    <style>
        @page {
            size: A4;
            margin: 15mm;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: "Segoe UI", Arial, sans-serif;
            background: #fff;
            color: #222;
            padding: 20px;
            line-height: 1.5;
        }

        .header {
            text-align: center;
            margin-bottom: 25px;
        }

        .header h1 {
            font-size: 30px;
            color: #1f2937;
            margin-bottom: 5px;
        }

        .header h2 {
            font-size: 18px;
            color: #555;
            font-weight: 500;
        }

        .divider {
            border-top: 2px solid #2c3e50;
            margin: 20px 0;
        }

        .details {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            font-size: 14px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        thead {
            background: #2c3e50;
            color: #fff;
        }

        th {
            padding: 12px;
            text-align: left;
            border: 1px solid #444;
            font-size: 15px;
        }

        td {
            padding: 11px;
            border: 1px solid #ddd;
            font-size: 14px;
        }

        tbody tr:nth-child(even) {
            background: #f8f9fa;
        }

        .footer {
            margin-top: 35px;
            padding-top: 12px;
            border-top: 1px solid #ccc;
            text-align: center;
            font-size: 13px;
            color: #666;
        }

        .footer strong {
            color: #222;
        }
    </style>
</head>

<body>

    <div class="header">
        <h1>📚 Ready2Learn</h1>
        <h2>Attendance Report</h2>
    </div>

    <div class="divider"></div>

    <div class="details">
        <div><strong>Date:</strong> ${document.getElementById("currentDate").textContent}</div>
        <div><strong>Generated:</strong> ${new Date().toLocaleTimeString()}</div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Student Name</th>
                <th style="width:22%;">Attendance</th>
            </tr>
        </thead>

        <tbody>
            ${rows}
        </tbody>
    </table>

    <div class="footer">
        <strong>📚 Ready2Learn</strong><br>
        Monitored by <strong>👨‍🏫 Divakar S</strong><br>
    </div>

</body>
</html>
      `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    }

    function printAbsentList(attendanceState) {
        if (!window.AttendanceSystemValidation.requireCompleteAttendance(attendanceState, window.AttendanceSystemUtils.getSortedStudents, window.AttendanceSystemToast.setStatusMessage)) {
            return;
        }

        const absentStudents = window.AttendanceSystemUtils.getSortedStudents().filter((studentName) => attendanceState[studentName] === "absent");
        const totalStudents = window.AttendanceSystemUtils.getSortedStudents().length;
        const presentCount = window.AttendanceSystemUtils.getSortedStudents().filter((studentName) => attendanceState[studentName] === "present").length;
        const absentCount = absentStudents.length;
        const { dateString, timeString } = window.AttendanceSystemUtils.getCurrentDateTime();
        const printWindow = window.open("", "", "width=900,height=800");

        if (!printWindow) {
            window.AttendanceSystemToast.setStatusMessage("Please allow popups to print the absent list.");
            return;
        }

        printWindow.document.write(`
    <html>
    <head>
        <title>Absent Students Report</title>
        <style>
            @page{ size:A4; margin:15mm; }
            *{ margin:0; padding:0; box-sizing:border-box; }
            body{ font-family: "Segoe UI", Arial, sans-serif; background:#fff; color:#222; font-size:15px; line-height:1.6; }
            .container{ width:100%; }
            .header{ text-align:center; margin-bottom:20px; }
            .header h1{ font-size:30px; letter-spacing:1px; color:#111; }
            .header h2{ font-size:20px; font-weight:500; color:#555; margin-top:6px; }
            .header p{ margin-top:10px; color:#666; font-size:14px; }
            .line{ border-top:2px solid #222; margin:18px 0; }
            .summary{ width:100%; border-collapse:collapse; margin-bottom:25px; }
            .summary td{ border:1px solid #d9d9d9; padding:10px 14px; }
            .summary td:first-child{ font-weight:600; width:40%; background:#f5f5f5; }
            .section-title{ font-size:20px; font-weight:600; margin-bottom:12px; }
            table{ width:100%; border-collapse:collapse; }
            thead{ background:#222; color:white; }
            th{ padding:12px; border:1px solid #444; font-size:15px; }
            td{ padding:11px; border:1px solid #ddd; }
            tbody tr:nth-child(even){ background:#f8f8f8; }
            tbody tr:hover{ background:#efefef; }
            .center{ text-align:center; }
            .footer{ margin-top:35px; border-top:1px solid #999; padding-top:12px; text-align:center; font-size:13px; color:#666; }
            .footer strong{ color:#222; }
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
            <tr><td>Date</td><td>${dateString}</td></tr>
            <tr><td>Time</td><td>${timeString}</td></tr>
            <tr><td>Total Students</td><td>${totalStudents}</td></tr>
            <tr><td>Present</td><td>${presentCount}</td></tr>
            <tr><td>Absent</td><td>${absentCount}</td></tr>
        </table>
        <div class="section-title">Absent Students</div>
        ${absentStudents.length > 0 ? `<table><thead><tr><th width="12%">S.No</th><th>Student Name</th></tr></thead><tbody>${absentStudents.map((student, index) => `<tr><td class="center">${index + 1}</td><td>${student}</td></tr>`).join("")}</tbody></table>` : `<p style="margin-top:20px;font-size:16px;">🎉 No absent students today.</p>`}
        <div class="footer">
            <strong>Ready2Learn</strong><br>
            Monitored by <strong>👨‍🏫 Divakar S</strong><br>
        </div>
    </div>
    </body>
    </html>`);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        window.AttendanceSystemToast.setStatusMessage("Absent student list prepared for printing.");
    }

    window.AttendanceSystemPrint = {
        printAttendanceSheet,
        printAbsentList
    };
})();
