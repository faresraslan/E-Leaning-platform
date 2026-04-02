from rest_framework import serializers

from apps.users.serializers import InstructorSerializer

from .models import Category, Course, Lesson, Section


class CategorySerializer(serializers.ModelSerializer):
    courses_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "icon", "courses_count"]


class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = [
            "id", "title", "lesson_type", "video_url", "content",
            "pdf_file", "duration_minutes", "order", "is_free_preview",
        ]


class SectionSerializer(serializers.ModelSerializer):
    lessons = LessonSerializer(many=True, read_only=True)
    total_duration = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = ["id", "title", "order", "lessons", "total_duration"]

    def get_total_duration(self, obj):
        return sum(l.duration_minutes for l in obj.lessons.all())


class CourseListSerializer(serializers.ModelSerializer):
    instructor = InstructorSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    is_free = serializers.BooleanField(read_only=True)

    class Meta:
        model = Course
        fields = [
            "id", "title", "slug", "short_description", "instructor",
            "category", "thumbnail", "price", "discount_price",
            "effective_price", "is_free", "level", "rating",
            "total_ratings", "total_students", "duration_hours",
            "total_lessons", "language", "created_at",
        ]


class CourseDetailSerializer(serializers.ModelSerializer):
    instructor = InstructorSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    sections = SectionSerializer(many=True, read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    is_free = serializers.BooleanField(read_only=True)
    is_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id", "title", "slug", "description", "short_description",
            "instructor", "category", "thumbnail", "preview_video",
            "price", "discount_price", "effective_price", "is_free",
            "level", "status", "language", "duration_hours",
            "total_lessons", "rating", "total_ratings", "total_students",
            "sections", "is_enrolled", "created_at", "updated_at",
        ]

    def get_is_enrolled(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user).exists()
        return False


class CourseCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = [
            "title", "description", "short_description", "category",
            "thumbnail", "preview_video", "price", "discount_price",
            "level", "language",
        ]

    def create(self, validated_data):
        request = self.context["request"]
        validated_data["instructor"] = request.user
        return super().create(validated_data)


class SectionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Section
        fields = ["id", "title", "order", "course"]


class LessonCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = [
            "id", "section", "title", "lesson_type", "video_url",
            "video_file", "content", "pdf_file", "duration_minutes",
            "order", "is_free_preview",
        ]
