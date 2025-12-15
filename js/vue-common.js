import { createApp } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js';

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
            const navEntry = performance.getEntriesByType('navigation')[0];
            const seconds = navEntry ? (navEntry.domComplete - navEntry.startTime) / 1000 : performance.now() / 1000;
            this.text = `Страница загружена за ${seconds.toFixed(3)} с`;
        },
        template: `<p class="footer__load-time">{{ text }}</p>`,
    }).mount(root);
};

initNav();
initLoadTime();
