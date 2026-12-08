import {HttpUtils} from "../../utils/http-utils.js";

export class OperationsCreate {
    constructor() {
        this.typeSelect = document.getElementById("type");
        this.categorySelect = document.getElementById("category");
        this.amountInput = document.getElementById("amount");
        this.dateInput = document.getElementById("date");
        this.commentInput = document.getElementById("comment");
        this.form = document.getElementById("create-form");

        this.errorElement = {
            type: document.getElementById("type-error"),
            category: document.getElementById("category-error"),
            amount: document.getElementById("amount-error"),
            date: document.getElementById("date-error"),
            comment: document.getElementById("comment-error"),
        };

        // тип из query: #/operations/create?type=income|expense
        const params = new URLSearchParams(window.location.hash.split('?')[1]
        || '');
        const initialType = params.get("type"); // 'income' | 'expense' | null

        if (initialType === 'income' || initialType === 'expense') {
            this.typeSelect.value = initialType;
            this.loadCategories(initialType).then();
        }

        // при смене типа — перезагружаем категории
        this.typeSelect.addEventListener("change", () => {
            this.clearError('type');
            this.loadCategories(this.typeSelect.value);
        });

        this.categorySelect.addEventListener('change', () =>
            this.clearError('category'));
        this.amountInput.addEventListener('input', () =>
            this.clearError('amount'));
        this.dateInput.addEventListener('change', () =>
            this.clearError('date'));
        this.commentInput.addEventListener('input', () =>
            this.clearError('comment'));

        this.form.addEventListener("submit", (e) => {
            e.preventDefault();
            this.createOperation().then();
        });
    }

    async loadCategories(type) {
        //  очищаем select
        this.categorySelect.innerHTML = '<option value="" disabled selected>Категория...</option>';

        if (!type) return;

        const url = type === 'income'
            ? '/categories/income'
            : '/categories/expense';

        const result = await HttpUtils.request(url);

        if (result.error || !result.response || result.response.error) {
            return alert('Не удалось загрузить категории');
        }

        result.response.forEach(cat => {
            const option = document.createElement("option");
            option.value = cat.id;
            option.textContent = cat.title;
            this.categorySelect.appendChild(option);
        });
    }

    showError(field) {
        this.errorElement[field].classList.remove('d-none');
        const el = this[field + (field === 'type' || field === 'category' ?
        'Select' : 'Input')];

        const map = {
            type: this.typeSelect,
            category: this.categorySelect,
            amount: this.amountInput,
            date: this.dateInput,
            comment: this.commentInput,
        };
        map[field]?.classList.add('is-invalid');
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
        Object.keys(this.errorElement).forEach((key) => this.clearError(key));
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
        if (!this.amountInput.value || isNaN(amount) || amount <= 0) {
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

    async createOperation() {
        if (!this.validate()) return;

        const result = await HttpUtils.request(
            '/operations',
            'POST',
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
            const msg = result.response.message || 'Не удалось создать операцию';
            return alert(msg);
        }
        window.dispatchEvent(new Event('balance-update'));
        location.hash = '#/operations';
    }
}