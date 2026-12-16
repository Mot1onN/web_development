export function afterWebStarted(blazor) {
    let currentPage = location.pathname + location.search;

    blazor.addEventListener("enhancednavigationend", () => {
        const nextPage = location.pathname + location.search;
        if (nextPage === currentPage) {
            return;
        }

        currentPage = nextPage;
        if (location.hash) {
            return;
        }

        const heading = document.querySelector("#main-content h1");
        if (heading) {
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
        }
    });
}
