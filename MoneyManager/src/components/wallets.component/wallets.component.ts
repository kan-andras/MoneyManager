import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AuthService } from '../../app/services/auth.service';
import { User } from '../../app/interfaces/user';
import { Wallet } from '../../app/interfaces/wallets';
import { ApiService } from '../../app/services/api.service';
import { MessageService } from '../../app/services/message';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef, inject } from '@angular/core';

@Component({
  imports: [FormsModule, CommonModule],
  selector: 'app-wallets.component',
  styleUrl: './wallets.component.scss',
  templateUrl: './wallets.component.html',
})
export class WalletsComponent implements OnInit {
  user: User | null = null;
  wallets: Wallet[] = [];
  walletForm = {
    wallet_name: '',
    description: '',
    currency: 'HUF',
    opening_balance: 0,
  };
  isWalletFormVisible = false;
  isSavingWallet = false;
  editingWalletId: number | null = null;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
  ) {
    this.user = this.authService.loggedUser();
  }

  ngOnInit(): void {
    this.getAllWallets();
  }

  get userName(): string {
    return this.user ? this.user.name : '';
  }

  getAllWallets(): void {
    const userId = this.user?.id ?? this.user?.ID;
    if (userId === undefined) {
      this.messageService.show('error', 'Hiba', 'Nem található a bejelentkezett felhasználó.');
      return;
    }

    this.apiService.getUserWallets(userId).subscribe({
      next: (wallets) => {
        this.wallets = wallets;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.messageService.show(
          'error',
          'Hiba a pénztárcák betöltésekor',
          error.error?.error ?? 'A pénztárcák lekérése nem sikerült.'
        );
      },
    });
  }

  addWallet(): void {
    this.editingWalletId = null;
    this.walletForm = {
      wallet_name: '',
      description: '',
      currency: 'HUF',
      opening_balance: 0,
    };
    this.isWalletFormVisible = true;
    this.cdr.markForCheck();
  }

  editWallet(wallet: Wallet): void {
    this.editingWalletId = wallet.ID;
    this.walletForm = {
      wallet_name: wallet.wallet_name,
      description: wallet.description ?? '',
      currency: wallet.currency,
      opening_balance: Number(wallet.opening_balance),
    };
    this.isWalletFormVisible = true;
    this.cdr.markForCheck();
  }

  cancelWalletEdit(): void {
    this.isWalletFormVisible = false;
    this.editingWalletId = null;
  }

  saveWallet(): void {
    const wallet_name = this.walletForm.wallet_name.trim();
    const currency = this.walletForm.currency.trim();
    const opening_balance = Number(this.walletForm.opening_balance);

    if (!wallet_name || !currency || !Number.isFinite(opening_balance) || opening_balance < 0) {
      this.messageService.show('error', 'Hibás adat', 'Adj meg nevet, pénznemet és nulla vagy nagyobb egyenleget.');
      return;
    }
    if (this.isSavingWallet) {
      return;
    }

    this.isSavingWallet = true;
    const data = {
      wallet_name,
      description: this.walletForm.description.trim(),
      currency,
      opening_balance,
    };
    const request = this.editingWalletId === null
      ? this.apiService.insert('wallets', data)
      : this.apiService.update('wallets', this.editingWalletId.toString(), data);
    const isEditing = this.editingWalletId !== null;

    request.subscribe({
      next: () => {
        this.isSavingWallet = false;
        this.isWalletFormVisible = false;
        this.editingWalletId = null;
        this.messageService.show(
          'success',
          'Sikeres mentés',
          isEditing ? 'A pénztárca módosítása sikerült.' : 'A pénztárca mentése sikerült.'
        );
        this.getAllWallets();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isSavingWallet = false;
        this.messageService.show(
          'error',
          'Hiba a pénztárca mentésekor',
          error.error?.error ?? 'A pénztárca mentése nem sikerült.'
        );
      },
    });
  }

  deleteWallet(wallet: Wallet): void {
    if (!confirm(`Biztosan törlöd a(z) "${wallet.wallet_name}" pénztárcát?`)) {
      return;
    }

    this.apiService.delete('wallets', wallet.ID.toString()).subscribe({
      next: () => {
        this.wallets = this.wallets.filter((item) => item.ID !== wallet.ID);
        this.cdr.markForCheck();
        this.messageService.show('success', 'Sikeres törlés', 'A pénztárca törlése sikerült.');
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.messageService.show(
          'error',
          'Hiba a pénztárca törlésekor',
          error.error?.error ?? 'A pénztárca törlése nem sikerült.'
        );
      },
    });
  }
}
