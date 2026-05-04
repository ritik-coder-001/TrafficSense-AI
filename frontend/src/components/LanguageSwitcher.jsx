import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-[var(--border)] px-3 py-2 rounded-xl shadow-sm hover:shadow-md transition-shadow">
      <Languages size={16} className="text-sky-500" />
      <select 
        value={i18n.language} 
        onChange={(e) => changeLanguage(e.target.value)}
        className="bg-transparent text-[10px] font-black uppercase tracking-widest focus:outline-none cursor-pointer"
      >
        <option value="en">English</option>
        <option value="hi">Hindi</option>
        <option value="hinglish">Hinglish</option>
      </select>
    </div>
  );
}
