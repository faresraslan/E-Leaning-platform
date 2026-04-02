import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ProgressBarComponent } from '../../../shared/components/progress-bar/progress-bar.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { Enrollment } from '../../../core/models';

@Component({
  selector: 'app-my-courses',
  standalone: true,
  imports: [CommonModule, RouterLink, ProgressBarComponent, EmptyStateComponent],
  template: `
    <div class="my-courses-page">
      <div class="container">
        <div class="page-header">
          <h1>My Courses</h1>
          <p>Continue where you left off</p>
        </div>

        @if (loading()) {
          <div class="loading">Loading your courses...</div>
        } @else if (enrollments().length === 0) {
          <app-empty-state icon="courses" title="No courses yet" description="You haven't enrolled in any courses. Browse our catalog and start learning!" actionLabel="Browse Courses" actionLink="/" />
        } @else {
          <div class="courses-grid">
            @for (enrollment of enrollments(); track enrollment.id) {
              <div class="enrollment-card">
                <div class="card-image">
                  @if (enrollment.course.thumbnail) {
                    <img [src]="enrollment.course.thumbnail" [alt]="enrollment.course.title" />
                  } @else {
                    <div class="placeholder"></div>
                  }
                  @if (enrollment.progressPercentage >= 100) {
                    <div class="completed-badge">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                      Completed
                    </div>
                  }
                </div>
                <div class="card-body">
                  <h3>{{ enrollment.course.title }}</h3>
                  <p class="instructor">{{ enrollment.course.instructor?.firstName }} {{ enrollment.course.instructor?.lastName }}</p>
                  <app-progress-bar [value]="enrollment.progressPercentage" label="Progress" [showLabel]="true" size="md" />
                  <a [routerLink]="['/learn', enrollment.id]" class="btn-resume">
                    @if (enrollment.progressPercentage >= 100) {
                      Review Course
                    } @else if (enrollment.progressPercentage > 0) {
                      Resume Learning
                    } @else {
                      Start Learning
                    }
                  </a>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .my-courses-page { background: #f8fafc; min-height: calc(100vh - 64px); padding: 40px 0; }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
    .page-header { margin-bottom: 32px; }
    .page-header h1 { font-size: 2rem; font-weight: 700; color: #1e293b; margin-bottom: 4px; }
    .page-header p { color: #94a3b8; }
    .loading { text-align: center; padding: 60px; color: #94a3b8; }
    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 24px; }
    .enrollment-card { background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.06); border: 1px solid #f1f5f9; transition: all 0.3s; }
    .enrollment-card:hover { box-shadow: 0 8px 30px rgba(0,0,0,0.08); }
    .card-image { position: relative; height: 180px; background: #f1f5f9; }
    .card-image img { width: 100%; height: 100%; object-fit: cover; }
    .placeholder { width: 100%; height: 100%; background: linear-gradient(135deg, #f8fafc, #e2e8f0); }
    .completed-badge { position: absolute; top: 12px; right: 12px; background: #16a34a; color: white; padding: 6px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: 600; display: flex; align-items: center; gap: 4px; }
    .card-body { padding: 20px; }
    .card-body h3 { font-size: 1.1rem; font-weight: 600; color: #1e293b; margin-bottom: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .instructor { color: #94a3b8; font-size: 0.85rem; margin-bottom: 16px; }
    .btn-resume { display: block; text-align: center; margin-top: 16px; padding: 12px; background: #2563eb; color: white; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 0.9rem; transition: all 0.2s; }
    .btn-resume:hover { background: #1d4ed8; }
  `]
})
export class MyCoursesComponent implements OnInit {
  enrollments = signal<Enrollment[]>([]);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getEnrollments().subscribe({
      next: (data) => { this.enrollments.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
