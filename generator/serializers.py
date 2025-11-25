from rest_framework import serializers


class PasswordGenerateSerializer(serializers.Serializer):
    length = serializers.IntegerField(min_value=4, default=12)
    use_upper = serializers.BooleanField(default=True)
    use_lower = serializers.BooleanField(default=True)
    use_digits = serializers.BooleanField(default=True)
    use_symbols = serializers.BooleanField(default=False)
