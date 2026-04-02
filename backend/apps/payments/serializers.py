from rest_framework import serializers

from .models import Notification, Payment


class PaymentSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = Payment
        fields = [
            "id", "course", "course_title", "amount", "method",
            "status", "reference_number", "fawry_ref_number",
            "created_at", "paid_at",
        ]
        read_only_fields = ["id", "reference_number", "status", "created_at", "paid_at"]


class PaymentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ["id", "course", "method"]

    def validate(self, attrs):
        user = self.context["request"].user
        course = attrs["course"]

        if Payment.objects.filter(user=user, course=course, status=Payment.Status.PAID).exists():
            raise serializers.ValidationError("You have already purchased this course.")

        if Payment.objects.filter(user=user, course=course, status=Payment.Status.PENDING).exists():
            raise serializers.ValidationError("You have a pending payment for this course.")

        attrs["amount"] = course.effective_price
        return attrs

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)


class PaymentVerifySerializer(serializers.Serializer):
    reference_number = serializers.CharField()


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            "id", "title", "message", "notification_type",
            "is_read", "link", "created_at",
        ]
