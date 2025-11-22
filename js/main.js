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

    function initFeedback() {
        const form = document.querySelector('.feedback__form');
        const list = document.querySelector('.feedback__list');
        const template = document.getElementById('feedback-template');
        if (!form || !list || !template) return;

        const STORAGE_KEY = 'feedbackItems';

        function readItems() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                return raw ? JSON.parse(raw) : [];
            } catch (e) {
                return [];
            }
        }

        function saveItems(items) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        }

        function showError(message) {
            const error = form.querySelector('.feedback__error');
            if (error) {
                error.textContent = message || '';
            }
        }

        function validateFields(name, comment) {
            if (!name || name.length < 2) return 'Имя должно быть от 2 символов';
            if (!comment || comment.length < 5) return 'Комментарий должен быть от 5 символов';
            return '';
        }

        function toggleEditMode(itemEl, on) {
            const view = itemEl.querySelector('.feedback__item-view');
            const edit = itemEl.querySelector('.feedback__item-edit');
            const editBtn = itemEl.querySelector('.feedback__action--edit');
            const saveBtn = itemEl.querySelector('.feedback__action--save');
            const cancelBtn = itemEl.querySelector('.feedback__action--cancel');
            if (view && edit && editBtn && saveBtn && cancelBtn) {
                view.hidden = on;
                edit.hidden = !on;
                editBtn.hidden = on;
                saveBtn.hidden = !on;
                cancelBtn.hidden = !on;
            }
        }

        function updateView(itemEl, data) {
            const nameEl = itemEl.querySelector('.feedback__item-name');
            const textEl = itemEl.querySelector('.feedback__item-text');
            if (nameEl) nameEl.textContent = data.name;
            if (textEl) textEl.textContent = data.comment;
        }

        function createItemElement(data) {
            const clone = template.content.firstElementChild.cloneNode(true);
            clone.dataset.id = data.id;
            updateView(clone, data);
            const editName = clone.querySelector('.feedback__edit-name');
            const editText = clone.querySelector('.feedback__edit-text');
            if (editName) editName.value = data.name;
            if (editText) editText.value = data.comment;

            const editBtn = clone.querySelector('.feedback__action--edit');
            const saveBtn = clone.querySelector('.feedback__action--save');
            const cancelBtn = clone.querySelector('.feedback__action--cancel');
            const deleteBtn = clone.querySelector('.feedback__action--delete');

            if (editBtn) {
                editBtn.addEventListener('click', () => {
                    toggleEditMode(clone, true);
                });
            }

            if (cancelBtn) {
                cancelBtn.addEventListener('click', () => {
                    if (editName) editName.value = data.name;
                    if (editText) editText.value = data.comment;
                    toggleEditMode(clone, false);
                });
            }

            if (saveBtn) {
                saveBtn.addEventListener('click', () => {
                    const newName = (editName?.value || '').trim();
                    const newComment = (editText?.value || '').trim();
                    const error = validateFields(newName, newComment);
                    if (error) {
                        alert(error);
                        return;
                    }
                    const items = readItems();
                    const target = items.find((item) => item.id === data.id);
                    if (target) {
                        target.name = newName;
                        target.comment = newComment;
                        saveItems(items);
                        data.name = newName;
                        data.comment = newComment;
                        updateView(clone, data);
                        toggleEditMode(clone, false);
                    }
                });
            }

            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => {
                    const items = readItems().filter((item) => item.id !== data.id);
                    saveItems(items);
                    clone.remove();
                });
            }

            return clone;
        }

        function renderItems() {
            list.innerHTML = '';
            const items = readItems();
            items.forEach((item) => {
                list.appendChild(createItemElement(item));
            });
        }

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const formData = new FormData(form);
            const name = (formData.get('name') || '').toString().trim();
            const comment = (formData.get('comment') || '').toString().trim();
            const error = validateFields(name, comment);
            if (error) {
                showError(error);
                return;
            }
            showError('');
            const items = readItems();
            const newItem = { id: Date.now().toString(), name, comment };
            items.push(newItem);
            saveItems(items);
            list.appendChild(createItemElement(newItem));
            form.reset();
        });

        renderItems();
    }

    window.addEventListener('load', function () {
        renderLoadTime();
        markActiveLink();
        initFeedback();
    });
})();
