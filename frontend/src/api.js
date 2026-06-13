const API_BASE = 'http://localhost:8000/api/tts';

export async function fetchVoices() {
  const res = await fetch(`${API_BASE}/voices/`);
  if (!res.ok) throw new Error('Failed to fetch voices');
  return res.json();
}

export async function generateTTS(text, voice_id) {
  const res = await fetch(`${API_BASE}/generate/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ text, voice_id }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Generation failed');
  return data;
}

export async function fetchJobs() {
  const res = await fetch(`${API_BASE}/jobs/`);
  if (!res.ok) throw new Error('Failed to fetch jobs');
  return res.json();
}
