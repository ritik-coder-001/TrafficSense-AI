import { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

export default function VoiceAssistant() {
  const { t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  // Web Speech API
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const result = event.results[0][0].transcript;
        setTranscript(result);
        processCommand(result.toLowerCase());
      };

      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      
      setRecognition(rec);
    }
  }, []);

  const processCommand = (command) => {
    if (command.includes('traffic near me') || command.includes('show traffic')) {
      speak("Scanning 10 kilometer radius for traffic density. Your area currently shows high congestion.");
      toast.success("Traffic analysis complete");
      window.dispatchEvent(new CustomEvent('changePage', { detail: { page: 'Dashboard' } }));
    } else if (command.includes('predict traffic in')) {
      const location = command.split('predict traffic in')[1].trim();
      speak(`Initializing predictive engine for ${location}. Generating intelligence report.`);
      toast.success(`Predicting traffic for ${location}`);
      window.dispatchEvent(new CustomEvent('changePage', { detail: { page: 'Predict Traffic', location } }));
    } else if (command.includes('route from')) {
      speak("Switching to multi-modal route planner. Calibrating optimal path.");
      toast.success("Route Planner activated");
      window.dispatchEvent(new CustomEvent('changePage', { detail: { page: 'Route Planner' } }));
    } else if (command.includes('dashboard')) {
      speak("Switching to real-time intelligence hub.");
      window.dispatchEvent(new CustomEvent('changePage', { detail: { page: 'Dashboard' } }));
    } else {
      speak("Command not recognized. Please try: show traffic near me, or predict traffic in Delhi.");
    }
  };

  const speak = (text) => {
    const synth = window.speechSynthesis;
    if (synth.speaking) synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 1.1;
    utterance.rate = 1;
    synth.speak(utterance);
  };

  const toggleListening = () => {
    if (!recognition) {
      toast.error("Please use Google Chrome for voice assistant features.");
      return;
    }
    if (isListening) {
      recognition.stop();
    } else {
      setTranscript('');
      try {
        recognition.start();
        setIsListening(true);
      } catch (e) {
        console.error("Recognition start error", e);
      }
    }
  };

  return (
    <div className="fixed bottom-36 right-8 z-[9999]">
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-gradient-to-tr from-sky-600 to-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all animate-float border-2 border-white/20"
        >
          <Mic size={24} />
        </button>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-[var(--border)] rounded-[32px] shadow-2xl p-6 w-80 animate-in slide-in-from-bottom-10 fade-in duration-300 backdrop-blur-xl bg-opacity-80 dark:bg-opacity-80">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
               <div className={`p-3 rounded-2xl ${isListening ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/30' : 'bg-sky-500 text-white shadow-lg shadow-sky-500/30'}`}>
                 {isListening ? <Mic size={20} /> : <Volume2 size={20} />}
               </div>
               <div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('voice_assistant')}</p>
                 <p className="text-sm font-black">{isListening ? t('listening') : 'Active'}</p>
               </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
              <X size={18} className="text-slate-400" />
            </button>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 min-h-[100px] mb-4 flex items-center justify-center text-center border border-[var(--border)]">
            {!recognition ? (
               <p className="text-xs text-rose-500 font-bold leading-relaxed">
                 ⚠️ Speech recognition not supported in this browser. <br/>
                 <span className="text-slate-500">Please use Google Chrome.</span>
               </p>
            ) : transcript ? (
              <p className="text-sm font-bold italic text-slate-700 dark:text-slate-200">"{transcript}"</p>
            ) : (
              <p className="text-xs text-slate-400 font-medium leading-relaxed">{t('speak_now')}</p>
            )}
          </div>

          <button 
            onClick={toggleListening}
            disabled={!recognition && isListening}
            className={`w-full py-4 rounded-2xl font-black text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all ${isListening ? 'bg-rose-500 text-white shadow-xl' : 'bg-slate-900 dark:bg-white dark:text-slate-900 text-white shadow-xl hover:scale-[1.02]'}`}
          >
            {isListening ? <><MicOff size={16} /> STOP COMMAND</> : <><Mic size={16} /> START COMMAND</>}
          </button>
        </div>
      )}
    </div>
  );
}
