import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Receipt, ArrowRight } from 'lucide-react';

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
      
      // Clear cart
      localStorage.removeItem('foodflow_cart');
      
      // Navigate to chat
      navigate(`/chat/${response.data.order_id}`);
    } catch (error) {
      console.error('Failed to place order:', error);
      setIsSubmitting(false);
    }
  };

  if (menuItems.length === 0) return <div className="text-center p-8">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto w-full">
      <div className="mb-8 flex items-center gap-3">
        <Receipt className="text-orange-600 h-8 w-8" />
        <h2 className="text-3xl font-bold text-gray-900">Order Summary</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Items</h3>
          <div className="space-y-4">
            {detailedItems.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-gray-900">{item.quantity}x</span>
                  <span className="text-gray-700">{item.name}</span>
                </div>
                <span className="font-semibold text-gray-900">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="p-6 bg-gray-50 flex justify-between items-center">
          <span className="text-lg text-gray-600 font-medium">Total Amount</span>
          <span className="text-2xl font-bold text-orange-600">₹{totalAmount}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <MapPin className="text-gray-400" size={20} />
          Delivery Address
        </h3>
        <p className="text-gray-600 bg-gray-50 p-4 rounded-lg border border-gray-100">
          123 Main St, Apt 4B<br/>
          <span className="text-sm text-gray-500 mt-1 block">(Demo default address)</span>
        </p>
      </div>

      <button
        onClick={handleConfirmOrder}
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 bg-orange-600 text-white font-bold py-4 px-8 rounded-xl hover:bg-orange-700 shadow-lg hover:shadow-xl transition-all focus:ring-4 focus:ring-orange-200 disabled:opacity-70"
      >
        {isSubmitting ? 'Processing...' : 'Confirm Order'}
        <ArrowRight size={20} />
      </button>
    </div>
  );
}
