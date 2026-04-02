import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private currentLang = signal<string>('en');

  readonly language = this.currentLang.asReadonly();
  readonly isRtl = () => this.currentLang() === 'ar';

  constructor() {
    const saved = localStorage.getItem('language') || 'en';
    this.setLanguage(saved);
  }

  setLanguage(lang: string): void {
    this.currentLang.set(lang);
    localStorage.setItem('language', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }

  toggleLanguage(): void {
    this.setLanguage(this.currentLang() === 'en' ? 'ar' : 'en');
  }
}
