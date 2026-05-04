import { useState, memo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTranslation } from 'react-i18next';
import { Zap, Map as MapIcon, Box } from 'lucide-react';

// Fix for default Leaflet markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const locationCoords = {
  'Your Current Location': [20.5937, 78.9629], // Center of India
  'Delhi Hub': [28.6139, 77.2090],
  'Mumbai West': [19.0760, 72.8777],
  'Bangalore Tech-Corridor': [12.9716, 77.5946],
  'Hyderabad Node': [17.3850, 78.4867]
};

function MapUpdater({ center, zoom }) {
  const map = useMap();
  map.setView(center, zoom, { animate: true, duration: 1.5 });
  return null;
}

const MapWidget = ({ selectedLocation, trafficData, userCoords }) => {
  const { t } = useTranslation();
  const [viewMode, setViewMode] = useState('2D');

  const center = userCoords ? [userCoords.lat, userCoords.lon] : (locationCoords[selectedLocation] || locationCoords['Your Current Location']);
  const zoom = (selectedLocation && selectedLocation !== '') || userCoords ? 14 : 4;

  const pulseIcon = new L.DivIcon({
    className: 'pulse-marker',
    html: '<div class="pulse-ring"></div><div class="pulse-dot"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  return (
    <div className="h-full w-full rounded-[32px] overflow-hidden relative group border border-[var(--border)] shadow-inner bg-slate-900 z-0">
      <style>{`
        .pulse-marker { width: 20px; height: 20px; position: relative; cursor: pointer; }
        .pulse-dot { width: 12px; height: 12px; background: #0ea5e9; border: 2px solid white; border-radius: 50%; position: absolute; top: 4px; left: 4px; z-index: 10; box-shadow: 0 0 10px rgba(14, 165, 233, 0.5); }
        .pulse-ring { border: 3px solid #0ea5e9; border-radius: 50%; height: 30px; width: 30px; position: absolute; left: -5px; top: -5px; animation: pulsate 1.5s ease-out infinite; opacity: 0; }
        @keyframes pulsate { 0% { transform: scale(0.1, 0.1); opacity: 0; } 50% { opacity: 1; } 100% { transform: scale(1.2, 1.2); opacity: 0; } }
        .leaflet-container { height: 100%; width: 100%; z-index: 0; }
        .leaflet-popup-content-wrapper { background: rgba(15, 23, 42, 0.9); color: white; border-radius: 16px; backdrop-filter: blur(8px); }
        .leaflet-popup-tip { background: rgba(15, 23, 42, 0.9); }
      `}</style>
      
      <div className="absolute top-4 left-4 z-[1000] flex bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-1.5 rounded-2xl border border-[var(--border)] shadow-2xl">
        <button 
          onClick={() => setViewMode('2D')}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-[10px] font-black transition-all ${viewMode === '2D' ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20 scale-105' : 'text-slate-500 hover:text-sky-500'}`}
        >
          <MapIcon size={14} /> 2D
        </button>
        <button 
          onClick={() => setViewMode('3D')}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-[10px] font-black transition-all ${viewMode === '3D' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 scale-105' : 'text-slate-500 hover:text-indigo-500'}`}
        >
          <Box size={14} /> 3D
        </button>
      </div>

      <div className="absolute top-4 right-4 z-[1000] flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-2xl text-[10px] font-black uppercase tracking-widest border border-white/10 backdrop-blur-md bg-opacity-80">
         <Zap size={14} className="text-sky-400 animate-pulse" /> Live Telemetry
      </div>

      <div style={{
        height: '100%',
        width: '100%',
        transition: 'transform 1s ease-in-out',
        transform: viewMode === '3D' ? 'perspective(1000px) rotateX(60deg) scale(1.5)' : 'none',
        transformOrigin: 'bottom center'
      }}>
        <MapContainer center={center} zoom={zoom} zoomControl={false} attributionControl={false}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <MapUpdater center={center} zoom={zoom} />
        
        <Marker position={center} icon={pulseIcon}>
          <Popup>
            <b>{t('you_are_here')}</b><br/>📍 {selectedLocation || 'Current Location'}
          </Popup>
        </Marker>

        {trafficData?.hotspots && trafficData.hotspots.map((spot, i) => (
          <Marker 
            key={i} 
            position={[spot.lat || center[0] + (Math.random()-0.5)*0.1, spot.lon || center[1] + (Math.random()-0.5)*0.1]}
          >
            <Popup>
              <b>{spot.name}</b><br/>Level: {spot.level}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      </div>
    </div>
  );
};

export default memo(MapWidget);
