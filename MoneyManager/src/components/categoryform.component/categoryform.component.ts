import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../app/services/api.service';
import { MessageService } from '../../app/services/message';
import { CategoryItem } from '../../app/interfaces/category';

@Component({
  imports: [RouterModule, FormsModule, CommonModule],
  selector: 'app-categoryform.component',
  styleUrl: './categoryform.component.scss',
  templateUrl: './categoryform.component.html',
})
export class CategoryformComponent implements OnInit {
  isEditMode = false;

  newCategory: CategoryItem = {
    ID: 0,
    name: '',
    type: 'expense',
    color: '#000000',
    icon: 'bi-tag',
  };

  constructor(
    private apiService: ApiService,
    private messageService: MessageService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.isEditMode = this.route.snapshot.paramMap.has('id');
  }

  ngOnInit(): void {
    if (!this.isEditMode) return;

    const id = this.route.snapshot.paramMap.get('id')!;
    this.apiService.selectOne('categories', id).subscribe({
      next: (res) => {

        this.newCategory = Array.isArray(res) ? res[0] : res;
        this.cdr.markForCheck();
      },
      error: err => this.messageService.show('danger','ERROR',err.error.error),
    });
  }

  addCategory(): void {
    if (!this.newCategory.name.trim()) {
      this.messageService.show('danger', 'ERROR', 'A név megadása kötelező.');
      return;
    }

    this.apiService.insert('categories', {
      name: this.newCategory.name.trim(),
      type: this.newCategory.type,
      color: this.newCategory.color || '#000000',
      icon: this.newCategory.icon.trim(),
    }).subscribe({
      next: () => {
        this.messageService.show('success', 'OK', 'Category added successfully');
        void this.router.navigate(['/categ']);
      },
      error: err => this.messageService.show('danger', 'ERROR', err.error.error),
    });
  }

  updateCategory(): void {
    if (!this.newCategory.name.trim()) {
      this.messageService.show('danger', 'ERROR', 'A név megadása kötelező.');
      return;
    }

    this.apiService
      .update('categories', this.newCategory.ID.toString(), this.newCategory)
      .subscribe({
        next: () => {
          this.messageService.show('success', 'OK', 'Category updated successfully');
          void this.router.navigate(['/categ']);
        },
        error: err => this.messageService.show('danger', 'ERROR', err.error.error)
      });
  }
}