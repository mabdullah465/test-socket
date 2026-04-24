import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:3001';

class WebSocketService {
  private socket: Socket | null = null;
  private messageCallback: ((message: any) => void) | null = null;

  connect() {
    if (!this.socket) {
      this.socket = io(SOCKET_URL);
      
      this.socket.on('connect', () => {
        console.log('Connected to WebSocket');
      });

      this.socket.on('message', (data) => {
        if (this.messageCallback) {
          this.messageCallback(data);
        }
      });
    }
  }

  subscribeToOrder(orderId: string, callback: (message: any) => void) {
    this.messageCallback = callback;
    if (this.socket) {
      this.socket.emit('subscribe', { order_id: orderId });
    }
  }

  sendMessage(orderId: string, senderId: string, senderName: string, senderRole: string, text: string) {
    if (this.socket) {
      this.socket.emit('send_message', {
        order_id: orderId,
        sender_id: senderId,
        sender_name: senderName,
        sender_role: senderRole,
        text
      });
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const wsService = new WebSocketService();
