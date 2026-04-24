import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:3001';

class WebSocketService {
  private socket: Socket | null = null;
  private callbacks: { [orderId: string]: (message: any) => void } = {};

  connect() {
    if (!this.socket) {
      this.socket = io(SOCKET_URL);
      
      this.socket.on('connect', () => {
        console.log('Connected to WebSocket');
      });

      this.socket.on('message', (data) => {
        if (data && data.order_id && this.callbacks[data.order_id]) {
          this.callbacks[data.order_id](data);
        }
      });
    }
  }

  subscribeToOrder(orderId: string, callback: (message: any) => void) {
    this.callbacks[orderId] = callback;
    if (this.socket) {
      this.socket.emit('subscribe', { order_id: orderId });
    }
  }

  unsubscribeFromOrder(orderId: string) {
    delete this.callbacks[orderId];
    // The backend should ideally have an 'unsubscribe' event to leave the room, 
    // but for now deleting the callback prevents UI bleeding.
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

  sendCancelOrder(orderId: string, cancellerRole: string) {
    if (this.socket) {
      this.socket.emit('order_cancelled', {
        order_id: orderId,
        canceller_role: cancellerRole
      });
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.callbacks = {};
    }
  }
}

export const wsService = new WebSocketService();
