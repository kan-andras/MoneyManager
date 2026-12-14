import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { Transfer } from '../../app/interfaces/transfer';
import { Wallet } from '../../app/interfaces/wallets';
import moment from 'moment';


@Component({
  imports: [CommonModule, NgClass, ReactiveFormsModule],
  selector: 'app-transfer.component',
  styleUrl: './transfer.component.scss',
  templateUrl: './transfer.component.html',
})
export class TransferComponent implements OnInit {
  transfers: Transfer[] = [];
  wallets: Wallet[] = [];
  isLoadingTransfers = false;
  isSubmitting = false;
  transferForm;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef,
    private formBuilder: FormBuilder,
  ) {
    this.transferForm = this.formBuilder.group({
      description: ['', Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      fromWallet: [null, Validators.required],
      toWallet: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadTransfers();
    this.loadWallets();
  }

  private loadTransfers(): void {
    const userId = this.authService.getUserId();
    if (userId === null) {
      this.messageService.show('error', 'Hiba', 'Nem található a bejelentkezett felhasználó.');
      return;
    }
    this.isLoadingTransfers = true;
    this.apiService.getAllTransfers(userId).subscribe({
      next: (transfers) => {
        this.transfers = transfers;
        this.isLoadingTransfers = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoadingTransfers = false;
        this.messageService.show(
          'error', 'Hiba az átvezetések betöltésekor', error.error.error || 'Az átvezetések lekérése nem sikerült.'
        );
        this.cdr.markForCheck();
      }
    });
  }
  
  private loadWallets(): void {
    const userId = this.authService.getUserId();
    if (userId === null) return;

    this.apiService.getUserWallets(userId).subscribe({
      next: (wallets) => {
        this.wallets = wallets;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.messageService.show('error', 'Hiba a pénztárcák betöltésekor',error.error.error || 'A pénztárcák lekérése nem sikerült.'
        );
        this.cdr.markForCheck();
      },
    });
  }

  formatDate(date: string): string {
      return moment(date).format('YYYY.MM.DD.');
  }

  formatTransferAmount(transfer: Transfer): string {
    const amount = Number(transfer.amount);
    if (!Number.isFinite(amount)) {
      return String(transfer.amount);
    }

    const formattedAmount = new Intl.NumberFormat('hu-HU', {
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));
    const sign = amount > 0 ? '+' : amount < 0 ? '-' : '';
    return `${sign}${formattedAmount} Ft`;
  }

  isPositive(transfer: Transfer): boolean {
    return Number(transfer.amount) > 0;
  }

  isNegative(transfer: Transfer): boolean {
    return Number(transfer.amount) < 0;
  }

  onSubmit(): void {
    if (this.transferForm.invalid) {
      this.transferForm.markAllAsTouched();
      return;
    }

    const userId = this.authService.getUserId();
    if (userId === null) {
      this.messageService.show('error', 'Hiba', 'Nem található a bejelentkezett felhasználó.');
      return;
    }

    const value = this.transferForm.getRawValue();
    if (Number(value.fromWallet) === Number(value.toWallet)) {
      this.messageService.show('error', 'Hiba', 'A két pénztárca nem lehet ugyanaz.');
      return;
    }

    this.isSubmitting = true;
    this.apiService.insert('transfers', {
      user_id: userId,
      description: value.description,
      amount: value.amount,
      from_wallet_id: value.fromWallet,
      to_wallet_id: value.toWallet,
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.transferForm.reset();
        this.loadTransfers();
        this.messageService.show('success', 'Siker', 'Az átvezetés sikeresen hozzáadva.');
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.messageService.show(
          'error',
          'Hiba',
          error.error?.error ?? 'Az átvezetés hozzáadása nem sikerült.'
        );
        this.cdr.markForCheck();
      },
    });
  }
}