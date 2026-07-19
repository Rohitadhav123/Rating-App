import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { 
  Users, Store, Star, Plus, Search, ArrowUpDown, 
  LogOut, Filter, Loader2, Info, ChevronRight, X, Mail, MapPin, User, Key, ChevronDown, Eye, EyeOff
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, logout, token } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'users', 'stores'
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  
  const [stats, setStats] = useState({ totalNormalUsers: 0, totalStoreOwners: 0, totalAdmins: 0, totalStores: 0, totalRatings: 0 });
  const [loadingStats, setLoadingStats] = useState(false);


  const [usersList, setUsersList] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [userSort, setUserSort] = useState({ sortBy: 'createdAt', sortOrder: 'desc' });
  const [userPage, setUserPage] = useState(1);

  
  const [storesList, setStoresList] = useState([]);
  const [totalStores, setTotalStores] = useState(0);
  const [loadingStores, setLoadingStores] = useState(false);
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [storeSort, setStoreSort] = useState({ sortBy: 'createdAt', sortOrder: 'desc' });
  const [storePage, setStorePage] = useState(1);

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddStoreModal, setShowAddStoreModal] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);

  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'NORMAL' });
  const [submittingUser, setSubmittingUser] = useState(false);

  
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [submittingStore, setSubmittingStore] = useState(false);
  const [availableOwners, setAvailableOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(false);

  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [submittingPassword, setSubmittingPassword] = useState(false);
  
  
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const resetPasswordModal = () => {
    setShowPasswordModal(false);
    setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };
  
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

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
      await axios.put(`${apiBaseUrl}/api/users/password`, {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword
      }, config);

      toast.success('Password updated successfully!');
      resetPasswordModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSubmittingPassword(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'AD';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };


  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      const res = await axios.get(`${apiBaseUrl}/api/admin/dashboard`, config);
      setStats(res.data);
    } catch (err) {
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoadingStats(false);
    }
  };


  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const params = {
        page: userPage,
        limit: 10,
        sortBy: userSort.sortBy,
        sortOrder: userSort.sortOrder,
        ...userFilters
      };
      const res = await axios.get(`${apiBaseUrl}/api/admin/users`, { ...config, params });
      setUsersList(res.data.data);
      setTotalUsers(res.data.total);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  };

 
  const fetchStores = async () => {
    try {
      setLoadingStores(true);
      const params = {
        page: storePage,
        limit: 10,
        sortBy: storeSort.sortBy,
        sortOrder: storeSort.sortOrder,
        ...storeFilters
      };
      const res = await axios.get(`${apiBaseUrl}/api/admin/stores`, { ...config, params });
      setStoresList(res.data.data);
      setTotalStores(res.data.total);
    } catch (err) {
      toast.error('Failed to load stores');
    } finally {
      setLoadingStores(false);
    }
  };

  
  const fetchAvailableOwners = async () => {
    try {
      setLoadingOwners(true);
      const res = await axios.get(`${apiBaseUrl}/api/admin/users?role=STORE_OWNER&limit=100`, config);
      setAvailableOwners(res.data.data);
    } catch (err) {
      toast.error('Failed to load store owners');
    } finally {
      setLoadingOwners(false);
    }
  };

 
  useEffect(() => {
    if (activeTab === 'overview') {
      fetchStats();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'stores') {
      fetchStores();
    }
  }, [activeTab, userPage, userSort, storePage, storeSort]);

 
  const handleUserFilterChange = (e) => {
    const { name, value } = e.target;
    setUserFilters(prev => ({ ...prev, [name]: value }));
    setUserPage(1);
  };

  const handleUserSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  
  const handleStoreFilterChange = (e) => {
    const { name, value } = e.target;
    setStoreFilters(prev => ({ ...prev, [name]: value }));
    setStorePage(1);
  };

  const handleStoreSearchSubmit = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const toggleUserSort = (field) => {
    const order = userSort.sortBy === field && userSort.sortOrder === 'asc' ? 'desc' : 'asc';
    setUserSort({ sortBy: field, sortOrder: order });
    setUserPage(1);
  };


  const toggleStoreSort = (field) => {
    const order = storeSort.sortBy === field && storeSort.sortOrder === 'asc' ? 'desc' : 'asc';
    setStoreSort({ sortBy: field, sortOrder: order });
    setStorePage(1);
  };


  const handleAddUser = async (e) => {
    e.preventDefault();
    
    // Validations (Front-End constraints matches Zod schema)
    if (newUser.name.length < 20 || newUser.name.length > 60) {
      toast.error('Name must be between 20 and 60 characters');
      return;
    }
    if (newUser.address.length > 400) {
      toast.error('Address cannot exceed 400 characters');
      return;
    }
    if (newUser.password.length < 8 || newUser.password.length > 16) {
      toast.error('Password must be between 8 and 16 characters');
      return;
    }
    if (!/[A-Z]/.test(newUser.password)) {
      toast.error('Password must contain at least one uppercase letter');
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(newUser.password)) {
      toast.error('Password must contain at least one special character');
      return;
    }

    try {
      setSubmittingUser(true);
      await axios.post(`${apiBaseUrl}/api/admin/users`, newUser, config);
      toast.success('User created successfully!');
      setShowAddUserModal(false);
      setNewUser({ name: '', email: '', password: '', address: '', role: 'NORMAL' });
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally {
      setSubmittingUser(false);
    }
  };

  // Add Store Submit Handler
  const handleAddStore = async (e) => {
    e.preventDefault();
    if (!newStore.ownerId) {
      toast.error('Please assign a store owner');
      return;
    }

    try {
      setSubmittingStore(true);
      await axios.post(`${apiBaseUrl}/api/admin/stores`, newStore, config);
      toast.success('Store registered successfully!');
      setShowAddStoreModal(false);
      setNewStore({ name: '', email: '', address: '', ownerId: '' });
      fetchStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register store');
    } finally {
      setSubmittingStore(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Sidebar navigation */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between py-6 px-4">
        <div>
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="bg-brand-600 p-2 rounded-lg">
              <Store className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-wide text-slate-900">AdminHub</span>
          </div>

          <nav className="space-y-1">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'overview' ? 'bg-brand-600 text-white' : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Users className="h-5 w-5" />
              Overview Stats
            </button>
            <button 
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'users' ? 'bg-brand-600 text-white' : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <User className="h-5 w-5" />
              Manage Users
            </button>
            <button 
              onClick={() => setActiveTab('stores')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'stores' ? 'bg-brand-600 text-white' : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Store className="h-5 w-5" />
              Manage Stores
            </button>
          </nav>
        </div>

        <button 
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-650 hover:bg-red-50 hover:text-red-750 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 capitalize tracking-tight">{activeTab} Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Manage users, stores, ratings, and view platform statistics.</p>
          </div>
          <div className="flex items-center gap-4">
            {activeTab === 'users' && (
              <button 
                onClick={() => setShowAddUserModal(true)}
                className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all shadow-md shadow-brand-500/10 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Add User
              </button>
            )}
            {activeTab === 'stores' && (
              <button 
                onClick={() => {
                  fetchAvailableOwners();
                  setShowAddStoreModal(true);
                }}
                className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all shadow-md shadow-brand-500/10 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Add Store
              </button>
            )}

            {/* Vertical separator */}
            <div className="h-8 w-px bg-slate-200"></div>

            {/* Admin Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                onMouseEnter={() => setDropdownOpen(true)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all focus:outline-none"
              >
                <div className="h-9 w-9 rounded-full bg-brand-600 text-white font-bold text-sm flex items-center justify-center shadow-inner">
                  {getInitials(user?.name)}
                </div>
                <ChevronDown className="h-4 w-4 text-slate-500" />
              </button>

              {/* Dropdown Card */}
              {dropdownOpen && (
                <div 
                  onMouseLeave={() => setDropdownOpen(false)}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-slate-200 shadow-2xl py-3 z-50 text-left"
                >
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="font-bold text-slate-800 text-sm truncate">{user?.name || 'Administrator'}</p>
                    <p className="text-slate-500 text-xs truncate mt-0.5">{user?.email}</p>
                    <span className="inline-block mt-2 text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-200 px-2 py-0.5 rounded uppercase tracking-wider">
                      {user?.role || 'ADMIN'}
                    </span>
                  </div>

                  <div className="mt-2 space-y-0.5">
                    <button 
                      onClick={() => {
                        setShowPasswordModal(true);
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Key className="h-4.5 w-4.5 text-slate-400" />
                      <span>Change Password</span>
                    </button>

                    <button 
                      onClick={logout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-650 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4.5 w-4.5 text-red-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {loadingStats ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-12 w-12 animate-spin text-brand-600" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex items-center justify-between">
                  <div>
                    <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">Total Reviewers</h3>
                    <p className="text-4xl font-extrabold text-slate-900 mt-2">{stats.totalNormalUsers}</p>
                  </div>
                  <div className="bg-brand-50 p-4 rounded-2xl text-brand-600 animate-pulse-subtle">
                    <Users className="h-8 w-8" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex items-center justify-between">
                  <div>
                    <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">Total Store Owners</h3>
                    <p className="text-4xl font-extrabold text-slate-900 mt-2">{stats.totalStoreOwners}</p>
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-650 animate-pulse-subtle">
                    <Users className="h-8 w-8" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex items-center justify-between">
                  <div>
                    <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">Total Admins</h3>
                    <p className="text-4xl font-extrabold text-slate-900 mt-2">{stats.totalAdmins}</p>
                  </div>
                  <div className="bg-rose-50 p-4 rounded-2xl text-rose-650 animate-pulse-subtle">
                    <Users className="h-8 w-8" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex items-center justify-between">
                  <div>
                    <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">Total Stores</h3>
                    <p className="text-4xl font-extrabold text-slate-900 mt-2">{stats.totalStores}</p>
                  </div>
                  <div className="bg-amber-50 p-4 rounded-2xl text-amber-650 animate-pulse-subtle">
                    <Store className="h-8 w-8" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex items-center justify-between">
                  <div>
                    <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">Total Ratings</h3>
                    <p className="text-4xl font-extrabold text-slate-900 mt-2">{stats.totalRatings}</p>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl text-emerald-650 animate-pulse-subtle">
                    <Star className="h-8 w-8" />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MANAGE USERS */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Filters Bar */}
            <form onSubmit={handleUserSearchSubmit} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Search Name</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input 
                    name="name"
                    value={userFilters.name}
                    onChange={handleUserFilterChange}
                    type="text" 
                    placeholder="Enter name..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                  />
                </div>
              </div>

              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Search Email</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input 
                    name="email"
                    value={userFilters.email}
                    onChange={handleUserFilterChange}
                    type="text" 
                    placeholder="Enter email..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                  />
                </div>
              </div>

              <div className="w-48">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Filter Role</label>
                <select 
                  name="role"
                  value={userFilters.role}
                  onChange={handleUserFilterChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                >
                  <option value="">All Roles</option>
                  <option value="NORMAL">Normal User</option>
                  <option value="STORE_OWNER">Store Owner</option>
                  <option value="ADMIN">System Administrator</option>
                </select>
              </div>

              <button 
                type="submit"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-5 py-2 rounded-xl transition-all border border-slate-200/60 flex items-center gap-2 h-[38px] cursor-pointer shadow-sm"
              >
                <Filter className="h-4 w-4" /> Filter
              </button>
            </form>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
              {loadingUsers ? (
                <div className="flex justify-center items-center py-20">
                  <Loader2 className="h-10 w-10 animate-spin text-brand-600" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <th onClick={() => toggleUserSort('name')} className="px-6 py-4 text-xs font-bold uppercase text-slate-400 cursor-pointer hover:text-slate-700 select-none">
                          <span className="flex items-center gap-1.5">Name <ArrowUpDown className="h-3 w-3" /></span>
                        </th>
                        <th onClick={() => toggleUserSort('email')} className="px-6 py-4 text-xs font-bold uppercase text-slate-400 cursor-pointer hover:text-slate-700 select-none">
                          <span className="flex items-center gap-1.5">Email <ArrowUpDown className="h-3 w-3" /></span>
                        </th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">Address</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">Role</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {usersList.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-slate-400 text-sm">No users found matching your filters.</td>
                        </tr>
                      ) : (
                        usersList.map((usr) => (
                          <tr key={usr.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="px-6 py-4 text-sm font-semibold text-slate-900">{usr.name}</td>
                            <td className="px-6 py-4 text-sm text-slate-600">{usr.email}</td>
                            <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">{usr.address || '-'}</td>
                            <td className="px-6 py-4 text-xs font-bold">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider ${
                                usr.role === 'ADMIN' ? 'bg-red-50 text-red-750 border border-red-200/65' :
                                usr.role === 'STORE_OWNER' ? 'bg-cyan-50 text-cyan-750 border border-cyan-200/65' :
                                'bg-slate-100 text-slate-650 border border-slate-200/65'
                              }`}>
                                {usr.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <button 
                                onClick={() => setSelectedUserDetail(usr)}
                                className="text-brand-600 hover:text-brand-500 font-semibold text-xs flex items-center gap-1.5 mx-auto bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/65 hover:bg-slate-100 transition-all shadow-sm cursor-pointer"
                              >
                                <Info className="h-3.5 w-3.5" /> Details
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination Footer */}
              <div className="flex justify-between items-center px-6 py-4 bg-slate-50/50 border-t border-slate-100 text-sm">
                <span className="text-slate-500 font-medium">Total Users: <strong className="text-slate-800">{totalUsers}</strong></span>
                <div className="flex gap-2">
                  <button 
                    disabled={userPage === 1}
                    onClick={() => setUserPage(p => Math.max(p - 1, 1))}
                    className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold disabled:opacity-50 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                  >
                    Previous
                  </button>
                  <button 
                    disabled={userPage * 10 >= totalUsers}
                    onClick={() => setUserPage(p => p + 1)}
                    className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold disabled:opacity-50 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MANAGE STORES */}
        {activeTab === 'stores' && (
          <div className="space-y-6">
            {/* Filters Bar */}
            <form onSubmit={handleStoreSearchSubmit} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Search Store Name</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input 
                    name="name"
                    value={storeFilters.name}
                    onChange={handleStoreFilterChange}
                    type="text" 
                    placeholder="Enter store name..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                  />
                </div>
              </div>

              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Search Store Email</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input 
                    name="email"
                    value={storeFilters.email}
                    onChange={handleStoreFilterChange}
                    type="text" 
                    placeholder="Enter store email..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-5 py-2 rounded-xl transition-all border border-slate-200/60 flex items-center gap-2 h-[38px] cursor-pointer shadow-sm"
              >
                <Filter className="h-4 w-4" /> Filter
              </button>
            </form>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
              {loadingStores ? (
                <div className="flex justify-center items-center py-20">
                  <Loader2 className="h-10 w-10 animate-spin text-brand-600" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <th onClick={() => toggleStoreSort('name')} className="px-6 py-4 text-xs font-bold uppercase text-slate-400 cursor-pointer hover:text-slate-700 select-none">
                          <span className="flex items-center gap-1.5">Store Name <ArrowUpDown className="h-3 w-3" /></span>
                        </th>
                        <th onClick={() => toggleStoreSort('email')} className="px-6 py-4 text-xs font-bold uppercase text-slate-400 cursor-pointer hover:text-slate-700 select-none">
                          <span className="flex items-center gap-1.5">Email <ArrowUpDown className="h-3 w-3" /></span>
                        </th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">Address</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">Store Owner</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400 text-center">Avg Rating</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {storesList.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-slate-400 text-sm">No stores registered yet.</td>
                        </tr>
                      ) : (
                        storesList.map((store) => (
                          <tr key={store.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="px-6 py-4 text-sm font-semibold text-slate-900">{store.name}</td>
                            <td className="px-6 py-4 text-sm text-slate-650">{store.email}</td>
                            <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">{store.address || '-'}</td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                              {store.owner ? (
                                <div>
                                  <p className="font-semibold text-slate-900">{store.owner.name}</p>
                                  <p className="text-xs text-slate-400">{store.owner.email}</p>
                                </div>
                              ) : (
                                <span className="text-red-650 text-xs font-semibold">Unassigned</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full text-xs font-bold border border-amber-200/65 shadow-sm">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                {store.averageRating ? store.averageRating.toFixed(1) : 'N/A'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination Footer */}
              <div className="flex justify-between items-center px-6 py-4 bg-slate-50/50 border-t border-slate-100 text-sm">
                <span className="text-slate-500 font-medium">Total Stores: <strong className="text-slate-800">{totalStores}</strong></span>
                <div className="flex gap-2">
                  <button 
                    disabled={storePage === 1}
                    onClick={() => setStorePage(p => Math.max(p - 1, 1))}
                    className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold disabled:opacity-50 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                  >
                    Previous
                  </button>
                  <button 
                    disabled={storePage * 10 >= totalStores}
                    onClick={() => setStorePage(p => p + 1)}
                    className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold disabled:opacity-50 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: ADD USER */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white border border-slate-100 w-full max-w-md rounded-2xl p-6 shadow-xl relative">
            <button 
              onClick={() => setShowAddUserModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <User className="h-5 w-5 text-brand-600" /> Create New User
            </h3>
            
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
                <input 
                  required
                  type="text" 
                  value={newUser.name}
                  onChange={(e) => setNewUser(p => ({ ...p, name: e.target.value }))}
                  placeholder="Min 20 characters..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email Address</label>
                <input 
                  required
                  type="email" 
                  value={newUser.email}
                  onChange={(e) => setNewUser(p => ({ ...p, email: e.target.value }))}
                  placeholder="name@company.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Password</label>
                <input 
                  required
                  type="password" 
                  value={newUser.password}
                  onChange={(e) => setNewUser(p => ({ ...p, password: e.target.value }))}
                  placeholder="8-16 chars, 1 uppercase, 1 special symbol"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Address</label>
                <input 
                  required
                  type="text" 
                  value={newUser.address}
                  onChange={(e) => setNewUser(p => ({ ...p, address: e.target.value }))}
                  placeholder="Max 400 characters..."
                  className="w-full bg-slate-55 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">System Role</label>
                <select 
                  value={newUser.role}
                  onChange={(e) => setNewUser(p => ({ ...p, role: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                >
                  <option value="NORMAL">Normal User (Reviewer)</option>
                  <option value="STORE_OWNER">Store Owner</option>
                  <option value="ADMIN">System Administrator</option>
                </select>
              </div>

              <button 
                type="submit"
                disabled={submittingUser}
                className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm py-3 px-4 rounded-xl flex justify-center items-center gap-2 mt-6 transition-all shadow-md shadow-brand-500/20 cursor-pointer"
              >
                {submittingUser ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create User'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD STORE */}
      {showAddStoreModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white border border-slate-100 w-full max-w-md rounded-2xl p-6 shadow-xl relative">
            <button 
              onClick={() => setShowAddStoreModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Store className="h-5 w-5 text-brand-600" /> Register New Store
            </h3>
            
            <form onSubmit={handleAddStore} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Store Name</label>
                <input 
                  required
                  type="text" 
                  value={newStore.name}
                  onChange={(e) => setNewStore(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Supermart City"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Store Email</label>
                <input 
                  required
                  type="email" 
                  value={newStore.email}
                  onChange={(e) => setNewStore(p => ({ ...p, email: e.target.value }))}
                  placeholder="store@email.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Store Address</label>
                <input 
                  required
                  type="text" 
                  value={newStore.address}
                  onChange={(e) => setNewStore(p => ({ ...p, address: e.target.value }))}
                  placeholder="Max 400 characters..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Assign Store Owner</label>
                {loadingOwners ? (
                  <div className="flex items-center gap-2 text-sm text-slate-500 py-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading available store owners...
                  </div>
                ) : (
                  <select 
                    required
                    value={newStore.ownerId}
                    onChange={(e) => setNewStore(p => ({ ...p, ownerId: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
                  >
                    <option value="">-- Select Store Owner --</option>
                    {availableOwners.map(owner => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name} ({owner.email})
                      </option>
                    ))}
                  </select>
                )}
                {availableOwners.length === 0 && !loadingOwners && (
                  <p className="text-red-600 text-xs mt-1 font-semibold">
                    No Store Owners found in database. Create a User with the "Store Owner" role first!
                  </p>
                )}
              </div>

              <button 
                type="submit"
                disabled={submittingStore}
                className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm py-3 px-4 rounded-xl flex justify-center items-center gap-2 mt-6 transition-all shadow-md shadow-brand-500/20 cursor-pointer"
              >
                {submittingStore ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Register Store'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: USER DETAIL VIEW */}
      {selectedUserDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white border border-slate-100 w-full max-w-md rounded-2xl p-6 shadow-xl relative">
            <button 
              onClick={() => setSelectedUserDetail(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Info className="h-5 w-5 text-brand-600" /> User Profile Information
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-slate-400 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase">Full Name</h4>
                  <p className="text-slate-800 text-base font-semibold">{selectedUserDetail.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-slate-400 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase">Email Address</h4>
                  <p className="text-slate-600 text-sm">{selectedUserDetail.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-slate-400 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase">Address</h4>
                  <p className="text-slate-600 text-sm">{selectedUserDetail.address || 'No address provided'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Key className="h-5 w-5 text-slate-400 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase">System Role</h4>
                  <span className="inline-block mt-1 text-xs font-bold bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full uppercase tracking-wider text-slate-600">
                    {selectedUserDetail.role}
                  </span>
                </div>
              </div>

              {selectedUserDetail.role === 'STORE_OWNER' && (
                <div className="border-t border-slate-100 pt-4 mt-2">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Owned Stores & Ratings</h4>
                  {selectedUserDetail.stores && selectedUserDetail.stores.length > 0 ? (
                    <ul className="space-y-2">
                      {selectedUserDetail.stores.map(store => (
                        <li key={store.id} className="bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-200/65 text-xs font-medium text-slate-800 flex items-center justify-between">
                          <div className="flex flex-col text-left">
                            <span className="font-semibold text-slate-900">{store.name}</span>
                            <span className="text-[10px] text-slate-400">ID: {store.id.slice(0, 8)}...</span>
                          </div>
                          <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 text-amber-700 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            <span>{store.averageRating > 0 ? store.averageRating.toFixed(1) : '0.0'}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-red-650 font-semibold italic">No stores assigned to this owner yet.</p>
                  )}
                </div>
              )}
            </div>

            <button 
              onClick={() => setSelectedUserDetail(null)}
              className="w-full mt-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2.5 px-4 rounded-xl border border-slate-200/60 transition-all cursor-pointer shadow-sm"
            >
              Close Profile
            </button>
          </div>
        </div>
      )}

      {/* MODAL: CHANGE PASSWORD (ADMIN) */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white border border-slate-100 w-full max-w-md rounded-2xl p-6 shadow-xl relative">
            <button 
              onClick={resetPasswordModal}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 transition-colors"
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 focus:outline-none cursor-pointer"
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 focus:outline-none cursor-pointer"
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 focus:outline-none cursor-pointer"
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
    </div>
  );
}
