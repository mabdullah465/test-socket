import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Send, Clock, Package, CheckCircle } from 'lucide-react';
import { wsService } from '../services/websocket';

export default function Chat({ user }: { user: any }) {
  const { orderId } = useParams();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [order, setOrder] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOrderAndMessages();
    
    wsService.connect();
    if (orderId) {
      wsService.subscribeToOrder(orderId, (newMessage) => {
        setMessages((prev) => {
          // Prevent duplicates
          if (prev.find(m => m.id === newMessage.id)) return prev;
          return [...prev, newMessage].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        });
      });
    }

    return () => {
      // Don't disconnect here, App.tsx manages connection
    };
  }, [orderId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchOrderAndMessages = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const orderRes = await axios.get(`${API_URL}/api/orders/${orderId}`);
      setOrder(orderRes.data);

      const msgRes = await axios.get(`${API_URL}/api/orders/${orderId}/messages`);
      
      // If no messages yet and user is customer, trigger order_placed event
      if (msgRes.data.length === 0 && user.role === 'customer') {
        const orderData = orderRes.data;
        wsService.connect(); // Ensure connected
        // Small delay to ensure subscription is active
        setTimeout(() => {
          wsService.sendMessage(orderId!, 'system', 'System', 'system', 'Order Confirmed ✓');
        }, 500);
      } else {
        setMessages(msgRes.data.sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
      }
    } catch (error) {
      console.error('Failed to fetch chat data:', error);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !orderId) return;

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      await axios.post(`${API_URL}/api/messages`, {
        order_id: orderId,
        sender_id: user.id,
        sender_name: user.name,
        sender_role: user.role,
        type: 'chat',
        text: inputText
      });

      wsService.sendMessage(orderId, user.id, user.name, user.role, inputText);
      setInputText('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-w-3xl mx-auto w-full bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      
      {/* Chat Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            Order #{orderId?.slice(0,8)}
            {order?.status === 'accepted' && <CheckCircle size={18} className="text-green-500" />}
          </h2>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <Clock size={14} /> 
            {order?.status === 'pending' ? 'Waiting for rider...' : 'Rider assigned'}
          </p>
        </div>
        <div className="bg-white px-4 py-2 rounded-lg border border-gray-100 text-sm font-semibold shadow-sm">
          ₹{order?.total_price || 0}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
        
        {/* System Message: Order Summary */}
        {order && (
          <div className="flex justify-center mb-8">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm max-w-sm w-full">
              <div className="flex items-center gap-2 text-green-600 font-bold mb-3 pb-3 border-b border-gray-100">
                <CheckCircle size={20} />
                Order Confirmed
              </div>
              <ul className="text-sm text-gray-600 space-y-2 mb-3">
                {order.items.map((item: any, idx: number) => (
                  <li key={idx} className="flex justify-between">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-medium text-gray-900">₹{item.price * item.quantity}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100 text-sm">
                <span>Total</span>
                <span>₹{order.total_price}</span>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 flex items-start gap-1.5">
                <Package size={14} className="mt-0.5" />
                Delivery to: {order.delivery_address}
              </div>
            </div>
          </div>
        )}

        {/* Regular Messages */}
        {messages.filter(m => m.type !== 'order_placed').map((msg, idx) => {
          const isMe = msg.sender_id === user.id;
          const isSystem = msg.sender_role === 'system';

          if (isSystem) {
            return (
              <div key={idx} className="flex justify-center">
                <span className="bg-gray-200 text-gray-600 text-xs py-1 px-3 rounded-full font-medium">
                  {msg.text}
                </span>
              </div>
            );
          }

          return (
            <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <span className="text-xs text-gray-400 mb-1 ml-1 mr-1 font-medium">
                {msg.sender_name} {msg.sender_role === 'rider' ? '🛵' : ''}
              </span>
              <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm ${
                isMe 
                  ? 'bg-orange-600 text-white rounded-br-none' 
                  : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
              }`}>
                <p className="text-sm">{msg.text}</p>
              </div>
              <span className="text-[10px] text-gray-400 mt-1 mx-1">
                {formatTime(msg.timestamp)}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSend} className="flex gap-2 relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-gray-50 border border-gray-200 rounded-full pl-6 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="absolute right-2 top-1.5 bottom-1.5 bg-orange-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:hover:bg-orange-600"
          >
            <Send size={18} className="-ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
