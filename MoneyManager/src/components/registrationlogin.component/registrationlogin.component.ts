import { AfterViewInit, Component, ElementRef, OnDestroy } from '@angular/core';
import { MessageService } from '../../app/services/message';
import { Router } from '@angular/router';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { User } from '../../app/interfaces/user';
import { FormsModule } from '@angular/forms';
import { TimeoutError, timeout } from 'rxjs';

declare global {
  interface Window {
    initializeRegistrationLogin(root: HTMLElement): () => void;
  }
}

@Component({
  imports: [FormsModule],
  selector: 'app-registrationlogin.component',
  styleUrl: './registrationlogin.component.scss',
  templateUrl: './registrationlogin.component.html',
})
export class RegistrationloginComponent implements AfterViewInit, OnDestroy {
  private cleanupAuthToggle?: () => void;
  loginSubmitted = false;
  registerSubmitted = false;
  isLoggingIn = false;

  existuser: User = {
    ID: 0,
    name: '',
    email: '',
    password: '',
    confirm: '',
    registered_at: '',
  };

  user: User = {
    ID: 0,
    name: '',
    email: '',
    password: '',
    confirm: '',
    registered_at: '',
  };

  constructor(
    private messageService: MessageService,
    private ApiService: ApiService,
    private router: Router,
    private authService: AuthService,
    private elementRef: ElementRef<HTMLElement>
  ){}

  ngAfterViewInit() {
    const root = this.elementRef.nativeElement.querySelector<HTMLElement>('#auth');
    if (!root) {
      throw new Error('A regisztráción található auth page nem elérhető!.');
    }
    this.cleanupAuthToggle = window.initializeRegistrationLogin(root);
  }

  ngOnDestroy() {
    this.cleanupAuthToggle?.();
  }

  login(){
    this.loginSubmitted = true;
    const email = this.existuser.email.trim();
    const password = this.existuser.password;

    if (!email || !password) {
      this.messageService.show('error', 'Hiányzó adat', 'Add meg az e-mail-címedet és a jelszavadat.', 'bi-exclamation-circle');
      return;
    }

    if (this.isLoggingIn) {
      return;
    }

    this.isLoggingIn = true;
    this.ApiService.login({ email, password }).pipe(
      timeout({ first: 15000 })
    ).subscribe({
      next: (response) => {
        this.isLoggingIn = false;
        this.messageService.show('success', 'Sikeres bejelentkezés', 'A bejelentkezés sikeresen megtörtént.', 'bi-check-circle');
        // redirect to profile or home page after successful login
        this.authService.login(response.token); // Assuming you have a method to set the logged-in state
        this.router.navigate(['profile']);
      },
      error: (error) => {
        this.isLoggingIn = false;
        if (error instanceof TimeoutError) {
          this.messageService.show('error', 'A szerver nem válaszol', 'A MoneyManagerAPI 15 másodpercen belül nem válaszolt. Ellenőrizd, hogy fut-e a backend.', 'bi-exclamation-circle');
          return;
        }
        const detail = error.error?.error;
        this.messageService.show('error', 'Hiba a bejelentkezés során', detail || 'A bejelentkezés sikertelen volt. Kérlek próbáld újra.', 'bi-exclamation-circle');
      }
    });
  }

  register() {
    this.registerSubmitted = true;
    if (!this.user.name || !this.user.email || !this.user.password || !this.user.confirm) {
      this.messageService.show('error', 'Hiányzó adat', 'Tölts ki minden mezőt.', 'bi-exclamation-circle');
      return;
    }

    if (this.user.password !== this.user.confirm) {
      this.messageService.show('error', 'Hibás jelszó', 'A két jelszó nem egyezik.', 'bi-exclamation-circle');
      return;
    }

    this.ApiService.register({
      name: this.user.name,
      email: this.user.email.trim(),
      password: this.user.password,
      confirm_password: this.user.confirm || '',
    }).subscribe({
      next: () => {
        this.messageService.show('success', 'Sikeres regisztráció', 'A regisztráció sikeresen megtörtént.', 'bi-check-circle');
        this.existuser.email = this.user.email.trim();
        this.user = { ID: 0, name: '', email: '', password: '', confirm: '', registered_at: 'user' };
        this.elementRef.nativeElement
          .querySelector<HTMLButtonElement>('.auth-seg [data-auth-switch="login"]')
          ?.click();
      },
      error: (error) => {
        const detail = error.error?.error;
        this.messageService.show('error', 'Hiba a regisztráció során', detail || 'A regisztráció sikertelen volt. Kérlek próbáld újra.', 'bi-exclamation-circle');
      }
    });
  }
}
