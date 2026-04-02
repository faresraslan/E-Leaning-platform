import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Course } from '../../../core/models';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="course-card" [routerLink]="['/course', course.slug]">
      <div class="card-image">
        @if (course.thumbnail) {
          <img [src]="course.thumbnail" [alt]="course.title" />
        } @else {
          <div class="placeholder-image">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
              <rect x="2" y="2" width="20" height="20" rx="2"/>
              <circle cx="8" cy="8" r="2"/>
              <path d="M2 15l5-5 5 5"/>
              <path d="M12 12l3-3 7 7"/>
            </svg>
          </div>
        }
        <span class="level-badge" [class]="course.level">{{ course.level }}</span>
      </div>
      <div class="card-body">
        <div class="card-category" *ngIf="course.category">{{ course.category.name }}</div>
        <h3 class="card-title">{{ course.title }}</h3>
        <div class="card-instructor">
          <div class="instructor-avatar">
            {{ course.instructor?.firstName?.charAt(0) || 'I' }}
          </div>
          <span>{{ course.instructor?.firstName }} {{ course.instructor?.lastName }}</span>
        </div>
        <div class="card-meta">
          <span class="rating">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            {{ course.rating | number:'1.1-1' }}
            <span class="rating-count">({{ course.totalRatings }})</span>
          </span>
          <span class="duration">{{ course.durationHours }}h</span>
          <span class="lessons">{{ course.totalLessons }} lessons</span>
        </div>
        <div class="card-footer">
          <div class="price">
            @if (course.isFree) {
              <span class="free">Free</span>
            } @else {
              @if (course.discountPrice) {
                <span class="original-price">\${{ course.price }}</span>
                <span class="current-price">\${{ course.effectivePrice }}</span>
              } @else {
                <span class="current-price">\${{ course.price }}</span>
              }
            }
          </div>
          <button class="enroll-btn" (click)="$event.stopPropagation()">
            {{ course.isEnrolled ? 'Continue' : 'Enroll' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .course-card { background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.06); border: 1px solid #f1f5f9; transition: all 0.3s ease; cursor: pointer; }
    .course-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.1); }
    .card-image { position: relative; height: 180px; overflow: hidden; background: #f1f5f9; }
    .card-image img { width: 100%; height: 100%; object-fit: cover; }
    .placeholder-image { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #f8fafc, #e2e8f0); }
    .level-badge { position: absolute; top: 12px; left: 12px; padding: 4px 10px; border-radius: 6px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; }
    .level-badge.beginner { background: #dcfce7; color: #16a34a; }
    .level-badge.intermediate { background: #fef3c7; color: #d97706; }
    .level-badge.advanced { background: #fce7f3; color: #db2777; }
    .card-body { padding: 20px; }
    .card-category { font-size: 0.75rem; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
    .card-title { font-size: 1.05rem; font-weight: 600; color: #1e293b; line-height: 1.4; margin-bottom: 12px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .card-instructor { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    .instructor-avatar { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg, #818cf8, #c084fc); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 600; }
    .card-instructor span { font-size: 0.85rem; color: #64748b; }
    .card-meta { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; font-size: 0.8rem; color: #94a3b8; }
    .rating { display: flex; align-items: center; gap: 4px; color: #f59e0b; font-weight: 600; }
    .rating-count { color: #94a3b8; font-weight: 400; }
    .card-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 16px; border-top: 1px solid #f1f5f9; }
    .price { display: flex; align-items: center; gap: 8px; }
    .current-price { font-size: 1.15rem; font-weight: 700; color: #1e293b; }
    .original-price { font-size: 0.85rem; color: #94a3b8; text-decoration: line-through; }
    .free { font-size: 1.15rem; font-weight: 700; color: #16a34a; }
    .enroll-btn { background: #2563eb; color: white; border: none; padding: 8px 18px; border-radius: 8px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: all 0.2s; }
    .enroll-btn:hover { background: #1d4ed8; }
  `]
})
export class CourseCardComponent {
  @Input({ required: true }) course!: Course;
}
