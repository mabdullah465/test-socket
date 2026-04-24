import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Send, Clock, Package, CheckCircle, Info, ShieldCheck, MapPin, ChevronDown } from 'lucide-react';
import { wsService } from '../services/websocket';

export default function Chat({ user }: { user: any }) {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [order, setOrder] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOrderAndMessages();
    
    if (orderId) {
      localStorage.setItem('foodflow_active_order', orderId);
    }
    
    wsService.connect();
    if (orderId) {
      wsService.subscribeToOrder(orderId, (newMessage) => {
        if (newMessage.text === 'order_accepted') {
          setOrder((prev: any) => prev ? { ...prev, status: 'accepted' } : prev);
          newMessage.text = user.role === 'customer' 
            ? '🎉 Rider has accepted your order and is on the way!'
            : '🎉 You accepted this order. Chat with the customer below!';
        }
        if (newMessage.type === 'order_cancelled' || newMessage.text?.includes('Order cancelled by')) {
          setOrder((prev: any) => prev ? { ...prev, status: 'cancelled' } : prev);
          newMessage.text = `🛑 ${newMessage.text}`;
        }
        setMessages((prev) => {
          if (prev.find(m => m.id === newMessage.id)) return prev;
          return [...prev, newMessage].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        });
      });
    }
    return () => {
      if (orderId) {
        wsService.unsubscribeFromOrder(orderId);
      }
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
      
        const history = msgRes.data
        .filter((m: any) => m.text !== 'Order Confirmed ✓')
        .map((m: any) => {
          if (m.text === 'order_accepted') {
            m.text = user.role === 'customer' 
              ? '🎉 Rider has accepted your order and is on the way!'
              : '🎉 You accepted this order. Chat with the customer below!';
          }
          if (m.type === 'order_cancelled' || m.text?.includes('Order cancelled by')) {
             m.text = `🛑 ${m.text}`;
          }
          return m;
        });
      setMessages(history.sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
    } catch (error) {
      console.error('Failed to fetch chat data:', error);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !orderId) return;

    try {
      // wsService.sendMessage emits 'send_message' which the backend processes 
      // by saving to store and broadcasting to the room.
      wsService.sendMessage(orderId, user.id, user.name, user.role, inputText);
      setInputText('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleCancelOrder = async () => {
    if (!orderId) return;
    
    const confirmCancel = window.confirm("Are you sure you want to cancel this order? This cannot be undone.");
    if (!confirmCancel) return;

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      await axios.patch(`${API_URL}/api/orders/${orderId}/cancel`, {
        user_role: user.role
      });
      
      wsService.sendCancelOrder(orderId, user.role);
      setOrder((prev: any) => prev ? { ...prev, status: 'cancelled' } : prev);
      localStorage.removeItem('foodflow_active_order');
    } catch (error: any) {
      if (error.response?.data?.error) {
        alert(error.response.data.error);
      } else {
        console.error('Failed to cancel order:', error);
      }
    }
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto w-full bg-white rounded-t-[2.5rem] md:rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden relative z-10 mt-4">
      
      {/* Premium Glass Header */}
      <div className="glass-effect px-8 py-6 flex items-center justify-between border-b border-gray-100/50 z-20">
        <div className="flex items-center gap-5">
          <button 
            onClick={() => navigate(user.role === 'customer' ? '/menu' : '/orders')}
            className="p-2 -ml-2 bg-white/50 hover:bg-white rounded-xl transition-all text-gray-500 hover:text-gray-900 border border-gray-200/50 shadow-sm flex items-center justify-center group"
            title="Minimize Chat"
          >
            <ChevronDown size={24} className="group-hover:-translate-y-0.5 transition-transform" />
          </button>
          <div className="relative">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-white shadow-lg shadow-orange-500/10">
              {order?.status === 'accepted' ? <Package className="text-orange-600" size={28} /> : <Clock className="text-orange-600 animate-pulse" size={28} />}
            </div>
            {order?.status === 'accepted' && (
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500 border-2 border-white"></span>
              </span>
            )}
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              {user.role === 'customer' 
                ? (order?.status === 'accepted' ? 'Chat with Rider' : 'Finding your Rider...') 
                : 'Chat with Customer'}
            </h2>
            <p className="text-sm font-bold text-gray-400 mt-0.5 tracking-wide">Order #{orderId?.slice(0,8)}</p>
          </div>
        </div>
        
        <div className="hidden md:flex flex-col items-end gap-2">
          {order?.status !== 'cancelled' && (
            <button 
              onClick={handleCancelOrder}
              className="text-xs font-bold text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-full transition-colors mb-1"
            >
              Cancel Order
            </button>
          )}
          <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-sm ${
            order?.status === 'pending' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 
            order?.status === 'cancelled' ? 'bg-red-50 text-red-600 border border-red-100' :
            'bg-green-50 text-green-600 border border-green-100'
          }`}>
            {order?.status}
          </span>
          <span className="text-sm font-black text-gray-900">Total: ₹{order?.total_price || 0}</span>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 bg-[#f8f9fa]/80 scroll-smooth">
        
        {/* System Message: Beautiful Order Summary */}
        {order && (
          <div className="flex justify-center mb-10 mt-4">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 max-w-sm w-full relative overflow-hidden group hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] transition-all">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-600"></div>
              
              <div className="p-6 pb-4 border-b border-gray-50 flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-xl text-green-600">
                  <ShieldCheck size={20} strokeWidth={2.5} />
                </div>
                <h3 className="font-black text-gray-900 text-lg tracking-tight">Order Confirmed</h3>
              </div>
              
              <div className="p-6 space-y-6">
                <ul className="space-y-3">
                  {order.items.map((item: any, idx: number) => (
                    <li key={idx} className="flex justify-between items-center group/item">
                      <div className="flex items-center gap-3">
                        <span className="bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded text-xs">{item.quantity}x</span>
                        <span className="font-bold text-gray-800 text-sm">{item.name}</span>
                      </div>
                      <span className="font-bold text-gray-900 text-sm">₹{item.price * item.quantity}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Delivery Address</p>
                      <p className="text-sm font-bold text-gray-900">{order.delivery_address}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Regular Messages */}
        {messages.filter(m => m.type !== 'order_placed').map((msg, idx) => {
          const isMe = msg.sender_id === user.id;
          const isSystem = msg.sender_role === 'system';

          if (isSystem) {
            const isCancel = msg.type === 'order_cancelled' || msg.text.includes('🛑');
            return (
              <div key={idx} className="flex justify-center my-6">
                <div className={`border shadow-md px-6 py-3 rounded-full flex items-center gap-3 transform hover:scale-105 transition-all cursor-default ${
                  isCancel 
                    ? 'bg-gradient-to-r from-red-100 to-red-50 border-red-200/60 shadow-red-500/10'
                    : 'bg-gradient-to-r from-orange-100 to-orange-50 border-orange-200/60 shadow-orange-500/10'
                }`}>
                  <div className={`${isCancel ? 'bg-red-500' : 'bg-orange-500'} rounded-full p-1 shadow-sm`}>
                    <Info size={14} className="text-white" strokeWidth={3} />
                  </div>
                  <span className={`text-sm font-black tracking-wide ${isCancel ? 'text-red-900' : 'text-orange-900'}`}>{msg.text}</span>
                </div>
              </div>
            );
          }

          return (
            <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}>
              {!isMe && (
                <span className="text-[11px] text-gray-400 mb-1.5 ml-14 font-bold tracking-wide uppercase">
                  {msg.sender_name}
                </span>
              )}
              <div className="flex items-end gap-3 max-w-[85%] md:max-w-[70%]">
                {!isMe && (
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0 border-2 border-white shadow-sm flex items-center justify-center text-sm font-black text-gray-600 uppercase">
                    {msg.sender_name.charAt(0)}
                  </div>
                )}
                
                <div className={`px-6 py-4 relative ${
                  isMe 
                    ? 'bg-gradient-to-br from-orange-500 via-orange-600 to-red-500 text-white rounded-[1.5rem] rounded-br-sm shadow-[0_8px_20px_-6px_rgba(234,88,12,0.4)]' 
                    : 'bg-white border border-gray-100 text-gray-900 rounded-[1.5rem] rounded-bl-sm shadow-[0_8px_25px_-10px_rgba(0,0,0,0.1)]'
                }`}>
                  <p className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                </div>
              </div>
              <span className={`text-[10px] font-bold text-gray-400 mt-2 ${isMe ? 'pr-2' : 'pl-16'} tracking-widest`}>
                {formatTime(msg.timestamp)} {isMe && '• DELIVERED'}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Modern Input Area */}
      <div className="p-4 md:p-6 bg-white border-t border-gray-100">
        {order?.status === 'cancelled' ? (
          <div className="bg-red-50 border border-red-100 text-red-600 font-bold p-4 rounded-2xl text-center">
            This order has been cancelled. Chat is closed.
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex gap-3 relative max-w-4xl mx-auto">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Message..."
              className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-full pl-6 pr-16 py-4 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all font-medium text-gray-900 placeholder:text-gray-400 shadow-inner"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 disabled:opacity-50 transition-all active:scale-95 shadow-md shadow-black/20"
            >
              <Send size={18} className="ml-1" strokeWidth={2.5} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
