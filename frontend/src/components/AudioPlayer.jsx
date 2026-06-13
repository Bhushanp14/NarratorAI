import { useRef, useState, useEffect } from 'react';

const AVATARS = {
  af_heart:  '🌸', af_nicole: '💼', af_sky: '⚡', af_bella: '🔥',
  am_adam:   '🎙️', am_echo:   '🌊', am_eric: '☕', am_liam: '📰',
};

function formatTime(secs) {
  if (isNaN(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// Randomised bar heights to look like a waveform
const BARS = Array.from({ length: 40 }, (_, i) => ({
  min:      Math.floor(Math.random() * 6) + 4,
  max:      Math.floor(Math.random() * 24) + 10,
  duration: (Math.random() * 0.5 + 0.4).toFixed(2),
  delay:    (Math.random() * 0.4).toFixed(2),
}));

export default function AudioPlayer({ job }) {
  const audioRef   = useRef(null);
  const [playing,  setPlaying]  = useState(false);
  const [progress, setProgress] = useState(0);   // 0-100
  const [current,  setCurrent]  = useState(0);
  const [duration, setDuration] = useState(job.duration_secs || 0);

  // Reset whenever the job changes
  useEffect(() => {
    setPlaying(false);
    setProgress(0);
    setCurrent(0);
    setDuration(job.duration_secs || 0);
  }, [job.id]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) { audio.pause(); } else { audio.play(); }
    setPlaying(!playing);
  };

  const onTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    setCurrent(audio.currentTime);
    setProgress((audio.currentTime / audio.duration) * 100);
  };

  const onLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const onEnded = () => { setPlaying(false); setProgress(100); };

  const seek = (e) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const rect  = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audio.currentTime = ratio * audio.duration;
  };

  const color = job.narrator_color || '#7C3AED';

  return (
    <div className="audio-player" id={`player-${job.id}`}>
      {/* Hidden native audio element */}
      <audio
        ref={audioRef}
        src={job.audio_url}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={onEnded}
        preload="metadata"
      />

      {/* Narrator info */}
      <div className="player-narrator-info">
        <div className="player-avatar" style={{ background: `color-mix(in srgb, ${color} 20%, transparent)` }}>
          {AVATARS[job.voice_id] ?? '🎤'}
        </div>
        <div>
          <div className="player-name">{job.narrator_name}</div>
          <div className="player-meta">
            {formatTime(duration)} total · {job.narrator_tone || 'American English'}
          </div>
        </div>
      </div>

      {/* Animated waveform */}
      <div className={`waveform${playing ? ' playing' : ''}`} aria-hidden="true">
        {BARS.map((b, i) => (
          <div
            key={i}
            className="waveform-bar"
            style={{
              '--bar-color':    color,
              '--bar-min':      `${b.min}px`,
              '--bar-max':      `${b.max}px`,
              '--bar-duration': `${b.duration}s`,
              '--bar-delay':    `${b.delay}s`,
              height:           `${playing ? b.max : b.min}px`,
            }}
          />
        ))}
      </div>

      {/* Controls */}
      <div className="player-controls">
        <button className="play-btn" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? '⏸' : '▶'}
        </button>

        <div
          className="progress-bar-wrap"
          onClick={seek}
          role="slider"
          aria-label="Seek"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="player-time">
          {formatTime(current)} / {formatTime(duration)}
        </div>

        <a
          href={job.audio_url}
          download={`${job.narrator_name}_script.wav`}
          className="download-btn"
          title="Download WAV"
        >
          ⬇ Download
        </a>
      </div>
    </div>
  );
}
