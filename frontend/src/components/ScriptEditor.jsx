const WORDS_PER_MINUTE = 150;

function estimateDuration(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = words / WORDS_PER_MINUTE;
  if (minutes < 1) return `~${Math.round(minutes * 60)}s audio`;
  return `~${minutes.toFixed(1)}m audio`;
}

export default function ScriptEditor({ value, onChange }) {
  const words = value.trim().split(/\s+/).filter(Boolean).length;
  const chars = value.length;

  return (
    <div className="script-editor">
      <div className="editor-header">
        <p className="card-title" style={{ margin: 0 }}>Your Script</p>
        <div className="editor-stats">
          <div><span>{words.toLocaleString()}</span> words</div>
          <div><span>{chars.toLocaleString()}</span> chars</div>
          {words > 0 && <div>⏱ {estimateDuration(value)}</div>}
        </div>
      </div>
      <textarea
        id="script-textarea"
        className="script-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste your YouTube video script here…&#10;&#10;Example:&#10;Hey everyone, welcome back to the channel! Today we're going to explore…"
        spellCheck="true"
        aria-label="Script text input"
      />
    </div>
  );
}
