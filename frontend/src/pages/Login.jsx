import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AppContext';
import { Activity, Mail, Lock, User, ArrowRight, Phone, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    mobile: '',
    password: '',
    profilePhoto: '',
    identifier: '' // For login (email or mobile)
  });
  const [loading, setLoading] = useState(false);
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (pw) => pw.length >= 8;
  const validateMobile = (m) => /^[0-9]{10}$/.test(m);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isLogin) {
      if (!validateEmail(formData.email)) return toast.error("Invalid email format");
      if (!validateMobile(formData.mobile)) return toast.error("Mobile must be 10 digits");
      if (!validatePassword(formData.password)) return toast.error("Password must be at least 8 characters");
    }

    setLoading(true);
    const toastId = toast.loading('Processing...');
    try {
      if (isLogin) {
        const res = await axios.post('http://localhost:5000/api/auth/login', {
          identifier: formData.identifier,
          password: formData.password
        });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        toast.success('Welcome back!', { id: toastId });
        navigate('/'); // Explicit redirect
      } else {
        const res = await axios.post('http://localhost:5000/api/auth/register', {
          name: formData.name,
          email: formData.email,
          mobile: formData.mobile,
          password: formData.password,
          profilePhoto: formData.profilePhoto
        });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        toast.success('Registration successful!', { id: toastId });
        navigate('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-sky-400/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md card rounded-3xl shadow-2xl p-8 border relative z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 bg-sky-500 text-white rounded-2xl mb-4 shadow-lg shadow-sky-500/20">
            <Activity size={32} />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white">TrafficSense AI</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-2">Security Hub</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin ? (
            <>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Name</label>
                <div className="relative">
                  <User size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input 
                    type="text" required
                    className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-medium"
                    placeholder="John Doe"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input 
                    type="email" required
                    className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-medium"
                    placeholder="john@example.com"
                    value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mobile Number</label>
                <div className="relative">
                  <Phone size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input 
                    type="tel" required
                    className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-medium"
                    placeholder="10-digit number"
                    value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Profile Photo URL (Optional)</label>
                <div className="relative">
                  <ImageIcon size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input 
                    type="text"
                    className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-medium"
                    placeholder="https://..."
                    value={formData.profilePhoto} onChange={e => setFormData({...formData, profilePhoto: e.target.value})}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email or Mobile</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                <input 
                  type="text" required
                  className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-medium"
                  placeholder="Enter email or mobile"
                  value={formData.identifier} onChange={e => setFormData({...formData, identifier: e.target.value})}
                />
              </div>
            </div>
          )}
          
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-3 text-slate-400" />
              <input 
                type="password" required
                className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-medium"
                placeholder="••••••••"
                value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-slate-900 dark:bg-sky-500 text-white rounded-xl font-black text-xs tracking-[0.2em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
          >
            {isLogin ? 'AUTHENTICATE' : 'GENERATE OTP'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-[var(--border)]">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            {isLogin ? "New to the platform? " : "Already verified? "}
            <button 
              onClick={() => setIsLogin(!isLogin)} 
              className="text-sky-500 hover:underline"
            >
              {isLogin ? 'Join Matrix' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
