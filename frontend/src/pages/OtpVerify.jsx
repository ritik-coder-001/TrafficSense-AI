import { useState, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../contexts/AppContext';
import { ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OtpVerify() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const { setUser } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const mobile = location.state?.mobile;

  useEffect(() => {
    if (!mobile) {
      navigate('/login');
    }
  }, [mobile, navigate]);

  if (!mobile) return null;

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;
    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);
    if (element.nextSibling) {
      element.nextSibling.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length < 6) return toast.error("Enter full code");

    setLoading(true);
    const toastId = toast.loading('Verifying code...');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/verify-otp', {
        mobile,
        otp: otpValue
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      toast.success('OTP verified', { id: toastId });
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/register', { mobile });
      toast.success('New code sent!');
    } catch (e) {
      toast.error('Resend failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl"></div>
      
      <div className="w-full max-w-md card rounded-3xl shadow-2xl p-8 border relative z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 bg-emerald-500 text-white rounded-2xl mb-4 shadow-lg shadow-emerald-500/20">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white text-center">Verify Identity</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-2 text-center">
            Sent to +91 {mobile.slice(0,2)}******{mobile.slice(-2)}
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="flex justify-between gap-2">
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                className="w-12 h-14 text-center text-xl font-black rounded-xl border border-[var(--border)] bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all"
                value={data}
                onChange={e => handleChange(e.target, index)}
                onFocus={e => e.target.select()}
              />
            ))}
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-slate-900 dark:bg-emerald-500 text-white rounded-xl font-black text-xs tracking-[0.2em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
          >
            VERIFY ACCESS
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-[var(--border)]">
          <button 
            onClick={handleResend}
            className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center justify-center gap-2 mx-auto hover:text-emerald-500 transition-colors"
          >
            <RefreshCw size={14} /> Resend OTP
          </button>
        </div>
      </div>
    </div>
  );
}
