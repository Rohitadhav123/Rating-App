import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { Loader2, Store } from 'lucide-react';
import toast from 'react-hot-toast';

const signupSchema = z.object({
  name: z.string().min(20, 'Name must be at least 20 characters').max(60, 'Name must not exceed 60 characters'),
  email: z.string().email('Invalid email address format'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must not exceed 16 characters')
    .regex(/[A-Z]/, 'Must include at least one uppercase letter')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Must include at least one special character'),
  address: z.string().min(1, 'Address is required').max(400, 'Address must not exceed 400 characters'),
});

export default function Signup() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, token, login } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (token && user) {
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'STORE_OWNER') navigate('/owner');
      else navigate('/');
    }
  }, [token, user, navigate]);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(signupSchema)
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      const payload = { ...data, role: 'NORMAL' };
      
      const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await axios.post(`${apiBaseUrl}/api/auth/register`, payload);
      toast.success('Registration successful!');
      
      // Auto login after signup
      const loginRes = await axios.post(`${apiBaseUrl}/api/auth/login`, {
        email: data.email,
        password: data.password
      });
      
      toast.success('Auto-login successful!');
      login(loginRes.data.user, loginRes.data.token);
      navigate('/');
      
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      {/* Left Side - Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-[400px]">
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-brand-600 p-2 rounded-lg">
              <Store className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900">RatingApp</span>
          </div>

          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Create an account</h2>
          <p className="mt-2 text-sm text-slate-600">
            Join the platform to start submitting your ratings
          </p>

          <div className="mt-8">
            {error && (
              <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md">
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input 
                  {...register('name')}
                  type="text" 
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all text-slate-900 shadow-sm" 
                  placeholder="John Doe from the great city"
                />
                {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input 
                  {...register('email')}
                  type="email" 
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all text-slate-900 shadow-sm" 
                  placeholder="name@company.com"
                />
                {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input 
                  {...register('password')}
                  type="password" 
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all text-slate-900 shadow-sm" 
                  placeholder="••••••••"
                />
                {errors.password ? (
                  <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-500">8-16 chars, 1 uppercase, 1 special character required.</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                <input 
                  {...register('address')}
                  type="text" 
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all text-slate-900 shadow-sm" 
                  placeholder="123 Main St..."
                />
                {errors.address && <p className="mt-1 text-sm text-red-500">{errors.address.message}</p>}
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-70 transition-colors mt-2"
              >
                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create Account'}
              </button>
            </form>
          </div>

          <p className="mt-8 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-500 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right Side - Branding/Image (Hidden on mobile) */}
      <div className="hidden lg:block relative w-0 flex-1 bg-brand-900">
        <div className="absolute inset-0 h-full w-full object-cover bg-gradient-to-br from-brand-800 to-slate-900 opacity-90" />
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="max-w-lg">
            <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
              Your voice matters.
            </h1>
            <p className="text-lg text-brand-100">
              Your ratings help thousands of people make better decisions every single day. Sign up now and start reviewing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
