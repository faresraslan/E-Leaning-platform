import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { VideoPlayerComponent } from '../../../shared/components/video-player/video-player.component';
import { ProgressBarComponent } from '../../../shared/components/progress-bar/progress-bar.component';
import { Course } from '../../../core/models';

@Component({
  selector: 'app-course-details',
  standalone: true,
  imports: [CommonModule, RouterLink, VideoPlayerComponent, ProgressBarComponent],
  template: `
    <div class="course-details" *ngIf="course()">
      <div class="details-hero">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-info">
              <span class="category" *ngIf="course()?.category">{{ course()?.category?.name }}</span>
              <h1>{{ course()?.title }}</h1>
              <p class="short-desc">{{ course()?.shortDescription }}</p>
              <div class="course-meta">
                <span class="rating">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  {{ course()?.rating | number:'1.1-1' }} ({{ course()?.totalRatings }} reviews)
                </span>
                <span>{{ course()?.totalStudents }} students</span>
                <span>{{ course()?.durationHours }} hours</span>
                <span>{{ course()?.totalLessons }} lessons</span>
              </div>
              <div class="instructor-info">
                <div class="instructor-avatar">{{ course()?.instructor?.firstName?.charAt(0) }}</div>
                <div>
                  <strong>{{ course()?.instructor?.firstName }} {{ course()?.instructor?.lastName }}</strong>
                  <span>Instructor</span>
                </div>
              </div>
            </div>
            <div class="hero-card">
              <div class="card-preview">
                <app-video-player [videoUrl]="course()?.previewVideo || ''" />
              </div>
              <div class="card-body">
                <div class="price-section">
                  @if (course()?.isFree) {
                    <span class="price free">Free</span>
                  } @else {
                    @if (course()?.discountPrice) {
                      <span class="price">\${{ course()?.effectivePrice }}</span>
                      <span class="old-price">\${{ course()?.price }}</span>
                    } @else {
                      <span class="price">\${{ course()?.price }}</span>
                    }
                  }
                </div>
                @if (course()?.isEnrolled) {
                  <a [routerLink]="['/learn', enrollmentId()" class="btn-primary full-width">Continue Learning</a>
                } @else if (course()?.isFree) {
                  <button class="btn-primary full-width" (click)="enrollFree()">Enroll for Free</button>
                } @else {
                  <a [routerLink]="['/payment', course()?.id]" class="btn-primary full-width">Buy Now</a>
                }
                <div class="card-features">
                  <div class="feature"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>{{ course()?.durationHours }} hours of content</div>
                  <div class="feature"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>{{ course()?.totalLessons }} lessons</div>
                  <div class="feature"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>Downloadable resources</div>
                  <div class="feature"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Lifetime access</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="container details-content">
        <div class="content-main">
          <section class="section">
            <h2>About This Course</h2>
            <div class="description" [innerHTML]="course()?.description"></div>
          </section>

          <section class="section">
            <h2>Course Curriculum</h2>
            <div class="curriculum">
              @for (section of course()?.sections; track section.id; let i = $index) {
                <div class="curriculum-section">
                  <button class="section-header" (click)="toggleSection(i)">
                    <div class="section-title">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                      <strong>{{ section.title }}</strong>
                    </div>
                    <span class="section-meta">{{ section.lessons.length }} lessons</span>
                  </button>
                  @if (expandedSections().includes(i)) {
                    <div class="lessons-list">
                      @for (lesson of section.lessons; track lesson.id) {
                        <div class="lesson-item">
                          <div class="lesson-icon">
                            @if (lesson.lessonType === 'video') {
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                            } @else if (lesson.lessonType === 'pdf') {
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                            } @else {
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/></svg>
                            }
                          </div>
                          <span class="lesson-title">{{ lesson.title }}</span>
                          <span class="lesson-duration">{{ lesson.durationMinutes }}min</span>
                          @if (lesson.isFreePreview) {
                            <span class="free-badge">Free</span>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          </section>

          <section class="section">
            <h2>Instructor</h2>
            <div class="instructor-card">
              <div class="instructor-avatar large">{{ course()?.instructor?.firstName?.charAt(0) }}</div>
              <div class="instructor-details">
                <h3>{{ course()?.instructor?.firstName }} {{ course()?.instructor?.lastName }}</h3>
                <p>{{ course()?.instructor?.bio || 'Experienced instructor passionate about teaching.' }}</p>
                <div class="instructor-stats">
                  <span>{{ course()?.instructor?.totalCourses }} courses</span>
                  <span>{{ course()?.instructor?.totalStudents }} students</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .course-details { background: #f8fafc; }
    .details-hero { background: #0f172a; color: white; padding: 48px 0; }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
    .hero-grid { display: grid; grid-template-columns: 1fr 400px; gap: 48px; align-items: start; }
    .category { display: inline-block; background: rgba(37,99,235,0.2); color: #60a5fa; padding: 4px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; margin-bottom: 12px; }
    .hero-info h1 { font-size: 2rem; font-weight: 700; line-height: 1.3; margin-bottom: 12px; }
    .short-desc { color: rgba(255,255,255,0.75); font-size: 1.05rem; line-height: 1.6; margin-bottom: 16px; }
    .course-meta { display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 20px; font-size: 0.9rem; color: rgba(255,255,255,0.7); }
    .rating { display: flex; align-items: center; gap: 4px; color: #f59e0b; }
    .instructor-info { display: flex; align-items: center; gap: 12px; }
    .instructor-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #818cf8, #c084fc); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem; }
    .instructor-info strong { display: block; font-size: 0.95rem; }
    .instructor-info span { font-size: 0.8rem; color: rgba(255,255,255,0.6); }
    .hero-card { background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3); position: sticky; top: 80px; }
    .card-preview { padding: 16px 16px 0; }
    .card-body { padding: 24px; }
    .price-section { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .price { font-size: 2rem; font-weight: 800; color: #1e293b; }
    .price.free { color: #16a34a; }
    .old-price { font-size: 1.1rem; color: #94a3b8; text-decoration: line-through; }
    .btn-primary { display: block; text-align: center; padding: 14px; background: #2563eb; color: white; border: none; border-radius: 10px; font-size: 1rem; font-weight: 600; cursor: pointer; text-decoration: none; transition: all 0.2s; }
    .btn-primary:hover { background: #1d4ed8; }
    .full-width { width: 100%; box-sizing: border-box; }
    .card-features { margin-top: 24px; display: flex; flex-direction: column; gap: 12px; }
    .feature { display: flex; align-items: center; gap: 10px; font-size: 0.9rem; color: #475569; }
    .details-content { padding: 48px 0; }
    .content-main { max-width: 800px; }
    .section { margin-bottom: 48px; }
    .section h2 { font-size: 1.5rem; font-weight: 700; color: #1e293b; margin-bottom: 20px; }
    .description { color: #475569; line-height: 1.8; }
    .curriculum-section { background: white; border-radius: 12px; margin-bottom: 8px; overflow: hidden; border: 1px solid #e2e8f0; }
    .section-header { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; background: none; border: none; cursor: pointer; }
    .section-title { display: flex; align-items: center; gap: 8px; }
    .section-title strong { font-size: 0.95rem; color: #1e293b; }
    .section-meta { font-size: 0.85rem; color: #94a3b8; }
    .lessons-list { border-top: 1px solid #f1f5f9; }
    .lesson-item { display: flex; align-items: center; gap: 12px; padding: 14px 20px 14px 44px; border-bottom: 1px solid #f8fafc; }
    .lesson-icon { color: #94a3b8; flex-shrink: 0; }
    .lesson-title { flex: 1; font-size: 0.9rem; color: #475569; }
    .lesson-duration { font-size: 0.8rem; color: #94a3b8; }
    .free-badge { background: #dcfce7; color: #16a34a; font-size: 0.7rem; font-weight: 600; padding: 2px 8px; border-radius: 4px; }
    .instructor-card { display: flex; gap: 20px; background: white; padding: 24px; border-radius: 14px; border: 1px solid #e2e8f0; }
    .instructor-avatar.large { width: 72px; height: 72px; font-size: 1.5rem; flex-shrink: 0; }
    .instructor-details h3 { font-size: 1.1rem; color: #1e293b; margin-bottom: 8px; }
    .instructor-details p { color: #64748b; font-size: 0.9rem; line-height: 1.6; margin-bottom: 12px; }
    .instructor-stats { display: flex; gap: 16px; font-size: 0.85rem; color: #94a3b8; }
    @media (max-width: 900px) {
      .hero-grid { grid-template-columns: 1fr; }
      .hero-card { position: static; }
    }
  `]
})
export class CourseDetailsComponent implements OnInit {
  course = signal<Course | null>(null);
  expandedSections = signal<number[]>([0]);
  enrollmentId = signal<number | null>(null);

  constructor(private route: ActivatedRoute, private router: Router, private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.api.getCourse(slug).subscribe(course => {
        this.course.set(course);
      });
    }
  }

  toggleSection(index: number): void {
    const expanded = this.expandedSections();
    if (expanded.includes(index)) {
      this.expandedSections.set(expanded.filter(i => i !== index));
    } else {
      this.expandedSections.set([...expanded, index]);
    }
  }

  enrollFree(): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/auth/login']);
      return;
    }
    const courseId = this.course()?.id;
    if (courseId) {
      this.api.enrollInCourse(courseId).subscribe({
        next: (enrollment) => this.router.navigate(['/learn', enrollment.id]),
        error: () => {}
      });
    }
  }
}
