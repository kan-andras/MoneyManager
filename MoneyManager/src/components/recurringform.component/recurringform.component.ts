import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import moment from 'moment';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { CategoryItem } from '../../app/interfaces/category';
import { RecurringTransactionItem } from '../../app/interfaces/recurring';

interface WalletItem { ID: number; wallet_name: string; }

@Component({
  imports: [RouterModule, FormsModule, CommonModule],
  selector: 'app-recurringform',
  styleUrl: './recurringform.component.scss',
  templateUrl: './recurringform.component.html',
})
export class RecurringForm implements OnInit {
  isEditMode = false;
  categories: CategoryItem[] = [];
  wallets: WalletItem[] = [];

  item: Omit<RecurringTransactionItem, 'next_date' | 'active'> = {
    ID: 0,
    type: 'expense',
    wallet_id: 0,
    category_id: 0,
    amount: 0,
    note: '',
    frequency: 'monthly',
    start_date: moment().format('YYYY-MM-DD'),
    end_date: null,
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
    this.apiService.selectAll('categories').subscribe({
      next: (c) => { this.categories = c; this.cdr.markForCheck(); },
      error: (err) => this.messageService.show('danger', 'ERROR', err.error?.error),
    });

    const userId = this.authService.loggedUser()?.id;
    if (!userId) {
      this.messageService.show('danger', 'ERROR', 'Nem található a bejelentkezett felhasználó.');
      return;
    }

    this.apiService.selectOne('wallets/user', userId.toString()).subscribe({
      next: (res) => {
        this.wallets = Array.isArray(res) ? res : [res];
        if (!this.isEditMode && this.wallets.length === 1) this.item.wallet_id = this.wallets[0].ID;
        this.cdr.markForCheck();
      },
      error: (err) => this.messageService.show('danger', 'ERROR', err.error?.error),
    });

    if (!this.isEditMode) return;

    const id = this.route.snapshot.paramMap.get('id')!;
    this.apiService.selectOne('recurring-transactions', `${id}/${userId}`).subscribe({
      next: (res) => {
        const r = Array.isArray(res) ? res[0] : res;
        this.item = {
          ...r,
          start_date: moment(r.start_date).format('YYYY-MM-DD'),
          end_date: r.end_date ? moment(r.end_date).format('YYYY-MM-DD') : null,
        };
        this.cdr.markForCheck();
      },
      error: (err) =>
        this.messageService.show('danger', 'ERROR', err.error?.error ?? 'A betöltés nem sikerült.'),
    });
  }

  private validate(): boolean {
    const i = this.item;
    if (!i.wallet_id || !i.category_id) {
      this.messageService.show('danger', 'ERROR', 'Válassz pénztárcát és kategóriát.');
      return false;
    }
    if (!Number.isFinite(i.amount) || i.amount <= 0) {
      this.messageService.show('danger', 'ERROR', 'Az összegnek nullánál nagyobbnak kell lennie.');
      return false;
    }
    if (!moment(i.start_date, 'YYYY-MM-DD', true).isValid()) {
      this.messageService.show('danger', 'ERROR', 'Adj meg egy érvényes kezdő dátumot.');
      return false;
    }
    if (i.end_date && i.end_date < i.start_date) {
      this.messageService.show('danger', 'ERROR', 'A befejező dátum nem lehet a kezdő dátum előtt.');
      return false;
    }
    return true;
  }

  private payload() {
    const i = this.item;
    return {
      type: i.type,
      wallet_id: i.wallet_id,
      category_id: i.category_id,
      amount: i.amount,
      note: i.note,
      frequency: i.frequency,
      start_date: i.start_date,
      end_date: i.end_date || null,
    };
  }

  save(): void {
    if (!this.validate()) return;

    const request = this.isEditMode
      ? this.apiService.update('recurring-transactions', this.item.ID.toString(), this.payload())
      : this.apiService.insert('recurring-transactions', this.payload());

    request.subscribe({
      next: () => {
        this.messageService.show('success', 'OK', this.isEditMode ? 'Frissítve.' : 'Létrehozva.');
        void this.router.navigate(['/recurring']);
      },
      error: (err) =>
        this.messageService.show('danger', 'ERROR', err.error?.error ?? 'A mentés nem sikerült.'),
    });
  }
}