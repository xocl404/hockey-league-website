(function () {
    const { createApp } = Vue;

    const NAV_LINKS = [
        { href: 'news.html', label: 'Новости' },
        { href: 'table.html', label: 'Таблица' },
        { href: 'teams.html', label: 'Команды' },
        { href: 'players.html', label: 'Игроки' },
        { href: 'stats.html', label: 'Статистика' },
        { href: 'about.html', label: 'О лиге' },
    ];

    const initNav = () => {
        const root = document.getElementById('nav-app');
        if (!root) return;
        createApp({
            data() {
                return { links: NAV_LINKS, currentPath: new URL(window.location.href).pathname.replace(/\/+$/, '') || '/' };
            },
            methods: {
                isActive(href) {
                    const linkPath = new URL(href, window.location.origin).pathname.replace(/\/+$/, '') || '/';
                    return linkPath === this.currentPath;
                },
            },
            template: `
                <ul class="header__menu">
                    <li v-for="link in links" :key="link.href">
                        <a :href="link.href" :class="['header__menu-link', { 'header__menu-link--active': isActive(link.href) }]">
                            {{ link.label }}
                        </a>
                    </li>
                </ul>
            `,
        }).mount(root);
    };

    const initLoadTime = () => {
        const root = document.getElementById('load-time-app');
        if (!root) return;
        createApp({
            data() {
                return { text: '' };
            },
            mounted() {
                const getSeconds = () => {
                    const nav = performance.getEntriesByType('navigation')[0];
                    if (nav) {
                        const t = (nav.domComplete || nav.loadEventEnd || 0) - (nav.startTime || 0);
                        if (t > 0) return t / 1000;
                    }
                    if (performance.timing) {
                        const t = performance.timing;
                        const duration = (t.loadEventEnd || t.domComplete || 0) - t.navigationStart;
                        if (duration > 0) return duration / 1000;
                    }
                    const now = performance.now ? performance.now() / 1000 : 0;
                    if (now > 0) return now;
                    return 0;
                };
                const seconds = getSeconds();
                this.text = `Страница загружена за ${seconds.toFixed(3)} с`;
            },
            template: `<p class="footer__load-time">{{ text }}</p>`,
        }).mount(root);
    };

    document.addEventListener('DOMContentLoaded', () => {
        initNav();
        initLoadTime();
    });
})();
