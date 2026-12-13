import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../app/services/api.service';
import { MessageService } from '../../app/services/message';
import { TransactionItem } from '../../app/interfaces/transaction';
import { CategoryItem } from '../../app/interfaces/category';
import { AuthService } from '../../app/services/auth.service';
import moment from 'moment';

interface WalletItem {
  ID: number;
  wallet_name: string;
} //ideiglenes megoldás amíg a wallet nincsen kész

@Component({
  imports: [RouterModule, FormsModule, CommonModule],
  selector: 'app-categoryform.component',
  styleUrl: './transactionform.component.scss',
  templateUrl: './transactionform.component.html',
})
export class TransactionformComponent implements OnInit {
  isEditMode = false;
  returnToCalendar = false;
  categories: CategoryItem[] = [];
  wallets: WalletItem[] = [];

  newTransaction: TransactionItem = {
    ID: 0,
    type: 'expense',
    wallet_id: 0,
    category_id: 0,
    amount: 0,
    transaction_date: moment().format('YYYY-MM-DD'),
    note: '',
  };

  constructor(
    private apiService: ApiService,
    private messageService: MessageService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.isEditMode = this.route.snapshot.paramMap.has('id');
  }

  ngOnInit(): void {
    this.returnToCalendar = this.route.snapshot.queryParamMap.get('fromCalendar') === 'true';
    const date = this.route.snapshot.queryParamMap.get('date');
    if (!this.isEditMode && date && moment(date, 'YYYY-MM-DD', true).isValid()) {
      this.newTransaction.transaction_date = date;
    }

    this.apiService.selectAll('categories').subscribe({
      next: (categories) => {
        this.categories = categories;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.messageService.show('danger', 'ERROR', err.error.error);
      },
    });

    const userId = this.authService.loggedUser()?.id;
    if (userId) {
      this.apiService.selectOne('wallets/user', userId.toString()).subscribe({
        next: (res) => {
          this.wallets = Array.isArray(res) ? res : [res];
          if (!this.isEditMode && this.wallets.length === 1) {
            this.newTransaction.wallet_id = this.wallets[0].ID;
          }
          this.cdr.markForCheck();
        },
        error: (err) =>
          this.messageService.show('danger', 'ERROR', err.error?.error ?? 'A pénztárcák betöltése nem sikerült.'),
      });
    } else {
      this.messageService.show('danger', 'ERROR', 'Nem található a bejelentkezett felhasználó.');
    }

    if (!this.isEditMode) return;

    const id = this.route.snapshot.paramMap.get('id')!;
    if (!userId) return;
    this.apiService.selectOne('transactions', `${id}/${userId}`).subscribe({
      next: (res) => {
        const transaction = Array.isArray(res) ? res[0] : res;
        this.newTransaction = {
          ...transaction,
          transaction_date: moment(transaction.transaction_date).format('YYYY-MM-DD'),
        };
        this.cdr.markForCheck();
      },
      error: (err) =>
        this.messageService.show('danger', 'ERROR', err.error?.error ?? 'A tranzakció betöltése nem sikerült.'),
    });
  }

  addTransaction(): void {
    const date = moment(this.newTransaction.transaction_date, 'YYYY-MM-DD', true);
    if (!this.newTransaction.wallet_id || !this.newTransaction.category_id) {
      this.messageService.show('danger', 'ERROR', 'Válassz pénztárcát és kategóriát.');
      return;
    }
    if (!Number.isFinite(this.newTransaction.amount) || this.newTransaction.amount <= 0) {
      this.messageService.show('danger', 'ERROR', 'Az összegnek nullánál nagyobbnak kell lennie.');
      return;
    }
    if (!date.isValid()) {
      this.messageService.show('danger', 'ERROR', 'Adj meg egy érvényes dátumot.');
      return;
    }

    this.apiService.insert('transactions', {
      type: this.newTransaction.type,
      wallet_id: this.newTransaction.wallet_id,
      category_id: this.newTransaction.category_id,
      amount: this.newTransaction.amount,
      note: this.newTransaction.note,
      date: date.format('YYYY-MM-DD'),
    }).subscribe({
      next: () => {
        this.messageService.show('success', 'OK', 'Tranzakció hozzáadva.');
        this.navigateAfterSave();
      },
      error: (err) =>
        this.messageService.show('danger', 'ERROR', err.error?.error ?? 'A tranzakció mentése nem sikerült.'),
    });
  }

  updateTransaction(): void {
    const date = moment(this.newTransaction.transaction_date, 'YYYY-MM-DD', true);
    if (!this.newTransaction.wallet_id || !this.newTransaction.category_id) {
      this.messageService.show('danger', 'ERROR', 'Válassz pénztárcát és kategóriát.');
      return;
    }
    if (!Number.isFinite(this.newTransaction.amount) || this.newTransaction.amount <= 0) {
      this.messageService.show('danger', 'ERROR', 'Az összegnek nullánál nagyobbnak kell lennie.');
      return;
    }
    if (!date.isValid()) {
      this.messageService.show('danger', 'ERROR', 'Adj meg egy érvényes dátumot.');
      return;
    }

    this.apiService
      .update('transactions', this.newTransaction.ID.toString(), {
        wallet_id: this.newTransaction.wallet_id,
        category_id: this.newTransaction.category_id,
        type: this.newTransaction.type,
        amount: this.newTransaction.amount,
        note: this.newTransaction.note,
        date: date.format('YYYY-MM-DD'),
      })
      .subscribe({
        next: () => {
          this.messageService.show('success', 'OK', 'Tranzakció frissítve.');
          this.navigateAfterSave();
        },
        error: (err) =>
          this.messageService.show('danger', 'ERROR', err.error?.error ?? 'A tranzakció frissítése nem sikerült.'),
      });
  }

  private navigateAfterSave(): void {
    void this.router.navigate([this.returnToCalendar ? '/calendar' : '/transactions']);
  }
}