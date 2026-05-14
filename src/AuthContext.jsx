import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

const AUTH_BASE = import.meta.env.VITE_AUTH_BASE || 'http://localhost:7433';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('night_user')); } catch { return null; }
  });

  const [coordinatorUrl, setCoordinatorUrlState] = useState(
    () => localStorage.getItem('night_coordinator') || ''
  );

  function setCoordinatorUrl(url) {
    setCoordinatorUrlState(url);
    localStorage.setItem('night_coordinator', url);
  }

  const login = useCallback(async (email, password, coordUrl) => {
    const res = await fetch(`${AUTH_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Login failed');
    }
    const data = await res.json();
    const userData = { email: data.email, plan: data.plan, token: data.token };
    setUser(userData);
    localStorage.setItem('night_user', JSON.stringify(userData));
    if (coordUrl) setCoordinatorUrl(coordUrl);
    return data;
  }, []);

  const register = useCallback(async (email, password, coordUrl) => {
    const res = await fetch(`${AUTH_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Registration failed');
    }
    const data = await res.json();
    const userData = { email: data.email, plan: data.plan, token: data.token };
    setUser(userData);
    localStorage.setItem('night_user', JSON.stringify(userData));
    if (coordUrl) setCoordinatorUrl(coordUrl);
    return data;
  }, []);

  const ownerLogin = useCallback(async (ownerKey, coordUrl) => {
    const res = await fetch(`${AUTH_BASE}/auth/owner`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ owner_key: ownerKey }),
    });
    if (!res.ok) throw new Error('Invalid owner key');
    const data = await res.json();
    const userData = { email: data.email, plan: data.plan, token: data.token };
    setUser(userData);
    localStorage.setItem('night_user', JSON.stringify(userData));
    if (coordUrl) setCoordinatorUrl(coordUrl);
    return data;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('night_user');
  }, []);

  const getCheckoutUrl = useCallback(async () => {
    const res = await fetch(`${AUTH_BASE}/stripe/create-checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user?.email }),
    });
    if (!res.ok) throw new Error('Could not create checkout session');
    const data = await res.json();
    return data.checkout_url;
  }, [user]);

  const isPro  = user?.plan === 'pro' || user?.plan === 'owner';
  const isOwner = user?.plan === 'owner';

  return (
    <AuthContext.Provider value={{
      user, login, register, ownerLogin, logout,
      isPro, isOwner,
      coordinatorUrl, setCoordinatorUrl,
      getCheckoutUrl,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
