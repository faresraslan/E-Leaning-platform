import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-create-course',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="create-page">
      <div class="container">
        <div class="page-header">
          <a routerLink="/instructor/dashboard" class="back-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back to Dashboard
          </a>
          <h1>Create New Course</h1>
          <p>Fill in the details to create your course</p>
        </div>

        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }

        <form (ngSubmit)="onSubmit()" class="create-form">
          <div class="form-card">
            <h2>Basic Information</h2>
            
            <div class="form-group">
              <label for="title">Course Title *</label>
              <input type="text" id="title" [(ngModel)]="form.title" name="title" placeholder="e.g., Complete Python Bootcamp" required />
            </div>

            <div class="form-group">
              <label for="shortDescription">Short Description</label>
              <input type="text" id="shortDescription" [(ngModel)]="form.shortDescription" name="shortDescription" placeholder="Brief overview (shown in cards)" maxlength="500" />
            </div>

            <div class="form-group">
              <label for="description">Full Description *</label>
              <textarea id="description" [(ngModel)]="form.description" name="description" rows="8" placeholder="Detailed course description..." required></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="level">Level *</label>
                <select id="level" [(ngModel)]="form.level" name="level">
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div class="form-group">
                <label for="language">Language *</label>
                <select id="language" [(ngModel)]="form.language" name="language">
                  <option value="en">English</option>
                  <option value="ar">Arabic</option>
                </select>
              </div>
            </div>
          </div>

          <div class="form-card">
            <h2>Pricing</h2>
            <div class="form-row">
              <div class="form-group">
                <label for="price">Price (USD) *</label>
                <input type="number" id="price" [(ngModel)]="form.price" name="price" placeholder="0" min="0" step="0.01" />
                <small>Set to 0 for a free course</small>
              </div>
              <div class="form-group">
                <label for="discountPrice">Discount Price</label>
                <input type="number" id="discountPrice" [(ngModel)]="form.discountPrice" name="discountPrice" placeholder="Optional" min="0" step="0.01" />
              </div>
            </div>
          </div>

          <div class="form-card">
            <h2>Course Thumbnail</h2>
            <div class="upload-area" (click)="fileInput.click()">
              <input #fileInput type="file" accept="image/*" (change)="onFileSelected($event)" hidden />
              @if (thumbnailPreview()) {
                <img [src]="thumbnailPreview()" alt="Thumbnail preview" class="thumb-preview" />
              } @else {
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                <p>Click to upload thumbnail</p>
                <small>Recommended: 1280x720px, JPG or PNG</small>
              }
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-outline" (click)="saveDraft()">Save as Draft</button>
            <button type="submit" class="btn-primary" [disabled]="loading()">
              @if (loading()) { Creating... } @else { Create Course }
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .create-page { background: #f8fafc; min-height: calc(100vh - 64px); padding: 40px 0; }
    .container { max-width: 800px; margin: 0 auto; padding: 0 24px; }
    .page-header { margin-bottom: 32px; }
    .back-link { display: inline-flex; align-items: center; gap: 6px; color: #64748b; text-decoration: none; font-size: 0.9rem; margin-bottom: 16px; }
    .back-link:hover { color: #2563eb; }
    .page-header h1 { font-size: 2rem; font-weight: 700; color: #1e293b; margin-bottom: 4px; }
    .page-header p { color: #94a3b8; }
    .alert-error { background: #fef2f2; color: #dc2626; padding: 12px 16px; border-radius: 10px; margin-bottom: 20px; }
    .form-card { background: white; border-radius: 16px; padding: 28px; border: 1px solid #f1f5f9; margin-bottom: 20px; }
    .form-card h2 { font-size: 1.2rem; font-weight: 600; color: #1e293b; margin-bottom: 20px; }
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; font-size: 0.85rem; font-weight: 600; color: #475569; margin-bottom: 8px; }
    .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 12px 16px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 0.95rem; outline: none; box-sizing: border-box; font-family: inherit; transition: border-color 0.2s; }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
    .form-group small { display: block; margin-top: 6px; font-size: 0.8rem; color: #94a3b8; }
    .form-group textarea { resize: vertical; min-height: 120px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .upload-area { border: 2px dashed #e2e8f0; border-radius: 14px; padding: 40px; text-align: center; cursor: pointer; transition: all 0.2s; }
    .upload-area:hover { border-color: #2563eb; background: #eff6ff; }
    .upload-area p { color: #64748b; margin: 12px 0 4px; font-weight: 500; }
    .upload-area small { color: #94a3b8; font-size: 0.8rem; }
    .thumb-preview { max-width: 300px; max-height: 200px; border-radius: 10px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; }
    .btn-outline { padding: 12px 24px; background: white; color: #475569; border: 1.5px solid #e2e8f0; border-radius: 10px; font-weight: 600; cursor: pointer; }
    .btn-primary { padding: 12px 28px; background: #2563eb; color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; }
    .btn-primary:disabled { opacity: 0.7; }
    @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
  `]
})
export class CreateCourseComponent {
  form = {
    title: '',
    shortDescription: '',
    description: '',
    level: 'beginner',
    language: 'en',
    price: 0,
    discountPrice: null as number | null,
  };
  thumbnailFile: File | null = null;
  thumbnailPreview = signal('');
  loading = signal(false);
  error = signal('');

  constructor(private api: ApiService, private router: Router) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.thumbnailFile = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => this.thumbnailPreview.set(e.target?.result as string);
      reader.readAsDataURL(this.thumbnailFile);
    }
  }

  onSubmit(): void {
    this.loading.set(true);
    this.error.set('');
    const formData = new FormData();
    Object.entries(this.form).forEach(([key, val]) => {
      if (val !== null && val !== undefined) formData.append(key, String(val));
    });
    if (this.thumbnailFile) formData.append('thumbnail', this.thumbnailFile);
    formData.append('status', 'published');

    this.api.createCourse(formData).subscribe({
      next: (course) => {
        this.loading.set(false);
        this.router.navigate(['/instructor/courses', course.id, 'content']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set('Failed to create course. Please check all fields.');
      }
    });
  }

  saveDraft(): void {
    this.loading.set(true);
    const formData = new FormData();
    Object.entries(this.form).forEach(([key, val]) => {
      if (val !== null && val !== undefined) formData.append(key, String(val));
    });
    formData.append('status', 'draft');

    this.api.createCourse(formData).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/instructor/dashboard']);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Failed to save draft.');
      }
    });
  }
}
