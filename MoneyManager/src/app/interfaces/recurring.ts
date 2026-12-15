export interface RecurringTransactionItem {
    ID: number;
    wallet_id: number;
    category_id: number;
    type: 'income' | 'expense';
    amount: number;
    note: string | null;
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    start_date: string;
    end_date: string | null;
    next_date: string;
    active: number;
}