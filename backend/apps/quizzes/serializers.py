from rest_framework import serializers

from .models import Answer, Question, Quiz, QuizAttempt, StudentAnswer


class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ["id", "text", "order"]


class AnswerWithCorrectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ["id", "text", "is_correct", "order"]


class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ["id", "text", "order", "answers"]


class QuestionWithAnswersSerializer(serializers.ModelSerializer):
    answers = AnswerWithCorrectSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ["id", "text", "order", "answers"]


class QuizListSerializer(serializers.ModelSerializer):
    questions_count = serializers.IntegerField(source="questions.count", read_only=True)

    class Meta:
        model = Quiz
        fields = [
            "id", "title", "description", "pass_percentage",
            "time_limit_minutes", "is_active", "questions_count",
        ]


class QuizDetailSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    questions_count = serializers.IntegerField(source="questions.count", read_only=True)

    class Meta:
        model = Quiz
        fields = [
            "id", "title", "description", "pass_percentage",
            "time_limit_minutes", "is_active", "questions_count",
            "questions",
        ]


class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz = QuizListSerializer(read_only=True)

    class Meta:
        model = QuizAttempt
        fields = [
            "id", "quiz", "score", "total_questions",
            "correct_answers", "is_passed", "started_at", "completed_at",
        ]


class StudentAnswerSubmitSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    answer_id = serializers.IntegerField()


class QuizSubmitSerializer(serializers.Serializer):
    answers = StudentAnswerSubmitSerializer(many=True)
