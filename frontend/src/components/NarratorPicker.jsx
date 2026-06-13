const AVATARS = {
  af_heart:  '🌸',
  af_nicole: '💼',
  af_sky:    '⚡',
  af_bella:  '🔥',
  am_adam:   '🎙️',
  am_echo:   '🌊',
  am_eric:   '☕',
  am_liam:   '📰',
};

export default function NarratorPicker({ narrators, selected, onSelect }) {
  return (
    <div>
      <p className="card-title">Choose Your Narrator</p>
      <div className="narrator-grid">
        {narrators.map((n) => (
          <div
            key={n.id}
            id={`narrator-${n.id}`}
            className={`narrator-card${selected?.id === n.id ? ' selected' : ''}`}
            style={{ '--narrator-color': n.color }}
            onClick={() => onSelect(n)}
            role="radio"
            aria-checked={selected?.id === n.id}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onSelect(n)}
          >
            <div className="narrator-avatar">{AVATARS[n.id] ?? '🎤'}</div>
            <div className="narrator-name">{n.name}</div>
            <div className="narrator-tone">{n.tone}</div>
            <div className="narrator-desc">{n.description}</div>
            <div className="narrator-check">✓</div>
          </div>
        ))}
      </div>
    </div>
  );
}
