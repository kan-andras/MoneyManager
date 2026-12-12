import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TransactionItem } from '../../app/interfaces/transaction';

@Component({
  imports: [],
  selector: 'app-transactionlist',
  styleUrl: './transactionlist.component.scss',
  templateUrl: './transactionlist.component.html',
})
export class TransactionlistComponent {
  @Input() transaction: TransactionItem[] = [];

  @Output() transactionAdded = new EventEmitter<void>();
  @Output() transactionEdited = new EventEmitter<TransactionItem>();
  @Output() transactionDeleted = new EventEmitter<TransactionItem>();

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
