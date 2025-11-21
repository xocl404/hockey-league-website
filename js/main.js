(function () {
    'use strict';

    function getLoadTimeSeconds() {
        const navEntry = performance.getEntriesByType('navigation')[0];
        if (navEntry) {
            return (navEntry.domComplete - navEntry.startTime) / 1000;
        }
        return performance.now() / 1000;
    }

    function renderLoadTime() {
        const footer = document.querySelector('footer');
        if (!footer) return;
        const info = document.createElement('p');
        info.className = 'footer__load-time';
        const seconds = getLoadTimeSeconds().toFixed(3);
        info.textContent = `Страница загружена за ${seconds} с`;
        footer.appendChild(info);
    }

    function markActiveLink() {
        const currentPath = new URL(window.location.href).pathname.replace(/\/+$/, '') || '/';
        document.querySelectorAll('.header__menu-link').forEach((link) => {
            const linkPath = new URL(link.href, window.location.origin).pathname.replace(/\/+$/, '') || '/';
            if (linkPath === currentPath) {
                link.classList.add('header__menu-link--active');
            }
        });
    }

    window.addEventListener('load', function () {
        renderLoadTime();
        markActiveLink();
    });
})();
