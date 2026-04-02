import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-quiz-progress',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="qp-bar">
      @for (i of items; track i) {
        <div class="qp-segment" [class.active]="i <= current" [class.current]="i === current"></div>
      }
    </div>
  `,
  styles: [`
    .qp-bar { display: flex; gap: 4px; margin-bottom: 24px; }
    .qp-segment { flex: 1; height: 4px; background: #e2e8f0; border-radius: 2px; }
    .qp-segment.active { background: #2563eb; }
    .qp-segment.current { background: #2563eb; box-shadow: 0 0 8px rgba(37,99,235,0.4); }
  `]
})
export class QuizProgressComponent {
  @Input() current = 1;
  @Input() total = 0;
  get items() { return Array.from({ length: this.total }, (_, i) => i + 1); }
}
