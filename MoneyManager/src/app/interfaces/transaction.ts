export interface TransactionItem {
    ID: number;
    type: 'income' | 'expense';
    wallet_id: number;
    category_id: number;
    amount: number;
    transaction_date: string;
    note?: string | null;
}