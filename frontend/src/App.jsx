import { useState, useEffect } from 'react';
import './index.css';
import { fetchVoices, generateTTS, fetchJobs } from './api';
import NarratorPicker from './components/NarratorPicker';
import ScriptEditor   from './components/ScriptEditor';
import AudioPlayer    from './components/AudioPlayer';
import JobHistory     from './components/JobHistory';

export default function App() {
  const [narrators,    setNarrators]    = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [script,       setScript]       = useState('');
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [jobs,         setJobs]         = useState([]);
  const [activeJob,    setActiveJob]    = useState(null);

  // Load voices on mount
  useEffect(() => {
    fetchVoices()
      .then((data) => {
        setNarrators(data);
        setSelectedVoice(data[0] ?? null);
      })
      .catch(() => setError('Could not reach the backend. Is Django running on port 8000?'));
  }, []);

  // Load job history on mount
  useEffect(() => {
    fetchJobs().then(setJobs).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (!script.trim())       return setError('Please enter a script first.');
    if (!selectedVoice)       return setError('Please select a narrator.');
    setError('');
    setLoading(true);

    try {
      const job = await generateTTS(script, selectedVoice.id);
      // Merge narrator color into job for the player
      const enriched = { ...job, narrator_color: selectedVoice.color, narrator_tone: selectedVoice.tone };
      setJobs((prev) => [enriched, ...prev.filter((j) => j.id !== enriched.id)]);
      if (job.status === 'done') setActiveJob(enriched);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleHistorySelect = (job) => {
    // Try to enrich with narrator color from narrator list
    const narrator = narrators.find((n) => n.id === job.voice_id);
    setActiveJob({ ...job, narrator_color: narrator?.color, narrator_tone: narrator?.tone });
  };

  const canGenerate = script.trim().length > 0 && selectedVoice && !loading;

  return (
    <div className="app-wrapper">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <header className="hero">
        <div className="hero-badge">
          <span className="dot" /> Powered by Kokoro-82M TTS
        </div>
        <h1>YouTube Script<br />to Audio</h1>
        <p>Transform your video scripts into studio-quality narration with 8 distinct AI voices.</p>
      </header>

      {/* ── Main layout ───────────────────────────────────────────────────── */}
      <div className="main-grid">

        {/* Left column: narrator + editor + player */}
        <div>
          <div className="card">
            <NarratorPicker
              narrators={narrators}
              selected={selectedVoice}
              onSelect={setSelectedVoice}
            />

            <ScriptEditor value={script} onChange={setScript} />

            {error && (
              <div className="error-banner" role="alert">
                ⚠️ {error}
              </div>
            )}

            <button
              id="generate-btn"
              className="generate-btn"
              onClick={handleGenerate}
              disabled={!canGenerate}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Generating Audio…
                </>
              ) : (
                <>🎙 Generate Audio</>
              )}
            </button>
          </div>

          {/* Active audio player */}
          {activeJob && activeJob.status === 'done' && (
            <AudioPlayer key={activeJob.id} job={activeJob} />
          )}
        </div>

        {/* Right column: history */}
        <div>
          <div className="card">
            <p className="card-title">Recent Generations</p>
            <JobHistory
              jobs={jobs}
              activeJobId={activeJob?.id}
              onSelect={handleHistorySelect}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
