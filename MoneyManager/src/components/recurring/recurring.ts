import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import moment from 'moment';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { RecurringTransactionItem } from '../../app/interfaces/recurring';

const FREQUENCY_LABELS: Record<string, string> = {
  daily: 'Napi',
  weekly: 'Heti',
  monthly: 'Havi',
  yearly: 'Éves',
};

@Component({
  selector: 'app-recurring',
  styleUrl: './recurring.scss',
  templateUrl: './recurring.html',
})
export class Recurring implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  items = signal<RecurringTransactionItem[]>([]);

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    const userId = this.authService.loggedUser()?.id;
    if (!userId) {
      this.messageService.show('danger', 'ERROR', 'Nem található a bejelentkezett felhasználó.');
      return;
    }
    this.apiService.selectAll(`recurring-transactions/user/${userId}`).subscribe({
      next: (res: RecurringTransactionItem[]) => this.items.set(res),
      error: (err) =>
        this.messageService.show('danger', 'ERROR', err.error.error || 'A betöltés nem sikerült.'),
    });
  }

  label(item: RecurringTransactionItem): string {
    return item.note?.trim() || (item.type === 'income' ? 'Bevétel' : 'Kiadás');
  }

  frequencyLabel(f: string): string {
    return FREQUENCY_LABELS[f] ?? f;
  }

  formatAmount(n: number | string): string {
    return Number(n).toLocaleString('hu-HU') + ' Ft';
  }

  formatDate(d: string): string {
    return moment(d).format('YYYY.MM.DD.');
  }

  isActive(item: RecurringTransactionItem): boolean {
    return !!item.active;
  }

  add(): void {
    void this.router.navigate(['/recurring/new']);
  }

  edit(item: RecurringTransactionItem): void {
    void this.router.navigate(['/recurring/edit', item.ID]);
  }

  toggleActive(item: RecurringTransactionItem): void {
    const next = !this.isActive(item);
    this.apiService.update('recurring-transactions', `${item.ID}/active`, { active: next }).subscribe({
      next: () => {
        this.items.update((list) =>
          list.map((i) => (i.ID === item.ID ? { ...i, active: next ? 1 : 0 } : i)),
        );
        this.messageService.show('success', 'OK', next ? 'Aktiválva.' : 'Szüneteltetve.');
      },
      error: (err) =>
        this.messageService.show('danger', 'ERROR', err.error.error || 'A módosítás nem sikerült.'),
    });
  }

  remove(item: RecurringTransactionItem): void {
    if (!confirm(`Biztosan törlöd? - ${this.label(item)} (${this.formatAmount(item.amount)})`)) return;
    this.apiService.delete('recurring-transactions', item.ID.toString()).subscribe({
      next: () => {
        this.items.update((list) => list.filter((i) => i.ID !== item.ID));
        this.messageService.show('success', 'OK', 'Rendszeres tranzakció törölve.');
      },
      error: (err) =>
        this.messageService.show('danger', 'ERROR', err.error.error || 'A törlés nem sikerült.'),
    });
  }
}