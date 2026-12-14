import {HttpUtils} from "../../utils/http-utils";
import {HttpResult} from "../../types/httpResult.type";
import {CategoryResponseType, CategoryType} from "../../types/category-response.type";

export class ExpensesEdit {

    readonly titleInputElement: HTMLInputElement | null = null;
    readonly errorElement: HTMLElement | null = null;
    private saveBtn: HTMLButtonElement | null = null;
    readonly categoryId: number | null = null;

    constructor() {
        this.titleInputElement = document.getElementById('category-title') as HTMLInputElement;
        this.errorElement = document.getElementById('title-error');
        this.saveBtn = document.getElementById('save-btn') as HTMLButtonElement;

        // достаём id из hash: #/expenses/edit?id=5
        const params = new URLSearchParams(window.location.hash
            .split('?')[1] || '');
        const idFromUrl: string | null = params.get('id');
        this.categoryId = idFromUrl ? Number(idFromUrl) : null;
        if (!this.categoryId) {
            alert('Не указан id категории');
            location.hash = '#/expenses';
            return;
        }

        this.saveBtn.addEventListener('click', this.updateCategory.bind(this));
        this.loadCategory().then();
    }

    private async loadCategory(): Promise<void> {
        const result: HttpResult<CategoryType> = await HttpUtils.request('/categories/expense/' + this.categoryId);

        if (result.error || !result.response) {
            alert('Не удалось загрузить категорию');
            location.hash = '#/expenses';
            return;
        }
        if (this.titleInputElement) {
            this.titleInputElement.value = result.response.title;
        }
    }

    private async updateCategory(): Promise<void> {
        const title: string | undefined = this.titleInputElement?.value.trim();

        // валидация
        if (!title) {
            if (this.errorElement) {
                this.errorElement.classList.remove('d-none');
            }
            if (this.titleInputElement) {
                this.titleInputElement.classList.add('is-invalid');
            }
            return;
        }
        if (this.errorElement) {
            this.errorElement.classList.add('d-none');
        }
        if (this.titleInputElement) {
            this.titleInputElement.classList.remove('is-invalid');
        }

        const result: HttpResult<CategoryResponseType> = await HttpUtils.request(`/categories/expense/${this.categoryId}`,
            'PUT', true, {title});

        if (result.error || !result.response) {
            alert('Не удалось сохранить изменения');
            return;
        }
        location.hash = '#/expenses';
    }
}