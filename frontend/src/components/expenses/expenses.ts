import {HttpUtils} from "../../utils/http-utils";
import {HttpResult} from "../../types/httpResult.type";
import {ExpensesResponseType, ExpensesType} from "../../types/expenses-response.type";
import {DeleteResponseType} from "../../types/delete-response.type";

export class Expenses {

    private categoriesExpenses: ExpensesType[];
    private categoryIdToDelete: number | null;
    readonly popupElement: HTMLElement | null = null;
    readonly confirmDeleteBtn: HTMLButtonElement | null | undefined;
    private cancelDeleteBtn: HTMLButtonElement | null | undefined;

    constructor() {
        this.categoriesExpenses = [];
        this.categoryIdToDelete = null;

        this.popupElement = document.getElementById('popup');
        this.confirmDeleteBtn = this.popupElement?.querySelector('.btn-success');
        this.cancelDeleteBtn = document.getElementById('hidden-popup') as HTMLButtonElement;

        // обработчики попапа
        if (this.confirmDeleteBtn) {
            this.confirmDeleteBtn.addEventListener('click', this.deleteCategory.bind(this));
        }
        this.cancelDeleteBtn.addEventListener('click', this.hidePopup.bind(this));

        this.getExpenses().then();
    }

    // Создаем запрос для получения категорий расходов
    private async getExpenses(): Promise<void> {
        const result: HttpResult<ExpensesResponseType> = await
            HttpUtils.request('/categories/expense');

        if (result.error || !result.response) {
            return alert('Возникла ошибка при запросе расходов. Обратитесь в поддержку');
        }
        this.categoriesExpenses = result.response;
        this.showExpensesContent();
    }

    // Отрисовываем расходы на основе полученных данных
    private showExpensesContent(): void {
        const container: HTMLElement | null = document.getElementById('expenses-content');
        if (container) {
            container.innerHTML = '';
        }

        this.categoriesExpenses.forEach((category: ExpensesType): void => {
            const categoryElement: HTMLElement = document.createElement('section');
            categoryElement.classList.add('page-item');
            categoryElement.dataset.id = category.id.toString();

            const titleElement: HTMLHeadingElement = document.createElement('h3');
            titleElement.classList.add('page-header');
            titleElement.innerText = category.title;
            categoryElement.appendChild(titleElement);

            const actionsElement: HTMLElement = document.createElement('article');
            actionsElement.classList.add('page-item-actions');

            // Редактировать
            const editBtnElement: HTMLAnchorElement = document.createElement('a');
            editBtnElement.href = '#/expenses/edit?id=' + category.id;
            editBtnElement.classList.add('btn', 'btn-primary', 'btn-sm');
            editBtnElement.innerText = 'Редактировать';
            actionsElement.appendChild(editBtnElement);

            // Удалить
            const deleteBtnElement: HTMLButtonElement = document.createElement('button');
            deleteBtnElement.type = 'button';
            deleteBtnElement.classList.add('btn', 'btn-danger', 'btn-sm');
            deleteBtnElement.innerText = 'Удалить';
            deleteBtnElement.addEventListener('click', () => this.showPopup(category.id));
            actionsElement.appendChild(deleteBtnElement);

            categoryElement.appendChild(actionsElement);
            if (container) {
                container.appendChild(categoryElement);
            }
        })

        // ===== Карточка «+» =====
        const addCardElement: HTMLElement = document.createElement('section');
        addCardElement.classList.add('page-item', 'page-item--add');
        const addLink = document.createElement('a');
        addLink.href = '#/expenses/create';
        addLink.innerText = '+';
        addCardElement.appendChild(addLink);

        if (container) {
            container.appendChild(addCardElement);
        }
    }

    private showPopup(id: number): void {
        this.categoryIdToDelete = id;
        if (this.popupElement) {
            this.popupElement.classList.remove('d-none');
            this.popupElement.classList.add('d-flex');
        }
    }

    private hidePopup(): void {
        this.categoryIdToDelete = null;
        if (this.popupElement) {
            this.popupElement.classList.remove('d-flex');
            this.popupElement.classList.add('d-none');
        }
    }

    private async deleteCategory(): Promise<void> {
        if (!this.categoryIdToDelete) return;
        const result: HttpResult<DeleteResponseType> = await HttpUtils.request(
            `/categories/expense/${this.categoryIdToDelete}`,
            'DELETE'
        );

        this.hidePopup();

        if (result.error || (result.response && result.response.error)) {
            return alert('Не удалось удалить категорию расхода. Обратитесь в поддержку');
        }

        // перерисовываем список
        await this.getExpenses().then();
    }
}