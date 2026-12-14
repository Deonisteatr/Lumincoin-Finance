export type OperationType = {
    id: number;
    type: 'income' | 'expense';
    amount: number;
    date: string;
    comment?: string;
    category?: string;
};
export type OperationsResponseType = OperationType[];
//# sourceMappingURL=operations-response.type.d.ts.map