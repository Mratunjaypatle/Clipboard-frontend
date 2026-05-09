const TYPES = [
  { value: '', label: 'All' },
  { value: 'text', label: '{ } Text' },
  { value: 'image', label: '⬡ Image' },
  { value: 'pdf', label: '◈ PDF' },
];

export const SearchBar = ({ search, onSearch, filterType, onFilterType }) => {
  return (
    <div className="search-bar">
      <div className="search-input-wrap">
        <span className="search-icon">⌕</span>
        <input
          className="form-input search-input"
          type="text"
          placeholder="Search by title, content, or tag…"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => onSearch('')} title="Clear">
            ✕
          </button>
        )}
      </div>
      <div className="filter-group">
        {TYPES.map((t) => (
          <button
            key={t.value}
            className={`filter-chip ${t.value ? `type-${t.value}` : ''} ${filterType === t.value ? 'active' : ''}`}
            onClick={() => onFilterType(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
};
