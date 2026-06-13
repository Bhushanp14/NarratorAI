# 🎙️ NarratorAI – YouTube Script to Audio

Convert YouTube video scripts into studio-quality narration using the **Kokoro-82M** open-weight TTS model.

**Stack:** Django + Django REST Framework · React + Vite · Kokoro TTS

---

## Prerequisites

### 1. Install espeak-ng (Required on Windows)
Kokoro needs `espeak-ng` for text-to-phoneme conversion.

1. Go to: https://github.com/espeak-ng/espeak-ng/releases
2. Download the latest `.msi` file (e.g. `espeak-ng-20191129-b702b03-x64.msi`)
3. Run the installer — use default settings
4. Restart your terminal after installation

### 2. Python & Node.js
- Python 3.9+ 
- Node.js 18+

---

## Setup & Run

### Backend (Django)

```powershell
# Navigate to backend
cd kokoro-tts\backend

# Install dependencies (first time only)
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Start server
python manage.py runserver 8000
```

> ⚠️ The Kokoro model (~330 MB) will be downloaded automatically on first run from Hugging Face. This may take a few minutes.

### Frontend (React)

Open a **second terminal**:

```powershell
cd kokoro-tts\frontend

# Install dependencies (first time only)
npm install

# Start dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Usage

1. **Select a Narrator** — Pick from 8 distinct American voices
2. **Paste your Script** — Drop in your YouTube video script
3. **Click Generate Audio** — Wait for Kokoro to process
4. **Play & Download** — Use the custom player or download the `.wav` file

---

## 8 American Narrators

| Name   | Voice ID    | Tone                      |
|--------|-------------|---------------------------|
| Alex   | af_heart    | Warm & Friendly (F)       |
| Nicole | af_nicole   | Smooth & Professional (F) |
| Sky    | af_sky      | Energetic & Upbeat (F)    |
| Bella  | af_bella    | Bold & Confident (F)      |
| Adam   | am_adam     | Deep & Authoritative (M)  |
| Echo   | am_echo     | Calm & Measured (M)       |
| Eric   | am_eric     | Conversational & Natural (M) |
| Liam   | am_liam     | Crisp & Clear (M)         |

---

## API Endpoints

| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | `/api/tts/voices/`    | List all 8 narrators     |
| POST   | `/api/tts/generate/`  | Generate audio from text |
| GET    | `/api/tts/jobs/`      | List recent generations  |
| GET    | `/api/tts/jobs/<id>/` | Get single job detail    |

### Generate Example
```json
POST /api/tts/generate/
{
  "text": "Hey everyone, welcome back to the channel...",
  "voice_id": "af_heart"
}
```

---

## Project Structure

```
kokoro-tts/
├── backend/
│   ├── kokoro_tts/       # Django project config
│   ├── tts/
│   │   ├── models.py     # TTSJob model
│   │   ├── views.py      # REST API views
│   │   ├── serializers.py
│   │   ├── services.py   # Kokoro inference + narrator catalogue
│   │   ├── urls.py
│   │   └── apps.py       # Pipeline pre-warm on startup
│   ├── media/audio/      # Generated WAV files
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.jsx
        ├── api.js
        ├── index.css
        └── components/
            ├── NarratorPicker.jsx
            ├── ScriptEditor.jsx
            ├── AudioPlayer.jsx
            └── JobHistory.jsx
```
