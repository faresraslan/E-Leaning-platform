import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { VideoPlayerComponent } from '../../../shared/components/video-player/video-player.component';
import { ProgressBarComponent } from '../../../shared/components/progress-bar/progress-bar.component';
import { Enrollment, Lesson, Section } from '../../../core/models';

@Component({
  selector: 'app-course-learning',
  standalone: true,
  imports: [CommonModule, RouterLink, VideoPlayerComponent, ProgressBarComponent],
  template: `
    <div class="learning-page">
      <div class="learning-layout">
        <div class="main-content">
          <div class="video-section">
            <app-video-player [videoUrl]="currentLesson()?.videoUrl || ''" />
          </div>
          <div class="lesson-info">
            <h1>{{ currentLesson()?.title || 'Select a lesson' }}</h1>
            <div class="lesson-actions">
              <button class="btn-nav" (click)="prevLesson()" [disabled]="!hasPrev()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
                Previous
              </button>
              @if (currentLesson() && !isLessonCompleted(currentLesson()!.id)) {
                <button class="btn-complete" (click)="markComplete()">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Mark as Complete
                </button>
              } @else if (currentLesson()) {
                <span class="completed-label">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Completed
                </span>
              }
              <button class="btn-nav" (click)="nextLesson()" [disabled]="!hasNext()">
                Next
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          </div>
        </div>

        <div class="sidebar">
          <div class="sidebar-header">
            <h3>Course Content</h3>
            <app-progress-bar [value]="enrollment()?.progressPercentage || 0" size="sm" />
          </div>
          <div class="sidebar-content">
            @for (section of sections(); track section.id; let si = $index) {
              <div class="sidebar-section">
                <div class="section-title">{{ section.title }}</div>
                @for (lesson of section.lessons; track lesson.id) {
                  <button class="lesson-item" [class.active]="currentLesson()?.id === lesson.id" [class.completed]="isLessonCompleted(lesson.id)" (click)="selectLesson(lesson)">
                    <div class="lesson-check">
                      @if (isLessonCompleted(lesson.id)) {
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#16a34a" stroke="white" stroke-width="3"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10" fill="none" stroke="white"/></svg>
                      } @else {
                        <div class="check-circle"></div>
                      }
                    </div>
                    <span class="lesson-name">{{ lesson.title }}</span>
                    <span class="lesson-dur">{{ lesson.durationMinutes }}m</span>
                  </button>
                }
              </div>
            }

            @if (enrollment()?.course) {
              <div class="sidebar-quizzes">
                <h4>Quizzes</h4>
                <a [routerLink]="['/quiz', enrollment()?.course?.id]" class="quiz-link">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  Take Quiz
                </a>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .learning-page { background: #0f172a; min-height: calc(100vh - 64px); }
    .learning-layout { display: grid; grid-template-columns: 1fr 360px; min-height: calc(100vh - 64px); }
    .main-content { display: flex; flex-direction: column; }
    .video-section { padding: 24px; }
    .lesson-info { padding: 0 24px 24px; color: white; }
    .lesson-info h1 { font-size: 1.5rem; font-weight: 600; margin-bottom: 16px; }
    .lesson-actions { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .btn-nav { display: flex; align-items: center; gap: 6px; padding: 10px 16px; background: rgba(255,255,255,0.1); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 0.9rem; transition: all 0.2s; }
    .btn-nav:hover { background: rgba(255,255,255,0.2); }
    .btn-nav:disabled { opacity: 0.4; cursor: not-allowed; }
    .btn-complete { display: flex; align-items: center; gap: 6px; padding: 10px 20px; background: #2563eb; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 0.9rem; }
    .btn-complete:hover { background: #1d4ed8; }
    .completed-label { display: flex; align-items: center; gap: 6px; color: #16a34a; font-weight: 600; font-size: 0.9rem; }
    .sidebar { background: #1e293b; border-left: 1px solid #334155; overflow-y: auto; max-height: calc(100vh - 64px); }
    .sidebar-header { padding: 20px; border-bottom: 1px solid #334155; }
    .sidebar-header h3 { color: white; font-size: 1rem; margin-bottom: 12px; }
    .sidebar-content { padding: 16px 0; }
    .sidebar-section { margin-bottom: 8px; }
    .section-title { padding: 12px 20px; font-size: 0.8rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
    .lesson-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 12px 20px; background: none; border: none; cursor: pointer; color: #cbd5e1; font-size: 0.85rem; text-align: left; transition: all 0.2s; }
    .lesson-item:hover { background: rgba(255,255,255,0.05); }
    .lesson-item.active { background: rgba(37,99,235,0.2); color: #60a5fa; }
    .lesson-item.completed { color: #94a3b8; }
    .lesson-check { flex-shrink: 0; }
    .check-circle { width: 16px; height: 16px; border: 2px solid #475569; border-radius: 50%; }
    .lesson-name { flex: 1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .lesson-dur { font-size: 0.75rem; color: #64748b; }
    .sidebar-quizzes { padding: 16px 20px; border-top: 1px solid #334155; }
    .sidebar-quizzes h4 { color: #94a3b8; font-size: 0.85rem; margin-bottom: 12px; }
    .quiz-link { display: flex; align-items: center; gap: 8px; color: #60a5fa; text-decoration: none; font-size: 0.9rem; font-weight: 500; }
    @media (max-width: 900px) { .learning-layout { grid-template-columns: 1fr; } .sidebar { max-height: 400px; } }
  `]
})
export class CourseLearningComponent implements OnInit {
  enrollment = signal<Enrollment | null>(null);
  sections = signal<Section[]>([]);
  currentLesson = signal<Lesson | null>(null);
  completedLessons = signal<number[]>([]);

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const enrollmentId = Number(this.route.snapshot.paramMap.get('enrollmentId'));
    if (enrollmentId) {
      this.api.getEnrollment(enrollmentId).subscribe(e => {
        this.enrollment.set(e);
        if (e.course.sections) {
          this.sections.set(e.course.sections);
          const allLessons = e.course.sections.flatMap(s => s.lessons);
          if (allLessons.length) this.currentLesson.set(allLessons[0]);
        }
        this.completedLessons.set(
          e.lessonProgress?.filter(lp => lp.isCompleted).map(lp => lp.lesson.id) || []
        );
      });
    }
  }

  selectLesson(lesson: Lesson): void { this.currentLesson.set(lesson); }
  isLessonCompleted(id: number): boolean { return this.completedLessons().includes(id); }

  markComplete(): void {
    const lesson = this.currentLesson();
    const enrollment = this.enrollment();
    if (!lesson || !enrollment) return;
    this.api.updateLessonProgress(enrollment.id, lesson.id, { is_completed: true, watched_seconds: 0 }).subscribe(() => {
      this.completedLessons.set([...this.completedLessons(), lesson.id]);
    });
  }

  getFlatLessons(): Lesson[] {
    return this.sections().flatMap(s => s.lessons);
  }

  hasPrev(): boolean {
    const lessons = this.getFlatLessons();
    const idx = lessons.findIndex(l => l.id === this.currentLesson()?.id);
    return idx > 0;
  }

  hasNext(): boolean {
    const lessons = this.getFlatLessons();
    const idx = lessons.findIndex(l => l.id === this.currentLesson()?.id);
    return idx < lessons.length - 1;
  }

  prevLesson(): void {
    const lessons = this.getFlatLessons();
    const idx = lessons.findIndex(l => l.id === this.currentLesson()?.id);
    if (idx > 0) this.currentLesson.set(lessons[idx - 1]);
  }

  nextLesson(): void {
    const lessons = this.getFlatLessons();
    const idx = lessons.findIndex(l => l.id === this.currentLesson()?.id);
    if (idx < lessons.length - 1) this.currentLesson.set(lessons[idx + 1]);
  }
}
