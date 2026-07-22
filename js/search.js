(function () {
    function bindSearch(render) {
        const searchInput = document.getElementById("searchInput");
        const debouncedRender = window.AttendanceSystemUtils.debounce(() => render(), 120);

        searchInput.addEventListener("input", debouncedRender);
    }

    window.AttendanceSystemSearch = {
        bindSearch
    };
})();
