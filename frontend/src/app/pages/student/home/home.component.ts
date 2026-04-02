import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { LanguageService } from '../../../core/services/language.service';
import { CourseCardComponent } from '../../../shared/components/course-card/course-card.component';
import { Course, Category } from '../../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, CourseCardComponent],
  template: `
    <div class="home-page">
      <section class="hero">
        <div class="container">
          <div class="hero-content">
            <h1>{{ langService.isRtl() ? 'ابدأ رحلة التعلم اليوم' : 'Start Your Learning Journey Today' }}</h1>
            <p>{{ langService.isRtl() ? 'اكتشف آلاف الدورات التدريبية من أفضل المدربين حول العالم' : 'Discover thousands of courses from expert instructors worldwide' }}</p>
            <div class="hero-search">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" [(ngModel)]="searchQuery" (keyup.enter)="searchCourses()" [placeholder]="langService.isRtl() ? 'ابحث عن دورة...' : 'Search for courses...'" />
              <button (click)="searchCourses()">{{ langService.isRtl() ? 'بحث' : 'Search' }}</button>
            </div>
            <div class="hero-stats">
              <div class="stat"><strong>10K+</strong><span>{{ langService.isRtl() ? 'طالب' : 'Students' }}</span></div>
              <div class="stat"><strong>500+</strong><span>{{ langService.isRtl() ? 'دورة' : 'Courses' }}</span></div>
              <div class="stat"><strong>100+</strong><span>{{ langService.isRtl() ? 'مدرب' : 'Instructors' }}</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="categories-section">
        <div class="container">
          <h2>{{ langService.isRtl() ? 'التصنيفات' : 'Browse Categories' }}</h2>
          <div class="categories-grid">
            @for (cat of categories(); track cat.id) {
              <button class="category-card" (click)="filterByCategory(cat.slug)">
                <div class="cat-icon">{{ cat.icon || '&#128218;' }}</div>
                <span>{{ cat.name }}</span>
                <small>{{ cat.coursesCount }} {{ langService.isRtl() ? 'دورة' : 'courses' }}</small>
              </button>
            }
          </div>
        </div>
      </section>

      <section class="courses-section">
        <div class="container">
          <div class="section-header">
            <h2>{{ langService.isRtl() ? 'الدورات المميزة' : 'Featured Courses' }}</h2>
            <a routerLink="/" class="view-all">{{ langService.isRtl() ? 'عرض الكل' : 'View All' }}</a>
          </div>
          <div class="courses-grid">
            @for (course of featuredCourses(); track course.id) {
              <app-course-card [course]="course" />
            }
          </div>
        </div>
      </section>

      <section class="courses-section">
        <div class="container">
          <div class="section-header">
            <h2>{{ langService.isRtl() ? 'أحدث الدورات' : 'Latest Courses' }}</h2>
          </div>
          <div class="courses-grid">
            @for (course of courses(); track course.id) {
              <app-course-card [course]="course" />
            }
          </div>
          @if (courses().length === 0 && !loading()) {
            <div class="no-results">
              <p>{{ langService.isRtl() ? 'لا توجد دورات متاحة حالياً' : 'No courses available yet' }}</p>
            </div>
          }
          @if (loading()) {
            <div class="loading-grid">
              @for (i of [1,2,3,4,5,6]; track i) {
                <div class="skeleton-card"><div class="skeleton-img"></div><div class="skeleton-body"><div class="skeleton-line"></div><div class="skeleton-line short"></div></div></div>
              }
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-page { background: #f8fafc; }
    .hero { background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #3b82f6 100%); padding: 80px 0; color: white; position: relative; overflow: hidden; }
    .hero::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 80px; background: linear-gradient(to top, #f8fafc, transparent); }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
    .hero-content { max-width: 640px; }
    .hero h1 { font-size: 2.75rem; font-weight: 800; line-height: 1.2; margin-bottom: 16px; }
    .hero p { font-size: 1.15rem; color: rgba(255,255,255,0.85); margin-bottom: 32px; line-height: 1.6; }
    .hero-search { display: flex; align-items: center; background: white; border-radius: 14px; padding: 6px 6px 6px 16px; gap: 12px; max-width: 500px; }
    .hero-search input { flex: 1; border: none; outline: none; font-size: 0.95rem; color: #1e293b; min-width: 0; }
    .hero-search input::placeholder { color: #94a3b8; }
    .hero-search button { background: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 10px; font-weight: 600; cursor: pointer; white-space: nowrap; }
    .hero-stats { display: flex; gap: 40px; margin-top: 40px; }
    .stat { display: flex; flex-direction: column; }
    .stat strong { font-size: 1.5rem; font-weight: 700; }
    .stat span { font-size: 0.85rem; color: rgba(255,255,255,0.75); }
    .categories-section, .courses-section { padding: 60px 0; }
    .categories-section h2, .courses-section h2 { font-size: 1.75rem; font-weight: 700; color: #1e293b; margin-bottom: 24px; }
    .categories-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; }
    .category-card { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 24px 16px; background: white; border: 1px solid #e2e8f0; border-radius: 14px; cursor: pointer; transition: all 0.2s; }
    .category-card:hover { border-color: #2563eb; box-shadow: 0 4px 20px rgba(37,99,235,0.1); }
    .cat-icon { font-size: 2rem; }
    .category-card span { font-weight: 600; color: #1e293b; font-size: 0.9rem; }
    .category-card small { color: #94a3b8; font-size: 0.8rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .view-all { color: #2563eb; font-weight: 600; text-decoration: none; font-size: 0.95rem; }
    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; }
    .no-results { text-align: center; padding: 40px; color: #94a3b8; }
    .loading-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; }
    .skeleton-card { background: white; border-radius: 16px; overflow: hidden; }
    .skeleton-img { height: 180px; background: linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
    .skeleton-body { padding: 20px; }
    .skeleton-line { height: 16px; background: linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 4px; margin-bottom: 12px; }
    .skeleton-line.short { width: 60%; }
    @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
    @media (max-width: 768px) {
      .hero h1 { font-size: 2rem; }
      .hero-stats { gap: 24px; }
      .courses-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HomeComponent implements OnInit {
  featuredCourses = signal<Course[]>([]);
  courses = signal<Course[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  searchQuery = '';

  constructor(private api: ApiService, public langService: LanguageService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.api.getFeaturedCourses().subscribe(courses => this.featuredCourses.set(courses));
    this.api.getCourses({ status: 'published' }).subscribe({
      next: (res) => { this.courses.set(res.results); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
    this.api.getCategories().subscribe(cats => this.categories.set(cats));
  }

  searchCourses(): void {
    this.loading.set(true);
    this.api.getCourses({ search: this.searchQuery }).subscribe({
      next: (res) => { this.courses.set(res.results); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  filterByCategory(slug: string): void {
    this.loading.set(true);
    this.api.getCourses({ category: slug }).subscribe({
      next: (res) => { this.courses.set(res.results); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
