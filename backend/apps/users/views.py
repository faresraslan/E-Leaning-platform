from django.db.models import Count
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .serializers import InstructorSerializer, UserRegistrationSerializer, UserSerializer


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = UserRegistrationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "tokens": {
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                },
            },
            status=status.HTTP_201_CREATED,
        )


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class InstructorListView(generics.ListAPIView):
    serializer_class = InstructorSerializer
    permission_classes = [permissions.AllowAny]
    queryset = (
        User.objects.filter(role=User.Role.INSTRUCTOR)
        .annotate(
            total_courses=Count("created_courses"),
            total_students=Count("created_courses__enrollments"),
        )
    )


class InstructorDetailView(generics.RetrieveAPIView):
    serializer_class = InstructorSerializer
    permission_classes = [permissions.AllowAny]
    queryset = (
        User.objects.filter(role=User.Role.INSTRUCTOR)
        .annotate(
            total_courses=Count("created_courses"),
            total_students=Count("created_courses__enrollments"),
        )
    )
