import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Minus, ShoppingBag, ArrowRight, Flame, MessageCircle } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
}

const itemImages: Record<string, string> = {
  '1': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=2069&auto=format&fit=crop', // Margherita
  '2': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=2000&auto=format&fit=crop', // Pepperoni
  '3': 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=2000&auto=format&fit=crop', // Veggie
  '4': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=2000&auto=format&fit=crop', // BBQ Chicken
  '5': 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?q=80&w=2000&auto=format&fit=crop', // Garlic Bread
  '6': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=2000&auto=format&fit=crop', // Salad
  '7': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=2000&auto=format&fit=crop', // Coke
  '8': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=2000&auto=format&fit=crop', // Sprite
  '9': 'https://images.unsplash.com/photo-1563805042-7684c8e9e1cb?q=80&w=2000&auto=format&fit=crop', // Ice Cream
  '10': 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?q=80&w=2000&auto=format&fit=crop', // Brownie
};

export default function Menu({ user }: { user: any }) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<{ [id: string]: number }>({});
  const [activeOrder, setActiveOrder] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMenu = async () => {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/menu`);
      setMenuItems(response.data);
    };
    fetchMenu();
    setActiveOrder(localStorage.getItem('foodflow_active_order'));
  }, []);

  const addToCart = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const newCart = { ...prev };
      if (newCart[id] > 1) {
        newCart[id] -= 1;
      } else {
        delete newCart[id];
      }
      return newCart;
    });
  };

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalPrice = Object.entries(cart).reduce((total, [id, qty]) => {
    const item = menuItems.find(m => m.id === id);
    return total + (item?.price || 0) * qty;
  }, 0);

  const proceedToCheckout = () => {
    const items = Object.entries(cart).map(([id, qty]) => ({
      menu_item_id: id,
      quantity: qty
    }));
    localStorage.setItem('foodflow_cart', JSON.stringify(items));
    navigate('/checkout');
  };

  return (
    <div className="flex flex-col h-full relative">
      {activeOrder && (
        <div className="bg-gradient-to-r from-orange-600 to-red-500 text-white p-4 rounded-3xl mb-8 flex items-center justify-between shadow-lg shadow-orange-500/20 border border-orange-400/30">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
              <MessageCircle size={24} className="text-white" strokeWidth={2.5} />
            </div>
            <div>
              <p className="font-black text-xl tracking-tight">Active Order in Progress</p>
              <p className="text-sm font-medium text-orange-100">Tap to view your chat and order status</p>
            </div>
          </div>
          <button 
            onClick={() => navigate(`/chat/${activeOrder}`)}
            className="bg-white text-orange-600 font-bold px-6 py-3 rounded-xl hover:bg-orange-50 transition-colors shadow-sm active:scale-95"
          >
            Open Chat
          </button>
        </div>
      )}

      {/* Hero Banner */}
      <div className="relative w-full h-64 md:h-80 rounded-[2rem] overflow-hidden mb-12 shadow-xl shadow-orange-500/10">
        <img 
          src="https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?q=80&w=2000&auto=format&fit=crop" 
          alt="Pizza Palace" 
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-8 md:p-12">
          <div className="flex items-center gap-2 text-orange-400 mb-2 font-bold text-sm tracking-widest uppercase">
            <Flame size={16} className="fill-orange-400" />
            Top Rated
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white mb-2">Pizza Palace</h2>
          <p className="text-gray-300 font-medium max-w-lg">Wood-fired perfection delivered to your door in minutes. Built with SocketFlow AI.</p>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-32">
        {menuItems.map(item => (
          <div key={item.id} className="group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] transition-all duration-300 flex flex-col">
            <div className="relative h-48 overflow-hidden">
              <img 
                src={itemImages[item.id] || itemImages['1']} 
                alt={item.name}
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full font-bold text-gray-900 shadow-sm">
                ₹{item.price}
              </div>
            </div>
            
            <div className="p-6 flex flex-col flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{item.name}</h3>
              <p className="text-gray-500 text-sm mb-6 flex-1">{item.description}</p>
              
              <div className="mt-auto">
                {cart[item.id] ? (
                  <div className="flex items-center justify-between bg-orange-50 rounded-xl p-1.5 border border-orange-100">
                    <button onClick={() => removeFromCart(item.id)} className="p-2 text-orange-600 hover:bg-orange-100 rounded-lg transition-colors"><Minus size={18} strokeWidth={3} /></button>
                    <span className="font-bold text-orange-900 w-8 text-center text-lg">{cart[item.id]}</span>
                    <button onClick={() => addToCart(item.id)} className="p-2 text-orange-600 hover:bg-orange-100 rounded-lg transition-colors"><Plus size={18} strokeWidth={3} /></button>
                  </div>
                ) : (
                  <button 
                    onClick={() => addToCart(item.id)}
                    className="w-full flex items-center justify-center gap-2 bg-white text-gray-900 font-bold py-3 px-4 rounded-xl border-2 border-gray-100 hover:border-gray-900 hover:bg-gray-900 hover:text-white transition-all duration-200"
                  >
                    <Plus size={20} /> Add to Order
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Glassmorphism Cart Summary */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 left-0 right-0 z-40 px-4 pointer-events-none">
          <div className="max-w-2xl mx-auto glass-card rounded-2xl p-3 shadow-[0_20px_60px_-15px_rgba(234,88,12,0.3)] pointer-events-auto border border-orange-500/20">
            <div className="flex items-center justify-between pl-4 pr-1 py-1">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="bg-orange-100 p-3 rounded-full">
                    <ShoppingBag className="text-orange-600" size={24} />
                  </div>
                  <span className="absolute -top-2 -right-2 bg-gray-900 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white">
                    {totalItems}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Total</p>
                  <p className="text-2xl font-black text-gray-900 leading-none">₹{totalPrice}</p>
                </div>
              </div>
              <button 
                onClick={proceedToCheckout}
                className="flex items-center gap-2 bg-orange-600 text-white font-bold py-4 px-8 rounded-xl hover:bg-orange-700 shadow-lg shadow-orange-600/30 transition-all active:scale-95"
              >
                Checkout <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
