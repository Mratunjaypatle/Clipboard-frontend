  import './index.css';
import { useAuth } from './hooks/useAuth';
import { useItems } from './hooks/useItems';
import { AuthPage } from './components/AuthPage';
import { CreateItemForm } from './components/CreateItemForm';
import { SearchBar } from './components/SearchBar';
import { ItemList } from './components/ItemList';
import { ToastContainer, useToast } from './components/Toast';

function Dashboard({ user, logout }) {
  const { items, loading, error, search, setSearch, filterType, setFilterType, addItem, editItem, removeItem } = useItems();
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
          <div className="logo">
            <div className="logo-icon">📋</div>
            Your<span className="logo-dot">Clipboard</span>
          </div>
          <div className="header-user">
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
        <SearchBar search={search} onSearch={setSearch} filterType={filterType} onFilterType={setFilterType} />
        <ItemList items={items} loading={loading} error={error} search={search} filterType={filterType}
          onDelete={handleDelete} onEdit={handleEdit}
          onCopySuccess={(msg, type) => addToast(msg, type || 'success')} />
      </main>
      <ToastContainer toasts={toasts} />
    </div>
  );
}

function App() {
  const { user, loading, error, login, requestOtp, confirmOtp, resend, logout, clearError, isAuthenticated } = useAuth();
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

  return <Dashboard user={user} logout={logout} />;
}

export default App;
