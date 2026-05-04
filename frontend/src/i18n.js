import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "dashboard": "Dashboard",
      "predict": "Predict Traffic",
      "route": "Route Planner",
      "history": "Activity History",
      "detect_location": "Auto-Detect",
      "use_my_location": "Use My Location",
      "calculating": "Architecting optimal path...",
      "routes_calculated": "Route optimized with AI insights",
      "why_best": "Why is this the best route?",
      "traffic_near_you": "Traffic Near You",
      "density": "Density",
      "noise_level": "Noise Level",
      "safety_risk": "Safety Risk",
      "env_insight": "Environmental Insight",
      "voice_assistant": "Voice Assistant",
      "listening": "Listening...",
      "speak_now": "Speak now to query traffic or routes",
      "start_simulation": "RUN SIMULATION",
      "recalculate": "RE-CALCULATE OPTIMUM",
      "you_are_in": "You are currently in:",
      "hi": "Hi",
      "logout": "Logout",
      "currently_in": "You are currently in",
      "detecting_location": "Detecting your location...",
      "you_are_here": "You are here",
      "sync_to": "Synchronized to",
      "location_sync": "Location synchronized",
      "route_description": "Multi-modal AI pathfinding with real-time congestion forecasting.",
      "starting_point": "Starting Point",
      "path_intelligence": "Path Intelligence",
      "ai_recommended": "AI Recommended"
    }
  },
  hi: {
    translation: {
      "dashboard": "डैशबोर्ड",
      "predict": "यातायात भविष्यवाणी",
      "route": "मार्ग योजनाकार",
      "history": "गतिविधि इतिहास",
      "detect_location": "स्वचालित खोज",
      "use_my_location": "मेरी लोकेशन का उपयोग करें",
      "calculating": "सर्वोत्तम मार्ग की गणना हो रही है...",
      "routes_calculated": "AI अंतर्दृष्टि के साथ मार्ग अनुकूलित",
      "why_best": "यह सबसे अच्छा मार्ग क्यों है?",
      "traffic_near_you": "आपके पास का यातायात",
      "density": "घनत्व",
      "noise_level": "शोर का स्तर",
      "safety_risk": "सुरक्षा जोखिम",
      "env_insight": "पर्यावरण अंतर्दृष्टि",
      "voice_assistant": "वॉइस असिस्टेंट",
      "listening": "सुन रहा हूँ...",
      "speak_now": "यातायात या मार्गों के बारे में पूछें",
      "start_simulation": "सिमुलेशन चलाएं",
      "recalculate": "इष्टतम की पुनर्गणना करें",
      "you_are_in": "आप वर्तमान में यहाँ हैं:",
      "hi": "नमस्ते",
      "logout": "लॉग आउट"
    }
  },
  hinglish: {
    translation: {
      "dashboard": "Dashboard",
      "predict": "Traffic Predict Karo",
      "route": "Route Planner",
      "history": "Purani Activities",
      "detect_location": "Auto-Detect Karo",
      "use_my_location": "Meri Location Use Karo",
      "calculating": "Best route dhoond rahe hain...",
      "routes_calculated": "AI ne best route bata diya hai",
      "why_best": "Ye best route kyun hai?",
      "traffic_near_you": "Aas-paas ka Traffic",
      "density": "Bheed (Density)",
      "noise_level": "Shor ka Level",
      "safety_risk": "Safety Risk",
      "env_insight": "Mausam aur Environment",
      "voice_assistant": "Voice Assistant",
      "listening": "Sun raha hoon...",
      "speak_now": "Traffic ya route ke liye bolo",
      "start_simulation": "SIMULATION CHALAO",
      "recalculate": "PHIR SE CHECK KARO",
      "you_are_in": "Abhi aap yahan hain:",
      "hi": "Oye",
      "logout": "Bahar Niklo",
      "scanning": "Data check kar rahe hain...",
      "no_logs": "Abhi kuch nahi mila",
      "fetch_failed": "History nahi mil rahi",
      "location": "Jagah",
      "search_placeholder": "Jagah dhoondo...",
      "calculating_path": "Sabse chhota rasta dhoond rahe hain...",
      "traffic_warning": "Wahan kaafi bheed hai!"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
