(function () {
    let toastTimer = null;

    function setStatusMessage(message, options = {}) {
        const statusElement = document.getElementById("statusMessage");
        if (statusElement) {
            statusElement.textContent = message;
        }

        showToast(message, options);
    }

    function showToast(message, options = {}) {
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
        }, options.duration || 2600);
    }

    window.AttendanceSystemToast = {
        setStatusMessage,
        showToast
    };
})();
