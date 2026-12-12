import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CategoryItem } from '../../app/interfaces/category';
import { MessageService } from '../../app/services/message';
import { CategoryComponent } from '../category.component/category.component';
import { ApiService } from '../../app/services/api.service';

@Component({
  imports: [CategoryComponent],
  selector: 'app-categ',
  styleUrl: './categ.scss',
  templateUrl: './categ.html',
})
export class Categ implements OnInit {
  categorys: CategoryItem[] = [];

  constructor(
    private apiService: ApiService,
    private messageService: MessageService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.apiService.selectAll('categories').subscribe({
      next: (res) => {
        this.categorys = res;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.messageService.show('danger', 'ERROR', err.error.error);
      },
    });
  }

  addCategory(): void {
    void this.router.navigate(['/categ/new']);
  }

  editCategory(category: CategoryItem): void {
    void this.router.navigate(['/categ/edit', category.ID]);
  }

  deleteCategory(category: CategoryItem): void {
    if (!confirm(`Biztosan törlöd ezt a kategóriát? - ${category.name}`)) return;

    this.apiService.delete('categories', category.ID.toString()).subscribe({
      next: (res) => {
        this.messageService.show('success', 'OK', 'Category deleted successfully');
        this.categorys = this.categorys.filter(item => item.ID !== category.ID);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.messageService.show( 'danger', 'ERROR', err.error.error);
      },
    });
  }
}