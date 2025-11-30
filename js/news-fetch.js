(function () {
    const API_URL = 'https://jsonplaceholder.typicode.com/posts';
    const list = document.querySelector('.live-news__list');
    const loader = document.querySelector('.live-news__loader');
    const errorEl = document.querySelector('.live-news__error');
    const infoEl = document.querySelector('.live-news__info');
    const reloadBtn = document.querySelector('.live-news__reload');
    const template = document.getElementById('live-news-item');

    if (!list || !loader || !errorEl || !infoEl || !reloadBtn || !template) {
        return;
    }

    function setLoading(isLoading) {
        loader.hidden = !isLoading;
        reloadBtn.disabled = isLoading;
    }

    function showError(message) {
        errorEl.textContent = message || '';
    }

    function setInfo(message) {
        infoEl.textContent = message || '';
    }

    function getRandomUserId() {
        const ids = [1, 2, 3, 4, 5];
        return ids[Math.floor(Math.random() * ids.length)];
    }

    function createItem(post) {
        const clone = template.content.firstElementChild.cloneNode(true);
        const title = clone.querySelector('.live-news__item-title');
        const body = clone.querySelector('.live-news__item-body');
        if (title) title.textContent = post.title;
        if (body) body.textContent = post.body;
        return clone;
    }

    async function loadPosts() {
        setLoading(true);
        showError('');
        list.innerHTML = '';
        const userId = getRandomUserId();
        setInfo('');
        try {
            const response = await fetch(`${API_URL}?userId=${userId}&_limit=5`);
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Ресурс не найден (404)');
                }
                throw new Error('Сервер недоступен');
            }
            const posts = await response.json();
            if (!posts || posts.length === 0) {
                throw new Error('Данные не найдены');
            }
            posts.forEach((post) => {
                list.appendChild(createItem(post));
            });
        } catch (error) {
            const isNetwork = error instanceof TypeError;
            showError(isNetwork ? 'Проблема с сетью' : error.message || 'Ошибка загрузки');
        } finally {
            setLoading(false);
        }
    }

    reloadBtn.addEventListener('click', loadPosts);
    loadPosts();
})();
