from django.db.models import Count
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Category, Course, Lesson, Section
from .serializers import (
    CategorySerializer,
    CourseCreateSerializer,
    CourseDetailSerializer,
    CourseListSerializer,
    LessonCreateSerializer,
    LessonSerializer,
    SectionCreateSerializer,
    SectionSerializer,
)


class IsInstructorOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.is_instructor

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.instructor == request.user


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.annotate(courses_count=Count("courses"))
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.filter(status=Course.Status.PUBLISHED).select_related(
        "instructor", "category"
    )
    permission_classes = [IsInstructorOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["category", "level", "language", "price"]
    search_fields = ["title", "description", "instructor__first_name", "instructor__last_name"]
    ordering_fields = ["created_at", "price", "rating", "total_students"]
    lookup_field = "slug"

    def get_serializer_class(self):
        if self.action == "list":
            return CourseListSerializer
        if self.action in ("create", "update", "partial_update"):
            return CourseCreateSerializer
        return CourseDetailSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action == "my_courses" and self.request.user.is_authenticated:
            return Course.objects.filter(instructor=self.request.user)
        return qs

    @action(detail=False, methods=["get"])
    def my_courses(self, request):
        courses = Course.objects.filter(instructor=request.user)
        page = self.paginate_queryset(courses)
        if page is not None:
            serializer = CourseListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = CourseListSerializer(courses, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def featured(self, request):
        courses = self.get_queryset().order_by("-total_students", "-rating")[:6]
        serializer = CourseListSerializer(courses, many=True)
        return Response(serializer.data)


class SectionViewSet(viewsets.ModelViewSet):
    serializer_class = SectionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Section.objects.filter(course_id=self.kwargs.get("course_pk"))

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return SectionCreateSerializer
        return SectionSerializer


class LessonViewSet(viewsets.ModelViewSet):
    serializer_class = LessonSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Lesson.objects.filter(section_id=self.kwargs.get("section_pk"))

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return LessonCreateSerializer
        return LessonSerializer
