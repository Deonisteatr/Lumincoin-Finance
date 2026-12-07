import {HttpUtils} from "../../utils/http-utils.js";

export class ExpensesEdit {
    constructor() {
        this.titleInputElement = document.getElementById('category-title');
        this.errorElement = document.getElementById('title-error');
        this.saveBtn = document.getElementById('save-btn');

        // достаём id из hash: #/expenses/edit?id=5
        const params = new URLSearchParams(window.location.hash
            .split('?')[1]);
        this.categoryId = params.get('id');
        if (!this.categoryId) {
            alert('Не указан id категории');
            location.hash = '#/expenses';
            return;
        }

        this.saveBtn.addEventListener('click', this.updateCategory.bind(this));
        this.loadCategory().then();
    }

    async loadCategory() {
        const result = await HttpUtils.request('/categories/expense/' + this.categoryId);

        if (result.error || !result.response || (result.response && result.response.error)) {
            alert('Не удалось загрузить категорию');
            location.hash = '#/expenses';
            return;
        }
        this.titleInputElement.value = result.response.title;
    }

    async updateCategory() {
        const title = this.titleInputElement.value.trim();

        // валидация
        if (!title) {
            this.errorElement.classList.remove('d-none');
            this.titleInputElement.classList.add('is-invalid');
            return;
        }
        this.errorElement.classList.add('d-none');
        this.titleInputElement.classList.remove('is-invalid');

        const result = await HttpUtils.request(`/categories/expense/${this.categoryId}`,
            'PUT', true, { title });

        if (result.error || (result.response && result.response.error)) {
            return alert('Не удалось сохранить изменения');
        }
        location.hash = '#/expenses';
    }
}