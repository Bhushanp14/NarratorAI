import uuid
from django.db import models


class TTSJob(models.Model):
    STATUS_CHOICES = [
        ('pending',    'Pending'),
        ('processing', 'Processing'),
        ('done',       'Done'),
        ('error',      'Error'),
    ]

    id            = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    script_text   = models.TextField()
    voice_id      = models.CharField(max_length=64)
    narrator_name = models.CharField(max_length=64)
    status        = models.CharField(max_length=16, choices=STATUS_CHOICES, default='pending')
    audio_file    = models.FileField(upload_to='audio/', blank=True, null=True)
    error_message = models.TextField(blank=True, null=True)
    created_at    = models.DateTimeField(auto_now_add=True)
    duration_secs = models.FloatField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.narrator_name} | {self.status} | {self.id}"
