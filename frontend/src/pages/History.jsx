import { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, MapPin, ArrowRight, Loader2, Calendar, 
  Trash2, TrendingUp, History as HistoryIcon, Download, Search, Shield, Laptop
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../contexts/AppContext';
import toast from 'react-hot-toast';
import { useContext } from 'react';

export default function History() {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('searches'); // 'searches' or 'logins'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/history');
      setHistory(res.data);
    } catch (err) {
      toast.error(t('failed_load_history'));
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm("Clear all search data?")) return;
    try {
      await axios.delete('http://localhost:5000/api/history');
      setHistory([]);
      toast.success("History cleared");
    } catch (e) {
      toast.error("Cleanup failed");
    }
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "trafficsense_activity_log.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    toast.success("Data exported successfully");
  };

  return (
    <div className="max-w-[1500px] mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-[var(--border)] shadow-sm relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-sky-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-black tracking-tighter">{t('history')}</h1>
          <p className="text-slate-500 font-medium">{t('review_recent_activity')}</p>
        </div>

        <div className="flex gap-2 relative z-10">
           <button 
             onClick={exportData}
             className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-2.5 rounded-xl text-xs font-black hover:bg-slate-200 transition-all"
           >
             <Download size={16} /> DATA EXPORT
           </button>
           <button onClick={clearHistory} className="flex items-center gap-2 bg-rose-50 text-rose-500 px-4 py-2.5 rounded-xl text-xs font-black hover:bg-rose-100 transition-all border border-rose-100 dark:bg-rose-900/20 dark:border-rose-800">
             <Trash2 size={16} /> CLEAR LOGS
           </button>
        </div>
      </header>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="card p-6 rounded-3xl border shadow-sm flex items-center gap-4">
            <div className="p-3 bg-sky-50 text-sky-500 rounded-2xl dark:bg-sky-900/30">
               <Search size={24} />
            </div>
            <div>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Searches</p>
               <p className="text-2xl font-black">{history.length}</p>
            </div>
         </div>
         <div className="card p-6 rounded-3xl border shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl dark:bg-amber-900/30">
               <TrendingUp size={24} />
            </div>
            <div>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Top Zone</p>
               <p className="text-xl font-black truncate max-w-[200px]">{history[0]?.origin.name.split(',')[0] || 'N/A'}</p>
            </div>
         </div>
         <div className="card p-6 rounded-3xl border shadow-sm flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-500 rounded-2xl dark:bg-indigo-900/30">
               <Shield size={24} />
            </div>
            <div>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Login Frequency</p>
               <p className="text-2xl font-black">{user?.loginCount || 0} Sessions</p>
            </div>
         </div>
      </div>

      <div className="card rounded-[40px] border shadow-sm overflow-hidden bg-white dark:bg-slate-900">
        <div className="p-8 border-b border-[var(--border)] flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
          <h2 className="text-sm font-black flex items-center gap-2 tracking-widest uppercase">
            <Clock className="text-sky-500" size={18} /> {t('telemetry_timeline')}
          </h2>
          <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-[var(--border)] shadow-sm">
             <button 
               onClick={() => setActiveTab('searches')}
               className={`px-4 py-1.5 rounded-lg text-[9px] font-black transition-all ${activeTab === 'searches' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
             >
               SEARCHES
             </button>
             <button 
               onClick={() => setActiveTab('logins')}
               className={`px-4 py-1.5 rounded-lg text-[9px] font-black transition-all ${activeTab === 'logins' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
             >
               LOGIN LOGS
             </button>
          </div>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="animate-spin text-sky-500" size={40} />
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Scanning Database...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeTab === 'searches' ? (
                history.length === 0 ? (
                  <div className="text-center py-20 bg-slate-50/50 dark:bg-slate-800/20 rounded-[32px] border border-dashed border-[var(--border)]">
                    <Search size={48} className="mx-auto mb-4 text-slate-300" />
                    <h3 className="text-lg font-black text-slate-800 dark:text-slate-200">No Searches Detected</h3>
                    <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-widest">Start navigating to build your intelligence matrix.</p>
                  </div>
                ) : (
                  history.map((item, idx) => (
                    <div key={item._id} className="group relative flex items-center justify-between p-6 rounded-[24px] border border-[var(--border)] bg-white dark:bg-slate-900 hover:border-sky-500/50 hover:shadow-xl hover:shadow-sky-500/5 transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div className="relative">
                           <div className="p-4 bg-sky-50 text-sky-500 dark:bg-sky-900/30 rounded-2xl border border-sky-100 dark:border-sky-800 group-hover:scale-110 transition-transform">
                              {item.type === 'location' ? <Search size={24} /> : <MapPin size={24} />}
                           </div>
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                             <span className="text-[10px] font-black px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-full uppercase tracking-widest text-slate-500">
                               {item.type === 'location' ? 'Search Activity' : 'Route Navigation'}
                             </span>
                          </div>
                          <div className="font-black text-lg md:text-xl tracking-tighter">
                            {item.type === 'location' ? (
                               <span className="text-slate-800 dark:text-slate-100">Searched: <span className="text-sky-500">{item.origin.name.split(',')[0]}</span></span>
                            ) : (
                               <div className="flex items-center gap-3">
                                 <span>{item.origin.name.split(',')[0]}</span>
                                 <ArrowRight size={18} className="text-sky-500 opacity-40" />
                                 <span>{item.destination.name.split(',')[0]}</span>
                               </div>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-3">
                             <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-widest">
                               <Calendar size={12} className="text-sky-500" /> {new Date(item.timestamp).toLocaleDateString()}
                             </div>
                             <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-widest">
                               <Clock size={12} className="text-indigo-500" /> {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                             </div>
                          </div>
                        </div>
                      </div>
                      
                      <button 
                        onClick={async () => {
                          try {
                            await axios.delete(`http://localhost:5000/api/history/${item._id}`);
                            setHistory(prev => prev.filter(h => h._id !== item._id));
                            toast.success("Log deleted");
                          } catch (e) {
                            toast.error("Delete failed");
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 p-3 bg-white dark:bg-slate-800 text-rose-500 rounded-xl shadow-lg border border-[var(--border)] transition-all transform translate-x-4 group-hover:translate-x-0"
                      >
                         <Trash2 size={20} />
                      </button>
                    </div>
                  ))
                )
              ) : (
                user?.loginHistory?.length === 0 ? (
                  <div className="text-center py-20 bg-slate-50/50 dark:bg-slate-800/20 rounded-[32px] border border-dashed border-[var(--border)]">
                    <Shield size={48} className="mx-auto mb-4 text-slate-300" />
                    <h3 className="text-lg font-black text-slate-800 dark:text-slate-200">No Logins Detected</h3>
                  </div>
                ) : (
                  [...user.loginHistory].map((log, idx) => (
                    <div key={idx} className="group flex items-center justify-between p-6 rounded-[24px] border border-[var(--border)] bg-slate-50/30 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-900 transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div className="p-4 bg-indigo-500 text-white rounded-2xl shadow-lg shadow-indigo-500/20">
                           <Laptop size={24} />
                        </div>
                        <div>
                          <p className="text-lg font-black tracking-tight">
                            User logged in at <span className="text-indigo-500">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                            Device: {log.device?.split(')')[0].split('(')[1] || 'Web Dashboard'}
                          </p>
                          <div className="flex items-center gap-4 mt-3">
                             <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-widest bg-white dark:bg-slate-800 px-2 py-1 rounded-md border border-[var(--border)]">
                               <Calendar size={12} className="text-indigo-500" /> {new Date(log.timestamp).toLocaleDateString()}
                             </div>
                             <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-widest bg-white dark:bg-slate-800 px-2 py-1 rounded-md border border-[var(--border)]">
                               <Clock size={12} className="text-sky-500" /> {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                             </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="px-4 py-1.5 bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-emerald-200 dark:border-emerald-800">
                          Secure
                        </span>
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
