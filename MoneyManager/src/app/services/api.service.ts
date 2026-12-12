import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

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
    
    selectAll(table: string) {
      return this.http.get<any[]>(`${this.server}/${table}`, this.tokenHeader());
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
  }
