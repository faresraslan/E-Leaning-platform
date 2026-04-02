import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-video-player',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="video-container">
      @if (safeUrl) {
        <iframe [src]="safeUrl" frameborder="0" allowfullscreen></iframe>
      } @else {
        <div class="video-placeholder">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          <p>No video available</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .video-container { position: relative; width: 100%; padding-bottom: 56.25%; background: #0f172a; border-radius: 12px; overflow: hidden; }
    iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
    .video-placeholder { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
    .video-placeholder p { color: #94a3b8; font-size: 0.9rem; }
  `]
})
export class VideoPlayerComponent {
  @Input() set videoUrl(value: string) {
    this.safeUrl = value ? this.sanitizer.bypassSecurityTrustResourceUrl(value) : null;
  }
  safeUrl: SafeResourceUrl | null = null;

  constructor(private sanitizer: DomSanitizer) {}
}
