from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import render
from .serializers import PasswordGenerateSerializer
from .utils import generate_password


def home(request):
    """Render the password generator frontend."""
    return render(request, 'index.html')


class PasswordGenerateView(APIView):
    """
    API endpoint for generating passwords.
    
    POST /api/password/generate/
    Body: {
        "length": 12,
        "use_upper": true,
        "use_lower": true,
        "use_digits": true,
        "use_symbols": false
    }
    """
    
    def post(self, request):
        serializer = PasswordGenerateSerializer(data=request.data)
        
        if serializer.is_valid():
            try:
                password = generate_password(
                    length=serializer.validated_data['length'],
                    use_upper=serializer.validated_data['use_upper'],
                    use_lower=serializer.validated_data['use_lower'],
                    use_digits=serializer.validated_data['use_digits'],
                    use_symbols=serializer.validated_data['use_symbols'],
                )
                
                return Response({
                    'password': password,
                    'length': len(password),
                    'settings': {
                        'length': serializer.validated_data['length'],
                        'use_upper': serializer.validated_data['use_upper'],
                        'use_lower': serializer.validated_data['use_lower'],
                        'use_digits': serializer.validated_data['use_digits'],
                        'use_symbols': serializer.validated_data['use_symbols'],
                    }
                }, status=status.HTTP_200_OK)
                
            except ValueError as e:
                return Response({
                    'error': str(e)
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
