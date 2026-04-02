from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Enrollment, LessonProgress
from .serializers import (
    EnrollmentCreateSerializer,
    EnrollmentSerializer,
    LessonProgressUpdateSerializer,
)


class EnrollmentListView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user, is_active=True
        ).select_related("course", "course__instructor", "course__category")


class EnrollmentCreateView(generics.CreateAPIView):
    serializer_class = EnrollmentCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        enrollment = serializer.save()
        return Response(
            EnrollmentSerializer(enrollment).data,
            status=status.HTTP_201_CREATED,
        )


class EnrollmentDetailView(generics.RetrieveAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(student=self.request.user)


class LessonProgressView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, enrollment_id, lesson_id):
        enrollment = Enrollment.objects.filter(
            id=enrollment_id, student=request.user
        ).first()
        if not enrollment:
            return Response(
                {"error": "Enrollment not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        progress, created = LessonProgress.objects.get_or_create(
            enrollment=enrollment,
            lesson_id=lesson_id,
        )

        serializer = LessonProgressUpdateSerializer(progress, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        if serializer.validated_data.get("is_completed"):
            progress.completed_at = timezone.now()
            progress.save(update_fields=["completed_at"])

            total_lessons = enrollment.course.total_lessons
            completed = LessonProgress.objects.filter(
                enrollment=enrollment, is_completed=True
            ).count()
            if total_lessons > 0:
                enrollment.progress_percentage = (completed / total_lessons) * 100
                enrollment.save(update_fields=["progress_percentage"])

        return Response(serializer.data)


class CourseEnrolledStudentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        course_id = self.kwargs.get("course_id")
        return Enrollment.objects.filter(
            course_id=course_id,
            course__instructor=self.request.user,
        ).select_related("student", "course")
