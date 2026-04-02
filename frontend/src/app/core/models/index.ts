export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'student' | 'instructor' | 'admin';
  bio: string;
  avatar: string;
  phone: string;
  language: string;
  dateJoined: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  passwordConfirm: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  coursesCount: number;
}

export interface Course {
  id: number;
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  instructor: Instructor;
  category: Category;
  thumbnail: string;
  previewVideo: string;
  price: number;
  discountPrice: number | null;
  effectivePrice: number;
  isFree: boolean;
  level: 'beginner' | 'intermediate' | 'advanced';
  status: string;
  language: string;
  durationHours: number;
  totalLessons: number;
  rating: number;
  totalRatings: number;
  totalStudents: number;
  sections: Section[];
  isEnrolled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Instructor {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  bio: string;
  avatar: string;
  totalCourses: number;
  totalStudents: number;
}

export interface Section {
  id: number;
  title: string;
  order: number;
  lessons: Lesson[];
  totalDuration: number;
}

export interface Lesson {
  id: number;
  title: string;
  lessonType: 'video' | 'text' | 'pdf';
  videoUrl: string;
  content: string;
  pdfFile: string;
  durationMinutes: number;
  order: number;
  isFreePreview: boolean;
}

export interface Enrollment {
  id: number;
  course: Course;
  enrolledAt: string;
  isActive: boolean;
  progressPercentage: number;
  lastAccessedLesson: number;
  completedAt: string | null;
  lessonProgress: LessonProgress[];
}

export interface LessonProgress {
  id: number;
  lesson: Lesson;
  isCompleted: boolean;
  watchedSeconds: number;
  completedAt: string | null;
}

export interface Payment {
  id: number;
  course: number;
  courseTitle: string;
  amount: number;
  method: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  referenceNumber: string;
  fawryRefNumber: string;
  createdAt: string;
  paidAt: string | null;
}

export interface Quiz {
  id: number;
  title: string;
  description: string;
  passPercentage: number;
  timeLimitMinutes: number;
  isActive: boolean;
  questionsCount: number;
  questions?: Question[];
}

export interface Question {
  id: number;
  text: string;
  order: number;
  answers: Answer[];
}

export interface Answer {
  id: number;
  text: string;
  isCorrect?: boolean;
  order: number;
}

export interface QuizAttempt {
  id: number;
  quiz: Quiz;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  isPassed: boolean;
  startedAt: string;
  completedAt: string | null;
  studentAnswers?: StudentAnswerResult[];
}

export interface StudentAnswerResult {
  questionId: number;
  questionText: string;
  selectedAnswerId: number;
  selectedAnswerText: string;
  isCorrect: boolean;
  correctAnswer: { id: number; text: string };
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  notificationType: 'payment' | 'course' | 'quiz' | 'system';
  isRead: boolean;
  link: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
