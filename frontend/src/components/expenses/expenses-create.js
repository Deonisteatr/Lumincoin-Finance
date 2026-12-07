import {HttpUtils} from "../../utils/http-utils.js";

export class ExpensesCreate {
    constructor() {
        this.titleInputElement = document.getElementById('category-title');
        this.errorElement = document.getElementById('title-error');
        this.createBtn = document.getElementById('create-btn');

        this.createBtn.addEventListener('click', this.createCategory.bind(this));
    }

    async createCategory() {
        const title = this.titleInputElement.value;

        if (!title) {
            this.errorElement.classList.remove('d-none');
            this.titleInputElement.classList.add('is-invalid');
            return;
        }
        this.errorElement.classList.add('d-none');
        this.titleInputElement.classList.remove('is-invalid');

        const result = await HttpUtils.request(
            '/categories/expense',
            'POST',
            true,
            { title }
        );

        if (result.error || (result.response && result.response.error)) {
            const message = result.response?.message || 'Не удалось создать категорию расхода';
            return alert('message');
        }
        location.hash = '#/expenses';
    }
}