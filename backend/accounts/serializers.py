from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate

User = get_user_model()

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('phone_number', 'password', 'email', 'role')
        extra_kwargs = {
            'phone_number': {'required': True},
            'password': {'min_length': 6},
            'role': {'required': False}
        }

    def create(self, validated_data):
        user = User.objects.create_user(
            phone_number=validated_data['phone_number'],
            password=validated_data['password'],
            email=validated_data.get('email', ''),
            role=validated_data.get('role', 'pending'),
        )
        return user

class UserLoginSerializer(serializers.Serializer):
    phone_number = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        phone_number = attrs.get('phone_number')
        password = attrs.get('password')

        if phone_number and password:
            user = authenticate(username=phone_number, password=password)
            if not user:
                # Try to see if user exists but wrong password, or user doesn't exist
                if not User.objects.filter(phone_number=phone_number).exists():
                    raise serializers.ValidationError("User with this phone number does not exist.")
                raise serializers.ValidationError("Incorrect password.")
            
            if not user.is_active:
                raise serializers.ValidationError("User account is disabled.")

            attrs['user'] = user
        else:
            raise serializers.ValidationError("Must include 'phone_number' and 'password'.")

        return attrs
