from django.urls import path
from . import views

urlpatterns = [
    path('voices/',          views.voices_list,  name='voices-list'),
    path('generate/',        views.generate_tts, name='generate-tts'),
    path('jobs/',            views.jobs_list,    name='jobs-list'),
    path('jobs/<uuid:pk>/',  views.job_detail,   name='job-detail'),
]
