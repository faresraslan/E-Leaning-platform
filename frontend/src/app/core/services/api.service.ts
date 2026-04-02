import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Course, Category, Enrollment, Payment, Quiz, QuizAttempt,
  Notification, PaginatedResponse, Section, Lesson
} from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly BASE_URL = 'http://localhost:8000/api/v1';

  constructor(private http: HttpClient) {}

  // Categories
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.BASE_URL}/courses/categories/`);
  }

  // Courses
  getCourses(params?: any): Observable<PaginatedResponse<Course>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key]);
        }
      });
    }
    return this.http.get<PaginatedResponse<Course>>(`${this.BASE_URL}/courses/`, { params: httpParams });
  }

  getFeaturedCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.BASE_URL}/courses/featured/`);
  }

  getCourse(slug: string): Observable<Course> {
    return this.http.get<Course>(`${this.BASE_URL}/courses/${slug}/`);
  }

  getMyCourses(): Observable<PaginatedResponse<Course>> {
    return this.http.get<PaginatedResponse<Course>>(`${this.BASE_URL}/courses/my_courses/`);
  }

  createCourse(data: any): Observable<Course> {
    return this.http.post<Course>(`${this.BASE_URL}/courses/`, data);
  }

  updateCourse(slug: string, data: any): Observable<Course> {
    return this.http.patch<Course>(`${this.BASE_URL}/courses/${slug}/`, data);
  }

  // Sections
  getSections(courseId: number): Observable<Section[]> {
    return this.http.get<Section[]>(`${this.BASE_URL}/courses/${courseId}/sections/`);
  }

  createSection(courseId: number, data: any): Observable<Section> {
    return this.http.post<Section>(`${this.BASE_URL}/courses/${courseId}/sections/`, data);
  }

  // Lessons
  getLessons(courseId: number, sectionId: number): Observable<Lesson[]> {
    return this.http.get<Lesson[]>(`${this.BASE_URL}/courses/${courseId}/sections/${sectionId}/lessons/`);
  }

  createLesson(courseId: number, sectionId: number, data: any): Observable<Lesson> {
    return this.http.post<Lesson>(`${this.BASE_URL}/courses/${courseId}/sections/${sectionId}/lessons/`, data);
  }

  // Enrollments
  getEnrollments(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.BASE_URL}/enrollments/`);
  }

  enrollInCourse(courseId: number): Observable<Enrollment> {
    return this.http.post<Enrollment>(`${this.BASE_URL}/enrollments/create/`, { course: courseId });
  }

  getEnrollment(id: number): Observable<Enrollment> {
    return this.http.get<Enrollment>(`${this.BASE_URL}/enrollments/${id}/`);
  }

  updateLessonProgress(enrollmentId: number, lessonId: number, data: any): Observable<any> {
    return this.http.patch(`${this.BASE_URL}/enrollments/${enrollmentId}/lessons/${lessonId}/progress/`, data);
  }

  getCourseStudents(courseId: number): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.BASE_URL}/enrollments/course/${courseId}/students/`);
  }

  // Payments
  getPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.BASE_URL}/payments/`);
  }

  createPayment(data: any): Observable<Payment> {
    return this.http.post<Payment>(`${this.BASE_URL}/payments/create/`, data);
  }

  getPayment(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.BASE_URL}/payments/${id}/`);
  }

  verifyPayment(referenceNumber: string): Observable<Payment> {
    return this.http.post<Payment>(`${this.BASE_URL}/payments/verify/`, { reference_number: referenceNumber });
  }

  // Notifications
  getNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.BASE_URL}/payments/notifications/`);
  }

  markNotificationRead(id: number): Observable<any> {
    return this.http.post(`${this.BASE_URL}/payments/notifications/${id}/read/`, {});
  }

  markAllNotificationsRead(): Observable<any> {
    return this.http.post(`${this.BASE_URL}/payments/notifications/read-all/`, {});
  }

  // Quizzes
  getQuizzes(courseId: number): Observable<Quiz[]> {
    return this.http.get<Quiz[]>(`${this.BASE_URL}/quizzes/course/${courseId}/`);
  }

  getQuiz(id: number): Observable<Quiz> {
    return this.http.get<Quiz>(`${this.BASE_URL}/quizzes/${id}/`);
  }

  startQuiz(quizId: number): Observable<QuizAttempt> {
    return this.http.post<QuizAttempt>(`${this.BASE_URL}/quizzes/${quizId}/start/`, {});
  }

  submitQuiz(attemptId: number, answers: { question_id: number; answer_id: number }[]): Observable<QuizAttempt> {
    return this.http.post<QuizAttempt>(`${this.BASE_URL}/quizzes/attempt/${attemptId}/submit/`, { answers });
  }

  getQuizAttempts(quizId: number): Observable<QuizAttempt[]> {
    return this.http.get<QuizAttempt[]>(`${this.BASE_URL}/quizzes/${quizId}/attempts/`);
  }

  getQuizAttemptDetail(attemptId: number): Observable<QuizAttempt> {
    return this.http.get<QuizAttempt>(`${this.BASE_URL}/quizzes/attempt/${attemptId}/`);
  }
}
