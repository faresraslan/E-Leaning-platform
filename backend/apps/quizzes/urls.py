from django.urls import path

from . import views

urlpatterns = [
    path("course/<int:course_id>/", views.QuizListView.as_view(), name="quiz-list"),
    path("<int:pk>/", views.QuizDetailView.as_view(), name="quiz-detail"),
    path("<int:quiz_id>/start/", views.QuizStartView.as_view(), name="quiz-start"),
    path("attempt/<int:attempt_id>/submit/", views.QuizSubmitView.as_view(), name="quiz-submit"),
    path("<int:quiz_id>/attempts/", views.QuizAttemptListView.as_view(), name="quiz-attempts"),
    path("attempt/<int:pk>/", views.QuizAttemptDetailView.as_view(), name="quiz-attempt-detail"),
]
