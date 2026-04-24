import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Receipt, ArrowRight, ShieldCheck, Clock } from 'lucide-react';

interface CartItem {
  menu_item_id: string;
  quantity: number;
}

export default function Checkout({ user }: { user: any }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMenuAndCart = async () => {
      const storedCart = localStorage.getItem('foodflow_cart');
      if (storedCart) {
        setCartItems(JSON.parse(storedCart));
      } else {
        navigate('/menu');
        return;
      }

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/menu`);
      setMenuItems(response.data);
    };
    fetchMenuAndCart();
  }, [navigate]);

  const getFullItemDetails = (cartItem: CartItem) => {
    const item = menuItems.find(m => m.id === cartItem.menu_item_id);
    return {
      ...cartItem,
      name: item?.name || 'Unknown Item',
      price: item?.price || 0
    };
  };

  const detailedItems = cartItems.map(getFullItemDetails);
  const totalAmount = detailedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxes = Math.round(totalAmount * 0.1);
  const finalTotal = totalAmount + taxes;

  const handleConfirmOrder = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.post(`${API_URL}/api/orders`, {
        customer_id: user.id,
        customer_name: user.name,
        items: cartItems,
        delivery_address: '123 Main St, Apt 4B'
      });
      
      localStorage.removeItem('foodflow_cart');
      navigate(`/chat/${response.data.order_id}`);
    } catch (error) {
      console.error('Failed to place order:', error);
      setIsSubmitting(false);
    }
  };

  if (menuItems.length === 0) return <div className="text-center p-8 mt-12"><div className="w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin mx-auto"></div></div>;

  return (
    <div className="max-w-3xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start mt-4">
      
      {/* Left Column - Details */}
      <div className="md:col-span-7 space-y-6">
        <div className="mb-4">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Checkout</h2>
          <p className="text-gray-500 font-medium mt-1">Review your order details</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 hover:shadow-md transition-shadow">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
              <MapPin size={20} />
            </div>
            Delivery Address
          </h3>
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
            <p className="font-bold text-gray-900 text-lg">123 Main St, Apt 4B</p>
            <p className="text-gray-500 mt-1">Downtown Tech District</p>
            <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold mt-4">
              <Clock size={12} /> Delivery in 25-35 min
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 hover:shadow-md transition-shadow">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
              <ShieldCheck size={20} />
            </div>
            Payment Method
          </h3>
          <div className="bg-gray-900 p-6 rounded-2xl text-white relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <div className="flex justify-between items-center relative z-10">
              <div>
                <p className="text-gray-400 text-sm font-medium mb-1">Pay with</p>
                <p className="font-bold text-lg">Cash on Delivery (Demo)</p>
              </div>
              <div className="w-12 h-8 bg-white/20 rounded border border-white/30 backdrop-blur-sm"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Receipt */}
      <div className="md:col-span-5 relative">
        <div className="sticky top-28 bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Receipt size={20} className="text-gray-400" />
              Order Summary
            </h3>
          </div>
          
          <div className="p-6 space-y-4">
            {detailedItems.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start group">
                <div className="flex items-start gap-3">
                  <span className="bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded text-sm mt-0.5">{item.quantity}x</span>
                  <span className="font-semibold text-gray-800">{item.name}</span>
                </div>
                <span className="font-bold text-gray-900">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          
          <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-3">
            <div className="flex justify-between text-gray-500 font-medium text-sm">
              <span>Subtotal</span>
              <span>₹{totalAmount}</span>
            </div>
            <div className="flex justify-between text-gray-500 font-medium text-sm">
              <span>Taxes & Fees</span>
              <span>₹{taxes}</span>
            </div>
            <div className="flex justify-between text-gray-500 font-medium text-sm">
              <span>Delivery</span>
              <span className="text-green-600 font-bold">FREE</span>
            </div>
            
            <div className="pt-4 mt-4 border-t border-gray-200 flex justify-between items-end">
              <span className="text-gray-900 font-bold">Total to pay</span>
              <span className="text-3xl font-black text-orange-600">₹{finalTotal}</span>
            </div>
          </div>

          <div className="p-6 pt-0 bg-gray-50">
            <button
              onClick={handleConfirmOrder}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-orange-600 text-white font-bold py-4 px-8 rounded-xl hover:bg-orange-700 shadow-lg shadow-orange-600/30 transition-all active:scale-95 disabled:opacity-70 group"
            >
              {isSubmitting ? 'Processing...' : 'Place Order Now'}
              {!isSubmitting && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
