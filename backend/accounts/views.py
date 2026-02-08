from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import GoogleAuthSerializer

class GoogleSignInView(APIView):
    """
    Client sends Firebase ID Token (from Google Sign In).
    Server verifies it -> Returns JWT (Access + Refresh) + User Data
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        
        if serializer.is_valid():
            user = serializer.validated_data
            
            # Generate Valid Tokens for Django Auth
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': {
                    'email': user.email,
                    'name': f"{user.first_name} {user.last_name}",
                    'photo_url': user.photo_url,
                    'is_verified': user.is_verified
                },
                'message': "Google Authentication Successful"
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
