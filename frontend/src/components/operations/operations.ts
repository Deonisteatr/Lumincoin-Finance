import {HttpUtils} from "../../utils/http-utils";
import {OperationsResponseType, OperationType} from "../../types/operations-response.type";
import {HttpResult} from "../../types/httpResult.type";
import {DeleteResponseType} from "../../types/delete-response.type";

export class Operations {

    private operations: OperationType[];
    private currentPeriod: string;
    private operationIdToDelete: number | null = null;
    readonly recordsElement: HTMLElement | null = null;
    private dateFromElement: HTMLInputElement | null = null;
    private dateToElement: HTMLInputElement | null = null;
    readonly popupElement: HTMLElement | null = null;
    readonly confirmDeleteBtn: HTMLButtonElement | null | undefined;
    readonly cancelDeleteBtn: HTMLButtonElement | null | undefined;

    constructor() {
        this.operations = [];
        this.currentPeriod = 'today';
        this.operationIdToDelete = null;

        this.recordsElement = document.getElementById('records');
        this.dateFromElement = document.getElementById('date-from') as HTMLInputElement;
        this.dateToElement = document.getElementById('date-to') as HTMLInputElement;
        this.popupElement = document.getElementById('popup');
        this.confirmDeleteBtn = document.getElementById('confirm-delete') as HTMLButtonElement;
        this.cancelDeleteBtn = document.getElementById('cancel-delete') as HTMLButtonElement;

        this.initPeriodFilter();
        this.initPopup();

        this.getOperations().then();
    }

    private initPeriodFilter(): void {
        document.querySelectorAll('.btn-period').forEach((btn: Element) => {
            btn.addEventListener('click', (): void => {
                document.querySelectorAll('.btn-period').forEach((b: Element) =>
                    b.classList.remove('active'));
                btn.classList.add('active');

                const period: string | undefined = (btn as HTMLElement).dataset.period;
                if (period) {
                    this.currentPeriod = period;
                    this.getOperations().then();
                }
            });
        });

        // При выборе любой даты активируем «Интервал» и обновляем, если обе даты заполнены
        const onDateChange: ()=>void = (): void => {
            document.querySelectorAll('.btn-period').forEach((b: Element) =>
                b.classList.remove('active'));
            const intervalBtn = document.querySelector('.btn-period[data-period="interval"]');
            intervalBtn?.classList.add('active');

            this.currentPeriod = 'interval';
            const dateFrom: string | undefined =this.dateFromElement?.value;
            const dateTo: string | undefined = this.dateToElement?.value;
            if (dateFrom && dateTo) {
                this.getOperations().then();
            }
        };

        //  Фильтруем при смене дат в режиме "Интервал"
        this.dateFromElement?.addEventListener('change', onDateChange);
        this.dateToElement?.addEventListener('change', onDateChange);
    }

    private initPopup(): void {
        if (this.confirmDeleteBtn) {
            this.confirmDeleteBtn.addEventListener('click', () =>
                this.deleteOperation());
        }
        if (this.cancelDeleteBtn) {
            this.cancelDeleteBtn.addEventListener('click', () =>
                this.hidePopup());
        }
    }

    private async getOperations(): Promise<void> {
        let url: string = '/operations';

        if (this.currentPeriod === 'interval') {
            const dateFrom: string | undefined = this.dateFromElement?.value;
            const dateTo: string | undefined = this.dateToElement?.value;

            if (!dateFrom || !dateTo) {
                // без дат не запрашиваем
                this.operations = [];
                this.renderTable();
                return;
            }
            url += `?period=interval&dateFrom=${dateFrom}&dateTo=${dateTo}`;
        } else if (this.currentPeriod !== 'today') {
            // today = без параметра (бэкенд)
            url += `?period=${this.currentPeriod}`;
        }

        const result: HttpResult<OperationsResponseType> = await HttpUtils.request(url);

        if (result.error || !result.response) {
            alert('Не удалось загрузить операции. Обратитесь в поддержку');
            return;
        }

        this.operations = result.response;
        this.renderTable();
    }

