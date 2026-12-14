import {HttpUtils} from "../../utils/http-utils";
import {ErrorElementType} from "../../types/error-element.type";
import {HttpResult} from "../../types/httpResult.type";
import {OperationType} from "../../types/operations-response.type";
import {IncomesResponseType, IncomesType} from "../../types/incomes-response.type";
import {ErrorFieldType} from "../../types/error-field.type";
import {UpdateOperationType} from "../../types/update-operation.type";

export class OperationsEdit {

    readonly typeSelect: HTMLSelectElement | null = null;
    readonly categorySelect: HTMLSelectElement | null = null;
    readonly amountInput: HTMLInputElement | null = null;
    readonly dateInput: HTMLInputElement | null = null;
    readonly commentInput: HTMLInputElement | null = null;
    private form: HTMLFormElement | null = null;
    private errorElement: ErrorElementType;
    readonly operationId: number | null = null;

    constructor() {
        this.typeSelect = document.getElementById('type') as HTMLSelectElement;
        this.categorySelect = document.getElementById('category') as HTMLSelectElement;
        this.amountInput = document.getElementById('amount') as HTMLInputElement;
        this.dateInput = document.getElementById('date') as HTMLInputElement;
        this.commentInput = document.getElementById('comment') as HTMLInputElement;
        this.form = document.getElementById('edit-form') as HTMLFormElement;

        this.errorElement = {
            type: document.getElementById('type-error'),
            category: document.getElementById('category-error'),
            amount: document.getElementById('amount-error'),
            date: document.getElementById('date-error'),
            comment: document.getElementById('comment-error'),
        };

        // id из hash: #/operations/edit?id=5
        const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
        const idFromUrl: string | null = params.get('id');
        this.operationId = idFromUrl ? Number(idFromUrl) : null;

        if (!this.operationId) {
            alert('Не указан id операции');
            location.hash = '#/operations';
            return;
        }

        this.categorySelect.addEventListener('change', () => this.clearError('category'));
        this.amountInput.addEventListener('change', () => this.clearError('amount'));
        this.dateInput.addEventListener('change', () => this.clearError('date'));
        this.commentInput.addEventListener('change', () => this.clearError('comment'));

        this.form.addEventListener('submit', (e: SubmitEvent): void => {
            e.preventDefault();
            this.updateOperation().then();
        });

        this.loadOperation().then();
    }

    private async loadOperation(): Promise<void> {
        const result: HttpResult<OperationType> = await HttpUtils.request('/operations/' + this.operationId);

        if (result.error || !result.response) {
            alert('Не удалось загрузить операцию');
            location.hash = '#/operations';
            return;
        }

        const op: OperationType = result.response;

        // тип — ставим и оставляем disabled
        if (this.typeSelect) {
            this.typeSelect.value = op.type;
        }
        // сумма, дата, комментарий
        if (this.amountInput) {
            this.amountInput.value = op.amount.toString();
        }
        if (this.dateInput) {
            this.dateInput.value = op.date; // YYYY-MM-DD
        }
        if (this.commentInput) {
            this.commentInput.value = op.comment || '';
        }

        // категории + выбор текущей (бэкенд отдаёт title, не id)
        await this.loadCategories(op.type, op.category);
    }

    private async loadCategories(
        type: string,
        selectedTitle: string | null = null,
    ): Promise<void> {
        if (this.categorySelect) {
            this.categorySelect.innerHTML =
                '<option value="" disabled selected>Категория...</option>';
        }
        if (!type) return;

        const url: "/categories/income" | "/categories/expense" = type === 'income'
            ? '/categories/income'
            : '/categories/expense';

        const result: HttpResult<IncomesResponseType> = await HttpUtils.request(url);
        if (result.error || !result.response) {
            return alert('Не удалось загрузить категории');
        }

        result.response.forEach((cat: { id: number; title: string }): void => {
            const option: HTMLOptionElement = document.createElement('option');
            option.value = cat.id.toString();
            option.textContent = cat.title;

            // выбираем по названию (API не отдаёт category_id)
            if (selectedTitle && cat.title === selectedTitle) {
                option.selected = true;
            }

            this.categorySelect?.appendChild(option);
        });

        // если категория была удалена — «Без категории»
        if (selectedTitle && this.categorySelect && !this.categorySelect.value) {
            const emptyOption = document.createElement('option');
            emptyOption.value = '';
            emptyOption.textContent = 'Без категории';
            emptyOption.selected = true;
            emptyOption.disabled = true;
            this.categorySelect.insertBefore(emptyOption,
                this.categorySelect.firstChild);
        }
    }

    private showError(field: ErrorFieldType) {
        this.errorElement[field]?.classList.remove('d-none');
        const map: Record<ErrorFieldType, HTMLElement | null> = {
            type: this.typeSelect,
            category: this.categorySelect,
            amount: this.amountInput,
            date: this.dateInput,
            comment: this.commentInput,
        };
        map[field]?.classList.add('is-invalid');
    }

    private clearError(field: ErrorFieldType) {
        this.errorElement[field]?.classList.add('d-none');
        const map: Record<ErrorFieldType, HTMLElement | null> = {
            type: this.typeSelect,
            category: this.categorySelect,
            amount: this.amountInput,
            date: this.dateInput,
            comment: this.commentInput,
        };
        map[field]?.classList.remove('is-invalid');
    }

    private clearAllErrors(): void {
        (Object.keys(this.errorElement) as ErrorFieldType[]).forEach((key: ErrorFieldType): void => {
            this.clearError(key)
        });
    }

    private validate(): boolean {
        this.clearAllErrors();
        let isValid: boolean = true;

        if (this.typeSelect) {
            if (!this.typeSelect.value) {
                this.showError('type');
                isValid = false;
            }
        }
        if (this.categorySelect) {
            if (!this.categorySelect.value) {
                this.showError('category');
                isValid = false;
            }
        }
        const amount: number = Number(this.amountInput?.value);
        if (this.amountInput) {
            if (!this.amountInput.value || isNaN(amount) || amount < 0) {
                this.showError('amount');
                isValid = false;
            }
        }
        if (this.dateInput) {
            if (!this.dateInput.value) {
                this.showError('date');
                isValid = false;
            }
        }
        if (this.commentInput) {
            if (!this.commentInput.value.trim()) {
                this.showError('comment');
                isValid = false;
            }
        }
        return isValid;
    }

    private async updateOperation(): Promise<void> {
        if (!this.validate()) return;

        const result: HttpResult<UpdateOperationType> = await HttpUtils.request(
            '/operations/' + this.operationId,
            'PUT',
            true,
            {
                type: this.typeSelect?.value,
                category_id: Number(this.categorySelect?.value),
                amount: Number(this.amountInput?.value),
                date: this.dateInput?.value,
                comment: this.commentInput?.value.trim(),
            }
        );
        if (result.error || !result.response) {
            const msg: string = 'Не удалось сохранить изменения';
            alert(msg);
            return
        }
        window.dispatchEvent(new Event('balance-update'));
        location.hash = '#/operations';
    }
}