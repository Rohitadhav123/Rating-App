import { useState, useRef, useEffect } from 'react';
import { LogOut, Store as StoreIcon, ChevronDown, Key, X, Loader2, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, token, logout } = useAuthStore();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [submittingPassword, setSubmittingPassword] = useState(false);
  
  // Password Visibility States
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const dropdownRef = useRef(null);

  const resetPasswordModal = () => {
    setShowPasswordModal(false);
    setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwords.newPassword.length < 8 || passwords.newPassword.length > 16) {
      toast.error('New password must be between 8 and 16 characters');
      return;
    }
    if (!/[A-Z]/.test(passwords.newPassword)) {
      toast.error('Password must contain at least one uppercase letter');
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(passwords.newPassword)) {
      toast.error('Password must contain at least one special character');
      return;
    }

    try {
      setSubmittingPassword(true);
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.put(`${apiBaseUrl}/api/users/password`, {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword
      }, config);

      toast.success('Password updated successfully!');
      setShowPasswordModal(false);
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSubmittingPassword(false);
    }
  };

  return (
    <>
      <nav className="bg-white shadow-sm border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <StoreIcon className="h-8 w-8 text-brand-600" />
              <span className="ml-2 text-xl font-bold text-slate-900 tracking-wide">RatingApp</span>
            </div>
            
            <div className="flex items-center">
              {/* User Profile Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  onMouseEnter={() => setDropdownOpen(true)}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all focus:outline-none cursor-pointer"
                >
                  <div className="h-9 w-9 rounded-full bg-brand-600 text-white font-bold text-sm flex items-center justify-center shadow-inner">
                    {getInitials(user?.name)}
                  </div>
                  <div className="hidden sm:flex flex-col text-left mr-1">
                    <span className="text-xs font-bold text-slate-800 leading-tight">{user?.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium capitalize">{user?.role?.toLowerCase().replace('_', ' ')}</span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

             
                {dropdownOpen && (
                  <div 
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-2xl py-3 z-50 text-left animate-fade-in"
                  >
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="font-bold text-slate-800 text-sm truncate">{user?.name}</p>
                      <p className="text-slate-500 text-xs truncate mt-0.5">{user?.email}</p>
                      <span className="inline-block mt-2 text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-200 px-2 py-0.5 rounded uppercase tracking-wider">
                        {user?.role}
                      </span>
                    </div>

                    <div className="mt-2 space-y-0.5">
                      <button 
                        onClick={() => {
                          setShowPasswordModal(true);
                          setDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <Key className="h-4.5 w-4.5 text-slate-400" />
                        <span>Change Password</span>
                      </button>

                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-650 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4.5 w-4.5 text-red-500" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white border border-slate-100 w-full max-w-md rounded-2xl p-6 shadow-xl relative">
            <button 
              onClick={resetPasswordModal}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Key className="h-5 w-5 text-brand-600" /> Update Password Settings
            </h3>
            
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Current Password</label>
                <div className="relative">
                  <input
                    required
                    type={showOldPassword ? "text" : "password"}
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords(p => ({ ...p, oldPassword: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full bg-slate-55 border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655 focus:outline-none cursor-pointer"
                  >
                    {showOldPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">New Password</label>
                <div className="relative">
                  <input
                    required
                    type={showNewPassword ? "text" : "password"}
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords(p => ({ ...p, newPassword: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full bg-slate-55 border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655 focus:outline-none cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Confirm New Password</label>
                <div className="relative">
                  <input
                    required
                    type={showConfirmPassword ? "text" : "password"}
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full bg-slate-55 border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655 focus:outline-none cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Must be 8-16 characters, including 1 uppercase letter and 1 special symbol.</p>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={resetPasswordModal}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2.5 px-4 rounded-xl border border-slate-200/60 transition-all cursor-pointer shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPassword}
                  className="flex-1 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-sm py-2.5 px-4 rounded-xl transition-all flex justify-center items-center gap-2 shadow-md shadow-brand-500/20 cursor-pointer"
                >
                  {submittingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
