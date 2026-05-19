import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKEND_URL = 'http://192.168.0.156:5000';
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

const api = async (path, options = {}, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BACKEND_URL}${path}`, { headers, ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Eroare server');
  return data;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restaurează sesiunea la pornire
  useEffect(() => {
    const restore = async () => {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
        ]);
        if (savedToken && savedUser) {
          setToken(savedToken);
          // Setăm datele din cache prima dată pentru rapiditate
          setUser(JSON.parse(savedUser));
          
          // Apoi luăm date fresh (inclusiv pentru streak update)
          try {
            const freshUser = await api('/api/auth/me', {}, savedToken);
            setUser(freshUser);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(freshUser));
          } catch (e) {
            console.warn('[AuthContext] sync /me failed:', e.message);
          }
        }
      } catch {}
      setLoading(false);
    };
    restore();
  }, []);

  const login = async (email, password) => {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password, clasa) => {
    const data = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, clasa }),
    });
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (fields) => {
    const updated = await api('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(fields),
    }, token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(updated));
    setUser(updated);
    return updated;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    setToken(null);
    setUser(null);
  };

  // Sincronizează realizările noi cu serverul
  const syncAchievements = async (newIds) => {
    if (!token || !newIds?.length) return;
    try {
      const data = await api('/api/auth/achievements', {
        method: 'PATCH',
        body: JSON.stringify({ achievementIds: newIds }),
      }, token);
      // Actualizează user-ul local cu lista completă de la server
      const updatedUser = { ...user, earnedAchievements: data.earnedAchievements };
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (e) {
      console.warn('[AuthContext] syncAchievements failed:', e.message);
    }
  };

  // Aduce realizările de pe server (pentru sincronizare la login)
  const getAchievementsFromServer = async () => {
    if (!token) return [];
    try {
      const data = await api('/api/auth/achievements', {}, token);
      return data.earnedAchievements || [];
    } catch {
      return [];
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, syncAchievements, getAchievementsFromServer, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
