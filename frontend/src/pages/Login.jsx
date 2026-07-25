import React, { useState } from 'react';
import { api } from '../api/client';
import { LogIn, UserCheck } from 'lucide-react';

export function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('student1');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await api.post('/auth/token/', { username, password });
      
      // 1. Store JWT token
      localStorage.setItem('token', res.data.access);
      
      // 2. Dynamically set role based on username or role criteria
      if (username.startsWith('faculty') || username.includes('admin')) {
        localStorage.setItem('user_role', 'FACULTY');
      } else {
        localStorage.setItem('user_role', 'STUDENT');
      }

      // 3. Callback to update authentication state
      onLoginSuccess();
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Invalid username or password. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to quick-fill test credentials
  const fillCredentials = (user, pass) => {
    setUsername(user);
    setPassword(pass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white border border-slate-200 shadow-xl rounded-2xl w-full max-w-md p-8">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center font-extrabold text-xl shadow-sm">
            L
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">LMS Portal</h2>
            <p className="text-xs text-slate-500">Sign in to access your dashboard</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Credentials Switcher */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2 font-medium">
            <UserCheck className="w-3.5 h-3.5 text-slate-400" /> Demo Quick Logins:
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fillCredentials('student1', 'password123')}
              className="flex-1 py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold cursor-pointer transition-colors"
            >
              Student Mode
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('faculty1', 'password123')}
              className="flex-1 py-1.5 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs rounded-lg font-semibold cursor-pointer transition-colors border border-blue-100"
            >
              Faculty Mode
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}