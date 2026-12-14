export declare class Operations {
    private operations;
    private currentPeriod;
    private operationIdToDelete;
    readonly recordsElement: HTMLElement | null;
    private dateFromElement;
    private dateToElement;
    readonly popupElement: HTMLElement | null;
    readonly confirmDeleteBtn: HTMLButtonElement | null | undefined;
    readonly cancelDeleteBtn: HTMLButtonElement | null | undefined;
    constructor();
    private initPeriodFilter;
    private initPopup;
    private getOperations;
    private renderTable;
    private showPopup;
    private formatAmount;
    private formatDate;
    private hidePopup;
    private deleteOperation;
}
//# sourceMappingURL=operations.d.ts.map