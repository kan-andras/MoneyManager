import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import { Router } from '@angular/router';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { TransactionItem } from '../../app/interfaces/transaction';
import { CategoryItem } from '../../app/interfaces/category';
import { Wallet } from '../../app/interfaces/wallets';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import huLocale from '@fullcalendar/core/locales/hu';
import moment from 'moment';

@Component({
  selector: 'app-calendar',
  imports: [DatePipe, FullCalendarModule],
  styleUrl: './calendar.scss',
  templateUrl: './calendar.html',
})

export class Calendar implements OnInit {
  @ViewChild(FullCalendarComponent) calendarComponent!: FullCalendarComponent;

  transactions: TransactionItem[] = [];
  categories: CategoryItem[] = [];
  wallets: Wallet[] = [];
  selectedTransaction: TransactionItem | null = null;
  selectedDate = moment().format('YYYY-MM-DD');
  private transactionsLoaded = false;

  constructor(
    private apiService: ApiService,
    private messageService: MessageService,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',
    locale: huLocale,
    firstDay: 1,
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,dayGridWeek,dayGridDay',
    },
    events: (_info, success, failure) => this.loadEvents(success, failure),
    dateClick: (info) => (this.selectedDate = info.dateStr.slice(0, 10)),
    eventClick: (info) => this.onEventClick(info.event.id),
  };

  ngOnInit(): void {
    this.apiService.selectAll('categories').subscribe({
      next: (categories: CategoryItem[]) => {
        this.categories = categories;
        this.cdr.markForCheck();
      },
      error: (err) => this.messageService.show('danger', 'Hiba', err.error.error),
    });

    const userId = this.authService.loggedUser().id;
    if (userId) {
      this.apiService.selectOne('wallets/user', userId.toString()).subscribe({
        next: (wallets) => {
          this.wallets = Array.isArray(wallets) ? wallets : [wallets];
          this.cdr.markForCheck();
        },
        error: (err) => this.messageService.show('danger', 'Hiba', err.error.error),
      });
    }
  }

  private loadEvents(success: (events: EventInput[]) => void, failure: (error: Error) => void,): void {
    if (this.transactionsLoaded) {
      success(this.transactions.map((transaction) => this.toEvent(transaction)));
      return;
    }

    const userId = this.authService.loggedUser().id;
    if (!userId) {
      this.messageService.show('danger', 'Hiba', 'Nem található a bejelentkezett felhasználó.');
      failure(new Error('Nem található a bejelentkezett felhasználó.'))
      return;
    }

    this.apiService.selectAll(`transactions/user/${userId}`).subscribe({
      next: (transactions: TransactionItem[]) => {
        this.transactions = transactions;
        this.transactionsLoaded = true;
        this.cdr.markForCheck();
        success(transactions.map((transaction) => this.toEvent(transaction)));
      },
      error: (err) => {
        const message = err.error.error && 'A tranzakciók betöltése nem sikerült.';
        this.messageService.show('danger', 'Hiba', message);
        failure(new Error(message));
      },
    });
  }

  private toEvent(transaction: TransactionItem): EventInput {
    const amount = Number(transaction.amount);
    const sign = transaction.type === 'income' ? '+' : '-';
    const planned = moment(transaction.transaction_date).isAfter(moment(), 'day')
    const label = transaction.note?.trim() || (transaction.type === 'income' ? 'Bevétel' : 'Kiadás');

    return {
      id: String(transaction.ID),
      title: `${label}${planned ? ' (tervezett)' : ''} · ${sign}${amount.toLocaleString('hu-HU')} Ft`,
      start: transaction.transaction_date,
      allDay: true,
      classNames: [planned ? `planned-${transaction.type}` : transaction.type],
    };
  }

  onEventClick(id: string): void {
    const transaction = this.transactions.find((item) => String(item.ID) === id) || null;
    this.selectedTransaction = transaction;
    if (transaction) {
      this.selectedDate = moment(transaction.transaction_date).format('YYYY-MM-DD');
    }
    this.cdr.markForCheck()
  }

  walletName(id: number): string {
    return this.wallets.find((wallet) => wallet.ID === id)?.wallet_name || '-';
  }

  categoryName(id: number): string {
    return this.categories.find((category) => category.ID === id)?.name || '-';
  }

  newTransaction(): void {
    void this.router.navigate(['/transactions/new'], {
      queryParams: { date: this.selectedDate, fromCalendar: 'true' },
    });
  }

  editSelectedTransaction(): void {
    if (!this.selectedTransaction) return;
    void this.router.navigate(['/transactions/edit', this.selectedTransaction.ID], {
      queryParams: { fromCalendar: 'true' },
    });
  }

  deleteSelectedTransaction(): void {
    if (!this.selectedTransaction) return;
    if (!confirm('Biztosan törlöd ezt a tranzakciót?')) return;

    this.apiService.delete('transactions', this.selectedTransaction.ID.toString()).subscribe({
      next: () => {
        this.messageService.show('success', 'OK', 'Tranzakció törölve.');
        this.selectedTransaction = null;
        this.transactionsLoaded = false;
        this.calendarComponent.getApi().refetchEvents();
        this.cdr.markForCheck()
      },
      error: (err) =>
        this.messageService.show('danger', 'Hiba', err.error.error && 'A törlés nem sikerült.'),
    });
  }

  formatAmount(amount: number | string): string {
    return Number(amount).toLocaleString('hu-HU');
  }
}