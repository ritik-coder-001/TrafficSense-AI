import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, MapPin, Loader2 } from 'lucide-react';

export default function LocationSearchInput({ value, onLocationSelect, placeholder = "Search for a location..." }) {
  const [query, setQuery] = useState(value?.name || '');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef(null);
  const debounceRef = useRef(null);

  // Sync internal query state if value prop changes externally
  useEffect(() => {
    if (value?.name && value.name !== query && !isOpen) {
      setQuery(value.name);
    }
  }, [value, isOpen]);

  // Handle clicking outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const searchLocation = async (searchQuery) => {
    if (!searchQuery || searchQuery.trim().length < 3) {
      setResults([]);
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/search`, {
        params: {
          q: searchQuery,
          format: 'json',
          limit: 5,
          addressdetails: 1
        }
      });
      setResults(res.data);
    } catch (err) {
      console.error("Location search failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setIsOpen(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    
    debounceRef.current = setTimeout(() => {
      searchLocation(val);
    }, 500); // 500ms debounce
  };

  const handleSelect = (item) => {
    // Determine a cleaner short name
    const shortName = item.address.city || item.address.town || item.address.village || item.address.road || item.display_name.split(',')[0];
    const locationObj = {
      name: item.display_name,
      shortName: shortName,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon)
    };
    
    setQuery(item.display_name);
    setIsOpen(false);
    onLocationSelect(locationObj);
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {isLoading ? <Loader2 size={16} className="text-sky-500 animate-spin" /> : <Search size={16} className="text-slate-400" />}
        </div>
        <input 
          type="text"
          className="w-full pl-9 pr-4 p-2.5 rounded-xl border border-[var(--glass-border)] glass-panel focus:ring-2 focus:ring-sky-500 outline-none text-sm transition-all"
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onFocus={() => { if(query.length >= 3) setIsOpen(true); }}
        />
      </div>

      {isOpen && results.length > 0 && (
        <ul className="absolute z-50 w-full mt-1 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl max-h-60 overflow-y-auto backdrop-blur-md">
          {results.map((item) => (
            <li 
              key={item.place_id} 
              onClick={() => handleSelect(item)}
              className="px-4 py-3 hover:bg-sky-50 dark:hover:bg-sky-900/30 cursor-pointer border-b border-[var(--border)] last:border-0 flex items-start gap-3 transition-colors"
            >
              <MapPin size={16} className="text-sky-500 mt-0.5 flex-shrink-0" />
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">
                  {item.address.city || item.address.town || item.address.village || item.address.road || item.display_name.split(',')[0]}
                </span>
                <span className="text-xs text-slate-500 truncate">{item.display_name}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      
      {isOpen && query.length >= 3 && results.length === 0 && !isLoading && (
        <div className="absolute z-50 w-full mt-1 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl p-4 text-center text-sm text-slate-500 backdrop-blur-md">
          No locations found for "{query}"
        </div>
      )}
    </div>
  );
}
