import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, GeoJSON, useMap } from 'react-leaflet';
import { 
  Search, Activity, CheckCircle2, AlertTriangle, MapPin, 
  Info, Car, Bike, Footprints, Clock, Zap, Star
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import LocationSearchInput from '../components/LocationSearchInput';

function MapUpdater({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [50, 50], animate: true, duration: 1.5 });
    }
  }, [bounds, map]);
  return null;
}

export default function RoutePlanner() {
  const { t } = useTranslation();
  const [origin, setOrigin] = useState({ name: '', lat: null, lon: null });
  const [destination, setDestination] = useState({ name: '', lat: null, lon: null });
  const [mode, setMode] = useState('driving'); // driving, cycling, walking
  const [routeData, setRouteData] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const calculateRoute = async (e) => {
    if (e) e.preventDefault();
    if (origin.name === destination.name) return;
    
    setIsCalculating(true);
    const toastId = toast.loading(t('calculating_path'));
    
    try {
      const res = await axios.post('http://localhost:5000/api/routes/calculate', { 
        origin, 
        destination,
        mode 
      });
      
      setRouteData(res.data);
      
      // Log to history
      await axios.post('http://localhost:5000/api/history', {
        origin,
        destination,
        mode
      });
      
      toast.success(t('routes_calculated'), { id: toastId });
    } catch (err) {
      toast.error('Optimization engine failed', { id: toastId });
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    if (origin.lat && destination.lat) {
       calculateRoute();
    }
  }, [mode]);

  const polylinePositions = (origin.lat && destination.lat) ? [
    [origin.lat, origin.lon],
    [destination.lat, destination.lon]
  ] : null;

  return (
    <div className="max-w-[1500px] mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-[var(--border)] shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute -left-10 -top-10 w-40 h-40 bg-sky-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 text-center md:text-left">
           <h1 className="text-3xl font-black tracking-tighter">Hyper-Local <span className="text-sky-500">Routing</span></h1>
           <p className="text-slate-500 font-medium">{t('route_description')}</p>
        </div>
        
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl relative z-10">
           {[
             { id: 'driving', icon: Car, label: 'Car' },
             { id: 'cycling', icon: Bike, label: 'Bike' },
             { id: 'walking', icon: Footprints, label: 'Walk' }
           ].map(m => (
             <button
               key={m.id}
               onClick={() => setMode(m.id)}
               className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black transition-all ${mode === m.id ? 'bg-white dark:bg-slate-700 text-sky-500 shadow-md scale-105' : 'text-slate-500 hover:text-slate-800'}`}
             >
               <m.icon size={16} />
               {m.label}
             </button>
           ))}
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-4 space-y-6">
          <div className="card p-6 rounded-3xl shadow-sm border border-[var(--border)]">
            <form onSubmit={calculateRoute} className="space-y-6">
              <div className="relative">
                <div className="absolute left-4 top-4 w-4 h-4 rounded-full border-4 border-sky-500 bg-white z-10 shadow-lg"></div>
                <div className="absolute left-[22px] top-8 bottom-8 w-0.5 border-l-2 border-dashed border-slate-200 dark:border-slate-700 z-0"></div>
                <div className="absolute left-4 bottom-4 w-4 h-4 rounded-lg border-4 border-indigo-500 bg-white z-10 shadow-lg"></div>
                
                <div className="space-y-6 pl-12">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">{t('starting_point')}</label>
                    <LocationSearchInput value={origin} onLocationSelect={setOrigin} placeholder="Where from?" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">{t('destination')}</label>
                    <LocationSearchInput value={destination} onLocationSelect={setDestination} placeholder="Where to?" />
                  </div>
                </div>
              </div>
              
              <button disabled={isCalculating} type="submit" className="w-full py-4 mt-2 bg-slate-900 dark:bg-white dark:text-slate-900 text-white font-black rounded-2xl shadow-xl active:scale-[0.98] transition-transform flex items-center justify-center gap-3 disabled:opacity-50">
                {isCalculating ? <Activity className="animate-spin" size={20} /> : <Zap size={20} className="text-sky-400" />}
                {t('recalculate')}
              </button>
            </form>
          </div>

          {routeData && (
            <div className="space-y-4 animate-in slide-in-from-left duration-700">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">{t('path_intelligence')}</h3>
               
               <div className="card p-6 rounded-3xl border-2 border-sky-500 shadow-xl shadow-sky-500/10 bg-gradient-to-br from-white to-sky-50/30 dark:from-slate-900 dark:to-sky-900/10">
                  <div className="flex justify-between items-start mb-4">
                     <div className="flex items-center gap-2 px-3 py-1 bg-sky-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest">
                        <Star size={12} fill="currentColor" /> {t('ai_recommended')}
                     </div>
                     <span className="text-2xl font-black">{routeData.bestRoute.totalTime}<span className="text-xs ml-1 opacity-50">MIN</span></span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs font-bold text-slate-500 mb-6">
                    <span className="flex items-center gap-1.5"><MapPin size={14} className="text-sky-500" /> {routeData.bestRoute.distance} KM</span>
                    {routeData.bestRoute.trafficDelay > 0 && (
                       <span className="flex items-center gap-1.5 text-rose-500"><Clock size={14} /> +{routeData.bestRoute.trafficDelay}m Delay</span>
                    )}
                  </div>

                  <div className="p-4 bg-white/60 dark:bg-black/20 rounded-2xl border border-sky-100 dark:border-sky-800/50">
                     <p className="text-xs font-bold leading-relaxed text-slate-600 dark:text-slate-400">
                        <Info size={14} className="inline mr-2 text-sky-500 mb-0.5" />
                        {routeData.insights}
                     </p>
                  </div>
               </div>

               <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Driving', mode: 'driving', icon: Car, time: routeData.allModes.driving.time },
                    { label: 'Cycling', mode: 'cycling', icon: Bike, time: routeData.allModes.cycling.time },
                    { label: 'Walking', mode: 'walking', icon: Footprints, time: routeData.allModes.walking.time }
                  ].map(m => (
                    <div key={m.label} className={`p-4 rounded-2xl border text-center transition-all ${mode === m.mode ? 'bg-slate-900 text-white border-slate-900' : 'bg-white dark:bg-slate-800 border-[var(--border)]'}`}>
                       <m.icon size={18} className={`mx-auto mb-2 ${mode === m.mode ? 'text-sky-400' : 'text-slate-400'}`} />
                       <p className="text-[9px] font-black uppercase tracking-tighter opacity-60 mb-1">{m.label}</p>
                       <p className="text-lg font-black">{m.time}m</p>
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>

        <div className="xl:col-span-8">
           <div className="card h-[700px] rounded-[40px] overflow-hidden shadow-2xl border-4 border-white dark:border-slate-800 p-1 relative group">
              <div className="absolute top-6 right-6 z-[1000] flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-[var(--border)] text-slate-500 hover:text-sky-500 transition-colors">
                     <CheckCircle2 size={20} />
                  </button>
                  <button className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-[var(--border)] text-slate-500 hover:text-rose-500 transition-colors">
                     <AlertTriangle size={20} />
                  </button>
              </div>
              
              <div className="h-full w-full rounded-[36px] overflow-hidden relative">
                <MapContainer center={[20.5937, 78.9629]} zoom={4} style={{ height: '100%', width: '100%', zIndex: 0 }} zoomControl={false}>
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {polylinePositions && (
                    <>
                      <MapUpdater bounds={polylinePositions} />
                      <Marker position={polylinePositions[0]} />
                      <Marker position={polylinePositions[1]} />
                    </>
                  )}
                  
                  {routeData && (
                    <GeoJSON 
                      key={`route-${mode}-${routeData.bestRoute.totalTime}`}
                      data={routeData.bestRoute.geometry} 
                      style={{
                        color: '#0ea5e9',
                        weight: 8,
                        opacity: 0.8,
                        lineCap: 'round',
                        lineJoin: 'round'
                      }} 
                    />
                  )}
                </MapContainer>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
