from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"", views.CourseViewSet, basename="course")

urlpatterns = [
    path("categories/", views.CategoryListView.as_view(), name="category-list"),
    path(
        "<int:course_pk>/sections/",
        views.SectionViewSet.as_view({"get": "list", "post": "create"}),
        name="section-list",
    ),
    path(
        "<int:course_pk>/sections/<int:section_pk>/lessons/",
        views.LessonViewSet.as_view({"get": "list", "post": "create"}),
        name="lesson-list",
    ),
] + router.urls
