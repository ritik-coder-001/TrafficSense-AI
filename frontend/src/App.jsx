import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Predict from './pages/Predict';
import Login from './pages/Login';
import Chatbot from './components/Chatbot';
import RoutePlanner from './pages/RoutePlanner';
import History from './pages/History';
import OtpVerify from './pages/OtpVerify';
import Profile from './pages/Profile';
import LanguageSwitcher from './components/LanguageSwitcher';
import VoiceAssistant from './components/VoiceAssistant';
import NavigationHandler from './components/NavigationHandler';

import { ThemeContext, AuthContext } from './contexts/AppContext';

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      console.error("Failed to parse user from localStorage", e);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      return null;
    }
  });

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  // Verify token on mount to catch expired/invalid tokens before rendering dashboard
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && user) {
      axios.get('http://localhost:5000/api/auth/user')
        .catch(err => {
          if (err.response?.status === 401) {
            logout();
          }
        });
    }
  }, []);

  // Register interceptors once
  const interceptorsRegistered = useRef(false);
  if (!interceptorsRegistered.current) {
    axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
      },
      (error) => Promise.reject(error)
    );

    axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          // Only redirect if NOT already on the login/otp page to prevent loops
          const path = window.location.pathname;
          if (path !== '/login' && path !== '/otp-verify') {
            toast.error("Session expired. Please login again.");
            logout();
            window.location.href = '/login'; 
          }
        }
        return Promise.reject(error);
      }
    );
    interceptorsRegistered.current = true;
  }

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <Router>
          <Toaster position="top-right" />
          <NavigationHandler />
          <div className="flex h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
            {user && <Sidebar />}
            
            <div className="flex-1 flex flex-col relative">
              {/* Header */}
              {user && (
                <header className="h-16 flex items-center justify-between px-6 border-b border-[var(--border)] bg-[var(--card)] z-10 shadow-sm">
                  <h1 className="text-xl font-bold bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">TrafficSense AI</h1>
                  <div className="flex items-center gap-4">
                    <LanguageSwitcher />
                    <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                      {theme === 'light' ? '🌙' : '☀️'}
                    </button>
                  </div>
                </header>
              )}

              <main className="flex-1 overflow-auto p-6 md:p-8">
                <Routes>
                  <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
                  <Route path="/otp-verify" element={!user ? <OtpVerify /> : <Navigate to="/" />} />
                  <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
                  <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
                  <Route path="/predict" element={user ? <Predict /> : <Navigate to="/login" />} />
                  <Route path="/route-planner" element={user ? <RoutePlanner /> : <Navigate to="/login" />} />
                  <Route path="/history" element={user ? <History /> : <Navigate to="/login" />} />
                </Routes>
              </main>
              
              {user && (
                <>
                  <Chatbot />
                  <VoiceAssistant />
                </>
              )}
            </div>
          </div>
        </Router>
      </ThemeContext.Provider>
    </AuthContext.Provider>
  );
}

export default App;
