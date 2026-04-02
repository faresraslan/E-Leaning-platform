import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { Course, Payment } from '../../../core/models';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="payment-page">
      <div class="container">
        <div class="payment-grid">
          <div class="payment-details">
            <h1>Complete Your Purchase</h1>
            
            <div class="course-summary">
              <div class="summary-img">
                @if (course()?.thumbnail) {
                  <img [src]="course()?.thumbnail" [alt]="course()?.title" />
                } @else {
                  <div class="placeholder"></div>
                }
              </div>
              <div class="summary-info">
                <h3>{{ course()?.title }}</h3>
                <p>{{ course()?.instructor?.firstName }} {{ course()?.instructor?.lastName }}</p>
              </div>
            </div>

            <div class="payment-method">
              <h2>Payment Method</h2>
              <div class="method-options">
                <button class="method-option" [class.active]="selectedMethod() === 'fawry'" (click)="selectedMethod.set('fawry')">
                  <div class="method-icon fawry">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                  </div>
                  <div>
                    <strong>Fawry</strong>
                    <span>Pay at any Fawry outlet</span>
                  </div>
                </button>
              </div>
            </div>

            @if (selectedMethod() === 'fawry') {
              <div class="fawry-instructions">
                <h3>How to Pay via Fawry</h3>
                <ol>
                  <li>Visit any Fawry outlet or use Fawry app</li>
                  <li>Select "Pay Bills" then "E-Learning"</li>
                  <li>Enter the reference number below</li>
                  <li>Confirm the amount and complete payment</li>
                </ol>
              </div>
            }
          </div>

          <div class="payment-summary">
            <div class="summary-card">
              <h2>Order Summary</h2>
              <div class="summary-row">
                <span>Course Price</span>
                <span>\${{ course()?.price }}</span>
              </div>
              @if (course()?.discountPrice) {
                <div class="summary-row discount">
                  <span>Discount</span>
                  <span>-\${{ (course()?.price || 0) - (course()?.effectivePrice || 0) }}</span>
                </div>
              }
              <div class="summary-divider"></div>
              <div class="summary-row total">
                <span>Total</span>
                <span>\${{ course()?.effectivePrice }}</span>
              </div>

              @if (!payment()) {
                <button class="btn-pay" (click)="createPayment()" [disabled]="processing()">
                  @if (processing()) {
                    Processing...
                  } @else {
                    Pay \${{ course()?.effectivePrice }}
                  }
                </button>
              } @else {
                <div class="payment-created">
                  <div class="ref-number">
                    <label>Reference Number</label>
                    <div class="ref-value">{{ payment()?.referenceNumber }}</div>
                  </div>
                  <div class="status-badge" [class]="payment()?.status">
                    {{ payment()?.status | titlecase }}
                  </div>
                  <p class="status-text">
                    @if (payment()?.status === 'pending') {
                      Your payment is pending. Please complete the payment using the reference number above.
                    } @else if (payment()?.status === 'paid') {
                      Payment confirmed! You can now access the course.
                    }
                  </p>
                  @if (payment()?.status === 'paid') {
                    <a [routerLink]="['/my-courses']" class="btn-primary">Go to My Courses</a>
                  } @else {
                    <button class="btn-outline" (click)="checkPaymentStatus()">
                      Check Payment Status
                    </button>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-page { background: #f8fafc; min-height: calc(100vh - 64px); padding: 40px 0; }
    .container { max-width: 1100px; margin: 0 auto; padding: 0 24px; }
    .payment-grid { display: grid; grid-template-columns: 1fr 380px; gap: 32px; align-items: start; }
    .payment-details h1 { font-size: 1.75rem; font-weight: 700; color: #1e293b; margin-bottom: 24px; }
    .course-summary { display: flex; gap: 16px; background: white; padding: 20px; border-radius: 14px; border: 1px solid #e2e8f0; margin-bottom: 24px; }
    .summary-img { width: 120px; height: 80px; border-radius: 10px; overflow: hidden; flex-shrink: 0; background: #f1f5f9; }
    .summary-img img { width: 100%; height: 100%; object-fit: cover; }
    .placeholder { width: 100%; height: 100%; background: linear-gradient(135deg, #f8fafc, #e2e8f0); }
    .summary-info h3 { font-size: 1rem; font-weight: 600; color: #1e293b; margin-bottom: 4px; }
    .summary-info p { font-size: 0.85rem; color: #94a3b8; }
    .payment-method h2 { font-size: 1.25rem; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
    .method-options { display: flex; flex-direction: column; gap: 12px; }
    .method-option { display: flex; align-items: center; gap: 16px; padding: 20px; background: white; border: 1.5px solid #e2e8f0; border-radius: 14px; cursor: pointer; transition: all 0.2s; text-align: left; width: 100%; }
    .method-option:hover { border-color: #2563eb; }
    .method-option.active { border-color: #2563eb; background: #eff6ff; }
    .method-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .method-icon.fawry { background: #fef3c7; color: #d97706; }
    .method-option strong { display: block; color: #1e293b; font-size: 0.95rem; }
    .method-option span { font-size: 0.8rem; color: #94a3b8; }
    .fawry-instructions { background: #fffbeb; border: 1px solid #fde68a; border-radius: 14px; padding: 20px; margin-top: 16px; }
    .fawry-instructions h3 { font-size: 1rem; color: #92400e; margin-bottom: 12px; }
    .fawry-instructions ol { padding-left: 20px; color: #78350f; font-size: 0.9rem; line-height: 1.8; }
    .summary-card { background: white; border-radius: 16px; padding: 24px; border: 1px solid #e2e8f0; position: sticky; top: 80px; }
    .summary-card h2 { font-size: 1.25rem; font-weight: 700; color: #1e293b; margin-bottom: 20px; }
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 0.95rem; color: #475569; }
    .summary-row.discount { color: #16a34a; }
    .summary-row.total { font-weight: 700; color: #1e293b; font-size: 1.1rem; }
    .summary-divider { height: 1px; background: #e2e8f0; margin: 16px 0; }
    .btn-pay { width: 100%; padding: 14px; background: #2563eb; color: white; border: none; border-radius: 10px; font-size: 1rem; font-weight: 600; cursor: pointer; margin-top: 20px; transition: all 0.2s; }
    .btn-pay:hover { background: #1d4ed8; }
    .btn-pay:disabled { opacity: 0.7; cursor: not-allowed; }
    .payment-created { text-align: center; margin-top: 20px; }
    .ref-number { background: #f8fafc; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
    .ref-number label { display: block; font-size: 0.8rem; color: #94a3b8; margin-bottom: 4px; }
    .ref-value { font-size: 1.25rem; font-weight: 700; color: #1e293b; letter-spacing: 2px; }
    .status-badge { display: inline-block; padding: 6px 16px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; margin-bottom: 12px; }
    .status-badge.pending { background: #fef3c7; color: #d97706; }
    .status-badge.paid { background: #dcfce7; color: #16a34a; }
    .status-text { font-size: 0.85rem; color: #64748b; line-height: 1.5; margin-bottom: 16px; }
    .btn-primary { display: block; text-align: center; padding: 12px; background: #2563eb; color: white; border-radius: 10px; text-decoration: none; font-weight: 600; }
    .btn-outline { display: block; width: 100%; padding: 12px; background: white; color: #2563eb; border: 1.5px solid #2563eb; border-radius: 10px; font-weight: 600; cursor: pointer; }
    @media (max-width: 768px) { .payment-grid { grid-template-columns: 1fr; } }
  `]
})
export class PaymentComponent implements OnInit {
  course = signal<Course | null>(null);
  payment = signal<Payment | null>(null);
  selectedMethod = signal('fawry');
  processing = signal(false);

  constructor(private route: ActivatedRoute, private router: Router, private api: ApiService) {}

  ngOnInit(): void {
    const courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    if (courseId) {
      this.api.getCourseById?.(courseId) || this.api.getCourses().subscribe();
    }
  }

  createPayment(): void {
    const courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    this.processing.set(true);
    this.api.createPayment({ course: courseId, method: this.selectedMethod() }).subscribe({
      next: (p) => { this.payment.set(p); this.processing.set(false); },
      error: () => this.processing.set(false)
    });
  }

  checkPaymentStatus(): void {
    const ref = this.payment()?.referenceNumber;
    if (ref) {
      this.api.verifyPayment(ref).subscribe(p => this.payment.set(p));
    }
  }
}
