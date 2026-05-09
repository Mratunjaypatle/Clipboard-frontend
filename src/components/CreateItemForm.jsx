import { useState, useRef } from 'react';
import { formatFileSize } from '../utils/helpers';

const ACCEPT = {
  image: 'image/jpeg,image/jpg,image/png,image/gif,image/webp',
  pdf: 'application/pdf',
};

export const CreateItemForm = ({ onSubmit }) => {
  const [open, setOpen] = useState(true);
  const [type, setType] = useState('text');
  const [title, setTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [tags, setTags] = useState('');
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const reset = () => {
    setTitle('');
    setTextContent('');
    setTags('');
    setFile(null);
    setError('');
  };

  const handleTypeChange = (t) => {
    setType(t);
    setFile(null);
    setError('');
  };

  const handleFile = (f) => {
    if (!f) return;
    const allowed =
      type === 'image'
        ? ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
        : ['application/pdf'];
    if (!allowed.includes(f.type)) {
      setError(`Invalid file. Please select a valid ${type === 'image' ? 'image' : 'PDF'} file.`);
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File size must be under 10 MB.');
      return;
    }
    setError('');
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  };

  const handleSubmit = async () => {
    setError('');
    if (!title.trim()) { setError('Please enter a title.'); return; }
    if (type === 'text' && !textContent.trim()) { setError('Please enter some text content.'); return; }
    if ((type === 'image' || type === 'pdf') && !file) { setError(`Please select a ${type} file.`); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('type', type);
      if (type === 'text') {
        formData.append('textContent', textContent.trim());
      } else {
        formData.append('file', file);
      }
      if (tags.trim()) formData.append('tags', tags.trim());

      await onSubmit(formData);
      reset();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create item. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const fileIcon = type === 'pdf' ? '📄' : '🖼️';

  return (
    <div className="create-panel">
      <div className="create-panel-header" onClick={() => setOpen((v) => !v)}>
        <span className="create-panel-title">
          <span>＋</span> New Clipboard Item
        </span>
        <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
          {open ? '▲ collapse' : '▼ expand'}
        </span>
      </div>

      {open && (
        <div className="create-panel-body">
          {/* Type Tabs */}
          <div className="type-tabs">
            {[
              { value: 'text', label: '{ } Text' },
              { value: 'image', label: '⬡ Image' },
              { value: 'pdf', label: '◈ PDF' },
            ].map((t) => (
              <button
                key={t.value}
                className={`type-tab ${type === t.value ? 'active' : ''}`}
                onClick={() => handleTypeChange(t.value)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Title + Tags */}
          <div className="form-row" style={{ marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                className="form-input"
                type="text"
                placeholder="Give this item a title…"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma-separated)</label>
              <input
                className="form-input"
                type="text"
                placeholder="work, snippet, reference…"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </div>
          </div>

          {/* Content by type */}
          {type === 'text' && (
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label">Text Content *</label>
              <textarea
                className="form-textarea"
                placeholder="Paste or type your text snippet here…"
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
              />
            </div>
          )}

          {(type === 'image' || type === 'pdf') && (
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label">{type === 'image' ? 'Image File *' : 'PDF File *'}</label>
              <div
                className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPT[type]}
                  onChange={(e) => handleFile(e.target.files[0])}
                />
                <span className="upload-zone-icon">{fileIcon}</span>
                <p className="upload-zone-text">
                  <strong>Click to choose</strong> or drag & drop here<br />
                  {type === 'image' ? 'JPEG, PNG, GIF, WebP' : 'PDF only'} — max 10 MB
                </p>
              </div>
              {file && (
                <div className="upload-preview">
                  <span className="upload-preview-icon">{fileIcon}</span>
                  <div className="upload-preview-info">
                    <div className="upload-preview-name">{file.name}</div>
                    <div className="upload-preview-size">{formatFileSize(file.size)}</div>
                  </div>
                  <button className="btn btn-ghost" onClick={() => setFile(null)} title="Remove">✕</button>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="error-banner">
              <span>⚠</span> {error}
            </div>
          )}

          <div className="form-actions">
            <button className="btn btn-secondary" onClick={reset} disabled={loading}>
              Clear
            </button>
            <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={loading}>
              {loading ? <><span className="spinner" /> Saving…</> : '✦ Save Item'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
