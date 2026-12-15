import {AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild,} from '@angular/core';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { User } from '../../app/interfaces/user';
import { Wallet } from '../../app/interfaces/wallets';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { TransactionItem } from '../../app/interfaces/transaction';
import { CategoryItem } from '../../app/interfaces/category';
import moment from 'moment';
import Chart from 'chart.js/auto';

type DashboardTransaction = TransactionItem & {
  category_name: string;
  wallet_name: string;
};

@Component({
  imports: [RouterLink],
  selector: 'app-dashboard.component',
  styleUrl: './dashboard.component.scss',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  user : User | null = null;
  wallets: Wallet[] = [];
  isLoadingWallets = false;
  recentTransactions: DashboardTransaction[] = [];
  isLoadingDashboard = false;
  selectedMonthRange: 3 | 6 | 12 = 6;
  readonly walletAccents = ['#168de2', '#27a65a', '#8a50d3', '#f29a17'];
  readonly walletIcons = ['bi-wallet2', 'bi-credit-card-2-front', 'bi-piggy-bank', 'bi-cash'];
  private transactions: TransactionItem[] = [];
    private categories: CategoryItem[] = [];
  stats = {
    totalIncome: 0,
    totalExpense: 0,
    result: 0,
    largest: null as TransactionItem | null,
    dailyAvg: 0,
    monthlyAvg: 0,
  };


  private incomeExpenseChart?: Chart<'bar', number[], string>;

  @ViewChild('incomeExpenseChart')
  private incomeExpenseCanvas?: ElementRef<HTMLCanvasElement>;

  constructor(
      private authService: AuthService,
      private apiService: ApiService,
      private messageService: MessageService,
      private cdr: ChangeDetectorRef,
    ) {
      this.user = this.authService.loggedUser();
    }

  ngOnInit(): void {
    this.loadDashboard();
  }

  ngAfterViewInit(): void {
    this.updateIncomeExpenseChart();
  }

  ngOnDestroy(): void {
    this.incomeExpenseChart?.destroy();
  }

  selectMonthRange(event: MouseEvent, months: 3 | 6 | 12): void {
    event.preventDefault();
    this.selectedMonthRange = months;
    this.updateIncomeExpenseChart();
  }

  formatBalance(wallet: Wallet): string {
    const balance = Number(wallet.opening_balance);
    const formattedBalance = Number.isFinite(balance)
      ? new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 2 }).format(balance)
      : String(wallet.opening_balance);
    return `${formattedBalance} ${wallet.currency === 'HUF' ? 'Ft' : wallet.currency}`;
  }

  fmt(amount: number): string {
    return Math.round(amount).toLocaleString('hu-HU') + ' Ft';
  }

  categoryName(categoryId: number): string {
    return this.categories.find((category) => Number(category.ID) === Number(categoryId))?.name ?? 'Ismeretlen';
  }

  private calculateStats(transactions: TransactionItem[]) {
    const day = (transaction: TransactionItem) => moment(transaction.transaction_date).format('YYYY-MM-DD');
    const incomeTransactions = transactions.filter((transaction) => transaction.type === 'income');
    const expenseTransactions = transactions.filter((transaction) => transaction.type === 'expense');
    const totalIncome = incomeTransactions.reduce((total, transaction) => total + Number(transaction.amount), 0);
    const totalExpense = expenseTransactions.reduce((total, transaction) => total + Number(transaction.amount), 0);
    const largest = expenseTransactions.reduce<TransactionItem | null>(
      (max, transaction) => (!max || Number(transaction.amount) > Number(max.amount) ? transaction : max),
      null
    );

    let numberOfDays = 0;
    let numberOfMonths = 0;
    if (transactions.length) {
      const dates = transactions.map(day).sort();
      const startDate = moment(dates[0]);
      const endDate = moment(dates[dates.length - 1]);
      numberOfDays = Math.max(endDate.diff(startDate, 'days') + 1, 1);
      numberOfMonths = Math.max(endDate.clone().startOf('month').diff(startDate.clone().startOf('month'), 'months') + 1, 1);
    }

    return {
      totalIncome,
      totalExpense,
      result: totalIncome - totalExpense,
      largest,
      dailyAvg: numberOfDays ? totalExpense / numberOfDays : 0,
      monthlyAvg: numberOfMonths ? totalExpense / numberOfMonths : 0,
    };
  }

  formatDate(date: string): string {
    return moment(date).format('YYYY.MM.DD.');
  }

  //Dashboard betöltése
  loadDashboard(): void {
    const userId = this.user?.id ?? this.user?.ID;
    if (userId === undefined) {
      this.messageService.show('error', 'Hiba', 'Nem található a bejelentkezett felhasználó.');
      return;
    }

    this.isLoadingDashboard = true;
    this.isLoadingWallets = true;
    //Átkérjük a pénztárcákat, kategóriákat és tranzakciókat egyszerre, utána töltjük be a dashboardot
    forkJoin({
      wallets: this.apiService.getUserWallets(userId),
      categories: this.apiService.selectAll<CategoryItem>('categories'),
      transactions: this.apiService.selectAll<TransactionItem>(`transactions/user/${userId}`),
    }).subscribe({
      next: ({ wallets, categories, transactions }) => {
        const walletNames = new Map(wallets.map((wallet) => [wallet.ID, wallet.wallet_name]));
        const categoryNames = new Map(
          categories.map((category) => [category.ID, category.name])
        );

        this.wallets = wallets;
        this.transactions = transactions;
        this.categories = categories;
        this.stats = this.calculateStats(transactions);
        this.recentTransactions = transactions
          .sort((a, b) => moment(b.transaction_date).diff(moment(a.transaction_date)) || b.ID - a.ID)
          .slice(0, 10)
          .map((transaction) => ({
            ...transaction,
            category_name: categoryNames.get(transaction.category_id) ?? '-',
            wallet_name: walletNames.get(transaction.wallet_id) ?? '-',
          }));
        this.isLoadingDashboard = false;
        this.isLoadingWallets = false;
        this.updateIncomeExpenseChart();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoadingDashboard = false;
        this.isLoadingWallets = false;
        this.messageService.show(
          'error',
          'Hiba a dashboard betöltésekor',
          error.error?.error ?? 'A pénztárcák vagy tranzakciós adatok lekérése nem sikerült.'
        );
        this.cdr.markForCheck();
      },
    });
  }


  //Tranzakció összegének formázása
  formatTransactionAmount(transaction: DashboardTransaction): string {
    const amount = Number(transaction.amount);
    const formattedAmount = Number.isFinite(amount) ? new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 2 }).format(amount) : String(transaction.amount);
    return `${transaction.type === 'income' ? '+' : '-'}${formattedAmount} Ft`;
  }






  //Chart.js beállításai
  private updateIncomeExpenseChart(): void {
    const canvas = this.incomeExpenseCanvas?.nativeElement;
    if (!canvas) {
      return;
    }

    const months = Array.from({ length: this.selectedMonthRange }, (_, index) =>
      moment().startOf('month').subtract(this.selectedMonthRange - index - 1, 'months')
    );
    const totalsByMonth = new Map(
      months.map((month) => [month.format('YYYY-MM'), { income: 0, expense: 0 }])
    );

    for (const transaction of this.transactions) {
      const month = moment(transaction.transaction_date);
      const totals = totalsByMonth.get(month.format('YYYY-MM'));
      const amount = Number(transaction.amount);
      if (!month.isValid() || !totals || !Number.isFinite(amount)) {
        continue;
      }

      totals[transaction.type] += amount;
    }

    this.incomeExpenseChart?.destroy();
    this.incomeExpenseChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: months.map((month) => month.format('YYYY. MM.')),
        datasets: [
          {
            label: 'Bevétel',
            data: months.map((month) => totalsByMonth.get(month.format('YYYY-MM'))?.income ?? 0),
            backgroundColor: '#35a853',
            borderRadius: 3,
          },
          {
            label: 'Kiadás',
            data: months.map((month) => totalsByMonth.get(month.format('YYYY-MM'))?.expense ?? 0),
            backgroundColor: '#e55353',
            borderRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',},
          tooltip: {
            callbacks: {
              label: (context) => {
                const amount = new Intl.NumberFormat('hu-HU', {
                  maximumFractionDigits: 2,
                }).format(Number(context.raw));
                return `${context.dataset.label}: ${amount} Ft`;
              },},
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
          },
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value) => `${new Intl.NumberFormat('hu-HU').format(Number(value))} Ft`,
            },
          },
        },
      },});}
}
