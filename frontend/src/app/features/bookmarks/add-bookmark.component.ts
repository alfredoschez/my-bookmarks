import { ChangeDetectionStrategy, Component, inject, output, signal, resource, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideX, lucideLink, lucideType, lucideAlignLeft, lucideLayers,
  lucideSparkles, lucideLock, lucideGlobe, lucideLoader
} from '@ng-icons/lucide';
import { TranslocoDirective } from '@jsverse/transloco';
import { BookmarkService } from '../../core/bookmark.service';

const API = 'http://localhost:3000/api';

@Component({
  selector: 'app-add-bookmark',
  standalone: true,
  imports: [CommonModule, NgIcon, TranslocoDirective],
  providers: [
    provideIcons({ lucideX, lucideLink, lucideType, lucideAlignLeft, lucideLayers, lucideSparkles, lucideLock, lucideGlobe, lucideLoader })
  ],
  templateUrl: './add-bookmark.component.html',
  styleUrl: './add-bookmark.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddBookmarkComponent {
  private http = inject(HttpClient);
  private bookmarkService = inject(BookmarkService);

  close = output<void>();
  save = output<any>();

  protected url = signal('');
  protected title = signal('');
  protected description = signal('');
  protected categoryId = signal<number | null>(null);
  protected isPrivate = signal(false);
  protected isClassifying = signal(false);
  protected isFetchingMeta = signal(false);

  // Load existing categories
  protected categoriesResource = resource({
    loader: () => lastValueFrom(this.bookmarkService.getCategories())
  });
  protected categories = computed(() => this.categoriesResource.value() || []);

  protected flatCategories = computed(() => {
    const flattened: { id: number, name: string, level: number }[] = [];
    const walk = (cats: any[], level = 0) => {
      for (const cat of cats) {
        flattened.push({ id: cat.id, name: cat.name, level });
        if (cat.children?.length) walk(cat.children, level + 1);
      }
    };
    walk(this.categories());
    return flattened;
  });

  protected levelIndent(level: number): string {
    return '—'.repeat(level * 2);
  }

  /** Called when the URL input loses focus */
  protected onUrlBlur() {
    const u = this.url().trim();
    if (!u || this.title()) return; // already has a title, skip

    try { new URL(u); } catch { return; } // not a valid URL

    this.isFetchingMeta.set(true);
    this.http.get<{ title: string; description: string }>(
      `${API}/bookmarks/metadata`, { params: { url: u } }
    ).subscribe({
      next: (meta) => {
        if (meta.title && !this.title()) this.title.set(meta.title);
        if (meta.description && !this.description()) this.description.set(meta.description);
        this.isFetchingMeta.set(false);
      },
      error: () => this.isFetchingMeta.set(false),
    });
  }

  protected onCancel() {
    this.close.emit();
  }

  protected onSuggestAI() {
    this.isClassifying.set(true);
    // Placeholder — real AI call in next phase
    setTimeout(() => this.isClassifying.set(false), 1500);
  }

  protected onSubmit() {
    this.save.emit({
      url: this.url(),
      title: this.title(),
      description: this.description(),
      categoryId: this.categoryId(),
      isPrivate: this.isPrivate(),
    });
  }
}
