import { AfterViewInit, Component, ElementRef, OnDestroy } from '@angular/core';
import { MessageService } from '../../app/services/message';
import { User } from '../../app/interfaces/user';
import { Router } from '@angular/router';
import { ApiService } from '../../app/services/api.service';

declare global {
  interface Window {
    initializeRegistrationLogin(root: HTMLElement): () => void;
  }
}

@Component({
  imports: [],
  selector: 'app-registrationlogin.component',
  styleUrl: './registrationlogin.component.scss',
  templateUrl: './registrationlogin.component.html',
})
export class RegistrationloginComponent implements AfterViewInit, OnDestroy {
  private cleanupAuthToggle?: () => void;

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
    private elementRef: ElementRef<HTMLElement>
  ) {}

  ngAfterViewInit() {
    const root = this.elementRef.nativeElement.querySelector<HTMLElement>('#auth');
    if (!root) {
      throw new Error('The registration page auth element was not found.');
    }
    this.cleanupAuthToggle = window.initializeRegistrationLogin(root);
  }

  ngOnDestroy() {
    this.cleanupAuthToggle?.();
  }

  register() {
    if (!this.user.name || !this.user.email || !this.user.password || !this.user.confirm) {
      this.messageService.show('error', 'Hiányzó adat', 'Tölts ki minden mezőt.', 'bi-exclamation-circle');
      return;
    }

    this.ApiService.register('users', this.user).subscribe({
      next: () => {
        this.messageService.show('success', 'Sikeres regisztráció', 'A regisztráció sikeresen megtörtént.', 'bi-check-circle');
        this.user = { ID: 0, name: '', email: '', password: '', confirm: '', registered_at: '' };
        this.router.navigate(['login']);
      },
      error: (error) => {
        const detail = error.error?.error;
        this.messageService.show('error', 'Hiba a regisztráció során', detail || 'A regisztráció sikertelen volt. Kérlek próbáld újra.', 'bi-exclamation-circle');
      }
    });
  }
}
