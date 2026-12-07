import {HttpUtils} from "../../utils/http-utils.js";

export class Expenses {
    constructor() {
        this.categoriesExpenses = [];
        this.categoryIdToDelete = null;

        this.popupElement = document.getElementById('popup');
        this.confirmDeleteBtn = this.popupElement.querySelector('.btn-success');
        this.cancelDeleteBtn = document.getElementById('hidden-popup');

        // обработчики попапа
        this.confirmDeleteBtn.addEventListener('click', this.deleteCategory.bind(this));
        this.cancelDeleteBtn.addEventListener('click', this.hidePopup.bind(this));

        this.getExpenses().then();
    }

    // Создаем запрос для получения категорий расходов
    async getExpenses() {
        const result = await HttpUtils.request('/categories/expense');

        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе расходов. Обратитесь в поддержку');
        }
        this.categoriesExpenses = result.response;
        this.showExpensesContent();
    }

    // Отрисовываем расходы на основе полученных данных
    showExpensesContent() {
        const container = document.getElementById('expenses-content');
        container.innerHTML = '';

        this.categoriesExpenses.forEach(category => {
            const categoryElement = document.createElement('section');
            categoryElement.classList.add('page-item');
            categoryElement.dataset.id = category.id;

            const titleElement = document.createElement('h3');
            titleElement.classList.add('page-header');
            titleElement.innerText = category.title;
            categoryElement.appendChild(titleElement);

            const actionsElement = document.createElement('article');
            actionsElement.classList.add('page-item-actions');

            // Редактировать
            const editBtnElement = document.createElement('a');
            editBtnElement.href = '#/expenses/edit?id=' + category.id;
            editBtnElement.classList.add('btn', 'btn-primary', 'btn-sm');
            editBtnElement.innerText = 'Редактировать';
            actionsElement.appendChild(editBtnElement);

            // Удалить
            const deleteBtnElement = document.createElement('button');
            deleteBtnElement.type = 'button';
            deleteBtnElement.classList.add('btn', 'btn-danger', 'btn-sm');
            deleteBtnElement.innerText = 'Удалить';
            deleteBtnElement.addEventListener('click', () => this.showPopup(category.id));
            actionsElement.appendChild(deleteBtnElement);

            categoryElement.appendChild(actionsElement);
            container.appendChild(categoryElement);
        })

        // ===== Карточка «+» =====
        const addCardElement = document.createElement('section');
        addCardElement.classList.add('page-item', 'page-item--add');
        const addLink = document.createElement('a');
        addLink.href = '#/expenses/create';
        addLink.innerText = '+';
        addCardElement.appendChild(addLink);

        container.appendChild(addCardElement);
    }

    showPopup(id) {
        this.categoryIdToDelete = id;
        this.popupElement.classList.remove('d-none');
        this.popupElement.classList.add('d-flex');
    }

    hidePopup() {
        this.categoryIdToDelete = null;
        this.popupElement.classList.remove('d-flex');
        this.popupElement.classList.add('d-none');
    }

    async deleteCategory() {
        if (!this.categoryIdToDelete) return;
        const result = await HttpUtils.request(`/categories/expense/${this.categoryIdToDelete}`,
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