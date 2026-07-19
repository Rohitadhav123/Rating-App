import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { 
  Store, Star, Users, Calendar, ArrowUpDown, Loader2, RefreshCw, ShieldAlert
} from 'lucide-react';

export default function OwnerDashboard() {
  const { token, user } = useAuthStore();
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  
  
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  
  const [storeData, setStoreData] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [noStoreFound, setNoStoreFound] = useState(false);

 
  const [sortBy, setSortBy] = useState('submittedAt'); // 'name', 'rating', 'submittedAt'
  const [sortOrder, setSortOrder] = useState('desc');


  const fetchStoreStats = async () => {
    try {
      setLoading(true);
      setNoStoreFound(false);
      const res = await axios.get(`${apiBaseUrl}/api/stores/stats`, config);
      setStoreData(res.data.store);
      setRatings(res.data.ratings);
    } catch (err) {
      if (err.response?.status === 404) {
        setNoStoreFound(true);
      } else {
        toast.error('Failed to load store statistics');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreStats();
  }, []);

 
  const handleSort = (field) => {
    const order = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortBy(field);
    setSortOrder(order);

    const sorted = [...ratings].sort((a, b) => {
      if (field === 'name') {
        const nameA = a.user.name.toLowerCase();
        const nameB = b.user.name.toLowerCase();
        return order === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
      }
      if (field === 'rating') {
        return order === 'asc' ? a.rating - b.rating : b.rating - a.rating;
      }
      if (field === 'submittedAt') {
        const dateA = new Date(a.submittedAt);
        const dateB = new Date(b.submittedAt);
        return order === 'asc' ? dateA - dateB : dateB - dateA;
      }
      return 0;
    });

    setRatings(sorted);
  };

  if (loading && !storeData) {
    return (
      <div className="flex justify-center items-center py-32">
        <Loader2 className="h-12 w-12 animate-spin text-brand-600" />
      </div>
    );
  }

  if (noStoreFound) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <ShieldAlert className="h-16 w-16 text-slate-300 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">No Store Assigned</h3>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          You are registered as a Store Owner, but no store is assigned to your account yet. Please contact the administrator.
        </p>
        <button 
          onClick={fetchStoreStats}
          className="bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm px-6 py-2 rounded-xl transition-all"
        >
          Check Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{storeData?.name || 'Owner Dashboard'}</h1>
          <p className="text-slate-500 text-sm mt-1">Monitor user reviews, average ratings, and store performance statistics.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchStoreStats}
            className="flex items-center gap-2 bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl font-semibold text-sm transition-colors"
          >
            <RefreshCw className="h-4 w-4" /> Reload Stats
          </button>
        </div>
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
       
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex items-center justify-between">
          <div>
            <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">Average Store Rating</h3>
            <p className="text-4xl font-extrabold text-slate-900 mt-2">
              {storeData?.averageRating ? storeData.averageRating.toFixed(1) : '0.0'}
            </p>
            <div className="flex items-center gap-0.5 mt-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={`h-4.5 w-4.5 ${
                    Math.round(storeData?.averageRating || 0) >= star 
                      ? 'text-amber-400 fill-amber-400' 
                      : 'text-slate-200'
                  }`} 
                />
              ))}
              <span className="text-xs text-slate-500 ml-2">out of 5 stars</span>
            </div>
          </div>
          <div className="bg-amber-50 p-4 rounded-2xl text-amber-500">
            <Star className="h-8 w-8 fill-amber-400 text-amber-400" />
          </div>
        </div>

       
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex items-center justify-between">
          <div>
            <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">Total User Reviews</h3>
            <p className="text-4xl font-extrabold text-slate-900 mt-2">{storeData?.totalRatings || 0}</p>
            <p className="text-xs text-slate-500 mt-3">Overall review submissions count</p>
          </div>
          <div className="bg-brand-50 p-4 rounded-2xl text-brand-600">
            <Users className="h-8 w-8" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-50 bg-slate-50/50">
          <h3 className="font-bold text-slate-900 text-base">User Review Breakdown</h3>
          <p className="text-slate-500 text-xs mt-1">List of normal users who submitted ratings for your store.</p>
        </div>

        {ratings.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm">
            No user reviews submitted for your store yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/20">
                  <th 
                    onClick={() => handleSort('name')} 
                    className="px-6 py-4 text-xs font-bold uppercase text-slate-400 cursor-pointer hover:text-slate-700 select-none"
                  >
                    <span className="flex items-center gap-1.5">User Name <ArrowUpDown className="h-3 w-3" /></span>
                  </th>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">Email Address</th>
                  <th 
                    onClick={() => handleSort('rating')} 
                    className="px-6 py-4 text-xs font-bold uppercase text-slate-400 cursor-pointer hover:text-slate-700 select-none text-center"
                  >
                    <span className="flex items-center gap-1.5 justify-center">Rating <ArrowUpDown className="h-3 w-3" /></span>
                  </th>
                  <th 
                    onClick={() => handleSort('submittedAt')} 
                    className="px-6 py-4 text-xs font-bold uppercase text-slate-400 cursor-pointer hover:text-slate-700 select-none"
                  >
                    <span className="flex items-center gap-1.5">Submitted On <ArrowUpDown className="h-3 w-3" /></span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ratings.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">{item.user?.name || 'Anonymous User'}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{item.user?.email || 'N/A'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex justify-center items-center gap-0.5 bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full text-xs font-bold border border-amber-100">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {item.rating} Stars
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        {new Date(item.submittedAt).toLocaleDateString()} at {new Date(item.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
