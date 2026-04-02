import { Routes } from '@angular/router';
import { authGuard, instructorGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/student/home/home.component').then(m => m.HomeComponent) },
  { path: 'auth/login', loadComponent: () => import('./pages/auth/login/login.component').then(m => m.LoginComponent), canActivate: [guestGuard] },
  { path: 'auth/register', loadComponent: () => import('./pages/auth/register/register.component').then(m => m.RegisterComponent), canActivate: [guestGuard] },
  { path: 'course/:slug', loadComponent: () => import('./pages/student/course-details/course-details.component').then(m => m.CourseDetailsComponent) },
  { path: 'payment/:courseId', loadComponent: () => import('./pages/student/payment/payment.component').then(m => m.PaymentComponent), canActivate: [authGuard] },
  { path: 'my-courses', loadComponent: () => import('./pages/student/my-courses/my-courses.component').then(m => m.MyCoursesComponent), canActivate: [authGuard] },
  { path: 'learn/:enrollmentId', loadComponent: () => import('./pages/student/course-learning/course-learning.component').then(m => m.CourseLearningComponent), canActivate: [authGuard] },
  { path: 'quiz/:quizId', loadComponent: () => import('./pages/student/quiz/quiz.component').then(m => m.QuizComponent), canActivate: [authGuard] },
  { path: 'instructor', canActivate: [authGuard, instructorGuard], children: [
    { path: 'dashboard', loadComponent: () => import('./pages/instructor/dashboard/dashboard.component').then(m => m.DashboardComponent) },
    { path: 'create-course', loadComponent: () => import('./pages/instructor/create-course/create-course.component').then(m => m.CreateCourseComponent) },
    { path: 'courses/:courseId/content', loadComponent: () => import('./pages/instructor/content-manager/content-manager.component').then(m => m.ContentManagerComponent) },
    { path: 'courses/:courseId/students', loadComponent: () => import('./pages/instructor/student-analytics/student-analytics.component').then(m => m.StudentAnalyticsComponent) },
  ]},
  { path: '**', redirectTo: '' }
];
