import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(readStoredUser);

  const login = useCallback((nextToken, nextUser) => {
    localStorage.setItem('token', nextToken);
    if (nextUser) {
      localStorage.setItem('user', JSON.stringify(nextUser));
    }
    setToken(nextToken);
    setUser(nextUser ?? null);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    fetch(`${API_URL}/users/profile`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((res) => {
        if (res.status === 401) {
          logout();
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((profile) => {
        if (profile?.id) {
          localStorage.setItem('user', JSON.stringify(profile));
          setUser(profile);
        }
      })
      .catch(() => {
        // Keep cached user when backend is unreachable
      });

    return () => controller.abort();
  }, [token, logout]);

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
