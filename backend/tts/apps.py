from django.apps import AppConfig


class TtsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'tts'

    def ready(self):
        """
        Pre-warm the Kokoro pipeline when Django starts so the first
        request doesn't pay the model-load cost.
        """
        import os
        # Only warm up in the main process (not during migrations, etc.)
        if os.environ.get('RUN_MAIN') == 'true' or not os.environ.get('DJANGO_RUNSERVER'):
            try:
                from .services import get_pipeline
                get_pipeline()
            except Exception as e:
                import logging
                logging.getLogger(__name__).warning(
                    f"Kokoro pipeline pre-warm skipped: {e}"
                )
