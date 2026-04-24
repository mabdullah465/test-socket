import { io, Socket } from "socket.io-client";

class SocketService {
  private socket: Socket | null = null;

  connect() {
    if (this.socket?.connected) return;

    const storedUser = localStorage.getItem('foodflow_user');
    if (!storedUser) return;

    const user = JSON.parse(storedUser);
    
    // We use the jwt_token we received from the dummy backend login
    const token = user.jwt_token;

    this.socket = io(import.meta.env.VITE_SOCKET_URL, {
      transports: ["websocket", "polling"],
      auth: {
        apikey: import.meta.env.VITE_SOCKET_API_KEY,
        token: token
      }
    });

    this.socket.on("connect", () => {
      console.log("✅ Connected to Realtime Service:", this.socket?.id);
    });

    this.socket.on("connect_error", (err) => {
      console.error("❌ Socket Connection Error:", err.message);
    });
  }

  // Listens for the standardized event from the Socket Service
  onNotification(callback: (payload: any) => void) {
    this.socket?.off("new_notification"); // Prevent duplicate listeners
    this.socket?.on("new_notification", (payload) => {
      callback(payload);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const wsService = new SocketService();