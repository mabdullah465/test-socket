import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Menu from './pages/Menu';
import Checkout from './pages/Checkout';
import AvailableOrders from './pages/AvailableOrders';
import Chat from './pages/Chat';
import { useEffect, useState } from 'react';
import { wsService } from './services/websocket';

function App() {
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('foodflow_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    wsService.connect();
    return () => {
      wsService.disconnect();
    };
  }, []);

  const handleLogin = (userData: any) => {
    localStorage.setItem('foodflow_user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('foodflow_user');
    setUser(null);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-orange-600 tracking-tight">FoodFlow</h1>
          {user && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 font-medium">
                {user.name} ({user.role === 'customer' ? '🛒 Customer' : '🛵 Rider'})
              </span>
              <button 
                onClick={handleLogout}
                className="text-sm text-red-500 hover:text-red-700 transition-colors font-medium"
              >
                Logout
              </button>
            </div>
          )}
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col p-4 md:p-8 max-w-5xl mx-auto w-full">
          <Routes>
            <Route path="/" element={
              !user ? <Login onLogin={handleLogin} /> : 
              user.role === 'customer' ? <Navigate to="/menu" /> : <Navigate to="/orders" />
            } />
            <Route path="/menu" element={user?.role === 'customer' ? <Menu user={user} /> : <Navigate to="/" />} />
            <Route path="/checkout" element={user?.role === 'customer' ? <Checkout user={user} /> : <Navigate to="/" />} />
            <Route path="/orders" element={user?.role === 'rider' ? <AvailableOrders user={user} /> : <Navigate to="/" />} />
            <Route path="/chat/:orderId" element={user ? <Chat user={user} /> : <Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
