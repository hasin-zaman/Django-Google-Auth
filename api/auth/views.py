from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from google.oauth2 import id_token
from google.auth.transport import requests
from rest_framework_simplejwt.tokens import RefreshToken
from ..models import User
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken

class GoogleLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        id_token_value = request.data.get("id_token")

        if not id_token_value:
            return Response({"error": "id_token missing"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Verify token with Google
            payload = id_token.verify_oauth2_token(
                id_token_value,
                requests.Request(),
                settings.GOOGLE_CLIENT_ID
            )
        except Exception as e:
            return Response({"error": "Invalid Google token", "details": str(e)}, status=401)

        google_id = payload["sub"]
        email = payload.get("email")
        name = payload.get("name")

        # Create user if not exists
        user, created = User.objects.get_or_create(
            google_id=google_id,
            defaults={
                "email": email,
                "username": email,
                "name": name
            }
        )

        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        access = str(refresh.access_token)

        return Response({
            "access": access,
            "refresh": str(refresh),
            "user": {
                "id": user.id,
                "email": user.email,
                "name": user.name,
            }
        })

class LogoutView(APIView):
    def post(self, request):
        refresh = request.data.get("refresh")

        try:
            token = RefreshToken(refresh)
            token.blacklist()
            return Response({"message": "Logged out"})
        except Exception:
            return Response({"error": "Invalid refresh token"}, status=400)

