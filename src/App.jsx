import './index.css';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { useItems } from './hooks/useItems';
import { AuthPage } from './components/AuthPage';
import { CreateItemForm } from './components/CreateItemForm';
import { SearchBar } from './components/SearchBar';
import { ItemList } from './components/ItemList';
import { ToastContainer, useToast } from './components/Toast';

// ── Theme toggle button ──────────────────────────────────────
function ThemeToggle({ isDark, onToggle }) {
  return (
    <button
      className="theme-toggle"
      onClick={onToggle}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? '☀' : '☾'}
    </button>
  );
}

// ── Dashboard (authenticated view) ──────────────────────────
function Dashboard({ user, logout, isDark, onToggleTheme }) {
  const {
    items, loading, error,
    search, setSearch,
    filterType, setFilterType,
    addItem, editItem, removeItem,
  } = useItems();

  const { toasts, addToast } = useToast();

  const handleCreate = async (formData) => {
    await addItem(formData);
    addToast('Item saved to clipboard!', 'success');
  };
  const handleDelete = async (id) => {
    try { await removeItem(id); addToast('Item deleted.', 'info'); }
    catch { addToast('Failed to delete item.', 'error'); }
  };
  const handleEdit = async (id, data) => {
    try { await editItem(id, data); addToast('Item updated.', 'success'); }
    catch (err) { addToast(err.response?.data?.error || 'Update failed.', 'error'); throw err; }
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="header-inner">
          {/* Logo */}
          <div className="logo">
            <div className="logo-icon">📋</div>
            Cloud<span className="logo-dot">Clip</span>
          </div>

          {/* Right side controls */}
          <div className="header-user">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-email">{user.email}</span>
            </div>
            <button className="btn btn-ghost logout-btn" onClick={logout} title="Sign out">
              ⎋ Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <CreateItemForm onSubmit={handleCreate} />
        <SearchBar
          search={search}
          onSearch={setSearch}
          filterType={filterType}
          onFilterType={setFilterType}
        />
        <ItemList
          items={items}
          loading={loading}
          error={error}
          search={search}
          filterType={filterType}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onCopySuccess={(msg, type) => addToast(msg, type || 'success')}
        />
      </main>

      <ToastContainer toasts={toasts} />
    </div>
  );
}

// ── Root App ─────────────────────────────────────────────────
function App() {
  const { theme, toggleTheme, isDark } = useTheme();

  const {
    user, loading, error,
    login, requestOtp, confirmOtp, resend,
    logout, clearError, isAuthenticated,
  } = useAuth();

  const { toasts, addToast } = useToast();

  const handleLogin = async (email, password) => {
    try { await login(email, password); addToast('Welcome back!', 'success'); }
    catch {}
  };
  const handleSendOtp = async (name, email, password) => {
    await requestOtp(name, email, password);
    addToast('Verification code sent! Check your inbox.', 'success');
  };
  const handleVerifyOtp = async (email, otp) => {
    try { await confirmOtp(email, otp); addToast('Account created! Welcome to CloudClip.', 'success'); }
    catch {}
  };
  const handleResendOtp = async (email) => {
    try { await resend(email); addToast('New code sent!', 'success'); }
    catch {}
  };

  if (!isAuthenticated) {
    return (
      <>
        {/* Theme toggle on auth page — top-right corner */}
        <div style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 200 }}>
          <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
        </div>
        <AuthPage
          onLogin={handleLogin}
          onSendOtp={handleSendOtp}
          onVerifyOtp={handleVerifyOtp}
          onResendOtp={handleResendOtp}
          loading={loading}
          error={error}
          clearError={clearError}
        />
        <ToastContainer toasts={toasts} />
      </>
    );
  }

  return (
    <Dashboard
      user={user}
      logout={logout}
      isDark={isDark}
      onToggleTheme={toggleTheme}
    />
  );
}

export default App;