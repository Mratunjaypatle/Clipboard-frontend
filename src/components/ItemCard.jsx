import { useState } from 'react';
import { formatFileSize, formatDate, copyToClipboard, truncate } from '../utils/helpers';

const TypeBadge = ({ type }) => (
  <span className={`item-type-badge badge-${type}`}>
    {type === 'text' ? '{ }' : type === 'image' ? '⬡' : '◈'} {type}
  </span>
);

const TextCard = ({ item, onCopy }) => (
  <div className="item-card-body">
    <div className="text-content">{truncate(item.textContent, 300)}</div>
  </div>
);

const ImageCard = ({ item }) => (
  <div className="item-card-body">
    <img
      className="image-preview"
      src={item.fileUrl}
      alt={item.title}
      loading="lazy"
      onError={(e) => {
        e.target.style.display = 'none';
        e.target.nextSibling && (e.target.nextSibling.style.display = 'flex');
      }}
    />
    <div
      style={{
        display: 'none',
        alignItems: 'center',
        justifyContent: 'center',
        height: 120,
        background: 'var(--surface3)',
        borderRadius: 8,
        color: 'var(--text-dim)',
        fontSize: '0.78rem',
      }}
    >
      Image not available
    </div>
  </div>
);

const PdfCard = ({ item }) => (
  <div className="item-card-body">
    <div className="pdf-info">
      <span className="pdf-icon">📄</span>
      <div className="pdf-details">
        <div className="pdf-filename">{item.fileName || 'document.pdf'}</div>
        <div className="pdf-size">
          {item.fileSize ? formatFileSize(item.fileSize) : 'PDF document'}
        </div>
      </div>
    </div>
  </div>
);

const EditForm = ({ item, onSave, onCancel }) => {
  const [title, setTitle] = useState(item.title);
  const [textContent, setTextContent] = useState(item.textContent || '');
  const [tags, setTags] = useState((item.tags || []).join(', '));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!title.trim()) { setError('Title is required.'); return; }
    setLoading(true);
    setError('');
    try {
      await onSave(item._id, {
        title: title.trim(),
        textContent: item.type === 'text' ? textContent : undefined,
        tags,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-form">
      <div className="form-group">
        <label className="form-label">Title</label>
        <input className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      {item.type === 'text' && (
        <div className="form-group">
          <label className="form-label">Content</label>
          <textarea className="form-textarea" value={textContent} onChange={(e) => setTextContent(e.target.value)} style={{ minHeight: 80 }} />
        </div>
      )}
      <div className="form-group">
        <label className="form-label">Tags (comma-separated)</label>
        <input className="form-input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="tag1, tag2…" />
      </div>
      {error && <div className="error-banner"><span>⚠</span> {error}</div>}
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
        <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
          {loading ? <><span className="spinner" /> Saving…</> : '✓ Save'}
        </button>
      </div>
    </div>
  );
};

export const ItemCard = ({ item, onDelete, onEdit, onCopySuccess }) => {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [copying, setCopying] = useState(false);

  const handleCopy = async () => {
    try {
      await copyToClipboard(item.textContent);
      setCopying(true);
      onCopySuccess?.('Copied to clipboard!');
      setTimeout(() => setCopying(false), 2000);
    } catch {
      onCopySuccess?.('Copy failed — check browser permissions.', 'error');
    }
  };

  const handleSave = async (id, data) => {
    await onEdit(id, data);
    setEditing(false);
  };

  const handleDelete = async () => {
    await onDelete(item._id);
    setConfirming(false);
  };

  return (
    <div className="item-card">
      {confirming && (
        <div className="confirm-overlay">
          <p>
            Delete <strong>{item.title}</strong>?<br />This cannot be undone.
          </p>
          <div className="confirm-actions">
            <button className="btn btn-secondary" onClick={() => setConfirming(false)}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="item-card-header">
        <TypeBadge type={item.type} />
        <div className="item-title-wrap">
          <div className="item-title">{item.title}</div>
          <div className="item-date">{formatDate(item.createdAt)}</div>
        </div>
      </div>

      {/* Body */}
      {item.type === 'text' && !editing && <TextCard item={item} />}
      {item.type === 'image' && <ImageCard item={item} />}
      {item.type === 'pdf' && <PdfCard item={item} />}

      {/* Tags */}
      {item.tags?.length > 0 && (
        <div className="item-tags">
          {item.tags.map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
      )}

      {/* Inline edit */}
      {editing && (
        <EditForm
          item={item}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
        />
      )}

      {/* Actions */}
      {!editing && (
        <div className="item-card-actions">
          {item.type === 'text' && (
            <button className={`btn ${copying ? 'btn-success' : 'btn-secondary'}`} onClick={handleCopy}>
              {copying ? '✓ Copied!' : '⎘ Copy'}
            </button>
          )}
          {item.type === 'image' && (
            <a className="btn btn-secondary" href={item.fileUrl} target="_blank" rel="noopener noreferrer">
              ⊕ View
            </a>
          )}
          {item.type === 'pdf' && (
            <>
              <a className="btn btn-secondary" href={item.fileUrl} target="_blank" rel="noopener noreferrer">
                ⊕ Open
              </a>
              <a className="btn btn-secondary" href={item.fileUrl} download={item.fileName}>
                ↓ Download
              </a>
            </>
          )}
          <button className="btn btn-ghost" onClick={() => setEditing(true)} style={{ marginLeft: 'auto' }}>
            ✎ Edit
          </button>
          <button className="btn btn-ghost" onClick={() => setConfirming(true)} style={{ color: 'var(--red)' }}>
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
