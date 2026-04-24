import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Send,
  Clock,
  Package,
  ShieldCheck,
  MapPin,
  ChevronDown,
  Info,
} from "lucide-react";
import { wsService } from "../services/websocket";

export default function Chat({ user }: { user: any }) {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [order, setOrder] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOrderAndMessages();

    if (orderId) {
      localStorage.setItem("foodflow_active_order", orderId);
    }

    wsService.connect();

    // Listen for real-time updates from the Socket Service
    wsService.onNotification((payload) => {
      const newMessage = {
        id: Math.random().toString(),
        sender_id: payload.type === "success" ? "system" : "other",
        sender_name: payload.content.title || "Notification",
        sender_role: payload.type === "success" ? "system" : "rider",
        text: payload.content.body,
        timestamp: payload.at || new Date().toISOString(),
      };

      setMessages((prev) => [...prev, newMessage]);
    });

    return () => {
      // Keep socket alive while app is open, or disconnect on unmount if preferred
    };
  }, [orderId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchOrderAndMessages = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
      const orderRes = await axios.get(`${API_URL}/api/orders/${orderId}`);
      setOrder(orderRes.data);

      const msgRes = await axios.get(
        `${API_URL}/api/orders/${orderId}/messages`,
      );
      setMessages(
        msgRes.data.sort(
          (a: any, b: any) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
        ),
      );
    } catch (error) {
      console.error("Failed to fetch chat data:", error);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !orderId) return;

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

      // We send the message to our Dummy Backend API
      // The Backend will handle the Socket Relay
      await axios.post(`${API_URL}/api/messages`, {
        order_id: orderId, // Check if this is defined
        sender_id: user.id,
        text: inputText,
      });

      // Optimistically add to local UI
      const myMsg = {
        id: Date.now().toString(),
        sender_id: user.id,
        sender_name: user.name,
        text: inputText,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, myMsg]);
      setInputText("");
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto w-full bg-white rounded-t-[2.5rem] md:rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden mt-4">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md px-8 py-6 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-gray-50 rounded-xl"
          >
            <ChevronDown />
          </button>
          <div>
            <h2 className="text-xl font-black text-gray-900">Order Chat</h2>
            <p className="text-sm text-gray-400 font-bold">
              #{orderId?.slice(0, 8)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="bg-green-50 text-green-600 px-4 py-1.5 rounded-full text-xs font-black uppercase">
            {order?.status || "Loading"}
          </span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
        {messages.map((msg, idx) => {
          const isMe = msg.sender_id === user.id;
          const isSystem = msg.sender_role === "system";

          return (
            <div
              key={idx}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              <div
                className={`px-5 py-3 rounded-2xl max-w-[80%] ${
                  isMe
                    ? "bg-orange-600 text-white rounded-br-none"
                    : isSystem
                      ? "bg-gray-200 text-gray-700 w-full text-center italic"
                      : "bg-white text-gray-800 border border-gray-100 rounded-bl-none shadow-sm"
                }`}
              >
                <p className="text-sm font-medium">{msg.text}</p>
              </div>
              <span className="text-[10px] text-gray-400 mt-1 font-bold">
                {formatTime(msg.timestamp)}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-white border-t border-gray-100">
        <form onSubmit={handleSend} className="flex gap-2 relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-gray-50 border-2 border-transparent focus:border-orange-500 rounded-full px-6 py-4 outline-none transition-all"
          />
          <button
            type="submit"
            className="bg-orange-600 text-white p-4 rounded-full shadow-lg shadow-orange-500/30"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
