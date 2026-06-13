const AVATARS = {
  af_heart:  '🌸', af_nicole: '💼', af_sky: '⚡', af_bella: '🔥',
  am_adam:   '🎙️', am_echo:   '🌊', am_eric: '☕', am_liam: '📰',
};

const NARRATOR_COLORS = {
  af_heart: '#FF6B9D', af_nicole: '#7C3AED', af_sky: '#06B6D4', af_bella: '#F59E0B',
  am_adam:  '#3B82F6', am_echo:   '#10B981', am_eric: '#F97316', am_liam: '#8B5CF6',
};

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function JobHistory({ jobs, activeJobId, onSelect }) {
  if (!jobs.length) {
    return (
      <div className="empty-state">
        <div className="icon">🎙️</div>
        <div>No generations yet.<br />Create your first audio above!</div>
      </div>
    );
  }

  return (
    <div className="history-list">
      {jobs.map((job) => {
        const color = NARRATOR_COLORS[job.voice_id] || '#7C3AED';
        return (
          <div
            key={job.id}
            id={`history-${job.id}`}
            className={`history-item${job.id === activeJobId ? ' active' : ''}`}
            onClick={() => job.status === 'done' && onSelect(job)}
            style={{ cursor: job.status === 'done' ? 'pointer' : 'default' }}
          >
            <div className="history-top">
              <div className="history-dot" style={{ '--narrator-color': color }} />
              <div className="history-narrator">
                {AVATARS[job.voice_id] ?? '🎤'} {job.narrator_name}
              </div>
              <div className={`history-status ${job.status}`}>
                {job.status === 'processing' ? '⏳' : job.status === 'done' ? '✓' : '✗'} {job.status}
              </div>
            </div>
            <div className="history-preview">
              {job.script_text.slice(0, 80)}{job.script_text.length > 80 ? '…' : ''}
            </div>
            <div className="history-meta">
              <span>{timeAgo(job.created_at)}</span>
              {job.duration_secs && <span>⏱ {job.duration_secs.toFixed(1)}s</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
