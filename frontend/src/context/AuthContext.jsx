import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  // Initialize from localStorage on mount
  const [isLoaded, setIsLoaded] = useState(false);

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('swiftparcel_auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        setCustomer(parsed.customer);
        setToken(parsed.token);
        setRole(parsed.role);
      }
    } catch (e) {
      // Invalid JSON in localStorage, clear it
      localStorage.removeItem('swiftparcel_auth');
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const login = useCallback(({ customer: cust, token: tok }) => {
    setCustomer(cust);
    setToken(tok);
    setRole(cust.role);
    localStorage.setItem('swiftparcel_auth', JSON.stringify({ customer: cust, token: tok, role: cust.role }));
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('swiftparcel_auth');
  }, []);

  if (!isLoaded) {
    return null; // Don't render until auth state is loaded
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);