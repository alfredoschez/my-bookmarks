import { inject, Injectable, resource, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

export interface Bookmark {
  id: number;
  url: string;
  title: string;
  description?: string;
  categoryId?: number | null;
  category?: { name: string };
  isPrivate: boolean;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class BookmarkService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  // Current session context
  tenantId = signal(1);
  userId = signal(1);

  // Resource to fetch all bookmarks
  bookmarksResource = resource({
    loader: () => {
      return lastValueFrom(
        this.http.get<Bookmark[]>(`${this.apiUrl}/bookmarks`, { 
          params: { tenantId: this.tenantId() } 
        })
      );
    },
  });

  bookmarks = computed(() => this.bookmarksResource.value() || []);
  isLoading = this.bookmarksResource.isLoading;
  error = this.bookmarksResource.error;

  async create(data: Partial<Bookmark>) {
    const payload = { ...data, tenantId: this.tenantId(), userId: this.userId() };
    const result = await lastValueFrom(this.http.post<Bookmark>(`${this.apiUrl}/bookmarks`, payload));
    this.bookmarksResource.reload();
    return result;
  }

  async update(id: number, data: Partial<Bookmark>) {
    const result = await lastValueFrom(this.http.put<Bookmark>(`${this.apiUrl}/bookmarks/${id}`, data));
    this.bookmarksResource.reload();
    return result;
  }

  async delete(id: number) {
    await lastValueFrom(this.http.delete(`${this.apiUrl}/bookmarks/${id}`));
    this.bookmarksResource.reload();
  }

  // Resource to fetch all categories
  categoriesResource = resource({
    loader: () => lastValueFrom(this.http.get<any[]>(`${this.apiUrl}/categories`, { 
      params: { tenantId: this.tenantId() } 
    }))
  });
  categories = computed(() => this.categoriesResource.value() || []);

  async createCategory(name: string, parentId?: number) {
    const result = await lastValueFrom(this.http.post(`${this.apiUrl}/categories`, {
      name,
      tenantId: this.tenantId(),
      parentId
    }));
    this.categoriesResource.reload();
    return result;
  }

  async updateCategory(id: number, name: string, parentId?: number) {
    const result = await lastValueFrom(this.http.put(`${this.apiUrl}/categories/${id}`, { name, parentId }));
    this.categoriesResource.reload();
    return result;
  }

  async deleteCategory(id: number) {
    await lastValueFrom(this.http.delete(`${this.apiUrl}/categories/${id}`));
    this.categoriesResource.reload();
  }

  getCategories() {
    return this.http.get<any[]>(`${this.apiUrl}/categories`, { params: { tenantId: this.tenantId() } });
  }
}
