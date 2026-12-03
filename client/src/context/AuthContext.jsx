import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateCurrentUserProfile,
} from '../api/authApi';
import { getStoredToken, setStoredToken } from '../api/axiosClient';
import { fetchActivePlans } from '../api/memberApi';
import { STITCH_IMAGES } from '../data/mockData';

const AuthContext = createContext(null);

function normalizePlan(plan) {
  const months = Number(plan.durationMonths || 1);
  const durationLabel =
    months === 12 ? '1 Year' : `${months} ${months === 1 ? 'Month' : 'Months'}`;
  const unit = months === 1 ? 'month' : 'months';
  return {
    ...plan,
    id: plan._id || plan.id,
    durationLabel,
    validityText: `${months} calendar ${unit} membership validity`,
    checkoutValidity: `${months} calendar ${unit} validity • Instant activation`,
  };
}

function normalizeUser(user) {
  if (!user) return null;
  const idStr = String(user._id || user.id || '');
  return {
    ...user,
    id: idStr,
    memberCode: `FZ-2026-${idStr.slice(-4).toUpperCase() || '0000'}`,
    avatar: user.avatar || STITCH_IMAGES.memberAvatar,
  };
}

/**
 * Live Auth & Plans state provider backed by Express + MongoDB Atlas.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);

  const refreshPlans = useCallback(async () => {
    try {
      setPlansLoading(true);
      const list = await fetchActivePlans();
      setPlans(list.map(normalizePlan));
    } catch {
      setPlans([]);
    } finally {
      setPlansLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPlans();
  }, [refreshPlans]);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        if (active) setAuthLoading(false);
        return;
      }
      try {
        const data = await fetchCurrentUser();
        if (active && data?.user) {
          setUser(normalizeUser(data.user));
        }
      } catch {
        setStoredToken(null);
        if (active) setUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password }) => {
    const data = await loginUser({ email: email.trim().toLowerCase(), password });
    setStoredToken(data.token);
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return normalized;
  };

  const register = async ({ name, email, phone, password, confirmPassword }) => {
    const data = await registerUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      confirmPassword,
    });
    setStoredToken(data.token);
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return normalized;
  };

  const updateProfile = async ({ name, phone }) => {
    const data = await updateCurrentUserProfile({
      name: name.trim(),
      phone: phone.trim(),
    });
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return normalized;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        plans,
        plansLoading,
        refreshPlans,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
