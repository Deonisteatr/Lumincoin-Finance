import {HttpUtils} from "../../utils/http-utils";
import {ErrorElementType} from "../../types/error-element.type";
import {HttpResult} from "../../types/httpResult.type";
import {OperationsResponseType, OperationType} from "../../types/operations-response.type";
import {ErrorFieldType} from "../../types/error-field.type";
import {CategoryResponseType, CategoryType} from "../../types/category-response.type";

export class OperationsCreate {

    readonly typeSelect: HTMLSelectElement | null = null;
    readonly categorySelect: HTMLSelectElement | null = null;
    readonly amountInput: HTMLInputElement | null = null;
    readonly dateInput: HTMLInputElement | null = null;
    readonly commentInput: HTMLInputElement | null = null;
    private form: HTMLFormElement | null = null;
    private errorElement: ErrorElementType;

    constructor() {
        this.typeSelect = document.getElementById("type") as HTMLSelectElement;
        this.categorySelect = document.getElementById("category") as HTMLSelectElement;
        this.amountInput = document.getElementById("amount") as HTMLInputElement;
        this.dateInput = document.getElementById("date") as HTMLInputElement;
        this.commentInput = document.getElementById("comment") as HTMLInputElement;
        this.form = document.getElementById("create-form") as HTMLFormElement;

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
        const initialType: string | null = params.get("type");

        if (initialType === 'income' || initialType === 'expense') {
            this.typeSelect.value = initialType;
            this.loadCategories(initialType).then();
        }

        // при смене типа — перезагружаем категории
        this.typeSelect.addEventListener("change", (): void => {
            this.clearError('type');

            const value = this.typeSelect?.value;
            if (value === 'income' || value === 'expense') {
            this.loadCategories(value);
            } else {
                this.loadCategories(null)
            }
        });

        this.categorySelect.addEventListener('change', (): void =>
            this.clearError('category'));
        this.amountInput.addEventListener('input', (): void =>
            this.clearError('amount'));
        this.dateInput.addEventListener('change', (): void =>
            this.clearError('date'));
        this.commentInput.addEventListener('input', (): void =>
            this.clearError('comment'));

        this.form.addEventListener("submit", (e: SubmitEvent): void => {
            e.preventDefault();
            this.createOperation().then();
        });
    }

    private async loadCategories(type: 'income' | 'expense' | null): Promise<void> {
        //  очищаем select
        if (this.categorySelect) {
            this.categorySelect.innerHTML = '<option value="" disabled selected>Категория...</option>';
        }

        if (!type) return;

        const url: "/categories/income" | "/categories/expense" =
            type === 'income'
                ? '/categories/income'
                : '/categories/expense';

        const result: HttpResult<CategoryResponseType> = await HttpUtils.request(url);

        if (result.error || !result.response) {
            alert('Не удалось загрузить категории');
            return;
        }

        result.response.forEach((cat: CategoryType) => {
            const option: HTMLOptionElement = document.createElement("option");
            option.value = cat.id.toString();
            option.textContent = cat.title;
                this.categorySelect?.appendChild(option);
        });
    }

    private showError(field: ErrorFieldType): void {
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

    private clearError(field: ErrorFieldType): void {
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
            this.clearError(key);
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
        const amount = Number(this.amountInput?.value);
        if (this.amountInput) {
            if (!this.amountInput.value || isNaN(amount) || amount <= 0) {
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

    private async createOperation(): Promise<void> {
        if (!this.validate()) return;

        const result: HttpResult<OperationsResponseType> = await HttpUtils.request(
            '/operations',
            'POST',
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
            const msg: string = 'Не удалось создать операцию';
            alert(msg);
            return
        }
        window.dispatchEvent(new Event('balance-update'));
        location.hash = '#/operations';
    }
}