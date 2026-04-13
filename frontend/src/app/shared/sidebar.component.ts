import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookmark, lucideFolder, lucideUsers, lucideSettings, lucideSearch, lucideGlobe } from '@ng-icons/lucide';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TenantLogoComponent } from '../shared/tenant-logo.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [NgIcon, TenantLogoComponent, TranslocoDirective, RouterLink, RouterLinkActive],
  providers: [
    provideIcons({ lucideBookmark, lucideFolder, lucideUsers, lucideSettings, lucideSearch, lucideGlobe })
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  private translocoService = inject(TranslocoService);
  
  protected currentTenantName = signal('Equipo Demo');
  protected currentLogoUrl = signal<string | null>('/logo.png');
  protected currentLang = signal(this.translocoService.getActiveLang());

  protected menuItems = signal([
    { key: 'bookmarks', icon: 'lucideBookmark', route: '/bookmarks' },
    { key: 'categories', icon: 'lucideFolder', route: '/categories' },
    { key: 'users', icon: 'lucideUsers', route: '/users' },
    { key: 'settings', icon: 'lucideSettings', route: '/settings' },
  ]);

  switchLang(lang: string) {
    this.translocoService.setActiveLang(lang);
    this.currentLang.set(lang);
  }
}
