from django.contrib import admin

from .models import Notification, Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("reference_number", "user", "course", "amount", "method", "status", "created_at")
    list_filter = ("status", "method")
    search_fields = ("reference_number", "user__username", "course__title")


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("user", "title", "notification_type", "is_read", "created_at")
    list_filter = ("notification_type", "is_read")
    search_fields = ("user__username", "title")
