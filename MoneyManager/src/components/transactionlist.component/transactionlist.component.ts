import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TransactionItem } from '../../app/interfaces/transaction';
import { CategoryItem } from '../../app/interfaces/category';

@Component({
  imports: [DatePipe],
  selector: 'app-transactionlist',
  styleUrl: './transactionlist.component.scss',
  templateUrl: './transactionlist.component.html',
})
export class TransactionlistComponent {
  @Input() transaction: TransactionItem[] = [];
  @Input() categories: CategoryItem[] = [];
  @Input() wallets: { ID: number; wallet_name: string }[] = []; //ideiglenes megoldás, amíg nincs WalletItem interface

  @Output() transactionAdded = new EventEmitter<void>();
  @Output() transactionEdited = new EventEmitter<TransactionItem>();
  @Output() transactionDeleted = new EventEmitter<TransactionItem>();

  page = 1;
  readonly pageSize = 10;

  getTotalPages(): number {
    return Math.max(1, Math.ceil(this.transaction.length / this.pageSize));
  }

  getCurrentPage(): number {
    return Math.min(this.page, this.getTotalPages());
  }

  getPages(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.getTotalPages(); i++) {
      pages.push(i);
    }
    return pages;
  }

  getPagedTransactions(): TransactionItem[] {
    const start = (this.getCurrentPage() - 1) * this.pageSize;
    return this.transaction.slice(start, start + this.pageSize);
  }

  getRangeStart(): number {
    if (this.transaction.length === 0) return 0;
    return (this.getCurrentPage() - 1) * this.pageSize + 1;
  }

  getRangeEnd(): number {
    return Math.min(this.getCurrentPage() * this.pageSize, this.transaction.length);
  }

  setPage(p: number): void {
    if (p < 1 || p > this.getTotalPages()) return;
    this.page = p;
  }

  getCategoryName(id: number): string {
    const category = this.categories.find(c => c.ID === id);
    if (category){
      return category.name;
    } 
    return '-';
  }

  getWalletName(id: number): string {
    const wallet = this.wallets.find(w => w.ID === id);
    if (wallet){
      return wallet.wallet_name;
    } 
    return '-';
  }

  formatAmount(amount: number): string {
    return amount.toLocaleString('hu-HU') + ' Ft';
  }

  addTransaction(){
    this.transactionAdded.emit();
  }

  editTransaction(transaction: TransactionItem){
    this.transactionEdited.emit(transaction);
  } 

  deleteTransaction(transaction: TransactionItem){
    this.transactionDeleted.emit(transaction);
  }
}
