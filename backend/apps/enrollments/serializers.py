from rest_framework import serializers

from apps.courses.serializers import CourseListSerializer, LessonSerializer

from .models import Enrollment, LessonProgress


class LessonProgressSerializer(serializers.ModelSerializer):
    lesson = LessonSerializer(read_only=True)

    class Meta:
        model = LessonProgress
        fields = ["id", "lesson", "is_completed", "watched_seconds", "completed_at"]


class EnrollmentSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    lesson_progress = LessonProgressSerializer(many=True, read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            "id", "course", "enrolled_at", "is_active",
            "progress_percentage", "last_accessed_lesson",
            "completed_at", "lesson_progress",
        ]


class EnrollmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ["id", "course"]

    def validate(self, attrs):
        user = self.context["request"].user
        course = attrs["course"]
        if Enrollment.objects.filter(student=user, course=course).exists():
            raise serializers.ValidationError("You are already enrolled in this course.")
        return attrs

    def create(self, validated_data):
        validated_data["student"] = self.context["request"].user
        enrollment = super().create(validated_data)
        enrollment.course.total_students += 1
        enrollment.course.save(update_fields=["total_students"])
        return enrollment


class LessonProgressUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = LessonProgress
        fields = ["is_completed", "watched_seconds"]
