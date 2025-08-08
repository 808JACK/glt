import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { API_BASE_URL, STORAGE_KEYS, API_ENDPOINTS } from '@/lib/constants';

// Utility function to get user initials
export const getUserInitials = (user: User | null): string => {
  if (!user) return 'U';

  if (user.displayName && user.displayName !== user.username) {
    // If displayName is different from username, use displayName initials
    return user.displayName
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  // Otherwise use username initial
  return user.username.charAt(0).toUpperCase();
};

interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  customStatus?: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (email: string, password: string, username: string) => Promise<{ success: boolean; message?: string }>;
  verifyOtp: (email: string, otp: string, signupData: { username: string; email: string; password: string }) => Promise<boolean>;
  updateProfile: (updates: Partial<User>) => void;
  fetchProfile: () => Promise<void>;
  isAuthenticated: boolean;
  pendingSignup: { username: string; email: string; password: string } | null;
  setPendingSignup: (data: { username: string; email: string; password: string } | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [pendingSignup, setPendingSignup] = useState<{ username: string; email: string; password: string } | null>(null);

  const fetchProfile = async () => {
    const currentUser = user;
    if (!currentUser) return;

    try {
      const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (!accessToken) return;

      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PROFILE.GET}/${currentUser.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `token=${accessToken}; userId=${currentUser.id}`
        },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          const profileData = data.data;
          const updatedUser: User = {
            ...currentUser,
            displayName: profileData.displayName || currentUser.username,
            bio: profileData.bio,
            customStatus: profileData.customStatus,
            avatarUrl: profileData.avatarUrl,
            avatar: profileData.avatarUrl
          };

          setUser(updatedUser);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));

          console.log('Profile fetched successfully:', {
            displayName: updatedUser.displayName,
            bio: updatedUser.bio,
            customStatus: updatedUser.customStatus,
            avatarUrl: updatedUser.avatarUrl
          });
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  useEffect(() => {
    // Check if user is stored in localStorage
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
    const storedToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Fetch profile when user is set (after login or page refresh)
  useEffect(() => {
    if (user && !user.bio && !user.customStatus) {
      // Only fetch if we don't have profile data yet
      fetchProfile();
    }
  }, [user?.id]); // Only depend on user ID to avoid infinite loops

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.LOGIN}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          const userData: User = {
            id: data.data.userId.toString(),
            email: data.data.email,
            username: data.data.username,
            displayName: data.data.displayName || data.data.username, // Use username as fallback if displayName is null
            avatar: undefined
          };

          setUser(userData);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
          localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.data.accessToken);
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.data.refreshToken);

          console.log('User logged in successfully:', {
            userId: userData.id,
            username: userData.username,
            displayName: userData.displayName,
            email: userData.email,
            hasAccessToken: !!data.data.accessToken,
            hasRefreshToken: !!data.data.refreshToken
          });

          // We'll fetch profile after user state is set

          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const signup = async (email: string, password: string, username: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.SIGNUP}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store signup data for OTP verification
        setPendingSignup({ username, email, password });
        return { success: true, message: data.message || 'OTP sent to your email' };
      } else {
        return { success: false, message: data.message || 'Signup failed' };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: 'Network error occurred' };
    }
  };

  const verifyOtp = async (email: string, otp: string, signupData: { username: string; email: string; password: string }): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.VERIFY_OTP}?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(signupData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Clear pending signup data
        setPendingSignup(null);
        return true;
      }
      return false;
    } catch (error) {
      console.error('OTP verification error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setPendingSignup(null);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      signup,
      verifyOtp,
      updateProfile,
      fetchProfile,
      isAuthenticated: !!user,
      pendingSignup,
      setPendingSignup
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};