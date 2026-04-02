import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="empty-state">
      <div class="empty-icon">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5">
          @switch (icon) {
            @case ('courses') {
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
            }
            @case ('students') {
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            }
            @case ('payments') {
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
              <line x1="1" y1="10" x2="23" y2="10"/>
            }
            @default {
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            }
          }
        </svg>
      </div>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
      @if (actionLabel && actionLink) {
        <a [routerLink]="actionLink" class="btn-primary">{{ actionLabel }}</a>
      }
    </div>
  `,
  styles: [`
    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; text-align: center; }
    .empty-icon { margin-bottom: 24px; }
    h3 { font-size: 1.25rem; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
    p { font-size: 0.95rem; color: #94a3b8; max-width: 400px; margin-bottom: 24px; }
    .btn-primary { background: #2563eb; color: white; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 0.95rem; transition: all 0.2s; }
    .btn-primary:hover { background: #1d4ed8; }
  `]
})
export class EmptyStateComponent {
  @Input() icon: 'courses' | 'students' | 'payments' | 'default' = 'default';
  @Input() title = 'Nothing here yet';
  @Input() description = 'Get started by creating something new.';
  @Input() actionLabel = '';
  @Input() actionLink = '';
}
