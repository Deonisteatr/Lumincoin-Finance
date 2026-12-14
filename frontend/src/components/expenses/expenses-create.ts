import {HttpUtils} from "../../utils/http-utils";
import {HttpResult} from "../../types/httpResult.type";
import {CreateResponseType} from "../../types/create-response.type";

export class ExpensesCreate {

    readonly titleInputElement: HTMLInputElement | null = null;
    readonly errorElement: HTMLElement | null = null;
    private createBtn: HTMLButtonElement | null = null;

    constructor() {
        this.titleInputElement = document.getElementById('category-title') as HTMLInputElement;
        this.errorElement = document.getElementById('title-error');
        this.createBtn = document.getElementById('create-btn') as HTMLButtonElement;

        this.createBtn.addEventListener('click', this.createCategory.bind(this));
    }

    private async createCategory(): Promise<void> {
        const title = this.titleInputElement?.value;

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

        const result: HttpResult<CreateResponseType> = await HttpUtils.request(
            '/categories/expense',
            'POST',
            true,
            { title }
        );

        if (result.error || !result.response) {
            const message: string =  'Не удалось создать категорию расхода';
            alert('message');
            return;
        }
        location.hash = '#/expenses';
    }
}