import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideFolder, lucidePlus, lucideTrash2, lucideEdit2, lucideX, lucideCheck } from '@ng-icons/lucide';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { BookmarkService } from '../../core/bookmark.service';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, NgIcon, TranslocoDirective],
  providers: [
    provideIcons({ lucideFolder, lucidePlus, lucideTrash2, lucideEdit2, lucideX, lucideCheck })
  ],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryListComponent {
  protected bookmarkService = inject(BookmarkService);
  protected transloco = inject(TranslocoService);
  
  protected isAdding = signal(false);
  protected parentId = signal<number | null>(null);
  protected editingId = signal<number | null>(null);
  protected newCategoryName = signal('');
  protected editCategoryName = signal('');

  protected onAdd() {
    if (!this.newCategoryName().trim()) return;
    this.bookmarkService.createCategory(
      this.newCategoryName().trim(), 
      this.parentId() || undefined
    ).then(() => {
      this.newCategoryName.set('');
      this.parentId.set(null);
      this.isAdding.set(false);
    });
  }

  // Helper to open the add form for a specific parent
  protected openAddUnder(parentId: number) {
    this.parentId.set(parentId);
    this.isAdding.set(true);
  }

  protected onEdit(id: number, name: string) {
    this.editingId.set(id);
    this.editCategoryName.set(name);
  }

  protected onSaveEdit(id: number) {
    if (!this.editCategoryName().trim()) return;
    this.bookmarkService.updateCategory(id, this.editCategoryName().trim()).then(() => {
      this.editingId.set(null);
    });
  }

  protected onDelete(id: number, count: number) {
    if (count > 0) {
      alert(this.transloco.translate('delete_error_not_empty'));
      return;
    }
    if (confirm(this.transloco.translate('delete_confirm'))) {
      this.bookmarkService.deleteCategory(id);
    }
  }
}
