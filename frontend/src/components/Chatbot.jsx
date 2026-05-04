import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, X, Send, Bot, User, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I am the TrafficSense AI assistant. Ask me about peak hours, averages, or specific predictions.", isBot: true }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/chatbot', { message: userMsg });
      // Small delay for natural feel
      setTimeout(() => {
        setMessages(prev => [...prev, { text: res.data.reply, isBot: true }]);
        setLoading(false);
      }, 600);
    } catch (err) {
      setTimeout(() => {
        setMessages(prev => [...prev, { text: "Error connecting to AI service. Ensure backend is running.", isBot: true }]);
        setLoading(false);
      }, 600);
    }
  };

  return (
    <>
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-8 right-8 p-4 bg-gradient-to-r from-sky-500 to-indigo-500 text-white rounded-full shadow-2xl hover:scale-110 transition-all duration-300 z-50 group"
        >
          <MessageSquare size={26} className="group-hover:animate-pulse" />
          <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full animate-ping"></span>
          <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-8 right-8 w-[350px] h-[500px] bg-[var(--card)] rounded-2xl shadow-2xl border border-[var(--border)] flex flex-col z-50 overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-sky-500 to-indigo-500 text-white p-4 flex justify-between items-center shadow-md z-10">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-white/20 rounded-lg">
                <Bot size={20} />
              </div>
              <div>
                <span className="font-bold block text-sm">TrafficSense AI</span>
                <span className="text-xs text-sky-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span> Online
                </span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/30">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                <div className={`flex gap-2 max-w-[85%] ${msg.isBot ? 'flex-row' : 'flex-row-reverse'}`}>
                  {msg.isBot && (
                    <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex-shrink-0 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <Bot size={16} />
                    </div>
                  )}
                  <div className={`p-3 rounded-2xl text-sm shadow-sm ${
                    msg.isBot 
                      ? 'bg-white dark:bg-slate-800 border border-[var(--border)] text-slate-700 dark:text-slate-200 rounded-tl-sm' 
                      : 'bg-sky-500 text-white rounded-tr-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="flex gap-2 max-w-[85%] flex-row">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex-shrink-0 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Bot size={16} />
                  </div>
                  <div className="bg-white dark:bg-slate-800 border border-[var(--border)] p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={sendMessage} className="p-3 border-t border-[var(--border)] bg-[var(--card)] flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 p-3 bg-slate-100 dark:bg-slate-800 focus:outline-none border-transparent focus:border-sky-500 focus:ring-1 focus:ring-sky-500 rounded-xl text-sm transition-all"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || loading}
              className="p-3 bg-sky-500 text-white rounded-xl hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