    private renderTable(): void {
        if (this.recordsElement) {
            this.recordsElement.innerHTML = '';
        }

        if (!this.operations.length) {
            if (this.recordsElement) {
                this.recordsElement.innerHTML = `<tr> <td colspan="7" class="text-muted
            py-4">Нет операций за выбранный период</td></tr>`;
            }
            return;
        }
        this.operations.forEach((operation: OperationType, index: number): void => {
            const tr: HTMLTableRowElement = document.createElement('tr');

            const typeClass: "text-success" | "text-danger" = operation.type === 'income' ?
                'text-success' : 'text-danger';
            const typeText: "доход" | "расход" = operation.type === 'income' ?
                'доход' : 'расход';
            const category: string = operation.category || 'Без категории';
            const amount: string = this.formatAmount(operation.amount);
            const date: string = this.formatDate(operation.date);
            const comment: string = operation.comment || '';

            tr.innerHTML = `
            <td data-label="№ операции">${index + 1}</td>
            <td class="${typeClass}" data-label="Тип">${typeText}</td>
            <td data-label="Категория">${category}</td>
            <td data-label="Сумма">${amount}</td>
            <td data-label="Дата">${date}</td>
            <td data-label="Комментарий">${comment}</td>
            <td data-label="">
                <section class="orders-tools d-flex justify-content-end">
                    <button type="button" class="btn btn-link p-0 delete-btn" data-id="${operation.id}" title="Удалить">
                      <svg width="13" height="15" viewBox="0 0 13 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                           <path d="M4 5.5C4.27614 5.5 4.5 5.72386 4.5 6V12C4.5 12.2761 4.27614 12.5 4 12.5C3.72386 12.5 3.5 12.2761 3.5 12V6C3.5 5.72386 3.72386 5.5 4 5.5Z" fill="black"/>
                           <path d="M6.5 5.5C6.77614 5.5 7 5.72386 7 6V12C7 12.2761 6.77614 12.5 6.5 12.5C6.22386 12.5 6 12.2761 6 12V6C6 5.72386 6.22386 5.5 6.5 5.5Z" fill="black"/>
                           <path d="M9.5 6C9.5 5.72386 9.27614 5.5 9 5.5C8.72386 5.5 8.5 5.72386 8.5 6V12C8.5 12.2761 8.72386 12.5 9 12.5C9.27614 12.5 9.5 12.2761 9.5 12V6Z" fill="black"/>
                           <path d="M13 3C13 3.55228 12.5523 4 12 4H11.5V13C11.5 14.1046 10.6046 15 9.5 15H3.5C2.39543 15 1.5 14.1046 1.5 13V4H1C0.447715 4 0 3.55228 0 3V2C0 1.44772 0.447715 1 1 1H4.5C4.5 0.447715 4.94772 0 5.5 0H7.5C8.05229 0 8.5 0.447715 8.5 1H12C12.5523 1 13 1.44772 13 2V3ZM2.61803 4L2.5 4.05902V13C2.5 13.5523 2.94772 14 3.5 14H9.5C10.0523 14 10.5 13.5523 10.5 13V4.05902L10.382 4H2.61803ZM1 3V2H12V3H1Z" fill-rule="evenodd" clip-rule="evenodd" fill="black"/>
                      </svg>
                    </button>
                    <a href="#/operations/edit?id=${operation.id}" title="Редактировать">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12.1465 0.146447C12.3417 -0.0488155 12.6583 -0.0488155 12.8536 0.146447L15.8536 3.14645C16.0488 3.34171 16.0488 3.65829 15.8536 3.85355L5.85357 13.8536C5.80569 13.9014 5.74858 13.9391 5.68571 13.9642L0.68571 15.9642C0.500001 16.0385 0.287892 15.995 0.146461 15.8536C0.00502989 15.7121 -0.0385071 15.5 0.0357762 15.3143L2.03578 10.3143C2.06092 10.2514 2.09858 10.1943 2.14646 10.1464L12.1465 0.146447ZM11.2071 2.5L13.5 4.79289L14.7929 3.5L12.5 1.20711L11.2071 2.5ZM12.7929 5.5L10.5 3.20711L4.00001 9.70711V10H4.50001C4.77616 10 5.00001 10.2239 5.00001 10.5V11H5.50001C5.77616 11 6.00001 11.2239 6.00001 11.5V12H6.29291L12.7929 5.5ZM3.03167 10.6755L2.92614 10.781L1.39754 14.6025L5.21903 13.0739L5.32456 12.9683C5.13496 12.8973 5.00001 12.7144 5.00001 12.5V12H4.50001C4.22387 12 4.00001 11.7761 4.00001 11.5V11H3.50001C3.28561 11 3.10272 10.865 3.03167 10.6755Z" fill="black"/>
                      </svg>
                    </a>
                </section>
            </td>
`;
            // обработчик удаления
            const deleteBtn: HTMLButtonElement | null = tr.querySelector('.delete-btn');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => {
                    this.showPopup(operation.id);
                });
            }
            if (this.recordsElement) {
                this.recordsElement.appendChild(tr);
            }
        });
    }

    private showPopup(id: number): void {
        this.operationIdToDelete = id;
        if (this.popupElement) {
            this.popupElement.classList.remove('d-none');
            this.popupElement.classList.add('d-flex');
        }
    }

    private formatAmount(amount: number): string {
        return Number(amount).toLocaleString('ru-RU') + '$';
    }

    private formatDate(dateStr: string): string {
        // date приходит как "2022-09-11" → "11.09.2022"
        const [y, m, d] = dateStr.split('-');
        return `${d}.${m}.${y}`;
    }

    private hidePopup(): void {
        this.operationIdToDelete = null;
        if (this.popupElement) {
            this.popupElement.classList.remove('d-flex');
            this.popupElement.classList.add('d-none');
        }
    }

    private async deleteOperation(): Promise<void> {
        if (!this.operationIdToDelete) return;

        const result: HttpResult<DeleteResponseType> = await HttpUtils.request(
            `/operations/${this.operationIdToDelete}`,
            'DELETE',
        );
        this.hidePopup();

        if (result.error || !result.response) {
            alert('Не удалось удалить операцию');
            return;
        }

        await this.getOperations();
        window.dispatchEvent(new Event('balance-update'));
    }
}