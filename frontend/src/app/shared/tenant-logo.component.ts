import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-tenant-logo',
  standalone: true,
  template: `
    <div class="flex items-center gap-3" role="img" [attr.aria-label]="tenantName() + ' logo'">
      @if (logoUrl()) {
        <img [src]="logoUrl()" [alt]="tenantName()" class="w-8 h-8 rounded-lg object-contain">
      } @else {
        <div class="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold" aria-hidden="true">
          {{ tenantName().charAt(0) }}
        </div>
      }
      <span class="font-bold text-lg tracking-tight text-slate-800">{{ tenantName() }}</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TenantLogoComponent {
  tenantName = input.required<string>();
  logoUrl = input<string | null>(null);
}
