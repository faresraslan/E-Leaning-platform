import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-wrapper" [class]="'size-' + size">
      <div class="progress-label" *ngIf="showLabel">
        <span>{{ label }}</span>
        <span class="progress-value">{{ value | number:'1.0-0' }}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" [style.width.%]="value" [class]="color"></div>
      </div>
    </div>
  `,
  styles: [`
    .progress-wrapper { width: 100%; }
    .progress-label { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 0.85rem; color: #64748b; }
    .progress-value { font-weight: 600; color: #1e293b; }
    .progress-track { width: 100%; height: 8px; background: #e2e8f0; border-radius: 99px; overflow: hidden; }
    .size-sm .progress-track { height: 4px; }
    .size-lg .progress-track { height: 12px; }
    .progress-fill { height: 100%; border-radius: 99px; transition: width 0.5s ease; }
    .progress-fill.blue { background: linear-gradient(90deg, #2563eb, #3b82f6); }
    .progress-fill.green { background: linear-gradient(90deg, #16a34a, #22c55e); }
    .progress-fill.purple { background: linear-gradient(90deg, #7c3aed, #a78bfa); }
  `]
})
export class ProgressBarComponent {
  @Input() value = 0;
  @Input() label = '';
  @Input() showLabel = false;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() color: 'blue' | 'green' | 'purple' = 'blue';
}
