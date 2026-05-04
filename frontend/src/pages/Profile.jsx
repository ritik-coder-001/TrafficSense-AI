import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AppContext';
import { User, Mail, Phone, Lock, Save, Camera, History, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, setUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    profilePhoto: user?.profilePhoto || '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setLoading(true);
    const toastId = toast.loading('Updating profile...');
    try {
      const res = await axios.put('http://localhost:5000/api/auth/profile', {
        name: formData.name,
        mobile: formData.mobile,
        profilePhoto: formData.profilePhoto,
        password: formData.password || undefined
      });
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Profile updated successfully!', { id: toastId });
      setFormData({...formData, password: '', confirmPassword: ''});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-[var(--border)] shadow-sm relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-sky-500/10 rounded-full blur-3xl"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="relative group">
            <div className="w-24 h-24 rounded-3xl bg-sky-500 text-white flex items-center justify-center text-3xl font-black overflow-hidden shadow-xl border-4 border-white dark:border-slate-800">
               {user?.profilePhoto ? (
                 <img src={user.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
               ) : (
                 user?.name?.charAt(0)
               )}
            </div>
            <button className="absolute -bottom-2 -right-2 p-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-[var(--border)] text-sky-500 hover:scale-110 transition-all">
              <Camera size={18} />
            </button>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter">{user?.name}</h1>
            <p className="text-slate-500 font-medium flex items-center gap-2">
              <Shield size={14} className="text-emerald-500" /> Account Verified
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Stats */}
        <div className="space-y-6">
           <div className="card p-6 rounded-3xl border shadow-sm">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Matrix Activity</h3>
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-500">Total Logins</span>
                    <span className="px-3 py-1 bg-sky-100 text-sky-600 dark:bg-sky-900/30 rounded-lg font-black text-sm">{user?.loginCount || 0}</span>
                 </div>
                 <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-500">Last Session</span>
                    <span className="text-xs font-bold">{user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Today'}</span>
                 </div>
              </div>
           </div>

           <div className="card p-6 rounded-3xl border shadow-sm bg-slate-900 text-white">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                <History size={14} /> Security Log
              </h3>
              <div className="space-y-3">
                 <p className="text-xs text-slate-400 font-medium leading-relaxed">
                   User logged in from <span className="text-white font-bold">Web Dashboard</span> at <span className="text-sky-400">{new Date().toLocaleTimeString()}</span>
                 </p>
              </div>
           </div>
        </div>

        {/* Right Column: Form */}
        <div className="lg:col-span-2">
          <div className="card p-8 rounded-[32px] border shadow-sm">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-8 flex items-center gap-2">
              <User size={18} className="text-sky-500" /> Identity Management
            </h3>

            <form onSubmit={handleUpdate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Name</label>
                   <div className="relative">
                     <User size={18} className="absolute left-3 top-3 text-slate-400" />
                     <input 
                       type="text"
                       className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-slate-50/50 dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-bold"
                       value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                     />
                   </div>
                </div>

                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Address (Locked)</label>
                   <div className="relative opacity-60">
                     <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                     <input 
                       type="text" disabled
                       className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-slate-100 dark:bg-slate-900 text-sm font-bold cursor-not-allowed"
                       value={user?.email}
                     />
                   </div>
                </div>

                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mobile Number</label>
                   <div className="relative">
                     <Phone size={18} className="absolute left-3 top-3 text-slate-400" />
                     <input 
                       type="text"
                       className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-slate-50/50 dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-bold"
                       value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})}
                     />
                   </div>
                </div>

                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Photo URL</label>
                   <div className="relative">
                     <Camera size={18} className="absolute left-3 top-3 text-slate-400" />
                     <input 
                       type="text"
                       className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-slate-50/50 dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-bold"
                       placeholder="https://..."
                       value={formData.profilePhoto} onChange={e => setFormData({...formData, profilePhoto: e.target.value})}
                     />
                   </div>
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-6 mt-6">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                  <Lock size={18} className="text-rose-500" /> Security Override
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">New Password</label>
                     <div className="relative">
                       <Lock size={18} className="absolute left-3 top-3 text-slate-400" />
                       <input 
                         type="password"
                         className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-slate-50/50 dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-bold"
                         placeholder="••••••••"
                         value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                       />
                     </div>
                  </div>

                  <div className="space-y-1">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Confirm Password</label>
                     <div className="relative">
                       <Lock size={18} className="absolute left-3 top-3 text-slate-400" />
                       <input 
                         type="password"
                         className="w-full pl-10 p-3 rounded-xl border border-[var(--border)] bg-slate-50/50 dark:bg-slate-800 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all text-sm font-bold"
                         placeholder="••••••••"
                         value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                       />
                     </div>
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="flex items-center gap-2 bg-slate-900 dark:bg-sky-500 text-white px-8 py-3.5 rounded-2xl font-black text-xs tracking-widest hover:scale-[1.02] transition-all shadow-xl disabled:opacity-50"
              >
                <Save size={18} /> {loading ? 'SAVING...' : 'SAVE CHANGES'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
