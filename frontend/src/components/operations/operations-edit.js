import {HttpUtils} from "../../utils/http-utils.js";

export class OperationsEdit {
    constructor() {
        this.typeSelect = document.getElementById('type');
        this.categorySelect = document.getElementById('category');
        this.amountInput = document.getElementById('amount');
        this.dateInput = document.getElementById('date');
        this.commentInput = document.getElementById('comment');
        this.form = document.getElementById('edit-form');

        this.errorElement = {
            type: document.getElementById('type-error'),
            category: document.getElementById('category-error'),
            amount: document.getElementById('amount-error'),
            date: document.getElementById('date-error'),
            comment: document.getElementById('comment-error'),
        };

        // id из hash: #/operations/edit?id=5
        const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
        this.operationId = params.get('id');

        if (!this.operationId) {
            alert('Не указан id операции');
            location.hash = '#/operations';
            return;
        }

        this.categorySelect.addEventListener('change', () => this.clearError('category'));
        this.amountInput.addEventListener('change', () => this.clearError('amount'));
        this.dateInput.addEventListener('change', () => this.clearError('date'));
        this.commentInput.addEventListener('change', () => this.clearError('comment'));

        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateOperation().then();
        });

        this.loadOperation().then();
    }

    async loadOperation() {
        const result = await HttpUtils.request('/operations/' + this.operationId);

        if (result.error || !result.response || result.response.error) {
            alert('Не удалось загрузить операцию');
            location.hash = '#/operations';
            return;
        }

        const op = result.response;

        // тип — ставим и оставляем disabled
        this.typeSelect.value = op.type;
        // сумма, дата, комментарий
        this.amountInput.value = op.amount;
        this.dateInput.value = op.date; // YYYY-MM-DD
        this.commentInput.value = op.comment || '';

        // категории + выбор текущей (бэкенд отдаёт title, не id)
        await this.loadCategories(op.type, op.category);
    }

    async loadCategories(type, selectedTitle = null) {
        this.categorySelect.innerHTML =
            '<option value="" disabled selected>Категория...</option>';
        if (!type) return;

        const url = type === 'income'
            ? '/categories/income'
            : '/categories/expense';

        const result = await HttpUtils.request(url);
        if (result.error || !result.response || result.response.error) {
            return alert('Не удалось загрузить категории');
        }

        result.response.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.title;

            // выбираем по названию (API не отдаёт category_id)
            if (selectedTitle && cat.title === selectedTitle) {
                option.selected = true;
            }

            this.categorySelect.appendChild(option);
        });

        // если категория была удалена — «Без категории»
        if (selectedTitle && !this.categorySelect.value) {
            const emptyOption = document.createElement('option');
            emptyOption.value = '';
            emptyOption.textContent = 'Без категории';
            emptyOption.selected = true;
            emptyOption.disabled = true;
            this.categorySelect.insertBefore(emptyOption,
                this.categorySelect.firstChild);
        }
    }

    showError(field) {
        this.errorElement[field].classList.remove('d-none');
        const map = {
            type: this.typeSelect,
            category: this.categorySelect,
            amount: this.amountInput,
            date: this.dateInput,
            comment: this.commentInput,
        };
        map[field].classList.add('is-invalid');
    }

    clearError(field) {
        this.errorElement[field].classList.add('d-none');
        const map = {
            type: this.typeSelect,
            category: this.categorySelect,
            amount: this.amountInput,
            date: this.dateInput,
            comment: this.commentInput,
        };
        map[field].classList.remove('is-invalid');
    }

    clearAllErrors() {
        Object.keys(this.errorElement).forEach(key => this.clearError(key));
    }

    validate() {
        this.clearAllErrors();
        let isValid = true;

        if (!this.typeSelect.value) {
            this.showError('type');
            isValid = false;
        }
        if (!this.categorySelect.value) {
            this.showError('category');
            isValid = false;
        }
        const amount = Number(this.amountInput.value);
        if (!this.amountInput.value || isNaN(amount) || amount < 0) {
            this.showError('amount');
            isValid = false;
        }
        if (!this.dateInput.value) {
            this.showError('date');
            isValid = false;
        }
        if (!this.commentInput.value.trim()) {
            this.showError('comment');
            isValid = false;
        }
        return isValid;
    }

    async updateOperation() {
        if (!this.validate()) return;

        const result = await HttpUtils.request(
            '/operations/' + this.operationId,
            'PUT',
            true,
            {
                type: this.typeSelect.value,
                category_id: Number(this.categorySelect.value),
                amount: Number(this.amountInput.value),
                date: this.dateInput.value,
                comment: this.commentInput.value.trim(),
            }
        );
        if (result.error || (result.response && result.response.error)) {
            const msg = result.response?.message || 'Не удалось сохранить изменения';
            return alert(msg);
        }
        window.dispatchEvent(new Event('balance-update'));
        location.hash = '#/operations';
    }
}