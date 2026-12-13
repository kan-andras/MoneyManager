export interface Wallet {
    ID: number;
    user_id: number;
    wallet_name: string;
    description: string | null;
    currency: string;
    opening_balance: number | string;
    created_at: string;
}