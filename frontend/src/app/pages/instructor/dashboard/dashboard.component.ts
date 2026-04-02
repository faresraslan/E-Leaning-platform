import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { CourseCardComponent } from '../../../shared/components/course-card/course-card.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { Course } from '../../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, CourseCardComponent, EmptyStateComponent],
  template: `
    <div class="dashboard-page">
      <div class="container">
        <div class="dashboard-header">
          <div>
            <h1>Instructor Dashboard</h1>
            <p>Welcome back, {{ authService.currentUser()?.firstName }}</p>
          </div>
          <a routerLink="/instructor/create-course" class="btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Course
          </a>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ totalCourses() }}</span>
              <span class="stat-label">Total Courses</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ totalStudents() }}</span>
              <span class="stat-label">Total Students</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">\${{ totalEarnings() | number:'1.0-0' }}</span>
              <span class="stat-label">Total Earnings</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon orange">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ avgRating() | number:'1.1-1' }}</span>
              <span class="stat-label">Average Rating</span>
            </div>
          </div>
        </div>

        <section class="section">
          <div class="section-header">
            <h2>Your Courses</h2>
          </div>
          @if (courses().length === 0) {
            <app-empty-state icon="courses" title="No courses yet" description="Create your first course and start sharing your knowledge with students." actionLabel="Create Course" actionLink="/instructor/create-course" />
          } @else {
            <div class="courses-grid">
              @for (course of courses(); track course.id) {
                <div class="course-manage-card">
                  <div class="card-image">
                    @if (course.thumbnail) {
                      <img [src]="course.thumbnail" [alt]="course.title" />
                    } @else {
                      <div class="placeholder"></div>
                    }
                    <span class="status-badge" [class]="course.status">{{ course.status }}</span>
                  </div>
                  <div class="card-body">
                    <h3>{{ course.title }}</h3>
                    <div class="card-stats">
                      <span>{{ course.totalStudents }} students</span>
                      <span>{{ course.totalLessons }} lessons</span>
                    </div>
                    <div class="card-actions">
                      <a [routerLink]="['/instructor/courses', course.id, 'content']" class="btn-sm">Manage Content</a>
                      <a [routerLink]="['/instructor/courses', course.id, 'students']" class="btn-sm outline">View Students</a>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page { background: #f8fafc; min-height: calc(100vh - 64px); padding: 40px 0; }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
    .dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
    .dashboard-header h1 { font-size: 2rem; font-weight: 700; color: #1e293b; }
    .dashboard-header p { color: #94a3b8; margin-top: 4px; }
    .btn-primary { display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px; background: #2563eb; color: white; border: none; border-radius: 10px; font-weight: 600; text-decoration: none; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px; margin-bottom: 40px; }
    .stat-card { background: white; border-radius: 16px; padding: 24px; display: flex; align-items: center; gap: 16px; border: 1px solid #f1f5f9; }
    .stat-icon { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .stat-icon.blue { background: #eff6ff; color: #2563eb; }
    .stat-icon.green { background: #f0fdf4; color: #16a34a; }
    .stat-icon.purple { background: #f5f3ff; color: #7c3aed; }
    .stat-icon.orange { background: #fff7ed; color: #ea580c; }
    .stat-value { display: block; font-size: 1.75rem; font-weight: 700; color: #1e293b; }
    .stat-label { font-size: 0.85rem; color: #94a3b8; }
    .section { margin-bottom: 40px; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .section-header h2 { font-size: 1.5rem; font-weight: 700; color: #1e293b; }
    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px; }
    .course-manage-card { background: white; border-radius: 16px; overflow: hidden; border: 1px solid #f1f5f9; }
    .card-image { position: relative; height: 160px; background: #f1f5f9; }
    .card-image img { width: 100%; height: 100%; object-fit: cover; }
    .placeholder { width: 100%; height: 100%; background: linear-gradient(135deg, #f8fafc, #e2e8f0); }
    .status-badge { position: absolute; top: 12px; right: 12px; padding: 4px 10px; border-radius: 6px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; }
    .status-badge.published { background: #dcfce7; color: #16a34a; }
    .status-badge.draft { background: #fef3c7; color: #d97706; }
    .card-body { padding: 20px; }
    .card-body h3 { font-size: 1.05rem; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
    .card-stats { display: flex; gap: 16px; font-size: 0.85rem; color: #94a3b8; margin-bottom: 16px; }
    .card-actions { display: flex; gap: 8px; }
    .btn-sm { padding: 8px 16px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; text-decoration: none; cursor: pointer; transition: all 0.2s; background: #2563eb; color: white; border: none; }
    .btn-sm:hover { background: #1d4ed8; }
    .btn-sm.outline { background: white; color: #475569; border: 1px solid #e2e8f0; }
    .btn-sm.outline:hover { border-color: #2563eb; color: #2563eb; }
    @media (max-width: 768px) { .dashboard-header { flex-direction: column; gap: 16px; align-items: flex-start; } }
  `]
})
export class DashboardComponent implements OnInit {
  courses = signal<Course[]>([]);
  totalCourses = signal(0);
  totalStudents = signal(0);
  totalEarnings = signal(0);
  avgRating = signal(0);

  constructor(private api: ApiService, public authService: AuthService) {}

  ngOnInit(): void {
    this.api.getMyCourses().subscribe({
      next: (res) => {
        this.courses.set(res.results);
        this.totalCourses.set(res.count);
        this.totalStudents.set(res.results.reduce((sum, c) => sum + c.totalStudents, 0));
        this.avgRating.set(
          res.results.length > 0 
            ? res.results.reduce((sum, c) => sum + c.rating, 0) / res.results.length 
            : 0
        );
      }
    });
  }
}
