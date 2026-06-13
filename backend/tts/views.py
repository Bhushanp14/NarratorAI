import logging
from pathlib import Path

from django.core.files import File
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import TTSJob
from .serializers import GenerateRequestSerializer, TTSJobSerializer
from .services import NARRATORS, NARRATOR_MAP, generate_audio

logger = logging.getLogger(__name__)


@api_view(['GET'])
def voices_list(request):
    """Return the full narrator catalogue."""
    return Response(NARRATORS)


@api_view(['POST'])
def generate_tts(request):
    """
    Create a TTS job, run Kokoro inference, return job with audio URL.
    Body: { "text": "...", "voice_id": "af_heart" }
    """
    req_ser = GenerateRequestSerializer(data=request.data)
    if not req_ser.is_valid():
        return Response(req_ser.errors, status=status.HTTP_400_BAD_REQUEST)

    text     = req_ser.validated_data['text']
    voice_id = req_ser.validated_data['voice_id']

    if voice_id not in NARRATOR_MAP:
        return Response(
            {"error": f"Unknown voice_id '{voice_id}'. Use GET /api/tts/voices/ to see options."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    narrator = NARRATOR_MAP[voice_id]

    # Create job record
    job = TTSJob.objects.create(
        script_text   = text,
        voice_id      = voice_id,
        narrator_name = narrator['name'],
        status        = 'processing',
    )

    try:
        out_path, duration = generate_audio(text, voice_id, str(job.id))

        # Attach the file to the model
        with open(out_path, 'rb') as f:
            job.audio_file.save(f"audio/{job.id}.wav", File(f), save=False)

        job.status        = 'done'
        job.duration_secs = round(duration, 2)
        job.save()

    except Exception as exc:
        logger.exception("TTS generation failed")
        job.status        = 'error'
        job.error_message = str(exc)
        job.save()
        return Response(
            TTSJobSerializer(job, context={'request': request}).data,
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return Response(
        TTSJobSerializer(job, context={'request': request}).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(['GET'])
def jobs_list(request):
    """Return the 20 most recent TTS jobs."""
    jobs = TTSJob.objects.all()[:20]
    return Response(TTSJobSerializer(jobs, many=True, context={'request': request}).data)


@api_view(['GET'])
def job_detail(request, pk):
    """Return a single TTS job."""
    try:
        job = TTSJob.objects.get(pk=pk)
    except TTSJob.DoesNotExist:
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    return Response(TTSJobSerializer(job, context={'request': request}).data)
