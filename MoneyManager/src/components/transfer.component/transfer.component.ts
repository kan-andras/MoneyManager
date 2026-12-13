import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgClass } from '@angular/common';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { Transfer } from '../../app/interfaces/transfer';
import moment from 'moment';


@Component({
  imports: [NgClass],
  selector: 'app-transfer.component',
  styleUrl: './transfer.component.scss',
  templateUrl: './transfer.component.html',
})
export class TransferComponent implements OnInit {
  transfers: Transfer[] = [];
  isLoadingTransfers = false;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef,
  ) {
  }

  ngOnInit(): void {
    this.loadTransfers();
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
          'error', 'Hiba az átvezetések betöltésekor', error.error?.error ?? 'Az átvezetések lekérése nem sikerült.'
        );
        this.cdr.markForCheck();
      }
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
    // Implement the logic for handling form submission here
  }
}