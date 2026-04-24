import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Store, Bike, ArrowRight } from 'lucide-react';
import axios from 'axios';

interface LoginProps {
  onLogin: (user: any) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'customer' | 'rider'>('customer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      
      // Request login from dummy backend
      const response = await axios.post(`${API_URL}/api/login`, { name, role });
      
      /**
       * SUCCESS: Capture the full response data.
       * The response includes: { user_id, jwt_token, name, role }
       */
      const userData = {
        id: response.data.user_id,
        name: name,
        role: role,
        jwt_token: response.data.jwt_token // CRITICAL: Capturing the token for Socket Auth
      };

      // Call the parent handler (usually in App.tsx) to save to localStorage
      onLogin(userData);
      
      // Navigate based on role
      if (role === 'customer') {
        navigate('/menu');
      } else {
        navigate('/orders');
      }
    } catch (error) {
      console.error('Login failed:', error);
      alert("Login failed. Make sure your dummy backend is running on port 3001.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex w-full max-w-5xl mx-auto bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden min-h-[600px] mt-4">
      {/* Left Side - Image/Branding */}
      <div className="hidden md:flex md:w-1/2 relative bg-orange-600 p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/90 to-orange-700/90 z-10 mix-blend-multiply"></div>
        <img 
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop" 
          alt="Gourmet Pizza" 
          className="absolute inset-0 w-full h-full object-cover object-center filter grayscale opacity-40"
        />
        
        <div className="relative z-20">
          <div className="bg-white/20 backdrop-blur-md w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-xl border border-white/30">
            <Store className="text-white w-8 h-8" />
          </div>
          <h2 className="text-4xl font-black text-white leading-tight tracking-tight">
            Real-time <br/>
            <span className="text-orange-200">Delivery.</span> <br/>
            Real-time <br/>
            <span className="text-orange-200">Chat.</span>
          </h2>
        </div>
        
        <div className="relative z-20">
          <div className="glass-effect rounded-xl p-5 border border-white/20">
            <p className="text-white/90 font-medium text-sm leading-relaxed">
              "FoodFlow connects hungry customers with speedy riders instantly. Experience the future of real-time ordering powered by SocketFlow AI."
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full md:w-1/2 p-8 md:p-14 flex flex-col justify-center bg-white relative">
        <div className="max-w-md w-full mx-auto">
          <div className="mb-10 text-center md:text-left">
            <h3 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Welcome Back</h3>
            <p className="text-gray-500 font-medium">Enter your details to access your account</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">Display Name</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-orange-600 text-gray-400">
                  <User className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium text-gray-900"
                  placeholder="e.g. Alex Doe"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">I am a...</label>
              <div className="grid grid-cols-2 gap-4">
                <label className={`relative flex flex-col items-center justify-center p-5 rounded-2xl cursor-pointer transition-all duration-200 border-2 ${role === 'customer' ? 'border-orange-500 bg-orange-50/50 text-orange-700 shadow-sm' : 'border-gray-100 hover:border-gray-200 bg-white text-gray-600 hover:bg-gray-50'}`}>
                  <input type="radio" name="role" value="customer" checked={role === 'customer'} onChange={() => setRole('customer')} className="sr-only" />
                  <Store className={`w-8 h-8 mb-2 ${role === 'customer' ? 'text-orange-600' : 'text-gray-400'}`} />
                  <span className="font-bold">Customer</span>
                </label>
                
                <label className={`relative flex flex-col items-center justify-center p-5 rounded-2xl cursor-pointer transition-all duration-200 border-2 ${role === 'rider' ? 'border-orange-500 bg-orange-50/50 text-orange-700 shadow-sm' : 'border-gray-100 hover:border-gray-200 bg-white text-gray-600 hover:bg-gray-50'}`}>
                  <input type="radio" name="role" value="rider" checked={role === 'rider'} onChange={() => setRole('rider')} className="sr-only" />
                  <Bike className={`w-8 h-8 mb-2 ${role === 'rider' ? 'text-orange-600' : 'text-gray-400'}`} />
                  <span className="font-bold">Rider</span>
                </label>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="group w-full flex items-center justify-center gap-2 py-4 px-4 rounded-xl text-base font-bold text-white bg-gray-900 hover:bg-black focus:outline-none focus:ring-4 focus:ring-gray-900/20 transition-all active:scale-[0.98] disabled:opacity-70 mt-4 shadow-lg shadow-gray-900/20"
            >
              {isSubmitting ? 'Connecting...' : 'Continue to Dashboard'}
              {!isSubmitting && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}