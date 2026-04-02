import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Notification } from '../../../core/models';

@Component({
  selector: 'app-notification-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-item" [class.unread]="!notification.isRead" (click)="onRead.emit(notification.id)">
      <div class="notif-icon" [class]="notification.notificationType">
        @switch (notification.notificationType) {
          @case ('payment') { <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg> }
          @case ('course') { <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg> }
          @case ('quiz') { <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> }
          @default { <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> }
        }
      </div>
      <div class="notif-content">
        <h4>{{ notification.title }}</h4>
        <p>{{ notification.message }}</p>
        <span class="notif-time">{{ notification.createdAt | date:'short' }}</span>
      </div>
      @if (!notification.isRead) {
        <div class="unread-dot"></div>
      }
    </div>
  `,
  styles: [`
    .notification-item { display: flex; gap: 12px; padding: 16px; border-radius: 12px; cursor: pointer; transition: background 0.2s; position: relative; }
    .notification-item:hover { background: #f8fafc; }
    .notification-item.unread { background: #eff6ff; }
    .notif-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .notif-icon.payment { background: #fef3c7; color: #d97706; }
    .notif-icon.course { background: #dbeafe; color: #2563eb; }
    .notif-icon.quiz { background: #f3e8ff; color: #7c3aed; }
    .notif-icon.system { background: #f1f5f9; color: #64748b; }
    .notif-content h4 { font-size: 0.9rem; font-weight: 600; color: #1e293b; margin-bottom: 4px; }
    .notif-content p { font-size: 0.8rem; color: #64748b; line-height: 1.4; margin-bottom: 4px; }
    .notif-time { font-size: 0.75rem; color: #94a3b8; }
    .unread-dot { width: 8px; height: 8px; background: #2563eb; border-radius: 50%; position: absolute; top: 16px; right: 16px; }
  `]
})
export class NotificationItemComponent {
  @Input({ required: true }) notification!: Notification;
  @Output() onRead = new EventEmitter<number>();
}
