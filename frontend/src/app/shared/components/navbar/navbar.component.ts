import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar" [class.rtl]="langService.isRtl()">
      <div class="navbar-container">
        <a routerLink="/" class="navbar-brand">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#2563EB"/>
            <path d="M8 12L16 8L24 12L16 16L8 12Z" fill="white"/>
            <path d="M8 16L16 20L24 16" stroke="white" stroke-width="2" stroke-linecap="round"/>
            <path d="M8 20L16 24L24 20" stroke="white" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span class="brand-text">LearnHub</span>
        </a>

        <div class="navbar-links" [class.active]="mobileMenuOpen()">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            {{ langService.isRtl() ? 'الرئيسية' : 'Home' }}
          </a>
          @if (authService.isAuthenticated() && authService.isStudent()) {
            <a routerLink="/my-courses" routerLinkActive="active">
              {{ langService.isRtl() ? 'كورساتي' : 'My Courses' }}
            </a>
          }
          @if (authService.isAuthenticated() && authService.isInstructor()) {
            <a routerLink="/instructor/dashboard" routerLinkActive="active">
              {{ langService.isRtl() ? 'لوحة التحكم' : 'Dashboard' }}
            </a>
          }
        </div>

        <div class="navbar-actions">
          <button class="lang-toggle" (click)="langService.toggleLanguage()">
            {{ langService.isRtl() ? 'EN' : 'عربي' }}
          </button>

          @if (authService.isAuthenticated()) {
            <div class="notification-wrapper">
              <button class="icon-btn" (click)="toggleNotifications()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                @if (unreadCount() > 0) {
                  <span class="badge">{{ unreadCount() }}</span>
                }
              </button>
            </div>

            <div class="user-menu">
              <button class="user-btn" (click)="toggleUserMenu()">
                <div class="avatar">
                  {{ authService.currentUser()?.firstName?.charAt(0) || 'U' }}
                </div>
              </button>
              @if (userMenuOpen()) {
                <div class="dropdown">
                  <div class="dropdown-header">
                    <strong>{{ authService.currentUser()?.firstName }} {{ authService.currentUser()?.lastName }}</strong>
                    <span class="role-badge">{{ authService.currentUser()?.role }}</span>
                  </div>
                  <div class="dropdown-divider"></div>
                  <a routerLink="/my-courses" (click)="userMenuOpen.set(false)">
                    {{ langService.isRtl() ? 'كورساتي' : 'My Courses' }}
                  </a>
                  <button (click)="logout()">{{ langService.isRtl() ? 'تسجيل الخروج' : 'Logout' }}</button>
                </div>
              }
            </div>
          } @else {
            <a routerLink="/auth/login" class="btn btn-outline">
              {{ langService.isRtl() ? 'تسجيل الدخول' : 'Login' }}
            </a>
            <a routerLink="/auth/register" class="btn btn-primary">
              {{ langService.isRtl() ? 'إنشاء حساب' : 'Sign Up' }}
            </a>
          }

          <button class="mobile-toggle" (click)="mobileMenuOpen.set(!mobileMenuOpen())">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
      background: rgba(255,255,255,0.95); backdrop-filter: blur(12px);
      border-bottom: 1px solid #e5e7eb; height: 64px;
    }
    .navbar-container {
      max-width: 1280px; margin: 0 auto; padding: 0 24px;
      display: flex; align-items: center; justify-content: space-between; height: 100%;
    }
    .navbar-brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
    .brand-text { font-size: 1.25rem; font-weight: 700; color: #1e293b; }
    .navbar-links { display: flex; gap: 32px; }
    .navbar-links a { text-decoration: none; color: #64748b; font-weight: 500; font-size: 0.95rem; transition: color 0.2s; padding: 8px 0; }
    .navbar-links a:hover, .navbar-links a.active { color: #2563eb; }
    .navbar-actions { display: flex; align-items: center; gap: 12px; }
    .lang-toggle { background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px 12px; font-size: 0.85rem; font-weight: 600; cursor: pointer; color: #475569; transition: all 0.2s; }
    .lang-toggle:hover { background: #e2e8f0; }
    .icon-btn { position: relative; background: none; border: none; cursor: pointer; padding: 8px; border-radius: 8px; color: #64748b; transition: all 0.2s; }
    .icon-btn:hover { background: #f1f5f9; color: #2563eb; }
    .badge { position: absolute; top: 2px; right: 2px; background: #ef4444; color: white; font-size: 0.65rem; border-radius: 50%; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-weight: 700; }
    .user-menu { position: relative; }
    .user-btn { background: none; border: none; cursor: pointer; padding: 4px; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #2563eb, #7c3aed); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.9rem; }
    .dropdown { position: absolute; top: calc(100% + 8px); right: 0; background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.12); border: 1px solid #e5e7eb; min-width: 200px; overflow: hidden; z-index: 100; }
    .dropdown-header { padding: 16px; display: flex; flex-direction: column; gap: 4px; }
    .dropdown-header strong { font-size: 0.9rem; color: #1e293b; }
    .role-badge { font-size: 0.75rem; color: #2563eb; background: #eff6ff; padding: 2px 8px; border-radius: 4px; width: fit-content; text-transform: capitalize; }
    .dropdown-divider { height: 1px; background: #e5e7eb; }
    .dropdown a, .dropdown button { display: block; width: 100%; text-align: left; padding: 12px 16px; text-decoration: none; color: #475569; font-size: 0.9rem; border: none; background: none; cursor: pointer; transition: background 0.2s; }
    .dropdown a:hover, .dropdown button:hover { background: #f8fafc; color: #2563eb; }
    .btn { padding: 8px 20px; border-radius: 8px; font-weight: 600; font-size: 0.9rem; text-decoration: none; transition: all 0.2s; display: inline-flex; align-items: center; }
    .btn-outline { border: 1.5px solid #e2e8f0; color: #475569; background: white; }
    .btn-outline:hover { border-color: #2563eb; color: #2563eb; }
    .btn-primary { background: #2563eb; color: white; border: 1.5px solid #2563eb; }
    .btn-primary:hover { background: #1d4ed8; }
    .mobile-toggle { display: none; background: none; border: none; cursor: pointer; padding: 8px; color: #64748b; }
    .notification-wrapper { position: relative; }
    .rtl .dropdown { right: auto; left: 0; }
    @media (max-width: 768px) {
      .navbar-links { display: none; position: absolute; top: 64px; left: 0; right: 0; background: white; flex-direction: column; padding: 16px; border-bottom: 1px solid #e5e7eb; gap: 8px; }
      .navbar-links.active { display: flex; }
      .mobile-toggle { display: block; }
      .btn-outline { display: none; }
    }
  `]
})
export class NavbarComponent {
  mobileMenuOpen = signal(false);
  userMenuOpen = signal(false);
  notificationsOpen = signal(false);
  unreadCount = signal(0);

  constructor(
    public authService: AuthService,
    public langService: LanguageService
  ) {}

  toggleUserMenu() { this.userMenuOpen.set(!this.userMenuOpen()); }
  toggleNotifications() { this.notificationsOpen.set(!this.notificationsOpen()); }
  logout() {
    this.userMenuOpen.set(false);
    this.authService.logout();
  }
}
