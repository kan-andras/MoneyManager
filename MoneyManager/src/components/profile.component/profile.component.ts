import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../app/services/auth.service';
import { User } from '../../app/interfaces/user';
import { ApiService } from '../../app/services/api.service';
import { MessageService } from '../../app/services/message';
import moment from 'moment';
import { ChangeDetectorRef, inject } from '@angular/core';

@Component({
  imports: [FormsModule],
  selector: 'app-profile.component',
  styleUrl: './profile.component.scss',
  templateUrl: './profile.component.html',
})
export class ProfileComponent {
  user: User | null = null;
  profileForm = { name: '', email: '' };
  passwordForm = { current: '', new: '', confirm: '' };
  isChangingPassword = false;

  private cdr = inject(ChangeDetectorRef);

  passwordVisibility = {
    current: false,
    new: false,
    confirm: false,
  };

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private messageService: MessageService
  ) {
    this.user = this.authService.loggedUser();
    this.resetProfileForm();
  }

  get userName(): string {
    return this.user ? this.user.name : '';
  }

  get userEmail(): string {
    return this.user ? this.user.email : '';
  }

  //Date format with moment.js
  get userRegisteredAt(): string {
    if (this.user) {
      return moment(this.user.registered_at).format('YYYY.MM.DD.');
    }
    return '';
  }

  togglePasswordVisibility(field: keyof typeof this.passwordVisibility): void {
    this.passwordVisibility[field] = !this.passwordVisibility[field];
  }

  saveProfile(): void {
    const name = this.profileForm.name.trim();
    const email = this.profileForm.email.trim();
    const userId = this.user?.id ?? this.user?.ID;

    if (!name || !email) {
      this.messageService.show('error', 'Hiányzó adat', 'Add meg a nevedet és az e-mail-címedet.', 'bi-exclamation-circle');
      return;
    }
    if (userId === undefined) {
      this.messageService.show('error', 'Hiba a profil mentésekor', 'A felhasználói azonosító nem érhető el. Jelentkezz be újra.', 'bi-exclamation-circle');
      return;
    }
    this.apiService.changeProfile(userId, { name, email }).subscribe({
      next: (response) => {
        this.authService.refreshToken(response.token);
        if (this.user) {
          this.user = { ...this.user, name, email };
        }
        this.profileForm = { name, email };
        this.messageService.show('success', 'Sikeres módosítás', 'A profiladataid frissültek.', 'bi-check-circle');
        this.cdr.detectChanges();
      },
      error: (error) => {
        const detail = error.error?.error;
        this.messageService.show('error', 'Hiba a profil mentésekor', detail || 'A profiladatok mentése sikertelen volt. Próbáld újra.', 'bi-exclamation-circle');
      },
    });
  }

  changePassword(): void {
    const currentPassword = this.passwordForm.current;
    const newPassword = this.passwordForm.new;
    const confirmPassword = this.passwordForm.confirm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      this.messageService.show('error', 'Hiányzó adat', 'Tölts ki minden jelszómezőt.', 'bi-exclamation-circle');
      return;
    }
    if (newPassword !== confirmPassword) {
      this.messageService.show('error', 'Hibás jelszó', 'Az új jelszó és a megerősítés nem egyezik.', 'bi-exclamation-circle');
      return;
    }
    if (newPassword.length < 8) {
      this.messageService.show('error', 'Hibás jelszó', 'Az új jelszónak legalább 8 karakter hosszúnak kell lennie.', 'bi-exclamation-circle');
      return;
    }
    const userId = this.user?.id ?? this.user?.ID;
    if (userId === undefined) {
      this.messageService.show('error', 'Hiba a jelszó módosításakor', 'A felhasználói azonosító nem érhető el. Jelentkezz be újra.', 'bi-exclamation-circle');
      return;
    }

    if (this.isChangingPassword) {
      return;
    }

    this.isChangingPassword = true;
    this.apiService.changePassword(userId, {
      old_password: currentPassword,
      new_password: newPassword,
      confirm_new_password: confirmPassword,
    }).subscribe({
      next: () => {
        this.passwordForm = { current: '', new: '', confirm: '' };
        this.passwordVisibility = { current: false, new: false, confirm: false };
        this.isChangingPassword = false;
        this.messageService.show('success', 'Sikeres jelszómódosítás', 'A jelszavad frissült.', 'bi-check-circle');
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isChangingPassword = false;
        const detail = error.error?.error;
        this.messageService.show('error', 'Hiba a jelszó módosításakor', detail || 'A jelszó módosítása sikertelen volt. Próbáld újra.', 'bi-exclamation-circle');
      },
    });
  }

  private resetProfileForm(): void {
    this.profileForm = {
      name: this.user?.name ?? '',
      email: this.user?.email ?? '',
    };
  }
}