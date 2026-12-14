import { Component, ElementRef, OnDestroy, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import moment from 'moment';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { TransactionItem } from '../../app/interfaces/transaction';
import { CategoryItem } from '../../app/interfaces/category';

Chart.register(...registerables);

interface WalletItem { ID: number; wallet_name: string; }

const COLORS = [
  '#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2',
  '#db2777', '#65a30d', '#ea580c', '#475569', '#0d9488', '#9333ea',
];
const MONTHS = ['Jan', 'Feb', 'Már', 'Ápr', 'Máj', 'Jún', 'Júl', 'Aug', 'Szep', 'Okt', 'Nov', 'Dec'];

@Component({
  selector: 'app-statistics',
  imports: [FormsModule],
  styleUrl: './chart.scss',
  templateUrl: './chart.html',
})
export class Charts implements OnInit, OnDestroy {
  private readonly apiService = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);

  private readonly barCanvas = viewChild<ElementRef<HTMLCanvasElement>>('barCanvas');
  private readonly expenseCanvas = viewChild<ElementRef<HTMLCanvasElement>>('expenseCanvas');
  private readonly lineCanvas = viewChild<ElementRef<HTMLCanvasElement>>('lineCanvas');
  private readonly incomeCanvas = viewChild<ElementRef<HTMLCanvasElement>>('incomeCanvas');
  private charts: Record<string, Chart> = {};

  transactions = signal<TransactionItem[]>([]);
  categories = signal<CategoryItem[]>([]);
  wallets = signal<WalletItem[]>([]);

  dateFrom = signal('');
  dateTo = signal('');
  walletId = signal(0);
  categoryId = signal(0);
  year = signal(moment().year());

  years = computed(() => {
    const availableYears = new Set<number>([moment().year()]);
    this.transactions().forEach((transaction) => {availableYears.add(Number(this.day(transaction).slice(0, 4)));});
    return [...availableYears].sort((first, second) => second - first);
  });

  filtered = computed(() => {
    const startDate = this.dateFrom();
    const endDate = this.dateTo();
    const selectedWalletId = this.walletId();
    const selectedCategoryId = this.categoryId();

    return this.transactions().filter((transaction) => {
      const transactionDate = this.day(transaction);
      return (!startDate || transactionDate >= startDate) && (!endDate || transactionDate <= endDate) && (!selectedWalletId || Number(transaction.wallet_id) === selectedWalletId) && (!selectedCategoryId || Number(transaction.category_id) === selectedCategoryId);
    });
  });

  stats = computed(() => {
    const transactions = this.filtered();
    const incomeTransactions = transactions.filter((transaction) => transaction.type === 'income');
    const expenseTransactions = transactions.filter((transaction) => transaction.type === 'expense');
    const totalIncome = incomeTransactions.reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );
    const totalExpense = expenseTransactions.reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );
    const largestExpense = expenseTransactions.reduce<TransactionItem | null>(
      (largest, transaction) =>
        !largest || Number(transaction.amount) > Number(largest.amount) ? transaction : largest,
      null
    );

    let numberOfDays = 0;
    let numberOfMonths = 0;
    if (transactions.length) {
      const transactionDates = transactions.map((transaction) => this.day(transaction)).sort();
      const startDate = moment(this.dateFrom() || transactionDates[0]);
      const endDate = moment(this.dateTo() || transactionDates[transactionDates.length - 1]);
      numberOfDays = Math.max(endDate.diff(startDate, 'days') + 1, 1);
      numberOfMonths = Math.max(endDate.clone().startOf('month').diff(startDate.clone().startOf('month'), 'months') + 1);
    }

    return {
      totalIncome,
      totalExpense,
      result: totalIncome - totalExpense,
      largest: largestExpense,
      dailyAvg: numberOfDays ? totalExpense / numberOfDays : 0,
      monthlyAvg: numberOfMonths ? totalExpense / numberOfMonths : 0,
    };
  });

  private monthly = computed(() => {
    const selectedYear = String(this.year());
    const selectedWalletId = this.walletId();
    const selectedCategoryId = this.categoryId();
    const incomeByMonth = Array<number>(12).fill(0);
    const expenseByMonth = Array<number>(12).fill(0);

    for (const transaction of this.transactions()) {
      if ((selectedWalletId && Number(transaction.wallet_id) !== selectedWalletId) || (selectedCategoryId && Number(transaction.category_id) !== selectedCategoryId)) {
        continue;
      }

      const transactionDate = this.day(transaction);
      if (!transactionDate.startsWith(selectedYear)) continue;

      const monthIndex = Number(transactionDate.slice(5, 7)) - 1;
      if (transaction.type === 'income') {
        incomeByMonth[monthIndex] += Number(transaction.amount);
      } 
      else {
        expenseByMonth[monthIndex] += Number(transaction.amount);
      }
    }
    return { income: incomeByMonth, expense: expenseByMonth };
  });

  private expenseByCategory = computed(() => this.groupByCategory('expense'));
  private incomeByCategory = computed(() => this.groupByCategory('income'));

  private balance = computed(() => {
    const selectedWalletId = this.walletId();
    const startDate = this.dateFrom();
    const endDate = this.dateTo();
    const transactions = this.transactions().filter((transaction) => !selectedWalletId || Number(transaction.wallet_id) === selectedWalletId).sort((first, second) => this.day(first).localeCompare(this.day(second)));
    const balanceByDay = new Map<string, number>();
    let balance = 0;
    for (const transaction of transactions) {balance += transaction.type === 'income' ? Number(transaction.amount) : -Number(transaction.amount); balanceByDay.set(this.day(transaction), balance);}
    const labels = [...balanceByDay.keys()].filter((date) =>(!startDate || date >= startDate) && (!endDate || date <= endDate));
    return { labels, data: labels.map((date) => balanceByDay.get(date)!) };
  });

  constructor() {
    effect(() => {
      const canvas = this.barCanvas();
      const monthlyTotals = this.monthly();
      if (!canvas) return;
      this.draw('bar', canvas, {type: 'bar',data: {  labels: MONTHS,  datasets: [{ label: 'Bevétel', data: monthlyTotals.income, backgroundColor: '#16a34a' },{ label: 'Kiadás', data: monthlyTotals.expense, backgroundColor: '#dc2626' },  ],},options: {  responsive: true,  maintainAspectRatio: false,  scales: { y: { beginAtZero: true }}},
      });
    });

    effect(() => {
      const canvas = this.expenseCanvas();
      const categoryTotals = this.expenseByCategory();
      if (!canvas) return;
      this.draw('expense', canvas, this.pieConfig('doughnut', categoryTotals));
    });

    effect(() => {
      const canvas = this.incomeCanvas();
      const categoryTotals = this.incomeByCategory();
      if (!canvas) return;
      this.draw('income', canvas, this.pieConfig('pie', categoryTotals));
    });

    effect(() => {
      const canvas = this.lineCanvas();
      const balanceData = this.balance();
      if (!canvas) return;
      this.draw('line', canvas, {type: 'line',data: {labels: balanceData.labels,  datasets: [{label: 'Egyenleg (Ft)', data: balanceData.data, borderColor: '#2563eb', backgroundColor: 'rgb(37 99 235 / 15%)', fill: true, tension: 0.25}],},options: { responsive: true, maintainAspectRatio: false },
      });
    });
  }

  ngOnInit(): void {
    const userId = this.authService.loggedUser()?.id;
    if (!userId) {
      this.messageService.show('danger', 'Hiba', 'Nem található a bejelentkezett felhasználó.');
      return;
    }

    this.apiService.selectAll(`transactions/user/${userId}`).subscribe({
      next: (transactions: TransactionItem[]) => this.transactions.set(transactions),
      error: (err) =>
        this.messageService.show('danger', 'Hiba', err.error?.error ?? 'A tranzakciók betöltése nem sikerült.'),
    });
    this.apiService.selectAll('categories').subscribe({
      next: (categories: CategoryItem[]) => this.categories.set(categories),
    });
    this.apiService.selectOne('wallets/user', userId.toString()).subscribe({
      next: (res) => this.wallets.set(Array.isArray(res) ? res : [res]),
    });
  }

  ngOnDestroy(): void {
    Object.values(this.charts).forEach((chart) => chart.destroy());
  }

  resetFilters(): void {
    this.dateFrom.set(''); this.dateTo.set(''); this.walletId.set(0); this.categoryId.set(0);
  }

  fmt(amount: number): string {
    return Math.round(amount).toLocaleString('hu-HU') + ' Ft';
  }

  categoryName(categoryId: number): string {
    return this.categories().find((category) => Number(category.ID) === Number(categoryId))?.name ?? 'Ismeretlen';
  }

  private day(transaction: TransactionItem): string {
    return moment(transaction.transaction_date).format('YYYY-MM-DD');
  }

  private groupByCategory(type: 'income' | 'expense') {
    const totalsByCategory = new Map<string, number>();
    for (const transaction of this.filtered()) {if (transaction.type !== type) continue; const category = this.categoryName(transaction.category_id); totalsByCategory.set(category, (totalsByCategory.get(category) || 0) + Number(transaction.amount));
    }
    return { labels: [...totalsByCategory.keys()], data: [...totalsByCategory.values()] };
  }

  private pieConfig(type: 'pie' | 'doughnut', categoryTotals: { labels: string[]; data: number[] }): ChartConfiguration {
    return {type, data: {labels: categoryTotals.labels, datasets: [{ data: categoryTotals.data, backgroundColor: categoryTotals.labels.map((_, index) => COLORS[index % COLORS.length])}]},
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' }}}
    };
  }

  private draw(key: string, canvas: ElementRef<HTMLCanvasElement>, config: ChartConfiguration): void {
    this.charts[key]?.destroy();
    this.charts[key] = new Chart(canvas.nativeElement, config);
  }
}