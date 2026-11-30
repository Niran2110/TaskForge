import { useState } from 'react';
import { AuthContext } from './authContextObject';
import { loginUser, registerUser } from '../services/authService';

const TOKEN_KEY = 'taskforge_token';
const USER_KEY = 'taskforge_user';

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => readStoredUser());

  const persistSession = (authResponse) => {
    const nextToken = authResponse.accessToken;
    const nextUser = {
      userId: authResponse.userId,
      displayName: authResponse.displayName,
      email: authResponse.email,
      tokenType: authResponse.tokenType || 'Bearer',
      expiresIn: authResponse.expiresIn,
    };

    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    persistSession(data);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    persistSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}