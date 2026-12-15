import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, watchlistService, profileService } from '../services/streamifyService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUserSession = useCallback(async () => {
    const token = localStorage.getItem('streamify_token');
    if (!token) {
      setUser(null);
      setProfiles([]);
      setActiveProfile(null);
      setWatchlist([]);
      setLoading(false);
      return;
    }

    try {
      const meRes = await authService.getMe();
      setUser(meRes.user);
      const userProfiles = meRes.profiles || [];
      setProfiles(userProfiles);

      const savedProfileId = localStorage.getItem('streamify_active_profile');
      const matched = userProfiles.find((p) => p._id === savedProfileId) || userProfiles[0] || null;
      setActiveProfile(matched);

      const watchRes = await watchlistService.getAll();
      setWatchlist(watchRes.data || []);
    } catch (error) {
      localStorage.removeItem('streamify_token');
      localStorage.removeItem('streamify_active_profile');
      setUser(null);
      setProfiles([]);
      setActiveProfile(null);
      setWatchlist([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUserSession();
  }, [loadUserSession]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    localStorage.setItem('streamify_token', data.token);
    await loadUserSession();
    return data;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    localStorage.setItem('streamify_token', data.token);
    await loadUserSession();
    return data;
  };

  const logout = () => {
    localStorage.removeItem('streamify_token');
    localStorage.removeItem('streamify_active_profile');
    setUser(null);
    setProfiles([]);
    setActiveProfile(null);
    setWatchlist([]);
  };

  const selectProfile = (profile) => {
    setActiveProfile(profile);
    if (profile?._id) {
      localStorage.setItem('streamify_active_profile', profile._id);
    }
  };

  const refreshProfiles = async () => {
    const res = await profileService.getAll();
    const list = res.data || [];
    setProfiles(list);
    if (activeProfile) {
      const stillExists = list.find((p) => p._id === activeProfile._id);
      setActiveProfile(stillExists || list[0] || null);
    } else {
      setActiveProfile(list[0] || null);
    }
  };

  const refreshWatchlist = async () => {
    if (!localStorage.getItem('streamify_token')) return;
    const res = await watchlistService.getAll();
    setWatchlist(res.data || []);
  };

  const isInWatchlist = (mediaId) =>
    watchlist.some((item) => item.movie?._id === mediaId || item.series?._id === mediaId);

  const toggleWatchlist = async (mediaType, mediaId) => {
    if (!user) {
      throw new Error('Please log in to save titles to your watchlist.');
    }
    if (isInWatchlist(mediaId)) {
      await watchlistService.remove(mediaId);
      setWatchlist((prev) =>
        prev.filter((item) => item.movie?._id !== mediaId && item.series?._id !== mediaId)
      );
      return false;
    } else {
      const res = await watchlistService.add({
        mediaType,
        mediaId,
        profileId: activeProfile?._id || null,
      });
      if (res.data) {
        setWatchlist((prev) => [res.data, ...prev]);
      }
      return true;
    }
  };

  const value = {
    user,
    setUser,
    profiles,
    activeProfile,
    selectProfile,
    refreshProfiles,
    watchlist,
    refreshWatchlist,
    isInWatchlist,
    toggleWatchlist,
    loading,
    login,
    register,
    logout,
    refreshUser: loadUserSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
