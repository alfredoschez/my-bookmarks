import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideSearch, lucideMoreVertical, lucideExternalLink, lucideLock, lucideGlobe, lucideLoader, lucideTrash2 } from '@ng-icons/lucide';
import { TranslocoDirective } from '@jsverse/transloco';
import { BookmarkService } from '../../core/bookmark.service';
import { AddBookmarkComponent } from './add-bookmark.component';

@Component({
  selector: 'app-bookmark-list',
  standalone: true,
  imports: [CommonModule, NgIcon, TranslocoDirective, AddBookmarkComponent],
  providers: [
    provideIcons({ lucidePlus, lucideSearch, lucideMoreVertical, lucideExternalLink, lucideLock, lucideGlobe, lucideLoader, lucideTrash2 })
  ],
  templateUrl: './bookmark-list.component.html',
  styleUrl: './bookmark-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookmarkListComponent {
  protected bookmarkService = inject(BookmarkService);
  protected isAddModalOpen = signal(false);
  protected searchQuery = signal('');
  
  bookmarks = computed(() => {
    const list = this.bookmarkService.bookmarks() || [];
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return list;
    return list.filter(b => 
      b.title.toLowerCase().includes(q) || 
      b.url.toLowerCase().includes(q) || 
      b.description?.toLowerCase().includes(q)
    );
  });

  protected openAddModal() {
    this.isAddModalOpen.set(true);
  }

  protected closeAddModal() {
    this.isAddModalOpen.set(false);
  }

  protected onSaveBookmark(data: any) {
    this.bookmarkService.create(data).then(() => {
      this.isAddModalOpen.set(false);
    });
  }

  protected async onDeleteBookmark(id: number) {
    if (confirm('¿Estás seguro de que quieres eliminar este marcador?')) {
      await this.bookmarkService.delete(id);
    }
  }
}
