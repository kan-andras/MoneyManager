import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { User } from '../interfaces/user';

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
    login(table: string, data: object){
      return this.http.post<{ token: string }>(`${this.server}/${table}/login`, data);
    }

    register(table: string, data: object){
      return this.http.post(`${this.server}/${table}/register`, data);
    }

}
