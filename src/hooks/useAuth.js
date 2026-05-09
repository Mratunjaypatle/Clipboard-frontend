import { useState, useEffect, useCallback } from 'react';
import { loginUser, sendOtp, verifyOtp, resendOtp } from '../api/auth';

const TOKEN_KEY = 'cc_token';
const USER_KEY  = 'cc_user';

export const useAuth = () => {
  const [user, setUser] = useState(() => {
    try {
      const s = localStorage.getItem(USER_KEY);
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });
  const [loading, setLoading]   = useState(false);
  const [error,   setError]     = useState('');

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener('cc:logout', handler);
    return () => window.removeEventListener('cc:logout', handler);
  }, []);

  const persist = (token, userData) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  // Step 1 — request OTP
  const requestOtp = async (name, email, password) => {
    setLoading(true);
    setError('');
    try {
      const data = await sendOtp(name, email, password);
      return data; // { success, message }
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to send OTP. Try again.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Step 2 — verify OTP → creates user, logs in
  const confirmOtp = async (email, otp) => {
    setLoading(true);
    setError('');
    try {
      const data = await verifyOtp(email, otp);
      persist(data.token, data.user);
      return data.user;
    } catch (err) {
      const msg = err.response?.data?.error || 'Verification failed.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Resend
  const resend = async (email) => {
    setLoading(true);
    setError('');
    try {
      const data = await resendOtp(email);
      return data;
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to resend code.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const data = await loginUser(email, password);
      persist(data.token, data.user);
      return data.user;
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Please try again.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setError('');
  }, []);

  const clearError = () => setError('');

  return {
    user, loading, error,
    login, requestOtp, confirmOtp, resend,
    logout, clearError,
    isAuthenticated: !!user,
  };
};
