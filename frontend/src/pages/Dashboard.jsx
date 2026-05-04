import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  Download, AlertTriangle, Activity, MapPin, Navigation, TrendingUp, 
  CalendarDays, Locate, ShieldCheck, Clock, Zap, Sun, Wind
} from 'lucide-react';
import toast from 'react-hot-toast';
import MapWidget from '../components/MapWidget';

const COLORS = ['#0ea5e9', '#f43f5e', '#eab308', '#22c55e', '#8b5cf6'];
const SEVERITY_COLORS = { Minor: '#eab308', Moderate: '#f97316', Severe: '#ef4444' };

export default function Dashboard() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [accidents, setAccidents] = useState(null);
  const [nearby, setNearby] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationFilter, setLocationFilter] = useState('');
  const [coords, setCoords] = useState(null);
  
  const locations = ['', 'Downtown Metro', 'Highway 94 West', 'North Interstate', 'South Bridge'];

  const fetchNearbyIntelligence = useCallback(async (lat, lon) => {
    try {
      const [nearbyRes, weatherRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/analytics/nearby?lat=${lat}&lon=${lon}`),
        axios.get(`http://localhost:5000/api/weather?lat=${lat}&lon=${lon}`)
      ]);
      setNearby(nearbyRes.data);
      setWeather(weatherRes.data);
    } catch (e) {
      console.warn("Could not fetch nearby intelligence");
    }
  }, []);

  const detectLocation = useCallback(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lon: longitude });
          
          // Reverse geocoding to get area name
          try {
            const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const addr = res.data.address;
            const area = `${addr.city || addr.town || addr.village || ''}, ${addr.state || ''}, ${addr.country || ''}`.replace(/^, /, '').replace(/, , /g, ', ');
            setLocationFilter(area);
            toast.success(`${t('sync_to')} ${area.split(',')[0]}`);
          } catch (e) {
            setLocationFilter('Your Current Location');
            toast.success(t('location_sync'));
          }
          
          fetchNearbyIntelligence(latitude, longitude);
        },
        () => {
          toast.error("Location permission denied or timed out. Using global data.");
        },
        { timeout: 10000 }
      );
    }
  }, [fetchNearbyIntelligence]);

  useEffect(() => {
    detectLocation();
  }, [detectLocation]);

  useEffect(() => {
    fetchData();
  }, [locationFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const locQuery = locationFilter && locationFilter !== 'Current Location' ? `?location=${locationFilter}` : '';
      
      const [analyticsRes, accidentsRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/analytics${locQuery}`),
        axios.get(`http://localhost:5000/api/analytics/accidents${locQuery}`)
      ]);
      
      setData(analyticsRes.data);
      setAccidents(accidentsRes.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const exportData = async (type) => {
    const token = localStorage.getItem('token');
    const toastId = toast.loading(`Preparing ${type.toUpperCase()} export...`);
    try {
      window.open(`http://localhost:5000/api/export/${type}?token=${token}`, '_blank');
      toast.success('Export started', { id: toastId });
    } catch (e) {
      toast.error('Export failed', { id: toastId });
    }
  };

  if (loading) return (
    <div className="flex h-[80vh] items-center justify-center flex-col gap-4">
      <div className="w-12 h-12 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse text-sm uppercase tracking-widest">Synchronizing Telemetry...</p>
    </div>
  );

  if (error || !data) return (
    <div className="flex h-[80vh] items-center justify-center flex-col gap-6 text-center">
      <div className="p-6 bg-rose-50 text-rose-500 rounded-3xl border border-rose-100 dark:bg-rose-900/20 dark:border-rose-800">
        <AlertTriangle size={48} className="mx-auto mb-4" />
        <h2 className="text-xl font-black uppercase tracking-tight">Telemetry Failure</h2>
        <p className="text-sm font-bold text-slate-500 mt-2 max-w-md">{error || "The intelligence hub could not synchronize with the live network."}</p>
      </div>
      <button 
        onClick={fetchData}
        className="px-8 py-3 bg-slate-900 dark:bg-sky-500 text-white rounded-2xl font-black text-xs tracking-widest hover:scale-105 transition-all shadow-xl"
      >
        RE-INITIALIZE
      </button>
    </div>
  );

  const accidentPieData = accidents && accidents.severityCount ? 
    Object.entries(accidents.severityCount).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-[var(--border)] shadow-sm">
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
            Intelligence Hub <span className="text-sky-500">Live</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            {locationFilter ? `📍 ${t('currently_in')}: ${locationFilter}` : t('detecting_location')}
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2 w-full lg:w-auto">
          <button 
            onClick={detectLocation}
            className="flex items-center gap-2 bg-gradient-to-tr from-sky-500 to-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-sky-500/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Locate size={16} /> {t('use_my_location')}
          </button>
          
          <div className="flex-1 lg:flex-none flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 border border-[var(--border)] px-3 py-2 rounded-xl focus-within:ring-2 focus-within:ring-sky-500/50">
            <MapPin size={16} className="text-sky-500" />
            <select 
              name="locationFilter"
              value={locationFilter} 
              onChange={e => setLocationFilter(e.target.value)}
              className="bg-transparent focus:outline-none text-xs font-bold w-full cursor-pointer"
            >
              <option value="">Your Current Location</option>
              {locations.filter(l => l).map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          
          <button onClick={() => exportData('csv')} className="flex items-center gap-2 bg-slate-900 dark:bg-white dark:text-slate-900 text-white px-4 py-2 rounded-xl hover:opacity-90 transition-opacity text-xs font-bold shadow-md">
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI Cards */}
        <div className="card p-5 rounded-2xl border shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-xl dark:bg-sky-900/30 group-hover:scale-110 transition-transform">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{t('avg_volume')}</p>
            <p className="text-2xl font-black">{data.summary.avgVolume.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="card p-5 rounded-2xl border shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl dark:bg-rose-900/30 group-hover:scale-110 transition-transform">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{t('peak_hour')}</p>
            <p className="text-2xl font-black">{data.summary.peakHour}</p>
          </div>
        </div>

        <div className="card p-5 rounded-2xl border shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl dark:bg-amber-900/30 group-hover:scale-110 transition-transform">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Best Travel Time</p>
            <p className="text-2xl font-black">{nearby?.bestTimeToTravel || "20:00"}</p>
          </div>
        </div>

        <div className="card p-5 rounded-2xl border shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl dark:bg-indigo-900/30 group-hover:scale-110 transition-transform">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Safety Risk</p>
            <p className={`text-2xl font-black ${accidents?.total > 10 ? 'text-rose-500' : 'text-emerald-500'}`}>
              {accidents?.total > 10 ? 'Elevated' : 'Low'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radius Analysis */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-6 rounded-2xl border shadow-sm bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Traffic Near You</h3>
              <span className="px-2 py-1 bg-sky-100 text-sky-600 dark:bg-sky-900/50 text-[10px] font-bold rounded-lg">10KM RADIUS</span>
            </div>
            
            <div className="flex flex-col items-center py-4">
              <div className="relative w-40 h-40 flex items-center justify-center">
                 <div className="absolute inset-0 border-4 border-slate-100 dark:border-slate-700 rounded-full"></div>
                 <div 
                   className="absolute inset-0 border-4 rounded-full border-t-transparent animate-[spin_3s_linear_infinite]"
                   style={{ borderColor: nearby?.congestionLevel === 'High' ? '#ef4444' : nearby?.congestionLevel === 'Moderate' ? '#f59e0b' : '#22c55e' }}
                 ></div>
                 <div className="text-center">
                    <p className={`text-4xl font-black ${nearby?.congestionLevel === 'High' ? 'text-rose-500' : nearby?.congestionLevel === 'Moderate' ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {Math.round((nearby?.averageDensity || 0.4) * 100)}%
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Density</p>
                 </div>
              </div>
              <p className="mt-6 text-sm font-bold text-center">
                Density is <span className={nearby?.congestionLevel === 'High' ? 'text-rose-500' : nearby?.congestionLevel === 'Moderate' ? 'text-amber-500' : 'text-emerald-500'}>
                  {nearby?.congestionLevel || 'Moderate'}
                </span> in your immediate vicinity.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {nearby?.hotspots.map((spot, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-xl border border-[var(--border)]">
                  <div className="flex items-center gap-3">
                    <Zap size={14} className="text-amber-500" />
                    <span className="text-xs font-bold">{spot.name}</span>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${spot.level === 'High' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                    {spot.level}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Environmental Insight */}
          <div className="card p-6 rounded-2xl border shadow-sm bg-slate-900 text-white overflow-hidden relative">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-sky-500/20 rounded-full blur-2xl"></div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
              <Sun size={14} /> Environmental Insight
            </h3>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-4xl font-black">{weather?.temp || 24}°<span className="text-xl text-slate-400">C</span></p>
                <p className="text-sm font-medium text-slate-300 mt-1">{weather?.condition || 'Clear Sky'}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end gap-2 text-sky-400 mb-1">
                   <Wind size={14} />
                   <span className="text-xs font-bold">{weather?.noise.level || 52} <span className="text-[10px] opacity-70">dB</span></span>
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Noise Level</p>
              </div>
            </div>
          </div>
        </div>

        {/* Map Display */}
        <div className="lg:col-span-2 h-full min-h-[500px]">
          <div className="card h-full rounded-2xl border shadow-sm overflow-hidden p-2">
            <MapWidget selectedLocation={locationFilter} trafficData={data} userCoords={coords} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Trends and Heatmaps */}
        <div className="card p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Navigation size={18} className="text-sky-500"/>
              <h3 className="text-lg font-bold">Volume Trend</h3>
            </div>
            <span className="text-[10px] font-black px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md uppercase tracking-widest">30 Day History</span>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trend}>
                <defs>
                  <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="date" tick={{fontSize: 10, fill: '#94a3b8'}} stroke="transparent" tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                <YAxis tick={{fontSize: 10, fill: '#94a3b8'}} stroke="transparent" />
                <RechartsTooltip contentStyle={{backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px', fontSize: '12px'}} />
                <Area type="monotone" dataKey="avgVolume" stroke="#0ea5e9" strokeWidth={3} fill="url(#colorVol)" name="Avg Volume" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6 rounded-2xl border shadow-sm">
           <div className="flex items-center gap-2 mb-6">
             <Activity size={18} className="text-rose-500"/>
             <h3 className="text-lg font-bold">Congestion Heatmap</h3>
           </div>
           <div className="h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={data.peakHours}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                 <XAxis dataKey="hour" tick={{fontSize: 10, fill: '#94a3b8'}} stroke="transparent" tickFormatter={(val) => val.split(':')[0]} />
                 <YAxis tick={{fontSize: 10, fill: '#94a3b8'}} stroke="transparent" />
                 <RechartsTooltip cursor={{fill: 'var(--border)', opacity: 0.4}} contentStyle={{backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px', fontSize: '12px'}} />
                 <Bar dataKey="avgVolume" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Volume" />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
}
