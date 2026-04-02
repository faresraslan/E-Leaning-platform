from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Answer, Question, Quiz, QuizAttempt, StudentAnswer
from .serializers import (
    QuizAttemptSerializer,
    QuizDetailSerializer,
    QuizListSerializer,
    QuizSubmitSerializer,
)


class QuizListView(generics.ListAPIView):
    serializer_class = QuizListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        course_id = self.kwargs.get("course_id")
        return Quiz.objects.filter(course_id=course_id, is_active=True)


class QuizDetailView(generics.RetrieveAPIView):
    serializer_class = QuizDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Quiz.objects.filter(is_active=True)


class QuizStartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, quiz_id):
        quiz = Quiz.objects.filter(id=quiz_id, is_active=True).first()
        if not quiz:
            return Response(
                {"error": "Quiz not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        attempt = QuizAttempt.objects.create(
            student=request.user,
            quiz=quiz,
            total_questions=quiz.questions.count(),
        )

        return Response(
            QuizAttemptSerializer(attempt).data,
            status=status.HTTP_201_CREATED,
        )


class QuizSubmitView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, attempt_id):
        attempt = QuizAttempt.objects.filter(
            id=attempt_id,
            student=request.user,
            completed_at__isnull=True,
        ).first()

        if not attempt:
            return Response(
                {"error": "Quiz attempt not found or already completed."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = QuizSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        correct_count = 0
        for answer_data in serializer.validated_data["answers"]:
            question = Question.objects.filter(
                id=answer_data["question_id"],
                quiz=attempt.quiz,
            ).first()
            answer = Answer.objects.filter(
                id=answer_data["answer_id"],
                question=question,
            ).first() if question else None

            if question and answer:
                is_correct = answer.is_correct
                if is_correct:
                    correct_count += 1

                StudentAnswer.objects.create(
                    attempt=attempt,
                    question=question,
                    selected_answer=answer,
                    is_correct=is_correct,
                )

        attempt.correct_answers = correct_count
        attempt.score = (
            (correct_count / attempt.total_questions * 100)
            if attempt.total_questions > 0
            else 0
        )
        attempt.is_passed = attempt.score >= attempt.quiz.pass_percentage
        attempt.completed_at = timezone.now()
        attempt.save()

        return Response(QuizAttemptSerializer(attempt).data)


class QuizAttemptListView(generics.ListAPIView):
    serializer_class = QuizAttemptSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        quiz_id = self.kwargs.get("quiz_id")
        return QuizAttempt.objects.filter(
            student=self.request.user,
            quiz_id=quiz_id,
            completed_at__isnull=False,
        )


class QuizAttemptDetailView(generics.RetrieveAPIView):
    serializer_class = QuizAttemptSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return QuizAttempt.objects.filter(student=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        attempt = self.get_object()
        data = QuizAttemptSerializer(attempt).data

        student_answers = StudentAnswer.objects.filter(attempt=attempt).select_related(
            "question", "selected_answer"
        )
        data["student_answers"] = [
            {
                "question_id": sa.question.id,
                "question_text": sa.question.text,
                "selected_answer_id": sa.selected_answer.id,
                "selected_answer_text": sa.selected_answer.text,
                "is_correct": sa.is_correct,
                "correct_answer": next(
                    (
                        {"id": a.id, "text": a.text}
                        for a in sa.question.answers.all()
                        if a.is_correct
                    ),
                    None,
                ),
            }
            for sa in student_answers
        ]

        return Response(data)
