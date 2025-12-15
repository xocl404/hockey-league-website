import { createApp, onMounted, reactive, ref } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js';

const initLiveNews = () => {
    const root = document.getElementById('live-news-app');
    if (!root) return;

    createApp({
        setup() {
            const posts = ref([]);
            const loading = ref(false);
            const error = ref('');
            const info = ref('');
            const API_URL = 'https://jsonplaceholder.typicode.com/posts';
            const ids = [1, 2, 3, 4, 5];

            const getUserId = () => ids[Math.floor(Math.random() * ids.length)];

            const loadPosts = async () => {
                loading.value = true;
                error.value = '';
                posts.value = [];
                info.value = '';
                const userId = getUserId();
                try {
                    const response = await fetch(`${API_URL}?userId=${userId}&_limit=5`);
                    if (!response.ok) {
                        if (response.status === 404) throw new Error('Ресурс не найден');
                        throw new Error('Сервер недоступен');
                    }
                    const data = await response.json();
                    if (!data || !data.length) throw new Error('Данные не найдены');
                    posts.value = data;
                } catch (e) {
                    const isNetwork = e instanceof TypeError;
                    error.value = isNetwork ? 'Проблема с сетью' : e.message || 'Ошибка загрузки';
                } finally {
                    loading.value = false;
                }
            };

            onMounted(loadPosts);

            return { posts, loading, error, info, loadPosts };
        },
    }).mount(root);
};

const initFeedback = () => {
    const root = document.querySelector('#feedback[v-scope]');
    if (!root) return;

    const STORAGE_KEY = 'feedbackItems';

    const readItems = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    };

    const saveItems = (items) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    };

    createApp({
        setup() {
            const items = ref(readItems());
            const name = ref('');
            const comment = ref('');
            const error = ref('');
            const editId = ref(null);
            const editName = ref('');
            const editComment = ref('');

            const validate = (n, c) => {
                if (!n || n.length < 2) return 'Имя должно быть от 2 символов';
                if (!c || c.length < 5) return 'Комментарий должен быть от 5 символов';
                return '';
            };

            const addItem = () => {
                const err = validate(name.value.trim(), comment.value.trim());
                if (err) {
                    error.value = err;
                    return;
                }
                error.value = '';
                const newItem = {
                    id: Date.now().toString(),
                    name: name.value.trim(),
                    comment: comment.value.trim(),
                };
                items.value = [...items.value, newItem];
                saveItems(items.value);
                name.value = '';
                comment.value = '';
            };

            const startEdit = (item) => {
                editId.value = item.id;
                editName.value = item.name;
                editComment.value = item.comment;
            };

            const cancelEdit = () => {
                editId.value = null;
                editName.value = '';
                editComment.value = '';
            };

            const saveEdit = (id) => {
                const err = validate(editName.value.trim(), editComment.value.trim());
                if (err) {
                    error.value = err;
                    return;
                }
                error.value = '';
                items.value = items.value.map((item) =>
                    item.id === id
                        ? { ...item, name: editName.value.trim(), comment: editComment.value.trim() }
                        : item
                );
                saveItems(items.value);
                cancelEdit();
            };

            const removeItem = (id) => {
                items.value = items.value.filter((item) => item.id !== id);
                saveItems(items.value);
                if (editId.value === id) cancelEdit();
            };

            return {
                items,
                name,
                comment,
                error,
                editId,
                editName,
                editComment,
                addItem,
                startEdit,
                cancelEdit,
                saveEdit,
                removeItem,
            };
        },
    }).mount(root);
};

initLiveNews();
initFeedback();
