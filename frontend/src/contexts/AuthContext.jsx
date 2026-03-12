import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (err) {
      console.error("Auth check failed:", err);
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password, rememberMe = false) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        email,
        password
      });

      const { token, user } = response.data;

      if (rememberMe) {
        localStorage.setItem('token', token);
      } else {
        sessionStorage.setItem('token', token);
      }

      setUser(user);
      return { error: null, user };
    } catch (err) {
      console.error("Login failed:", err);
      return {
        error: {
          message: err.response?.data?.message || 'Đăng nhập thất bại'
        }
      };
    }
  };

  const signUp = async (email, password, fullName, userType) => {
    try {
      // Map frontend role to backend role
      // candidate -> JOB_SEEKER
      // employer -> EMPLOYER
      const role = userType === 'candidate' ? 'JOB_SEEKER' : 'EMPLOYER';

      const response = await axios.post(`${API_URL}/api/auth/register`, {
        email,
        password,
        name: fullName,
        role
      });

      // Backend returns { message, userId, email } but NO token immediately (needs OTP)
      return { error: null, data: response.data };
    } catch (err) {
      console.error("Register failed:", err);
      return {
        error: {
          message: err.response?.data?.message || 'Đăng ký thất bại'
        }
      };
    }
  };

  const verifyOTP = async (email, otp) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/verify-otp`, {
        email,
        otp
      });
      return { error: null, data: response.data };
    } catch (err) {
      return {
        error: {
          message: err.response?.data?.message || 'Xác thực OTP thất bại'
        }
      };
    }
  };

  const resendOTP = async (email) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/resend-otp`, {
        email
      });
      return { error: null, data: response.data };
    } catch (err) {
      return {
        error: {
          message: err.response?.data?.message || 'Gửi lại OTP thất bại'
        }
      };
    }
  };

  const signOut = () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    setUser(null);
  };

  const value = {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    verifyOTP,
    resendOTP
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
