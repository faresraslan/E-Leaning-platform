from django.urls import path

from . import views

urlpatterns = [
    path("", views.EnrollmentListView.as_view(), name="enrollment-list"),
    path("create/", views.EnrollmentCreateView.as_view(), name="enrollment-create"),
    path("<int:pk>/", views.EnrollmentDetailView.as_view(), name="enrollment-detail"),
    path(
        "<int:enrollment_id>/lessons/<int:lesson_id>/progress/",
        views.LessonProgressView.as_view(),
        name="lesson-progress",
    ),
    path(
        "course/<int:course_id>/students/",
        views.CourseEnrolledStudentsView.as_view(),
        name="course-students",
    ),
]
