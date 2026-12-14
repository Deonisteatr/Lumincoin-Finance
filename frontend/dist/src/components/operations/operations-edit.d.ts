export declare class OperationsEdit {
    readonly typeSelect: HTMLSelectElement | null;
    readonly categorySelect: HTMLSelectElement | null;
    readonly amountInput: HTMLInputElement | null;
    readonly dateInput: HTMLInputElement | null;
    readonly commentInput: HTMLInputElement | null;
    private form;
    private errorElement;
    readonly operationId: number | null;
    constructor();
    private loadOperation;
    private loadCategories;
    private showError;
    private clearError;
    private clearAllErrors;
    private validate;
    private updateOperation;
}
//# sourceMappingURL=operations-edit.d.ts.map