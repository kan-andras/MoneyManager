import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CategoryItem } from '../../app/interfaces/category';

@Component({
  imports: [CommonModule],
  selector: 'app-category',
  styleUrl: './category.component.scss',
  templateUrl: './category.component.html',
})
export class CategoryComponent {
  @Input() categorys: CategoryItem[] = [];

  @Output() categoryAdded = new EventEmitter<void>();
  @Output() categoryEdited = new EventEmitter<CategoryItem>();
  @Output() categoryDeleted = new EventEmitter<CategoryItem>();

  addCategory(){
    this.categoryAdded.emit();
  }

  editCategory(categorys: CategoryItem){
    this.categoryEdited.emit(categorys);
  } 

  deleteCategory(categorys: CategoryItem){
    this.categoryDeleted.emit(categorys);
  }
}
