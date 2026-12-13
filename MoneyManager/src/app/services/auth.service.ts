import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})

export class AuthService {

    private tokenName =  environment.tokenName;

    private isLoggedIn = new BehaviorSubject<boolean>(this.hasToken());
    isloggedIn$ = this.isLoggedIn.asObservable();

    hasToken(): boolean {
       const session = sessionStorage.getItem(this.tokenName);

       if(session) return true;
       const local = localStorage.getItem(this.tokenName);

       if(local){
            sessionStorage.setItem(this.tokenName, local);
            return true;
       }
       return false;
    }

    login(token: string){
        sessionStorage.setItem(this.tokenName, token);
        localStorage.removeItem(this.tokenName);
        this.isLoggedIn.next(true);
    }

    logout(){
        sessionStorage.removeItem(this.tokenName);
        localStorage.removeItem(this.tokenName);
        this.isLoggedIn.next(false);
    }

    refreshToken(token: string){
        sessionStorage.setItem(this.tokenName, token);
        if (localStorage.getItem(this.tokenName)) {
            localStorage.setItem(this.tokenName, token);
        }
        this.isLoggedIn.next(true);
    }

    storeUser(token: string){
        localStorage.setItem(this.tokenName, token);
    }

    getUserId(): number | null {
        const user = this.loggedUser();
        const userId = Number(user?.id ?? user?.ID);
        return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
    }

    loggedUser(){
    const token = sessionStorage.getItem(this.tokenName) || localStorage.getItem(this.tokenName);
     if (token) {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decodedData = atob(base64);
      const jsonPayload = new TextDecoder('utf-8').decode(
      new Uint8Array(decodedData.split('').map(char => char.charCodeAt(0)))
      );
 
      return JSON.parse(jsonPayload);
    }
    return null;
  }
}
