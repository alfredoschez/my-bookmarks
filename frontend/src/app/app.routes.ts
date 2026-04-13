import { Routes } from '@angular/router';
import { BookmarkListComponent } from './features/bookmarks/bookmark-list.component';
import { CategoryListComponent } from './features/categories/category-list.component';

export const routes: Routes = [
  { path: '', redirectTo: 'bookmarks', pathMatch: 'full' },
  { path: 'bookmarks', component: BookmarkListComponent },
  { path: 'categories', component: CategoryListComponent },
];
