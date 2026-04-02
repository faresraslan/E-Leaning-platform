import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-header">
          <a routerLink="/" class="logo">
            <svg width="40" height="40" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="#2563EB"/>
              <path d="M8 12L16 8L24 12L16 16L8 12Z" fill="white"/>
              <path d="M8 16L16 20L24 16" stroke="white" stroke-width="2" stroke-linecap="round"/>
              <path d="M8 20L16 24L24 20" stroke="white" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </a>
          <h1>Create your account</h1>
          <p>Start your learning journey today</p>
        </div>

        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }

        <form (ngSubmit)="onRegister()" class="auth-form">
          <div class="form-row">
            <div class="form-group">
              <label for="firstName">First Name</label>
              <input type="text" id="firstName" [(ngModel)]="form.firstName" name="firstName" placeholder="John" required />
            </div>
            <div class="form-group">
              <label for="lastName">Last Name</label>
              <input type="text" id="lastName" [(ngModel)]="form.lastName" name="lastName" placeholder="Doe" required />
            </div>
          </div>

          <div class="form-group">
            <label for="username">Username</label>
            <input type="text" id="username" [(ngModel)]="form.username" name="username" placeholder="johndoe" required />
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" [(ngModel)]="form.email" name="email" placeholder="john@example.com" required />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" [(ngModel)]="form.password" name="password" placeholder="Min 8 characters" required />
          </div>

          <div class="form-group">
            <label for="passwordConfirm">Confirm Password</label>
            <input type="password" id="passwordConfirm" [(ngModel)]="form.passwordConfirm" name="passwordConfirm" placeholder="Confirm your password" required />
          </div>

          <div class="form-group">
            <label>I want to</label>
            <div class="role-selector">
              <button type="button" class="role-option" [class.active]="form.role === 'student'" (click)="form.role = 'student'">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                <span>Learn</span>
                <small>As a student</small>
              </button>
              <button type="button" class="role-option" [class.active]="form.role === 'instructor'" (click)="form.role = 'instructor'">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                <span>Teach</span>
                <small>As an instructor</small>
              </button>
            </div>
          </div>

          <button type="submit" class="btn-submit" [disabled]="loading()">
            @if (loading()) {
              <span class="spinner"></span>
              Creating account...
            } @else {
              Create Account
            }
          </button>
        </form>

        <p class="auth-footer">
          Already have an account? <a routerLink="/auth/login">Sign in</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 20px; }
    .auth-container { width: 100%; max-width: 480px; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.08); }
    .auth-header { text-align: center; margin-bottom: 32px; }
    .auth-header h1 { font-size: 1.75rem; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
    .auth-header p { color: #94a3b8; font-size: 0.95rem; }
    .logo { display: inline-block; margin-bottom: 20px; }
    .alert-error { background: #fef2f2; color: #dc2626; padding: 12px 16px; border-radius: 10px; margin-bottom: 20px; font-size: 0.9rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-group { margin-bottom: 18px; }
    .form-group label { display: block; font-size: 0.85rem; font-weight: 600; color: #475569; margin-bottom: 8px; }
    .form-group input { width: 100%; padding: 12px 16px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 0.95rem; transition: all 0.2s; outline: none; box-sizing: border-box; }
    .form-group input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
    .role-selector { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .role-option { padding: 16px; border: 1.5px solid #e2e8f0; border-radius: 12px; background: white; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 6px; transition: all 0.2s; color: #64748b; }
    .role-option:hover { border-color: #2563eb; }
    .role-option.active { border-color: #2563eb; background: #eff6ff; color: #2563eb; }
    .role-option span { font-weight: 600; font-size: 0.95rem; }
    .role-option small { font-size: 0.75rem; color: #94a3b8; }
    .btn-submit { width: 100%; padding: 14px; background: #2563eb; color: white; border: none; border-radius: 10px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .btn-submit:hover { background: #1d4ed8; }
    .btn-submit:disabled { opacity: 0.7; cursor: not-allowed; }
    .spinner { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.6s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .auth-footer { text-align: center; margin-top: 24px; color: #94a3b8; font-size: 0.9rem; }
    .auth-footer a { color: #2563eb; font-weight: 600; text-decoration: none; }
  `]
})
export class RegisterComponent {
  form = {
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    passwordConfirm: '',
    role: 'student'
  };
  loading = signal(false);
  error = signal('');

  constructor(private authService: AuthService, private router: Router) {}

  onRegister(): void {
    if (this.form.password !== this.form.passwordConfirm) {
      this.error.set('Passwords do not match');
      return;
    }
    this.loading.set(true);
    this.error.set('');

    this.authService.register(this.form).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading.set(false);
        const errors = err.error;
        if (typeof errors === 'object') {
          const messages = Object.values(errors).flat();
          this.error.set(messages.join('. '));
        } else {
          this.error.set('Registration failed. Please try again.');
        }
      }
    });
  }
}
