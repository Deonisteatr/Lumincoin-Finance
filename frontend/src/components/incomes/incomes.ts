import {HttpUtils} from "../../utils/http-utils";
import {IncomesResponseType, IncomesType} from "../../types/incomes-response.type";
import {HttpResult} from "../../types/httpResult.type";
import {DeleteResponseType} from "../../types/delete-response.type";

export class Incomes {

    private categoriesIncomes: IncomesType[];
    private categoryIdToDelete: number | null;
    readonly popupElement: HTMLElement | null = null;
    private confirmDeleteBtn: HTMLButtonElement | null | undefined;
    private cancelDeleteBtn: HTMLButtonElement | null | undefined;

    constructor() {
        this.categoriesIncomes = [];
        this.categoryIdToDelete = null;

        this.popupElement = document.getElementById('popup');
        this.confirmDeleteBtn = this.popupElement?.querySelector('.btn-success') as HTMLButtonElement;
        this.cancelDeleteBtn = document.getElementById('hidden-popup') as HTMLButtonElement;

        // обработчики попапа
        this.confirmDeleteBtn.addEventListener('click', this.deleteCategory.bind(this));
        this.cancelDeleteBtn.addEventListener('click', this.hidePopup.bind(this));

        this.getIncomes().then();
    }

    // Создаем запрос для получения данных
    private async getIncomes(): Promise<void> {
        const result: HttpResult<IncomesResponseType> = await HttpUtils.request('/categories/income');

        if (result.error || !result.response) {
            alert('Возникла ошибка при запросе доходов. Обратитесь в поддержку');
            return;
        }
        this.categoriesIncomes = result.response;
        this.showIncomesContent();
    }

    // Отрисовываем блок страницы на основе полученных данных
    private showIncomesContent(): void {
        const container: HTMLElement | null = document.getElementById('incomes-content');
        if (container) {
            container.innerHTML = '';
        }

        this.categoriesIncomes.forEach((category: IncomesType): void => {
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
            editBtnElement.href = '#/incomes/edit?id=' + category.id;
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
        addLink.href = '#/incomes/create';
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

    hidePopup() {
        this.categoryIdToDelete = null;
        if (this.popupElement) {
            this.popupElement.classList.remove('d-flex');
            this.popupElement.classList.add('d-none');
        }
    }

    private async deleteCategory(): Promise<void> {
        if (!this.categoryIdToDelete) return;
        const result: HttpResult<DeleteResponseType> = await HttpUtils.request(`/categories/income/${this.categoryIdToDelete}`,
            'DELETE'
        );

        this.hidePopup();

        if (result.error || (result.response && result.response.error)) {
            alert('Не удалось удалить категорию. Обратитесь в поддержку');
            return
        }

        // перерисовываем список
        await this.getIncomes();
    }
}