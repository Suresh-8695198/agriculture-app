from rest_framework import serializers
from django.contrib.auth import get_user_model
from firebase_admin import auth

User = get_user_model()

class GoogleAuthSerializer(serializers.Serializer):
    """
    Serializer to validate Firebase ID Token for Google Sign-In.
    Returns the user instance.
    """
    id_token = serializers.CharField(required=True)

    def validate(self, attrs):
        id_token = attrs.get('id_token')
        
        try:
            # Verify the ID token using Firebase Admin SDK
            decoded_token = auth.verify_id_token(id_token)
            uid = decoded_token['uid']
            email = decoded_token.get('email')
            name = decoded_token.get('name', '')
            picture = decoded_token.get('picture', '')

            if not email:
                raise serializers.ValidationError("Valid email not found in token.")
            
            # Check or create user - email is unique
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    'username': None,
                    'first_name': name.split(' ')[0] if name else '',
                    'last_name': ' '.join(name.split(' ')[1:]) if name else '',
                    'google_uid': uid,
                    'photo_url': picture,
                    'is_verified': True, # Google emails are verified
                    'is_active': True 
                }
            )
            
            # Update user info if existing user logs in
            if not created:
                if user.google_uid != uid:
                    user.google_uid = uid
                if picture and user.photo_url != picture:
                    user.photo_url = picture
                user.save()
                
            return user
            
        except auth.InvalidIdTokenError:
            raise serializers.ValidationError("Invalid Firebase ID Token.")
        except auth.ExpiredIdTokenError:
            raise serializers.ValidationError("Expired Firebase ID Token.")
        except auth.RevokedIdTokenError:
            raise serializers.ValidationError("Revoked Firebase ID Token.")
        except Exception as e:
            raise serializers.ValidationError(f"Authentication Failed: {str(e)}")
