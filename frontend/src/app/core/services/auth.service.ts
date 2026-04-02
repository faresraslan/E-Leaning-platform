import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of } from 'rxjs';
import { User, AuthTokens, LoginRequest, RegisterRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API_URL = 'http://localhost:8000/api/v1/users';

  private currentUserSignal = signal<User | null>(null);
  private tokensSignal = signal<AuthTokens | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokensSignal());
  readonly isInstructor = computed(() => this.currentUserSignal()?.role === 'instructor');
  readonly isStudent = computed(() => this.currentUserSignal()?.role === 'student');

  constructor(private http: HttpClient, private router: Router) {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const tokens = localStorage.getItem('tokens');
    const user = localStorage.getItem('user');
    if (tokens) this.tokensSignal.set(JSON.parse(tokens));
    if (user) this.currentUserSignal.set(JSON.parse(user));
  }

  login(data: LoginRequest): Observable<{ user: User; tokens: AuthTokens }> {
    return this.http.post<any>(`${this.API_URL}/login/`, data).pipe(
      tap(response => {
        const tokens = { access: response.access, refresh: response.refresh };
        this.tokensSignal.set(tokens);
        localStorage.setItem('tokens', JSON.stringify(tokens));
        this.loadProfile();
      })
    );
  }

  register(data: RegisterRequest): Observable<{ user: User; tokens: AuthTokens }> {
    return this.http.post<any>(`${this.API_URL}/register/`, data).pipe(
      tap(response => {
        this.currentUserSignal.set(response.user);
        this.tokensSignal.set(response.tokens);
        localStorage.setItem('tokens', JSON.stringify(response.tokens));
        localStorage.setItem('user', JSON.stringify(response.user));
      })
    );
  }

  loadProfile(): void {
    this.http.get<User>(`${this.API_URL}/profile/`).subscribe({
      next: (user) => {
        this.currentUserSignal.set(user);
        localStorage.setItem('user', JSON.stringify(user));
      },
      error: () => this.logout()
    });
  }

  logout(): void {
    this.currentUserSignal.set(null);
    this.tokensSignal.set(null);
    localStorage.removeItem('tokens');
    localStorage.removeItem('user');
    this.router.navigate(['/auth/login']);
  }

  getAccessToken(): string | null {
    return this.tokensSignal()?.access ?? null;
  }

  getRefreshToken(): string | null {
    return this.tokensSignal()?.refresh ?? null;
  }

  refreshAccessToken(): Observable<any> {
    const refresh = this.getRefreshToken();
    if (!refresh) return of(null);

    return this.http.post<any>(`${this.API_URL}/token/refresh/`, { refresh }).pipe(
      tap(response => {
        const tokens = { access: response.access, refresh: response.refresh || refresh };
        this.tokensSignal.set(tokens);
        localStorage.setItem('tokens', JSON.stringify(tokens));
      }),
      catchError(() => {
        this.logout();
        return of(null);
      })
    );
  }
}
