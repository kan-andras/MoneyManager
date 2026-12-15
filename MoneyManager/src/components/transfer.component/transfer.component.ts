import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { Transfer } from '../../app/interfaces/transfer';
import { Wallet } from '../../app/interfaces/wallets';
import moment from 'moment';

@Component({
  imports: [CommonModule, ReactiveFormsModule],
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
      fromWallet: [null as number | null, Validators.required],
      toWallet: [null as number | null, Validators.required],
      sentAmount: [null as number | null, [Validators.required, Validators.min(0.01)]],
      receivedAmount: [null as number | null, [Validators.required, Validators.min(0.01)]],
      date: [moment().format('YYYY-MM-DD'), Validators.required],
      comment: [''],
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
          'error',
          'Hiba az átvezetések betöltésekor',
          error.error?.error || 'Az átvezetések lekérése nem sikerült.',
        );
        this.cdr.markForCheck();
      },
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
        this.messageService.show(
          'error',
          'Hiba a pénztárcák betöltésekor',
          error.error?.error || 'A pénztárcák lekérése nem sikerült.',
        );
        this.cdr.markForCheck();
      },
    });
  }

  formatDate(date: string | undefined): string {
    if (!date) return '—';
    return moment(date).isValid() ? moment(date).format('YYYY.MM.DD.') : date;
  }

  getWalletName(walletId: number | string | null | undefined): string {
    const wallet = this.wallets.find((item) => item.ID === Number(walletId));
    return wallet?.wallet_name ?? 'Ismeretlen pénztárca';
  }

  getSourceName(transfer: Transfer): string {
    return transfer.source_name ?? transfer.source_wallet_name ?? this.getWalletName(transfer.source_id ?? transfer.sources_id ?? transfer.from_wallet_id);
  }

  getTargetName(transfer: Transfer): string {
    return transfer.target_name ?? transfer.target_wallet_name ?? this.getWalletName(transfer.target_id ?? transfer.to_wallet_id);
  }

  getSentAmount(transfer: Transfer): number | string {
    return transfer.sent_amount ?? transfer.amount ?? '—';
  }

  getSummary(transfer: Transfer): string {
    return transfer.note ?? transfer.summary ?? transfer.description ?? transfer.comment ?? '—';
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

    if (!moment(value.date, 'YYYY-MM-DD', true).isValid()) {
      this.messageService.show('error', 'Hiba', 'Adj meg érvényes dátumot.');
      return;
    }

    this.isSubmitting = true;
    this.apiService.insert('transfers', {
      user_id: userId,
      source_id: value.fromWallet,
      target_id: value.toWallet,
      sent_amount: value.sentAmount,
      received_amount: value.receivedAmount,
      transfer_date: value.date,
      date: value.date,
      note: value.comment?.trim() || null,
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.transferForm.reset({
          fromWallet: null,
          toWallet: null,
          sentAmount: null,
          receivedAmount: null,
          date: moment().format('YYYY-MM-DD'),
          comment: '',
        });
        this.loadTransfers();
        this.messageService.show('success', 'Siker', 'Az átvezetés sikeresen hozzáadva.');
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.messageService.show('error', 'Hiba', error.error?.error ?? 'Az átvezetés hozzáadása nem sikerült.');
        this.cdr.markForCheck();
      },
    });
  }
}