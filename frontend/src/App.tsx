import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { wsService } from './services/websocket';
import Login from './pages/Login';
import Menu from './pages/Menu';
import AvailableOrders from './pages/AvailableOrders';
import Chat from './pages/Chat';
import Checkout from './pages/Checkout';

function App() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('foodflow_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      // Connect only if we have a user/token
      wsService.connect();
    }
  }, []);

  const handleLogin = (userData: any) => {
    localStorage.setItem('foodflow_user', JSON.stringify(userData));
    setUser(userData);
    wsService.connect(); // Connect immediately on login
  };

  const handleLogout = () => {
    wsService.disconnect();
    localStorage.removeItem('foodflow_user');
    setUser(null);
  };

  return (
    <Router>
      <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans">
        <header className="px-6 py-4 flex justify-between items-center bg-white border-b border-gray-100">
           <h1 className="text-2xl font-black text-gray-900">Food<span className="text-orange-500">Flow</span></h1>
           {user && (
             <button onClick={handleLogout} className="text-sm font-bold text-gray-500">Logout</button>
           )}
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full">
          <Routes>
            <Route path="/" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/menu" />} />
            <Route path="/menu" element={user ? <Menu user={user} /> : <Navigate to="/" />} />
            <Route path="/checkout" element={user ? <Checkout user={user} /> : <Navigate to="/" />} />
            <Route path="/orders" element={user ? <AvailableOrders user={user} /> : <Navigate to="/" />} />
            <Route path="/chat/:orderId" element={user ? <Chat user={user} /> : <Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;