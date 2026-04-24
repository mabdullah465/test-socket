import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Minus, ShoppingCart } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
}

export default function Menu({ user }: { user: any }) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<{ [id: string]: number }>({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMenu = async () => {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/menu`);
      setMenuItems(response.data);
    };
    fetchMenu();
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
    // Save to local storage for checkout page
    localStorage.setItem('foodflow_cart', JSON.stringify(items));
    navigate('/checkout');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Pizza Palace Menu</h2>
        <p className="text-gray-600">Select items to add to your order.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-24">
        {menuItems.map(item => (
          <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-gray-900">{item.name}</h3>
                <span className="text-lg font-semibold text-orange-600">₹{item.price}</span>
              </div>
              <p className="text-gray-500 text-sm mb-6">{item.description}</p>
            </div>
            
            <div className="flex items-center justify-between mt-4">
              {cart[item.id] ? (
                <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button onClick={() => removeFromCart(item.id)} className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-md transition-colors"><Minus size={18} /></button>
                  <span className="font-bold text-gray-800 w-6 text-center">{cart[item.id]}</span>
                  <button onClick={() => addToCart(item.id)} className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-md transition-colors"><Plus size={18} /></button>
                </div>
              ) : (
                <button 
                  onClick={() => addToCart(item.id)}
                  className="w-full flex items-center justify-center gap-2 bg-orange-50 text-orange-600 font-semibold py-2.5 px-4 rounded-lg hover:bg-orange-600 hover:text-white transition-colors border border-orange-200 hover:border-orange-600"
                >
                  <Plus size={18} /> Add
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Cart Summary Fixed Bottom Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-orange-100 p-3 rounded-full relative">
                <ShoppingCart className="text-orange-600" size={24} />
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white">
                  {totalItems}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Total Amount</p>
                <p className="text-xl font-bold text-gray-900">₹{totalPrice}</p>
              </div>
            </div>
            <button 
              onClick={proceedToCheckout}
              className="bg-orange-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-orange-700 shadow-md transition-colors focus:ring-4 focus:ring-orange-200"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
