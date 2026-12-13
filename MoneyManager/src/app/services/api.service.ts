import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Wallet } from '../interfaces/wallets';
import { Transfer } from '../interfaces/transfer';

@Injectable({
  providedIn: 'root',
})

export class ApiService {
    constructor(private http: HttpClient) {}

    private server:string = environment.serverUrl;
    private tokenName:string = environment.tokenName;

    tokenHeader(){
      return {
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem(this.tokenName)}`
        }
      };
    }

    //Login and Register
    login(data: { email: string; password: string }){
      return this.http.post<{ token: string }>(`${this.server}/auth/login`, data);
    }

    register(data: { name: string; email: string; password: string; confirm_password: string }){
      return this.http.post<unknown>(`${this.server}/auth/register`, data);
    }
    
    selectAll<T = any>(table: string) {
      return this.http.get<T[]>(`${this.server}/${table}`, this.tokenHeader());
    }

    selectOne(table: string, id: string) {
      return this.http.get<any>(`${this.server}/${table}/${id}`, this.tokenHeader());
    }

    insert(table: string, data: any) {
      return this.http.post(`${this.server}/${table}`, data, this.tokenHeader());
    }

    update(table: string, id: string, data: any) {
      return this.http.patch(`${this.server}/${table}/${id}`, data, this.tokenHeader());
    }

    delete(table: string, id: string) {
      return this.http.delete(`${this.server}/${table}/${id}`, this.tokenHeader());
    }

    changeProfile(id: number, data: { name: string; email: string }) {
      return this.http.patch<{ message: string; token: string }>(
        `${this.server}/auth/user/change-profile/${id}`,
        data,
        this.tokenHeader()
      );
    }

    changePassword(id: number, data: { old_password: string; new_password: string; confirm_new_password: string }) {
      return this.http.patch<{ message: string }>(
        `${this.server}/auth/user/change-password/${id}`,
        data,
        this.tokenHeader()
      );
    }

    getDashboard() {
      return this.http.get<{
        wallets: { ID: number; wallet_name: string; currency: string; opening_balance: number | string }[];
        monthly: { month: string; type: 'income' | 'expense'; total: number | string }[];
        recentTransactions: {
          ID: number;
          transaction_date: string;
          type: 'income' | 'expense';
          amount: number | string;
          note: string | null;
          category_name: string;
          wallet_name: string;
        }[];
      }>(`${this.server}/statistics/dashboard`, this.tokenHeader());
    }

    getUserWallets(userId: number) {
      return this.http.get<Wallet[]>(
        `${this.server}/wallets/user/${userId}`,
        this.tokenHeader()
      );
    }

    getAllTransfers(userId: number){
      return this.http.get<Transfer[]>(`${this.server}/transfers/user/${userId}`, this.tokenHeader());
    }

}
