from rest_framework import serializers
from .models import TTSJob


class TTSJobSerializer(serializers.ModelSerializer):
    audio_url = serializers.SerializerMethodField()

    class Meta:
        model  = TTSJob
        fields = [
            'id', 'script_text', 'voice_id', 'narrator_name',
            'status', 'audio_url', 'error_message',
            'created_at', 'duration_secs',
        ]
        read_only_fields = [
            'id', 'status', 'audio_url', 'error_message',
            'created_at', 'duration_secs',
        ]

    def get_audio_url(self, obj):
        if obj.audio_file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.audio_file.url)
            return obj.audio_file.url
        return None


class GenerateRequestSerializer(serializers.Serializer):
    text     = serializers.CharField(min_length=1, max_length=50000)
    voice_id = serializers.CharField(max_length=64)
