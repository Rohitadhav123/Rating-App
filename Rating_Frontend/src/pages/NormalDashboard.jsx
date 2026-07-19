import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { 
  Store, Star, Search, MapPin, Loader2, RefreshCw, X
} from 'lucide-react';

export default function NormalDashboard() {
  const { token, user } = useAuthStore();
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  
  
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  
  
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [sortBy, setSortBy] = useState(''); 
  const [sortOrder, setSortOrder] = useState('desc');


  const [ratingStore, setRatingStore] = useState(null); 
  const [selectedStars, setSelectedStars] = useState(0);
  const [hoverStars, setHoverStars] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);

  
  const fetchStores = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchName) params.name = searchName;
      if (searchAddress) params.address = searchAddress;
      if (sortBy) {
        params.sortBy = sortBy;
        params.sortOrder = sortOrder;
      }
      
      const res = await axios.get(`${apiBaseUrl}/api/users/stores`, { ...config, params });
      setStores(res.data.data);
    } catch (err) {
      toast.error('Failed to load store directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [sortBy, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const handleClearFilters = () => {
    setSearchName('');
    setSearchAddress('');
    setSortBy('');
    setSortOrder('desc');
    
    setTimeout(() => {
      fetchStores();
    }, 50);
  };

 
  const handleRatingSubmit = async () => {
    if (selectedStars < 1 || selectedStars > 5) {
      toast.error('Please select a rating between 1 and 5 stars');
      return;
    }

    try {
      setSubmittingRating(true);
      await axios.post(`${apiBaseUrl}/api/users/ratings`, {
        storeId: ratingStore.id,
        rating: selectedStars
      }, config);

      toast.success(`Rating submitted successfully for ${ratingStore.name}!`);
      setRatingStore(null);
      setSelectedStars(0);
      fetchStores(); 
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <div className="space-y-8">
   
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Welcome, {user?.name}!</h1>
          <p className="text-slate-500 text-sm mt-1">Discover, rate, and review local stores in your area.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchStores}
            className="flex items-center gap-2 bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl font-semibold text-sm transition-colors"
          >
            <RefreshCw className="h-4 w-4" /> Reload Stores
          </button>
        </div>
      </div>

     
      <form onSubmit={handleSearchSubmit} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-slate-800 font-bold text-base flex items-center gap-2">
          <Search className="h-5 w-5 text-brand-500" /> Search & Filter Stores
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Store Name</label>
            <input 
              type="text"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              placeholder="e.g. Supermart"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Store Address</label>
            <input 
              type="text"
              value={searchAddress}
              onChange={(e) => setSearchAddress(e.target.value)}
              placeholder="e.g. Silicon Street"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Sort Results By</label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                if (e.target.value) {
                  setSortOrder('desc'); 
                }
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all shadow-sm"
            >
              <option value="">Default (Newest)</option>
              <option value="averageRating">Average Rating</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
          <button 
            type="button"
            onClick={handleClearFilters}
            className="text-slate-600 hover:text-slate-800 text-sm font-semibold px-4 py-2"
          >
            Clear Filters
          </button>
          <button 
            type="submit"
            className="bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm px-6 py-2 rounded-xl transition-all shadow-md shadow-brand-500/20"
          >
            Apply Filters
          </button>
        </div>
      </form>

 
      {loading ? (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="h-12 w-12 animate-spin text-brand-600" />
        </div>
      ) : stores.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <Store className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No stores found</h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto mt-1">There are no registered stores matching your search filters at this moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <div 
              key={store.id} 
              className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all overflow-hidden flex flex-col justify-between"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-brand-50 p-2.5 rounded-xl text-brand-600">
                    <Store className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg leading-tight truncate">{store.name}</h3>
                </div>

                <div className="flex items-start gap-2.5 text-slate-500 text-sm mb-5">
                  <MapPin className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2">{store.address || 'No address registered'}</span>
                </div>

                {/* Ratings details */}
                <div className="space-y-2 border-t border-slate-50 pt-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium uppercase tracking-wider">Overall Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                      <span className="font-extrabold text-slate-800 text-sm">
                        {store.averageRating > 0 ? store.averageRating.toFixed(1) : 'No Ratings'}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium uppercase tracking-wider">Your Rating</span>
                    {store.myRating ? (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-brand-500 fill-brand-500" />
                        <span className="font-extrabold text-brand-600 text-sm">{store.myRating} Stars</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Not rated yet</span>
                    )}
                  </div>
                </div>
              </div>

              
              <div className="px-6 pb-6 pt-2">
                <button
                  onClick={() => {
                    setRatingStore(store);
                    setSelectedStars(store.myRating || 0);
                  }}
                  className={`w-full font-bold text-sm py-2.5 px-4 rounded-xl border transition-all ${
                    store.myRating 
                      ? 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200' 
                      : 'bg-brand-600 hover:bg-brand-500 text-white border-transparent shadow-md shadow-brand-500/10'
                  }`}
                >
                  {store.myRating ? 'Modify Your Rating' : 'Submit Rating'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    
      {ratingStore && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-white border border-slate-100 w-full max-w-md rounded-2xl p-6 shadow-xl relative">
            <button 
              onClick={() => {
                setRatingStore(null);
                setSelectedStars(0);
              }}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 pr-8 leading-snug">
              {ratingStore.myRating ? 'Modify Rating' : 'Submit Rating'}
            </h3>
            <p className="text-brand-600 font-semibold text-sm mt-1">{ratingStore.name}</p>
            <p className="text-slate-500 text-xs mt-1.5">Please select from 1 to 5 stars depending on your experience.</p>
            
          
            <div className="flex justify-center gap-2.5 my-8">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverStars(star)}
                  onMouseLeave={() => setHoverStars(0)}
                  onClick={() => setSelectedStars(star)}
                  className="transition-transform duration-100 hover:scale-110 cursor-pointer"
                >
                  <Star 
                    className={`h-9 w-9 ${
                      (hoverStars || selectedStars) >= star 
                        ? 'text-amber-400 fill-amber-400' 
                        : 'text-slate-205'
                    }`} 
                  />
                </button>
              ))}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setRatingStore(null);
                  setSelectedStars(0);
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2.5 rounded-xl border border-slate-200/60 transition-all cursor-pointer shadow-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingRating}
                onClick={handleRatingSubmit}
                className="flex-1 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-sm py-2.5 rounded-xl transition-all flex justify-center items-center gap-2 shadow-md shadow-brand-500/20 cursor-pointer"
              >
                {submittingRating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Rating'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
