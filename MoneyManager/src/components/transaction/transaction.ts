import { ChangeDetectorRef, Component } from '@angular/core';
import { ApiService } from '../../app/services/api.service';
import { MessageService } from '../../app/services/message';
import { Router } from '@angular/router';
import { TransactionItem } from '../../app/interfaces/transaction';
import { TransactionlistComponent } from '../transactionlist.component/transactionlist.component';
import { AuthService } from '../../app/services/auth.service';
import { CategoryItem } from '../../app/interfaces/category';
import { Wallet } from '../../app/interfaces/wallets';
import moment from 'moment';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [TransactionlistComponent, FormsModule],
  selector: 'app-transaction',
  styleUrl: './transaction.scss',
  templateUrl: './transaction.html',
})
export class Transaction {
  transaction: TransactionItem[] = [];
  categories: CategoryItem[] = [];
  wallets: Wallet[] = [];
  filteredTransaction: TransactionItem[] = [];
  dateFrom = '';
  dateTo = '';
  walletId = 0;
  categoryId = 0;

  constructor(
    private apiService: ApiService,
    private messageService: MessageService,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const userId = this.authService.loggedUser()?.id;
    if (!userId) {
      this.messageService.show('danger', 'ERROR', 'Nem található a bejelentkezett felhasználó.');
      return;
    }

    this.apiService.selectAll('categories').subscribe({
      next: (res) => {
        this.categories = res;
        this.applyFilters();
        this.cdr.markForCheck();
      },
      error: (err) => this.messageService.show('danger', 'ERROR', err.error?.error),
    });

    this.apiService.selectOne('wallets/user', userId.toString()).subscribe({
      next: (res) => {
        this.wallets = Array.isArray(res) ? res : [res];
        this.cdr.markForCheck();
      },
      error: (err) => this.messageService.show('danger', 'ERROR', err.error?.error),
    });

    this.apiService.selectAll(`transactions/user/${userId}`).subscribe({
      next: (res) => {
        this.transaction = res;
        this.applyFilters();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.messageService.show('danger', 'ERROR', err.error.error);
      },
    });
  }

  applyFilters(): void {
    this.filteredTransaction = this.transaction.filter((item) => {
      const day = moment(item.transaction_date).format('YYYY-MM-DD');
      return (!this.dateFrom || day >= this.dateFrom)
        && (!this.dateTo || day <= this.dateTo)
        && (!this.walletId || Number(item.wallet_id) === this.walletId)
        && (!this.categoryId || Number(item.category_id) === this.categoryId);
    });
  }

  resetFilters(): void {
    this.dateFrom = '';
    this.dateTo = '';
    this.walletId = 0;
    this.categoryId = 0;
    this.applyFilters();
  }

  addTransaction(): void {
    void this.router.navigate(['/transactions/new']);
  }

  editTransaction(transaction: TransactionItem): void {
    void this.router.navigate(['/transactions/edit', transaction.ID]);
  }

  deleteTransaction(transaction: TransactionItem): void {
    if (!confirm(`Biztosan törlöd ezt a tranzakciót? - #${transaction.ID} (${transaction.amount})`)) return;

    this.apiService.delete('transactions', transaction.ID.toString()).subscribe({
      next: () => {
        this.messageService.show('success', 'OK', 'Transaction deleted successfully');
        this.transaction = this.transaction.filter(item => item.ID !== transaction.ID);
        this.applyFilters();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.messageService.show('danger', 'ERROR', err.error.error);
      },
    });
  }
}
