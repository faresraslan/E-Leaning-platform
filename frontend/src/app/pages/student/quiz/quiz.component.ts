import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { Quiz, QuizAttempt, Question } from '../../../core/models';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="quiz-page">
      <div class="container">
        @if (!quiz() && !attempt()) {
          <div class="quiz-start">
            <h1>Course Quiz</h1>
            <p>Test your knowledge after completing the course</p>
            <button class="btn-primary" (click)="startQuiz()">Start Quiz</button>
          </div>
        } @else if (attempt() && !attempt()?.completedAt) {
          <div class="quiz-active">
            <div class="quiz-header">
              <h2>{{ quiz()?.title }}</h2>
              <div class="question-counter">
                Question {{ currentQuestionIndex() + 1 }} of {{ quiz()?.questions?.length }}
              </div>
            </div>
            <app-quiz-progress [current]="currentQuestionIndex() + 1" [total]="quiz()?.questions?.length || 0" />

            @if (currentQuestion()) {
              <div class="question-card">
                <h3>{{ currentQuestion()?.text }}</h3>
                <div class="answers">
                  @for (answer of currentQuestion()?.answers; track answer.id) {
                    <button class="answer-option" [class.selected]="selectedAnswers()[currentQuestion()!.id] === answer.id" (click)="selectAnswer(currentQuestion()!.id, answer.id)">
                      <div class="answer-radio"></div>
                      <span>{{ answer.text }}</span>
                    </button>
                  }
                </div>
              </div>
            }

            <div class="quiz-nav">
              <button class="btn-outline" (click)="prevQuestion()" [disabled]="currentQuestionIndex() === 0">Previous</button>
              @if (currentQuestionIndex() === (quiz()?.questions?.length || 0) - 1) {
                <button class="btn-primary" (click)="submitQuiz()" [disabled]="!allAnswered()">Submit Quiz</button>
              } @else {
                <button class="btn-primary" (click)="nextQuestion()">Next</button>
              }
            </div>
          </div>
        } @else if (attempt()?.completedAt) {
          <div class="quiz-results">
            <div class="result-icon" [class.passed]="attempt()?.isPassed">
              @if (attempt()?.isPassed) {
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              } @else {
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              }
            </div>
            <h1>{{ attempt()?.isPassed ? 'Congratulations!' : 'Keep Learning!' }}</h1>
            <p class="result-score">You scored {{ attempt()?.score | number:'1.0-0' }}%</p>
            <p class="result-detail">{{ attempt()?.correctAnswers }} out of {{ attempt()?.totalQuestions }} correct</p>
            <div class="result-actions">
              <a routerLink="/" class="btn-primary">Back to Home</a>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .quiz-page { background: #f8fafc; min-height: calc(100vh - 64px); padding: 40px 0; }
    .container { max-width: 720px; margin: 0 auto; padding: 0 24px; }
    .quiz-start { text-align: center; padding: 60px 20px; }
    .quiz-start h1 { font-size: 2rem; color: #1e293b; margin-bottom: 12px; }
    .quiz-start p { color: #94a3b8; margin-bottom: 24px; }
    .btn-primary { display: inline-flex; align-items: center; gap: 8px; padding: 12px 28px; background: #2563eb; color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; text-decoration: none; }
    .btn-outline { display: inline-flex; padding: 12px 24px; background: white; color: #475569; border: 1.5px solid #e2e8f0; border-radius: 10px; font-weight: 600; cursor: pointer; }
    .quiz-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .quiz-header h2 { font-size: 1.5rem; color: #1e293b; }
    .question-counter { font-size: 0.9rem; color: #64748b; font-weight: 500; }
    .question-card { background: white; border-radius: 16px; padding: 32px; border: 1px solid #e2e8f0; margin-bottom: 24px; }
    .question-card h3 { font-size: 1.2rem; color: #1e293b; margin-bottom: 24px; line-height: 1.5; }
    .answers { display: flex; flex-direction: column; gap: 12px; }
    .answer-option { display: flex; align-items: center; gap: 14px; padding: 16px 20px; background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; cursor: pointer; transition: all 0.2s; text-align: left; width: 100%; font-size: 0.95rem; color: #475569; }
    .answer-option:hover { border-color: #2563eb; background: #eff6ff; }
    .answer-option.selected { border-color: #2563eb; background: #eff6ff; color: #2563eb; }
    .answer-radio { width: 20px; height: 20px; border: 2px solid #cbd5e1; border-radius: 50%; flex-shrink: 0; transition: all 0.2s; }
    .answer-option.selected .answer-radio { border-color: #2563eb; background: #2563eb; box-shadow: inset 0 0 0 3px white; }
    .quiz-nav { display: flex; justify-content: space-between; }
    .quiz-results { text-align: center; padding: 60px 20px; }
    .result-icon { margin-bottom: 24px; }
    .result-score { font-size: 2rem; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
    .result-detail { color: #94a3b8; margin-bottom: 32px; }
    .result-actions { display: flex; gap: 12px; justify-content: center; }
  `]
})
export class QuizComponent implements OnInit {
  quiz = signal<Quiz | null>(null);
  attempt = signal<QuizAttempt | null>(null);
  currentQuestionIndex = signal(0);
  selectedAnswers = signal<Record<number, number>>({});

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const quizId = Number(this.route.snapshot.paramMap.get('quizId'));
    if (quizId) {
      this.api.getQuiz(quizId).subscribe(q => this.quiz.set(q));
    }
  }

  currentQuestion(): Question | null {
    return this.quiz()?.questions?.[this.currentQuestionIndex()] || null;
  }

  startQuiz(): void {
    const quizId = Number(this.route.snapshot.paramMap.get('quizId'));
    this.api.startQuiz(quizId).subscribe(a => this.attempt.set(a));
  }

  selectAnswer(questionId: number, answerId: number): void {
    this.selectedAnswers.set({ ...this.selectedAnswers(), [questionId]: answerId });
  }

  nextQuestion(): void {
    if (this.currentQuestionIndex() < (this.quiz()?.questions?.length || 0) - 1) {
      this.currentQuestionIndex.set(this.currentQuestionIndex() + 1);
    }
  }

  prevQuestion(): void {
    if (this.currentQuestionIndex() > 0) {
      this.currentQuestionIndex.set(this.currentQuestionIndex() - 1);
    }
  }

  allAnswered(): boolean {
    const questions = this.quiz()?.questions || [];
    const answers = this.selectedAnswers();
    return questions.every(q => answers[q.id] !== undefined);
  }

  submitQuiz(): void {
    if (!this.attempt()) return;
    const answers = Object.entries(this.selectedAnswers()).map(([qId, aId]) => ({
      question_id: Number(qId),
      answer_id: aId
    }));
    this.api.submitQuiz(this.attempt()!.id, answers).subscribe(a => this.attempt.set(a));
  }
}
