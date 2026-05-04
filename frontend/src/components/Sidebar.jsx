import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Car, LogOut, Activity, User, Map as MapIcon, History as HistoryIcon } from 'lucide-react';
import { AuthContext } from '../contexts/AppContext';

export default function Sidebar() {
  const { logout, user } = useContext(AuthContext);

  return (
    <aside className="w-64 sidebar border-r flex flex-col h-full shadow-lg z-20">
      <div className="p-6 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-100 dark:bg-sky-900 rounded-lg">
            <Activity className="text-sky-500 dark:text-sky-400" size={24} />
          </div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent tracking-tight">
            TrafficSense
          </h2>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        <NavLink 
          to="/" 
          className={({isActive}) => `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <LayoutDashboard size={20} /> Dashboard
        </NavLink>
        <NavLink 
          to="/predict" 
          className={({isActive}) => `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <Car size={20} /> Predict Traffic
        </NavLink>
        <NavLink 
          to="/route-planner" 
          className={({isActive}) => `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <MapIcon size={20} /> Route Planner
        </NavLink>
        <NavLink 
          to="/profile" 
          className={({isActive}) => `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <User size={20} /> My Profile
        </NavLink>
        <NavLink 
          to="/history" 
          className={({isActive}) => `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <HistoryIcon size={20} /> Activity History
        </NavLink>
      </nav>

      <div className="p-4 border-t border-[var(--border)] bg-slate-50/50 dark:bg-slate-900/20">
        <div className="flex items-center gap-3 mb-4 p-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold overflow-hidden shadow-sm">
            {user?.profilePhoto ? (
              <img src={user.profilePhoto} alt="User" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0) || <User size={20} />
            )}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate">{user?.name}</p>
            <p className="text-[10px] font-black uppercase text-slate-500 truncate tracking-widest">{user?.role || 'Member'}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="flex items-center gap-3 p-3 w-full rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </aside>
  );
}
