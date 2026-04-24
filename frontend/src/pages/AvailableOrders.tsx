import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Package, MapPin, IndianRupee, Navigation, Clock, ShieldCheck, MessageCircle } from 'lucide-react';
import { wsService } from '../services/websocket';

interface Order {
  id: string;
  customer_name: string;
  items: any[];
  total_price: number;
  delivery_address: string;
}

export default function AvailableOrders({ user }: { user: any }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // Polling for new orders
    setActiveOrder(localStorage.getItem('foodflow_active_order'));
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/orders/available`);
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  const acceptOrder = async (orderId: string) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      await axios.patch(`${API_URL}/api/orders/${orderId}/accept`, {
        rider_id: user.id
      });
      
      wsService.connect();
      wsService.sendMessage(orderId, 'system', 'System', 'system', 'order_accepted');
      
      navigate(`/chat/${orderId}`);
    } catch (error) {
      console.error('Failed to accept order:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full mt-4">
      {activeOrder && (
        <div className="bg-gradient-to-r from-orange-600 to-red-500 text-white p-4 rounded-3xl mb-8 flex items-center justify-between shadow-lg shadow-orange-500/20 border border-orange-400/30">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
              <MessageCircle size={24} className="text-white" strokeWidth={2.5} />
            </div>
            <div>
              <p className="font-black text-xl tracking-tight">Active Delivery in Progress</p>
              <p className="text-sm font-medium text-orange-100">Tap to return to your customer chat</p>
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

      {/* Dashboard Header */}
      <div className="bg-white rounded-3xl p-8 mb-8 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Rider Dashboard</h2>
          <p className="text-gray-500 font-medium flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            You are online and looking for orders
          </p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-orange-50 px-6 py-4 rounded-2xl border border-orange-100 text-center">
            <p className="text-orange-600 font-bold text-2xl">{orders.length}</p>
            <p className="text-orange-800/60 text-xs font-bold uppercase tracking-wider mt-1">Pending</p>
          </div>
          <div className="bg-green-50 px-6 py-4 rounded-2xl border border-green-100 text-center">
            <p className="text-green-600 font-bold text-2xl">100%</p>
            <p className="text-green-800/60 text-xs font-bold uppercase tracking-wider mt-1">Rating</p>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-16 rounded-3xl border border-gray-100 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-orange-100 rounded-full animate-ping opacity-20"></div>
            <div className="bg-gray-50 rounded-full p-6 relative z-10 border-2 border-dashed border-gray-200">
              <Navigation className="text-gray-400" size={48} />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Finding nearby orders...</h3>
          <p className="text-gray-500 font-medium">Keep this screen open. Orders will appear here instantly.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] transition-all duration-300 overflow-hidden group">
              <div className="p-1.5">
                <div className="bg-gray-50 rounded-2xl p-6">
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-4 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                          New Order
                        </span>
                        <span className="text-sm font-bold text-gray-400">#{order.id.slice(0,8)}</span>
                      </div>
                      
                      <div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">{order.customer_name}</h3>
                        <div className="flex items-start gap-2 text-gray-600 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                          <MapPin className="text-orange-600 mt-0.5 flex-shrink-0" size={18} />
                          <span className="font-medium text-sm">{order.delivery_address}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mt-4">
                        {order.items.map((item, idx) => (
                          <span key={idx} className="bg-white border border-gray-200 text-gray-600 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                            {item.quantity}x {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex flex-col justify-between items-start md:items-end min-w-[220px]">
                      <div className="text-left md:text-right w-full mb-6 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Estimated Earnings</p>
                        <p className="text-4xl font-black text-green-600 flex items-center md:justify-end">
                          <IndianRupee size={28} className="mr-1" />
                          {order.total_price}
                        </p>
                      </div>
                      
                      <button 
                        onClick={() => acceptOrder(order.id)}
                        className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white font-bold py-4 px-6 rounded-xl hover:bg-black transition-all active:scale-95 shadow-lg shadow-gray-900/20"
                      >
                        <ShieldCheck size={20} />
                        Accept Order
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
