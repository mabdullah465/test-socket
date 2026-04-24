import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Package, MapPin, IndianRupee, CheckCircle } from 'lucide-react';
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
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // Polling for new orders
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
      
      // Send websocket event
      wsService.connect();
      wsService.sendMessage(orderId, 'system', 'System', 'system', 'order_accepted');
      
      navigate(`/chat/${orderId}`);
    } catch (error) {
      console.error('Failed to accept order:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Package className="text-orange-600" />
          Available Orders
        </h2>
        <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-bold">
          {orders.length} Pending
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-gray-100 text-center shadow-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 mb-4">
            <Package className="text-gray-400" size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">No orders available</h3>
          <p className="text-gray-500">Waiting for new orders to come in...</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {orders.map(order => (
            <div key={order.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-4 flex-1">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Order #{order.id.slice(0,8)}</span>
                    <h3 className="text-xl font-bold text-gray-900 mt-1">{order.customer_name}</h3>
                  </div>
                  
                  <div className="flex items-start gap-2 text-gray-600">
                    <MapPin className="text-gray-400 mt-0.5 flex-shrink-0" size={18} />
                    <span className="text-sm">{order.delivery_address}</span>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Order Items:</p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span>{item.quantity}x {item.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div className="flex flex-col justify-between items-start md:items-end min-w-[200px] border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                  <div className="text-left md:text-right w-full mb-4">
                    <p className="text-sm text-gray-500 font-medium">Total Earnings</p>
                    <p className="text-3xl font-black text-green-600 flex items-center md:justify-end gap-1">
                      <IndianRupee size={24} />
                      {order.total_price}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => acceptOrder(order.id)}
                    className="w-full flex items-center justify-center gap-2 bg-black text-white font-bold py-3 px-6 rounded-xl hover:bg-gray-800 transition-colors shadow-md"
                  >
                    <CheckCircle size={20} />
                    Accept Order
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
