from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from .serializers import UserRegistrationSerializer, UserLoginSerializer

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    """
    Register a new user with mobile number and password.
    """
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer

class LoginView(APIView):
    """
    Login with mobile number and password.
    Returns JWT tokens.
    """
    permission_classes = [AllowAny]
    serializer_class = UserLoginSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        
        refresh = RefreshToken.for_user(user)

        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': {
                'id': user.id,
                'phone_number': user.phone_number,
                'name': user.phone_number,
                'email': user.email,
                'role': user.role
            },
            'message': 'Login Successful'
        }, status=status.HTTP_200_OK)

class UpdateRoleView(APIView):
    """
    Update the user's role.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        role = request.data.get('role')
        if role not in ['farmer', 'supplier', 'consumer']:
            return Response({'error': 'Invalid role'}, status=status.HTTP_400_BAD_REQUEST)
        
        user = request.user
        user.role = role
        user.save()
        
        return Response({
            'message': 'Role updated successfully',
            'role': user.role
        }, status=status.HTTP_200_OK)
