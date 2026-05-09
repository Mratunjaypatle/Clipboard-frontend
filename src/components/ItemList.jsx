import { ItemCard } from './ItemCard';

const SkeletonCard = () => (
  <div className="skeleton-card">
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <div className="skeleton" style={{ width: 50, height: 20 }} />
      <div className="skeleton" style={{ flex: 1, height: 18 }} />
    </div>
    <div className="skeleton" style={{ height: 14, width: '60%' }} />
    <div className="skeleton" style={{ height: 90 }} />
    <div style={{ display: 'flex', gap: '0.4rem' }}>
      <div className="skeleton" style={{ width: 70, height: 30 }} />
      <div className="skeleton" style={{ width: 50, height: 30 }} />
    </div>
  </div>
);

const EmptyState = ({ search, filterType }) => {
  const hasFilter = search || filterType;
  return (
    <div className="empty-state">
      <span className="empty-state-icon">{hasFilter ? '⊘' : '⬡'}</span>
      <div className="empty-state-title">
        {hasFilter ? 'No results found' : 'Your clipboard is empty'}
      </div>
      <p className="empty-state-sub">
        {hasFilter
          ? "Try adjusting your search or filter to find what you're looking for."
          : 'Create your first text snippet, image, or PDF by clicking "New Clipboard Item" above.'}
      </p>
    </div>
  );
};

export const ItemList = ({ items, loading, error, search, filterType, onDelete, onEdit, onCopySuccess }) => {
  if (error) {
    return (
      <div className="error-banner">
        <span>⚠</span> {error}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading-grid">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!items.length) {
    return <EmptyState search={search} filterType={filterType} />;
  }

  return (
    <>
      <div className="items-header">
        <span className="items-count">
          {items.length} item{items.length !== 1 ? 's' : ''}
          {search && ` matching "${search}"`}
          {filterType && ` · ${filterType}`}
        </span>
      </div>
      <div className="items-grid">
        {items.map((item) => (
          <ItemCard
            key={item._id}
            item={item}
            onDelete={onDelete}
            onEdit={onEdit}
            onCopySuccess={onCopySuccess}
          />
        ))}
      </div>
    </>
  );
};
