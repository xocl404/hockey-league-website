(function () {
    const { createApp } = Vue;

    const initLiveNews = () => {
        const root = document.getElementById('live-news-app');
        if (!root) return;

        createApp({
            data() {
                return {
                    posts: [],
                    loading: false,
                    error: '',
                    info: '',
                };
            },
            methods: {
                getUserId() {
                    const ids = [1, 2, 3, 4, 5];
                    return ids[Math.floor(Math.random() * ids.length)];
                },
                async loadPosts() {
                    this.loading = true;
                    this.error = '';
                    this.posts = [];
                    const userId = this.getUserId();
                    this.info = `Фильтр: userId=${userId}`;
                    try {
                        const response = await fetch(`https://jsonplaceholder.typicode.com/posts?userId=${userId}&_limit=5`);
                        if (!response.ok) {
                            if (response.status === 404) throw new Error('Ресурс не найден');
                            throw new Error('Сервер недоступен');
                        }
                        const data = await response.json();
                        if (!data || !data.length) throw new Error('Данные не найдены');
                        this.posts = data;
                    } catch (e) {
                        const isNetwork = e instanceof TypeError;
                        this.error = isNetwork ? 'Проблема с сетью' : e.message || 'Ошибка загрузки';
                    } finally {
                        this.loading = false;
                    }
                },
            },
            mounted() {
                this.loadPosts();
            },
        }).mount(root);
    };

    const initFeedback = () => {
        const root = document.getElementById('feedback');
        if (!root) return;

        const STORAGE_KEY = 'feedbackItems';

        createApp({
            data() {
                return {
                    items: [],
                    name: '',
                    comment: '',
                    error: '',
                    editId: null,
                    editName: '',
                    editComment: '',
                };
            },
            methods: {
                readItems() {
                    try {
                        const raw = localStorage.getItem(STORAGE_KEY);
                        return raw ? JSON.parse(raw) : [];
                    } catch {
                        return [];
                    }
                },
                saveItems() {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
                },
                validate(n, c) {
                    if (!n || n.length < 2) return 'Имя должно быть от 2 символов';
                    if (!c || c.length < 5) return 'Комментарий должен быть от 5 символов';
                    return '';
                },
                addItem() {
                    const err = this.validate(this.name.trim(), this.comment.trim());
                    if (err) {
                        this.error = err;
                        return;
                    }
                    this.error = '';
                    this.items = [
                        ...this.items,
                        {
                            id: Date.now().toString(),
                            name: this.name.trim(),
                            comment: this.comment.trim(),
                        },
                    ];
                    this.saveItems();
                    this.name = '';
                    this.comment = '';
                },
                startEdit(item) {
                    this.editId = item.id;
                    this.editName = item.name;
                    this.editComment = item.comment;
                },
                cancelEdit() {
                    this.editId = null;
                    this.editName = '';
                    this.editComment = '';
                },
                saveEdit(id) {
                    const err = this.validate(this.editName.trim(), this.editComment.trim());
                    if (err) {
                        this.error = err;
                        return;
                    }
                    this.error = '';
                    this.items = this.items.map((item) =>
                        item.id === id
                            ? { ...item, name: this.editName.trim(), comment: this.editComment.trim() }
                            : item
                    );
                    this.saveItems();
                    this.cancelEdit();
                },
                removeItem(id) {
                    this.items = this.items.filter((item) => item.id !== id);
                    this.saveItems();
                    if (this.editId === id) this.cancelEdit();
                },
            },
            mounted() {
                this.items = this.readItems();
            },
        }).mount(root);
    };

    initLiveNews();
    initFeedback();
})();
