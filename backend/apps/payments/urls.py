from django.urls import path

from . import views

urlpatterns = [
    path("", views.PaymentListView.as_view(), name="payment-list"),
    path("create/", views.PaymentCreateView.as_view(), name="payment-create"),
    path("<int:pk>/", views.PaymentDetailView.as_view(), name="payment-detail"),
    path("verify/", views.PaymentVerifyView.as_view(), name="payment-verify"),
    path("notifications/", views.NotificationListView.as_view(), name="notification-list"),
    path(
        "notifications/<int:pk>/read/",
        views.NotificationMarkReadView.as_view(),
        name="notification-read",
    ),
    path(
        "notifications/read-all/",
        views.NotificationMarkAllReadView.as_view(),
        name="notification-read-all",
    ),
]
