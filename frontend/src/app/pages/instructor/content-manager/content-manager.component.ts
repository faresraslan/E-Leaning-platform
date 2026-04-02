import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { Section, Lesson } from '../../../core/models';

@Component({
  selector: 'app-content-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="content-page">
      <div class="container">
        <div class="page-header">
          <a routerLink="/instructor/dashboard" class="back-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back to Dashboard
          </a>
          <h1>Manage Course Content</h1>
          <p>Add sections and lessons to structure your course</p>
        </div>

        <div class="content-layout">
          <div class="sections-panel">
            <div class="panel-header">
              <h2>Sections</h2>
              <button class="btn-add" (click)="showAddSection.set(true)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add Section
              </button>
            </div>

            @if (showAddSection()) {
              <div class="add-form">
                <input type="text" [(ngModel)]="newSectionTitle" placeholder="Section title" />
                <div class="form-actions">
                  <button class="btn-sm" (click)="addSection()">Add</button>
                  <button class="btn-sm outline" (click)="showAddSection.set(false)">Cancel</button>
                </div>
              </div>
            }

            <div class="sections-list">
              @for (section of sections(); track section.id; let si = $index) {
                <div class="section-card" [class.active]="selectedSection()?.id === section.id">
                  <button class="section-btn" (click)="selectSection(section)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                    <div>
                      <strong>{{ section.title }}</strong>
                      <span>{{ section.lessons.length }} lessons</span>
                    </div>
                  </button>
                </div>
              }
            </div>
          </div>

          <div class="lessons-panel">
            @if (selectedSection()) {
              <div class="panel-header">
                <h2>{{ selectedSection()?.title }} - Lessons</h2>
                <button class="btn-add" (click)="showAddLesson.set(true)">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Add Lesson
                </button>
              </div>

              @if (showAddLesson()) {
                <div class="add-form lesson-form">
                  <input type="text" [(ngModel)]="newLesson.title" placeholder="Lesson title" />
                  <select [(ngModel)]="newLesson.lessonType">
                    <option value="video">Video</option>
                    <option value="text">Text</option>
                    <option value="pdf">PDF</option>
                  </select>
                  @if (newLesson.lessonType === 'video') {
                    <input type="url" [(ngModel)]="newLesson.videoUrl" placeholder="Video URL (YouTube/Vimeo)" />
                  }
                  <input type="number" [(ngModel)]="newLesson.durationMinutes" placeholder="Duration (minutes)" min="0" />
                  <div class="form-actions">
                    <button class="btn-sm" (click)="addLesson()">Add Lesson</button>
                    <button class="btn-sm outline" (click)="showAddLesson.set(false)">Cancel</button>
                  </div>
                </div>
              }

              <div class="lessons-list">
                @for (lesson of selectedSection()?.lessons; track lesson.id; let li = $index) {
                  <div class="lesson-card">
                    <div class="lesson-order">{{ li + 1 }}</div>
                    <div class="lesson-info">
                      <h4>{{ lesson.title }}</h4>
                      <div class="lesson-meta">
                        <span class="type-badge" [class]="lesson.lessonType">{{ lesson.lessonType }}</span>
                        <span>{{ lesson.durationMinutes }} min</span>
                        @if (lesson.isFreePreview) {
                          <span class="free-badge">Free Preview</span>
                        }
                      </div>
                    </div>
                  </div>
                }
                @if (!selectedSection()?.lessons?.length) {
                  <div class="empty-lessons">
                    <p>No lessons yet. Add your first lesson.</p>
                  </div>
                }
              </div>
            } @else {
              <div class="select-section">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                <p>Select a section to manage its lessons</p>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .content-page { background: #f8fafc; min-height: calc(100vh - 64px); padding: 40px 0; }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
    .page-header { margin-bottom: 32px; }
    .back-link { display: inline-flex; align-items: center; gap: 6px; color: #64748b; text-decoration: none; font-size: 0.9rem; margin-bottom: 16px; }
    .page-header h1 { font-size: 2rem; font-weight: 700; color: #1e293b; }
    .page-header p { color: #94a3b8; }
    .content-layout { display: grid; grid-template-columns: 380px 1fr; gap: 24px; align-items: start; }
    .sections-panel, .lessons-panel { background: white; border-radius: 16px; border: 1px solid #f1f5f9; overflow: hidden; }
    .panel-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #f1f5f9; }
    .panel-header h2 { font-size: 1.1rem; font-weight: 600; color: #1e293b; }
    .btn-add { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; background: #eff6ff; color: #2563eb; border: none; border-radius: 8px; font-weight: 600; font-size: 0.85rem; cursor: pointer; }
    .add-form { padding: 16px 20px; border-bottom: 1px solid #f1f5f9; display: flex; flex-direction: column; gap: 10px; }
    .add-form input, .add-form select { padding: 10px 14px; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.9rem; outline: none; }
    .add-form input:focus { border-color: #2563eb; }
    .form-actions { display: flex; gap: 8px; }
    .btn-sm { padding: 8px 16px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; background: #2563eb; color: white; border: none; }
    .btn-sm.outline { background: white; color: #64748b; border: 1px solid #e2e8f0; }
    .sections-list { max-height: 500px; overflow-y: auto; }
    .section-card { border-bottom: 1px solid #f8fafc; }
    .section-btn { display: flex; align-items: flex-start; gap: 10px; width: 100%; padding: 16px 20px; background: none; border: none; cursor: pointer; text-align: left; transition: background 0.2s; }
    .section-btn:hover { background: #f8fafc; }
    .section-card.active .section-btn { background: #eff6ff; }
    .section-btn strong { display: block; font-size: 0.9rem; color: #1e293b; }
    .section-btn span { font-size: 0.8rem; color: #94a3b8; }
    .lessons-panel { min-height: 400px; }
    .lesson-form { flex-direction: row; flex-wrap: wrap; }
    .lesson-form input, .lesson-form select { flex: 1; min-width: 150px; }
    .lessons-list { padding: 8px 0; }
    .lesson-card { display: flex; align-items: center; gap: 16px; padding: 16px 20px; border-bottom: 1px solid #f8fafc; }
    .lesson-order { width: 32px; height: 32px; border-radius: 8px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: 600; color: #64748b; flex-shrink: 0; }
    .lesson-info h4 { font-size: 0.95rem; color: #1e293b; margin-bottom: 4px; }
    .lesson-meta { display: flex; gap: 8px; align-items: center; font-size: 0.8rem; color: #94a3b8; }
    .type-badge { padding: 2px 8px; border-radius: 4px; font-weight: 600; text-transform: uppercase; font-size: 0.7rem; }
    .type-badge.video { background: #dbeafe; color: #2563eb; }
    .type-badge.text { background: #f3e8ff; color: #7c3aed; }
    .type-badge.pdf { background: #fef3c7; color: #d97706; }
    .free-badge { color: #16a34a; font-weight: 600; }
    .select-section { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; gap: 12px; }
    .select-section p { color: #94a3b8; }
    .empty-lessons { text-align: center; padding: 40px; color: #94a3b8; }
    @media (max-width: 768px) { .content-layout { grid-template-columns: 1fr; } }
  `]
})
export class ContentManagerComponent implements OnInit {
  sections = signal<Section[]>([]);
  selectedSection = signal<Section | null>(null);
  showAddSection = signal(false);
  showAddLesson = signal(false);
  newSectionTitle = '';
  newLesson = { title: '', lessonType: 'video', videoUrl: '', durationMinutes: 0 };

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    if (courseId) {
      this.api.getSections(courseId).subscribe(sections => {
        this.sections.set(sections);
        if (sections.length) this.selectedSection.set(sections[0]);
      });
    }
  }

  selectSection(section: Section): void {
    this.selectedSection.set(section);
  }

  addSection(): void {
    const courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    if (!this.newSectionTitle.trim()) return;
    this.api.createSection(courseId, {
      title: this.newSectionTitle,
      order: this.sections().length + 1,
      course: courseId
    }).subscribe(section => {
      this.sections.set([...this.sections(), { ...section, lessons: [] }]);
      this.newSectionTitle = '';
      this.showAddSection.set(false);
    });
  }

  addLesson(): void {
    const section = this.selectedSection();
    if (!section || !this.newLesson.title.trim()) return;
    const courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    this.api.createLesson(courseId, section.id, {
      ...this.newLesson,
      section: section.id,
      order: section.lessons.length + 1,
    }).subscribe(lesson => {
      const updated = this.sections().map(s => {
        if (s.id === section.id) {
          return { ...s, lessons: [...s.lessons, lesson] };
        }
        return s;
      });
      this.sections.set(updated);
      this.selectedSection.set(updated.find(s => s.id === section.id) || null);
      this.newLesson = { title: '', lessonType: 'video', videoUrl: '', durationMinutes: 0 };
      this.showAddLesson.set(false);
    });
  }
}
