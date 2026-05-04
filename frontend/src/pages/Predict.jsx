import { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { 
  Calendar, Clock, MapPin, Cloud, Send, AlertCircle, 
  Thermometer, ShieldAlert, Activity, Locate, TrendingUp, Zap, Wind, Sun
} from 'lucide-react';
import toast from 'react-hot-toast';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLocation } from 'react-router-dom';
import LocationSearchInput from '../components/LocationSearchInput';

export default function Predict() {
  const { t } = useTranslation();
  const locationState = useLocation();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '08:00',
    location: '',
    weather_main: 'Clear',
    temp: 25,
    is_holiday: false
  });

  useEffect(() => {
    if (locationState.state?.voiceLocation) {
      setFormData(prev => ({ ...prev, location: locationState.state.voiceLocation }));
    }
  }, [locationState]);

  const [result, setResult] = useState(null);
  const [envData, setEnvData] = useState(null);
  const [loading, setLoading] = useState(false);

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setFormData(prev => ({ ...prev, location: `Near ${latitude.toFixed(3)}, ${longitude.toFixed(3)}` }));
          
          try {
             const weatherRes = await axios.get(`http://localhost:5000/api/weather?lat=${latitude}&lon=${longitude}`);
             setEnvData(weatherRes.data);
             setFormData(prev => ({ 
               ...prev, 
               weather_main: weatherRes.data.condition,
               temp: weatherRes.data.temp
             }));
             toast.success("Location and weather updated");
          } catch (e) {
             toast.error("Could not fetch local weather");
          }
        },
        () => toast.error("Location permission denied")
      );
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleLocationSelect = (loc) => {
    setFormData({ ...formData, location: loc.name });
  };

  const handlePredict = async (e) => {
    if (e) e.preventDefault();
    if (!formData.location) {
      toast.error("Please select a target zone.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/predict', formData);
      setResult(res.data);
      
      // Log to history
      await axios.post('http://localhost:5000/api/history', {
        origin: { name: `Prediction: ${formData.location}`, lat: 0, lon: 0 },
        destination: { name: `Target: ${formData.location}`, lat: 0, lon: 0 }
      });
      
      toast.success("Intelligence report generated.");
    } catch (err) {
      toast.error("Forecasting service unavailable.");
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'High': return 'text-rose-500 border-rose-200 bg-rose-50 dark:bg-rose-900/20';
      case 'Medium': return 'text-amber-500 border-amber-200 bg-amber-50 dark:bg-amber-900/20';
      case 'Low': return 'text-emerald-500 border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20';
      default: return 'text-slate-500 border-slate-200 bg-slate-50';
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    handlePredict();
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-[var(--border)] shadow-sm relative overflow-hidden">
         <div className="absolute top-0 right-0 p-8 opacity-10">
            <Zap size={120} className="text-sky-500" />
         </div>
         <h1 className="text-3xl font-black tracking-tighter mb-2">Predictive <span className="text-sky-500">Analytics</span></h1>
         <p className="text-slate-500 max-w-2xl font-medium text-sm lg:text-base">
            Simulate future traffic conditions using our Random Forest ML engine integrated with real-time environmental data.
         </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleSubmit} className="card p-6 rounded-3xl border shadow-sm space-y-5 sticky top-6">
            <div className="flex items-center justify-between mb-2">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Simulation Config</h3>
               <button type="button" onClick={detectLocation} className="p-2 bg-sky-50 text-sky-600 rounded-lg hover:bg-sky-100 transition-colors">
                  <Locate size={16} />
               </button>
            </div>

            <div className="space-y-4">
              <div className="group">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 block px-1">{t('location')}</label>
                <LocationSearchInput 
                  value={{ name: formData.location }} 
                  onLocationSelect={(loc) => setFormData(prev => ({ ...prev, location: loc.name }))} 
                  placeholder={t('search_placeholder')} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 block px-1">Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input type="date" name="date" value={formData.date} onChange={handleChange} className="input pl-9 text-xs py-2 w-full" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 block px-1">Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input type="time" name="time" value={formData.time} onChange={handleChange} className="input pl-9 text-xs py-2 w-full" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 block px-1">Weather</label>
                  <div className="relative">
                    <Cloud className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <select name="weather_main" value={formData.weather_main} onChange={handleChange} className="input pl-9 text-xs py-2 w-full appearance-none">
                      <option value="Clear">Clear</option>
                      <option value="Clouds">Clouds</option>
                      <option value="Rain">Rain</option>
                      <option value="Mist">Mist</option>
                      <option value="Snow">Snow</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 block px-1">Temp (°C)</label>
                  <div className="relative">
                    <Thermometer className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input type="number" name="temp" value={formData.temp} onChange={handleChange} className="input pl-9 text-xs py-2 w-full" />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-[var(--border)] flex items-center justify-between">
                 <div className="flex items-center gap-2">
                    <AlertCircle size={16} className="text-amber-500" />
                    <span className="text-[10px] font-black uppercase">Public Holiday?</span>
                 </div>
                 <input type="checkbox" name="is_holiday" checked={formData.is_holiday} onChange={handleChange} className="w-4 h-4 accent-sky-500" />
              </div>
            </div>

            <button disabled={loading} type="submit" className="btn-primary w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 active:scale-[0.98] transition-transform">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <><Send size={16} /> RUN SIMULATION</>}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {result ? (
            <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-6">
               <div className={`card p-8 rounded-3xl border-2 shadow-xl flex flex-col items-center justify-center text-center transition-all duration-500 ${getCategoryColor(result.traffic_category)}`}>
                  <div className="p-4 bg-white/80 dark:bg-black/20 rounded-full mb-4">
                    <Activity size={40} />
                  </div>
                  <h2 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Prediction Outcome</h2>
                  <div className="text-7xl font-black mb-2 tracking-tighter">{result.traffic_volume}</div>
                  <div className="px-6 py-1.5 rounded-full font-black text-[10px] uppercase tracking-[0.2em] bg-white/50 border border-current mb-6">
                    {result.traffic_category} CONGESTION
                  </div>
                  
                  <div className="max-w-md p-4 bg-white/40 dark:bg-black/10 rounded-2xl border border-current/20">
                     <p className="text-xs font-bold leading-relaxed">
                        <span className="opacity-60 block text-[10px] uppercase mb-1">AI Reasoning</span>
                        {result.reasoning}
                     </p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="card p-6 rounded-2xl border shadow-sm">
                     <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                        <TrendingUp size={14} className="text-sky-500" /> 2-Hour Trend
                     </h3>
                     <div className="h-[180px]">
                        <ResponsiveContainer width="100%" height="100%">
                           <AreaChart data={result.trend}>
                              <defs>
                                <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                              <XAxis dataKey="hour" tick={{fontSize: 9}} stroke="transparent" />
                              <YAxis hide />
                              <Tooltip contentStyle={{borderRadius: '12px', border: 'none', fontSize: '10px'}} />
                              <Area type="monotone" dataKey="predicted_volume" stroke="#0ea5e9" strokeWidth={2} fill="url(#colorTrend)" />
                           </AreaChart>
                        </ResponsiveContainer>
                     </div>
                  </div>

                  <div className="card p-6 rounded-2xl border shadow-sm bg-slate-900 text-white relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-4 opacity-10"><Cloud size={60} /></div>
                     <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6">Local Environment</h3>
                     <div className="space-y-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                              <div className="p-2 bg-white/10 rounded-lg"><Wind size={12} /></div>
                              <span className="text-xs font-bold text-slate-300">Estimated Noise</span>
                           </div>
                           <span className="text-base font-black text-sky-400">{envData?.noise.level || 58} <span className="text-[10px]">dB</span></span>
                        </div>
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                              <div className="p-2 bg-white/10 rounded-lg"><ShieldAlert size={12} /></div>
                              <span className="text-xs font-bold text-slate-300">Safety Risk</span>
                           </div>
                           <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${result.risk_level === 'High' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                              {result.risk_level}
                           </span>
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase">
                           <Sun size={12} /> UV Index: 4.2 (Moderate)
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          ) : (
            <div className="card p-12 rounded-3xl border shadow-sm h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 border-dashed border-2 bg-slate-50/50 dark:bg-slate-900/10">
              <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 shadow-sm">
                 <AlertCircle size={24} className="opacity-20" />
              </div>
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-200 mb-1">No Simulation Data</h3>
              <p className="max-w-[240px] text-center text-[10px] font-bold uppercase tracking-widest opacity-40">
                 Configure parameters & run simulation
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
