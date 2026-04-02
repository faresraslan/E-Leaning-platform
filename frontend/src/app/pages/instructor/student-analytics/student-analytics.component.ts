import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ProgressBarComponent } from '../../../shared/components/progress-bar/progress-bar.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { Enrollment } from '../../../core/models';

@Component({
  selector: 'app-student-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink, ProgressBarComponent, EmptyStateComponent],
  template: `
    <div class="analytics-page">
      <div class="container">
        <div class="page-header">
          <a routerLink="/instructor/dashboard" class="back-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back to Dashboard
          </a>
          <h1>Student Analytics</h1>
          <p>Track your students' progress and engagement</p>
        </div>

        @if (loading()) {
          <div class="loading">Loading student data...</div>
        } @else if (enrollments().length === 0) {
          <app-empty-state icon="students" title="No students yet" description="Students will appear here once they enroll in your course." />
        } @else {
          <div class="stats-row">
            <div class="mini-stat">
              <span class="value">{{ enrollments().length }}</span>
              <span class="label">Total Enrolled</span>
            </div>
            <div class="mini-stat">
              <span class="value">{{ completedCount() }}</span>
              <span class="label">Completed</span>
            </div>
            <div class="mini-stat">
              <span class="value">{{ avgProgress() | number:'1.0-0' }}%</span>
              <span class="label">Avg Progress</span>
            </div>
          </div>

          <div class="students-table-wrapper">
            <table class="students-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Progress</th>
                  <th>Enrolled</th>
                  <th>Last Activity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (enrollment of enrollments(); track enrollment.id) {
                  <tr (click)="selectStudent(enrollment)" [class.selected]="selectedStudent()?.id === enrollment.id">
                    <td>
                      <div class="student-cell">
                        <div class="student-avatar">
                          {{ enrollment.course?.instructor?.firstName?.charAt(0) || 'S' }}
                        </div>
                        <div>
                          <strong>{{ enrollment.course?.instructor?.firstName || 'Student' }}</strong>
                          <span>{{ enrollment.course?.instructor?.username || '' }}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <app-progress-bar [value]="enrollment.progressPercentage" size="sm" />
                    </td>
                    <td>{{ enrollment.enrolledAt | date:'mediumDate' }}</td>
                    <td>{{ enrollment.enrolledAt | date:'mediumDate' }}</td>
                    <td>
                      @if (enrollment.progressPercentage >= 100) {
                        <span class="status completed">Completed</span>
                      } @else if (enrollment.progressPercentage > 0) {
                        <span class="status active">Active</span>
                      } @else {
                        <span class="status not-started">Not Started</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          @if (selectedStudent()) {
            <div class="student-detail">
              <h3>Student Details</h3>
              <div class="detail-grid">
                <div class="detail-card">
                  <h4>Progress</h4>
                  <app-progress-bar [value]="selectedStudent()!.progressPercentage" [showLabel]="true" size="lg" />
                </div>
                <div class="detail-card">
                  <h4>Quiz Scores</h4>
                  <p class="placeholder-text">Quiz scores will appear here after the student takes quizzes.</p>
                </div>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .analytics-page { background: #f8fafc; min-height: calc(100vh - 64px); padding: 40px 0; }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
    .page-header { margin-bottom: 32px; }
    .back-link { display: inline-flex; align-items: center; gap: 6px; color: #64748b; text-decoration: none; font-size: 0.9rem; margin-bottom: 16px; }
    .page-header h1 { font-size: 2rem; font-weight: 700; color: #1e293b; }
    .page-header p { color: #94a3b8; }
    .loading { text-align: center; padding: 60px; color: #94a3b8; }
    .stats-row { display: flex; gap: 24px; margin-bottom: 32px; }
    .mini-stat { background: white; border-radius: 12px; padding: 20px 28px; border: 1px solid #f1f5f9; }
    .mini-stat .value { display: block; font-size: 1.75rem; font-weight: 700; color: #1e293b; }
    .mini-stat .label { font-size: 0.85rem; color: #94a3b8; }
    .students-table-wrapper { background: white; border-radius: 16px; overflow: hidden; border: 1px solid #f1f5f9; margin-bottom: 32px; }
    .students-table { width: 100%; border-collapse: collapse; }
    .students-table th { text-align: left; padding: 14px 20px; font-size: 0.8rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; background: #f8fafc; border-bottom: 1px solid #f1f5f9; }
    .students-table td { padding: 16px 20px; border-bottom: 1px solid #f8fafc; font-size: 0.9rem; color: #475569; }
    .students-table tr { cursor: pointer; transition: background 0.2s; }
    .students-table tr:hover { background: #f8fafc; }
    .students-table tr.selected { background: #eff6ff; }
    .student-cell { display: flex; align-items: center; gap: 12px; }
    .student-avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #818cf8, #c084fc); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.85rem; flex-shrink: 0; }
    .student-cell strong { display: block; font-size: 0.9rem; color: #1e293b; }
    .student-cell span { font-size: 0.8rem; color: #94a3b8; }
    .status { padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; }
    .status.completed { background: #dcfce7; color: #16a34a; }
    .status.active { background: #dbeafe; color: #2563eb; }
    .status.not-started { background: #f1f5f9; color: #94a3b8; }
    .student-detail { background: white; border-radius: 16px; padding: 24px; border: 1px solid #f1f5f9; }
    .student-detail h3 { font-size: 1.25rem; font-weight: 600; color: #1e293b; margin-bottom: 20px; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .detail-card { background: #f8fafc; border-radius: 12px; padding: 20px; }
    .detail-card h4 { font-size: 0.95rem; color: #1e293b; margin-bottom: 12px; }
    .placeholder-text { color: #94a3b8; font-size: 0.85rem; }
    @media (max-width: 768px) { .stats-row { flex-wrap: wrap; } .detail-grid { grid-template-columns: 1fr; } .students-table-wrapper { overflow-x: auto; } }
  `]
})
export class StudentAnalyticsComponent implements OnInit {
  enrollments = signal<Enrollment[]>([]);
  selectedStudent = signal<Enrollment | null>(null);
  loading = signal(true);

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    if (courseId) {
      this.api.getCourseStudents(courseId).subscribe({
        next: (data) => { this.enrollments.set(data); this.loading.set(false); },
        error: () => this.loading.set(false)
      });
    }
  }

  completedCount(): number {
    return this.enrollments().filter(e => e.progressPercentage >= 100).length;
  }

  avgProgress(): number {
    const enrollments = this.enrollments();
    if (!enrollments.length) return 0;
    return enrollments.reduce((sum, e) => sum + e.progressPercentage, 0) / enrollments.length;
  }

  selectStudent(enrollment: Enrollment): void {
    this.selectedStudent.set(this.selectedStudent()?.id === enrollment.id ? null : enrollment);
  }
}
