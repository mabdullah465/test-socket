import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, ShoppingBag } from 'lucide-react';
import axios from 'axios';

interface LoginProps {
  onLogin: (user: any) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'customer' | 'rider'>('customer');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.post(`${API_URL}/api/login`, { name, role });
      
      onLogin({ id: response.data.user_id, name, role });
      
      if (role === 'customer') {
        navigate('/menu');
      } else {
        navigate('/orders');
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center h-full">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-100">
        <div className="flex justify-center mb-6">
          <div className="bg-orange-100 p-4 rounded-full text-orange-500">
            <ShoppingBag size={48} />
          </div>
        </div>
        
        <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-8">Welcome to FoodFlow</h2>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 shadow-sm transition-shadow"
                placeholder="Enter your name"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Select Role</label>
            <div className="flex gap-4">
              <label className={`flex-1 flex justify-center px-4 py-3 border rounded-lg cursor-pointer transition-all ${role === 'customer' ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-500' : 'border-gray-200 hover:bg-gray-50'}`}>
                <input type="radio" name="role" value="customer" checked={role === 'customer'} onChange={() => setRole('customer')} className="sr-only" />
                <span className="font-medium">Customer</span>
              </label>
              <label className={`flex-1 flex justify-center px-4 py-3 border rounded-lg cursor-pointer transition-all ${role === 'rider' ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-500' : 'border-gray-200 hover:bg-gray-50'}`}>
                <input type="radio" name="role" value="rider" checked={role === 'rider'} onChange={() => setRole('rider')} className="sr-only" />
                <span className="font-medium">Rider</span>
              </label>
            </div>
          </div>
          
          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-colors"
          >
            Login to FoodFlow
          </button>
        </form>
      </div>
    </div>
  );
}
