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
      <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans selection:bg-orange-200">
        {/* Sticky Glassmorphism Header */}
        <header className="sticky top-0 z-50 glass-effect px-6 py-4 flex justify-between items-center transition-all duration-300">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-orange-600 to-orange-400 p-2 rounded-xl shadow-lg shadow-orange-500/30">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Food<span className="text-orange-500">Flow</span></h1>
          </div>
          
          {user && (
            <div className="flex items-center gap-4 bg-white/80 px-4 py-2 rounded-full shadow-sm border border-gray-100">
              <span className="text-sm text-gray-700 font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                {user.name} <span className="text-gray-400 font-medium">({user.role === 'customer' ? 'Customer' : 'Rider'})</span>
              </span>
              <div className="w-px h-4 bg-gray-200"></div>
              <button 
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-red-500 transition-colors font-bold"
              >
                Logout
              </button>
            </div>
          )}
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col p-4 md:p-8 max-w-6xl mx-auto w-full">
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
