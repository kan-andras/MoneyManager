export interface User {
    ID: number;
    name: string;
    email: string;
    password: string;
    confirm?: string;
    registered_at: string;
}